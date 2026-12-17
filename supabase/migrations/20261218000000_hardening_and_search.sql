-- =============================================================================
-- InduLav · Endurecimiento de la base de datos y búsqueda sin tildes
-- =============================================================================
-- Cambios:
--   1. Búsqueda: columna generada `products.search_text` (minúsculas, sin tildes)
--      con índice trigram. "valvula" encuentra "Válvula".
--   2. Auditoría real: stock_movements es de solo inserción (trigger) y un
--      producto con historial no se puede borrar (antes se borraba en cascada).
--   3. Integridad: cada movimiento debe cuadrar (antes/después/cantidad/tipo).
--   4. El stock solo cambia desde adjust_stock(): un UPDATE directo se rechaza.
--   5. Permisos mínimos para los roles públicos (defensa en profundidad sobre RLS).
-- Es idempotente: se puede ejecutar más de una vez.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Búsqueda sin tildes
-- ---------------------------------------------------------------------------
create extension if not exists unaccent with schema extensions;
create extension if not exists pg_trgm  with schema extensions;

-- unaccent() no es IMMUTABLE; este envoltorio lo declara así (el diccionario
-- no cambia) para poder usarlo en una columna generada.
create or replace function public.immutable_unaccent(p_text text)
returns text
language sql
immutable
parallel safe
strict
set search_path = ''
as $$
  select extensions.unaccent('extensions.unaccent'::regdictionary, p_text)
$$;

alter table public.products
  add column if not exists search_text text
  generated always as (
    lower(public.immutable_unaccent(sku || ' ' || name || ' ' || brand || ' ' || description))
  ) stored;

create index if not exists products_search_trgm_idx
  on public.products using gin (search_text extensions.gin_trgm_ops);

-- ---------------------------------------------------------------------------
-- 2. Auditoría de solo inserción
-- ---------------------------------------------------------------------------
create or replace function public.forbid_movement_changes()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'stock_movements es un registro de auditoría: no admite % de filas', lower(tg_op)
    using errcode = '42501';
end;
$$;

drop trigger if exists stock_movements_append_only on public.stock_movements;
create trigger stock_movements_append_only
  before update or delete on public.stock_movements
  for each row execute function public.forbid_movement_changes();

drop trigger if exists stock_movements_no_truncate on public.stock_movements;
create trigger stock_movements_no_truncate
  before truncate on public.stock_movements
  for each statement execute function public.forbid_movement_changes();

-- Un producto con historial no se borra (antes: on delete cascade perdía la auditoría)
alter table public.stock_movements
  drop constraint if exists stock_movements_product_id_fkey;
alter table public.stock_movements
  add constraint stock_movements_product_id_fkey
  foreign key (product_id) references public.products (id) on delete restrict;

-- ---------------------------------------------------------------------------
-- 3. Cada movimiento debe cuadrar
-- ---------------------------------------------------------------------------
alter table public.stock_movements
  drop constraint if exists stock_movements_math_check;
alter table public.stock_movements
  add constraint stock_movements_math_check check (
    (type = 'entrada' and stock_after = stock_before + quantity)
    or (type = 'salida' and stock_after = stock_before - quantity)
    or (type = 'ajuste' and quantity = abs(stock_after - stock_before))
  );

-- ---------------------------------------------------------------------------
-- 4. El stock solo cambia desde adjust_stock()
-- ---------------------------------------------------------------------------
create or replace function public.guard_stock_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.stock is distinct from old.stock
     and coalesce(current_setting('app.adjusting_stock', true), '') <> 'on' then
    raise exception 'El stock solo se modifica con adjust_stock()' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists products_guard_stock on public.products;
create trigger products_guard_stock
  before update of stock on public.products
  for each row execute function public.guard_stock_update();

-- adjust_stock(): igual que antes, más la marca de sesión que autoriza el cambio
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

  -- Autoriza el cambio solo dentro de esta transacción
  perform set_config('app.adjusting_stock', 'on', true);
  update public.products set stock = v_after where id = p_product_id;

  insert into public.stock_movements (product_id, type, quantity, stock_before, stock_after, reason)
  values (p_product_id, p_type, abs(v_after - v_before), v_before, v_after, trim(p_reason))
  returning * into v_movement;

  return v_movement;
end;
$$;

revoke execute on function public.adjust_stock(uuid, public.stock_movement_type, integer, text)
  from public, anon, authenticated;
grant execute on function public.adjust_stock(uuid, public.stock_movement_type, integer, text)
  to service_role;

-- ---------------------------------------------------------------------------
-- 5. Permisos mínimos para los roles públicos
-- ---------------------------------------------------------------------------
-- RLS ya los bloquea; esto elimina además el privilegio de tabla.
revoke all on public.stock_movements, public.assistant_logs from anon, authenticated;
revoke insert, update, delete, truncate on public.categories, public.products
  from anon, authenticated;
