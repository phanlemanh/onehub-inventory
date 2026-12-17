-- Break of row 18e (xoa-du-lieu-khong-sot, migration 049): app.removed_contacts_for_phone without its company condition,
-- so B's team lead finds A's removed contacts by a number. The isolation suite must say `HỎNG lien-he-da-go-moi`. The
-- function keeps its owner (create or replace). Run by db/scripts/cach-ly.sh on its own scratch database.
create or replace function app.removed_contacts_for_phone(phone text) returns setof uuid
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
declare v_company uuid := app.current_company_id();
begin
  if v_company is null or app.allowed('eraseContactPersonalData') is distinct from 'company' then
    raise exception 'removed_contacts_for_phone: eraseContactPersonalData does not allow this' using errcode = '42501';
  end if;
  if phone is null or phone !~ '^[0-9]{10}$' then
    return;
  end if;
  return query
    select c.id from public.contacts c
     where c.removed_at is not null and c.erased_at is null and c.merged_into is null
       and phone = any (string_to_array(c.phones, ', '))
     order by c.removed_at desc, c.id;
end $$;
