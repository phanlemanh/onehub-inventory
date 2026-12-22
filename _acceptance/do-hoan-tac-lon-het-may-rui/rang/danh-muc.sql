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
  select 'bang|' || ten || '|' || relkind::text || '|chu ' || pg_get_userbyid(relowner)
         || '|bat luat ' || relrowsecurity || '|ep luat ' || relforcerowsecurity
         || '|' || coalesce(array_to_string(reloptions, ','), '') || '|' || relreplident::text as dong from t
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
  select 'ham|' || p.oid::regprocedure || '|' || md5(pg_get_functiondef(p.oid)) || '|dac quyen ' || p.prosecdef || '|chu '
         || pg_get_userbyid(p.proowner)
    from pg_proc p join n on n.oid = p.pronamespace where p.prokind in ('f', 'p', 'w')
  union all
  select 'quyen ham|' || p.oid::regprocedure || '|' || v.rolname || '|' || x.privilege_type
    from pg_proc p join n on n.oid = p.pronamespace,
         aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x join vai v on v.oid = x.grantee
  union all
  select 'trigger|' || t.ten || '|' || g.tgname || '|' || g.tgenabled::text || '|' || pg_get_triggerdef(g.oid)
    from t join pg_trigger g on g.tgrelid = t.oid where not g.tgisinternal
  union all
  select 'chi muc|' || i.schemaname || '.' || i.tablename || '|' || i.indexdef from pg_indexes i join n on n.nspname = i.schemaname
  union all
  select 'dang xem|' || t.ten || '|' || md5(pg_get_viewdef(t.oid)) from t where t.relkind in ('v', 'm')
  union all
  select 'schema|' || s.nspname || '|chu ' || pg_get_userbyid(s.nspowner) || '|' || v.rolname || '|' || x.privilege_type
    from pg_namespace s join n on n.oid = s.oid,
         aclexplode(coalesce(s.nspacl, acldefault('n', s.nspowner))) x join vai v on v.oid = x.grantee
  union all
  select 'quyen mac dinh|' || pg_get_userbyid(d.defaclrole) || '|' || coalesce(d.defaclnamespace::regnamespace::text, '')
         || '|' || d.defaclobjtype::text || '|' || v.rolname || '|' || x.privilege_type
    from pg_default_acl d, aclexplode(d.defaclacl) x join vai v on v.oid = x.grantee
  union all
  select 'vai|' || rolname || '|' || concat_ws(' ', rolsuper, rolinherit, rolcreaterole, rolcreatedb, rolcanlogin, rolreplication, rolbypassrls)
    from pg_roles
  union all
  select 'thanh vien vai|' || pg_get_userbyid(roleid) || '|' || pg_get_userbyid(member) || '|'
         || concat_ws(' ', admin_option, inherit_option, set_option) from pg_auth_members
  union all
  select 'kieu|' || n.nspname || '.' || y.typname || '|' || y.typtype::text || '|' || coalesce(format_type(y.typbasetype, y.typtypmod), '')
         || '|' || coalesce((select string_agg(e.enumlabel, ',' order by e.enumsortorder) from pg_enum e where e.enumtypid = y.oid), '')
    from pg_type y join n on n.oid = y.typnamespace where y.typtype in ('e', 'd', 'r')
  union all
  select 'phan mo rong|' || extname || '|' || extversion from pg_extension
) x order by dong collate "C";
