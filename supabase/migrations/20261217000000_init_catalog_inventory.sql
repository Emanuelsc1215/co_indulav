-- =============================================================================
-- InduLav · Esquema inicial: catálogo, inventario y registro del asistente
-- =============================================================================
-- Principios:
--   * El stock nunca se modifica directamente: todo cambio pasa por la función
--     adjust_stock(), que actualiza el producto y registra el movimiento en la
--     MISMA transacción (bloqueando la fila para evitar condiciones de carrera).
--   * RLS activado en todas las tablas. El rol público (anon) solo puede leer
--     el catálogo. Las escrituras las hace el backend (/api) con service_role.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------------
create type public.stock_movement_type as enum ('entrada', 'salida', 'ajuste');

-- ---------------------------------------------------------------------------
-- Utilidades
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Categorías
-- ---------------------------------------------------------------------------
create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name        text not null check (char_length(name) between 2 and 60),
  code        text not null unique check (code ~ '^[A-Z]{3}$'),
  created_at  timestamptz not null default now()
);

comment on column public.categories.code is 'Prefijo de 3 letras usado en las referencias (IL-FRN-001)';

-- ---------------------------------------------------------------------------
-- Productos
-- ---------------------------------------------------------------------------
create table public.products (
  id             uuid primary key default gen_random_uuid(),
  sku            text not null unique check (sku ~ '^IL-[A-Z]{3}-[0-9]{3}$'),
  name           text not null check (char_length(name) between 3 and 120),
  description    text not null default '',
  brand          text not null,
  category_id    uuid not null references public.categories (id) on delete restrict,
  price          numeric(12, 2) not null check (price >= 0),
  stock          integer not null default 0 check (stock >= 0),
  min_stock      integer not null default 5 check (min_stock >= 0),
  compatibility  text[] not null default '{}',
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

comment on column public.products.stock is 'Solo se modifica mediante public.adjust_stock()';
comment on column public.products.min_stock is 'Umbral de alerta de stock bajo';

create index products_category_id_idx on public.products (category_id);

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Movimientos de stock (registro de auditoría, solo inserción)
-- ---------------------------------------------------------------------------
create table public.stock_movements (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references public.products (id) on delete cascade,
  type          public.stock_movement_type not null,
  quantity      integer not null check (quantity > 0),
  stock_before  integer not null check (stock_before >= 0),
  stock_after   integer not null check (stock_after >= 0),
  reason        text not null check (char_length(reason) between 3 and 200),
  created_at    timestamptz not null default now()
);

comment on column public.stock_movements.quantity is
  'Unidades que cambiaron (siempre positivo). El sentido lo dan type, stock_before y stock_after';

create index stock_movements_product_created_idx
  on public.stock_movements (product_id, created_at desc);
create index stock_movements_created_idx on public.stock_movements (created_at desc);

-- ---------------------------------------------------------------------------
-- Registro de conversaciones con el asistente
-- ---------------------------------------------------------------------------
create table public.assistant_logs (
  id          uuid primary key default gen_random_uuid(),
  question    text not null,
  answer      text not null,
  tool_calls  jsonb not null default '[]'::jsonb,
  model       text not null,
  latency_ms  integer not null check (latency_ms >= 0),
  created_at  timestamptz not null default now()
);

create index assistant_logs_created_idx on public.assistant_logs (created_at desc);

-- ---------------------------------------------------------------------------
-- Ajuste de stock atómico
-- ---------------------------------------------------------------------------
-- entrada: suma p_quantity        salida: resta p_quantity
-- ajuste:  fija el stock en p_quantity (resultado de un conteo físico)
--
-- Errores (SQLSTATE propios, el backend los traduce a HTTP):
--   P0002  producto no encontrado          → 404
--   P0001  stock insuficiente / sin cambio → 409
create or replace function public.adjust_stock(
  p_product_id uuid,
  p_type       public.stock_movement_type,
  p_quantity   integer,
  p_reason     text
)
returns public.stock_movements
language plpgsql
set search_path = ''
as $$
declare
  v_before   integer;
  v_after    integer;
  v_movement public.stock_movements;
begin
  if p_quantity is null or p_quantity < 0 or (p_type <> 'ajuste' and p_quantity = 0) then
    raise exception 'Cantidad inválida: %', p_quantity using errcode = '22023';
  end if;

  -- Bloquea la fila: dos salidas simultáneas no pueden dejar stock negativo
  select stock into v_before
  from public.products
  where id = p_product_id
  for update;

  if not found then
    raise exception 'Producto % no encontrado', p_product_id using errcode = 'P0002';
  end if;

  v_after := case p_type
    when 'entrada' then v_before + p_quantity
    when 'salida'  then v_before - p_quantity
    when 'ajuste'  then p_quantity
  end;

  if v_after < 0 then
    raise exception 'Stock insuficiente: disponible %, solicitado %', v_before, p_quantity
      using errcode = 'P0001';
  end if;

  if v_after = v_before then
    raise exception 'El ajuste no cambia el stock (ya es %)', v_before using errcode = 'P0001';
  end if;

  update public.products set stock = v_after where id = p_product_id;

  insert into public.stock_movements (product_id, type, quantity, stock_before, stock_after, reason)
  values (
    p_product_id,
    p_type,
    abs(v_after - v_before),
    v_before,
    v_after,
    trim(p_reason)
  )
  returning * into v_movement;

  return v_movement;
end;
$$;

-- Solo el backend (service_role) puede ajustar stock
revoke execute on function public.adjust_stock(uuid, public.stock_movement_type, integer, text)
  from public, anon, authenticated;
grant execute on function public.adjust_stock(uuid, public.stock_movement_type, integer, text)
  to service_role;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.categories      enable row level security;
alter table public.products        enable row level security;
alter table public.stock_movements enable row level security;
alter table public.assistant_logs  enable row level security;

-- Catálogo: lectura pública
create policy "Catálogo público: leer categorías"
  on public.categories for select to anon, authenticated using (true);

create policy "Catálogo público: leer productos"
  on public.products for select to anon, authenticated using (true);

-- stock_movements y assistant_logs: sin políticas → solo service_role
-- (que omite RLS) puede leer o escribir.
