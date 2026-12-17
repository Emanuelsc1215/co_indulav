-- Verificación de seguridad de la base de datos. Ejecutar en el SQL Editor de Supabase
-- DESPUÉS de las migraciones. Cada consulta debe devolver lo que dice su comentario.

-- 1) RLS activado en todas las tablas públicas → todas deben decir true
select tablename, rowsecurity as rls_activado
from pg_tables
where schemaname = 'public' and tablename in ('categories', 'products', 'stock_movements', 'assistant_logs')
order by 1;

-- 2) Políticas existentes → solo SELECT sobre categories y products para anon/authenticated;
--    stock_movements y assistant_logs no deben tener ninguna política
select tablename, policyname, roles, cmd
from pg_policies
where schemaname = 'public'
order by 1, 2;

-- 3) Privilegios de los roles públicos → anon/authenticated solo deben tener SELECT en
--    categories y products, y nada en stock_movements ni assistant_logs
select grantee, table_name, string_agg(privilege_type, ', ' order by privilege_type) as privilegios
from information_schema.role_table_grants
where table_schema = 'public' and grantee in ('anon', 'authenticated')
group by 1, 2
order by 2, 1;

-- 4) adjust_stock solo ejecutable por service_role → no debe aparecer anon ni authenticated
select grantee, privilege_type
from information_schema.routine_privileges
where routine_schema = 'public' and routine_name = 'adjust_stock'
order by 1;

-- 5) Triggers de protección → debe listar stock_movements_append_only y products_guard_stock
select event_object_table as tabla, trigger_name, event_manipulation as evento
from information_schema.triggers
where trigger_schema = 'public'
order by 1, 2;
