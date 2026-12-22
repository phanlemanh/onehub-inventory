-- Generator of db/migrations/063_hoi_quyen_mot_lan_moi_luat.sql (row doc-moc-nhac-nhanh-e10-cua, Task 2).
-- Run once on a database whose migrations stop at 062; it prints one `alter policy` for each rule whose qual or with_check
-- still calls app.allowed bare, with every bare call wrapped in a scalar sub-select. alter policy keeps the rule's kind
-- (RESTRICTIVE), roles and command; only the expressions that held a bare call are rewritten.
--   psql -Atf _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/sinh-063.sql <database at 062>
with bare as (
  select schemaname, tablename, policyname, qual, with_check,
         '(?<!SELECT )app\.allowed\(''(\w+)''::text\)' as re
    from pg_policies
   where coalesce(qual, '') || coalesce(with_check, '') ~ '(?<!SELECT )app\.allowed\('
)
select format(
         E'alter policy %I on %I.%I%s%s;',
         policyname, schemaname, tablename,
         case when qual ~ re
              then E'\n  using (' || regexp_replace(qual, re, '( SELECT app.allowed(''\1''::text) AS allowed)', 'g') || ')'
              else '' end,
         case when with_check ~ re
              then E'\n  with check (' || regexp_replace(with_check, re, '( SELECT app.allowed(''\1''::text) AS allowed)', 'g') || ')'
              else '' end)
  from bare
 order by tablename, policyname;
