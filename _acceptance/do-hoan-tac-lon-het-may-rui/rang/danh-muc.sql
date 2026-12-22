-- Everything migration 071 must leave alone, one line per object, plus the indexes (E5). Read as the owner.
\t on
\a
with n as (
  select oid, nspname from pg_namespace
   where nspname not in ('pg_catalog', 'information_schema') and nspname not like 'pg\_%'
), t as (
  select c.*, n.nspname || '.' || c.relname as ten from pg_class c join n on n.oid = c.relnamespace
   where c.relkind in ('r', 'p', 'v', 'm', 'S', 'f')
), vai as (
  select oid, rolname from pg_roles union all select 0, 'PUBLIC'
)
select replace(dong, E'\n', ' ') from (
  select 'bang|' || ten || '|' || relkind || '|chu ' || pg_get_userbyid(relowner)
         || '|bat luat ' || relrowsecurity || '|ep luat ' || relforcerowsecurity as dong from t
  union all
  select 'cot|' || t.ten || '|' || a.attname || '|' || format_type(a.atttypid, a.atttypmod) || '|not null '
         || a.attnotnull || '|' || coalesce(pg_get_expr(d.adbin, d.adrelid), '')
    from t join pg_attribute a on a.attrelid = t.oid and a.attnum > 0 and not a.attisdropped
    left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
  union all
  select 'rang buoc|' || t.ten || '|' || k.conname || '|' || pg_get_constraintdef(k.oid)
    from t join pg_constraint k on k.conrelid = t.oid
  union all
  select 'luat|' || schemaname || '.' || tablename || '|' || policyname || '|' || permissive || '|' || cmd || '|'
         || array_to_string(roles, ',') || '|' || coalesce(qual, '') || '|' || coalesce(with_check, '') from pg_policies
  union all
  select 'quyen bang|' || t.ten || '|' || v.rolname || '|' || x.privilege_type || '|' || x.is_grantable
    from t, aclexplode(coalesce(t.relacl, acldefault('r', t.relowner))) x join vai v on v.oid = x.grantee
  union all
  select 'quyen cot|' || t.ten || '|' || a.attname || '|' || v.rolname || '|' || x.privilege_type
    from t join pg_attribute a on a.attrelid = t.oid, aclexplode(a.attacl) x join vai v on v.oid = x.grantee
  union all
  select 'ham|' || p.oid::regprocedure || '|' || md5(p.prosrc) || '|dac quyen ' || p.prosecdef || '|chu '
         || pg_get_userbyid(p.proowner) || '|' || coalesce(array_to_string(p.proconfig, ','), '')
    from pg_proc p join n on n.oid = p.pronamespace
  union all
  select 'quyen ham|' || p.oid::regprocedure || '|' || v.rolname || '|' || x.privilege_type
    from pg_proc p join n on n.oid = p.pronamespace,
         aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x join vai v on v.oid = x.grantee
  union all
  select 'trigger|' || t.ten || '|' || g.tgname || '|' || g.tgenabled || '|' || pg_get_triggerdef(g.oid)
    from t join pg_trigger g on g.tgrelid = t.oid where not g.tgisinternal
  union all
  select 'chi muc|' || i.schemaname || '.' || i.tablename || '|' || i.indexdef from pg_indexes i join n on n.nspname = i.schemaname
) x order by dong collate "C";
