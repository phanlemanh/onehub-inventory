-- Bản phá của hàng 18a (tests/db/khoa-ban-giao.db.test.ts): app.member_hand_over không lọc theo sàn của phiên.
create or replace function app.member_hand_over(p_from uuid, p_listings_to uuid, p_contacts_to uuid)
  returns table (status text, handover_id uuid, listings integer, contacts integer)
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $$
#variable_conflict use_column
declare
  v_company  uuid := app.current_company_id();
  v_caller   uuid := identity.session_user_id();
  v_from     public.company_members;
  v_lto      public.company_members;
  v_cto      public.company_members;
  v_listings integer;
  v_contacts integer;
  v_id       uuid;
begin
  if v_company is null then
    return query select 'forbidden'::text, null::uuid, 0, 0;
    return;
  end if;
  perform pg_advisory_xact_lock(hashtext('thanh-vien:' || v_company::text));
  if app.allowed('handOverMember') is distinct from 'company' then
    return query select 'forbidden'::text, null::uuid, 0, 0;
    return;
  end if;
  select * into v_from from public.company_members m
   where m.user_id = p_from for update;
  if not found then
    return query select 'not-member'::text, null::uuid, 0, 0;
    return;
  end if;
  if v_from.locked_at is null then
    return query select 'not-locked'::text, null::uuid, 0, 0;
    return;
  end if;
  select count(*) into v_listings from public.listings l
   where l.list_agent_user_id = p_from;
  select count(*) into v_contacts from public.contacts c
   where c.owner_member = p_from and c.removed_at is null and c.merged_into is null;

  if p_listings_to is not null or v_listings > 0 then
    select * into v_lto from public.company_members m where m.company_id = v_from.company_id and m.user_id = p_listings_to;
    if not found then
      return query select (case when p_listings_to is null then 'recipient-not-list-agent' else 'not-member' end),
                          null::uuid, 0, 0;
      return;
    end if;
    if v_lto.locked_at is not null then
      return query select 'recipient-locked'::text, null::uuid, 0, 0;
      return;
    end if;
    if not ('ListAgent' = any (v_lto.roles)) then
      return query select 'recipient-not-list-agent'::text, null::uuid, 0, 0;
      return;
    end if;
  end if;
  if p_contacts_to is not null or v_contacts > 0 then
    select * into v_cto from public.company_members m where m.company_id = v_from.company_id and m.user_id = p_contacts_to;
    if not found then
      return query select 'not-member'::text, null::uuid, 0, 0;
      return;
    end if;
    if v_cto.locked_at is not null then
      return query select 'recipient-locked'::text, null::uuid, 0, 0;
      return;
    end if;
  end if;

  insert into public.member_handovers (company_id, from_user, listings_to, contacts_to, listings_count, contacts_count,
                                       by_user)
  values (v_from.company_id, p_from, case when v_listings > 0 then p_listings_to end,
          case when v_contacts > 0 then p_contacts_to end, v_listings, v_contacts, v_caller)
  returning id into v_id;

  with moved as (
    update public.listings l
       set list_agent_user_id = v_lto.user_id, list_agent_full_name = v_lto.name, version = l.version + 1,
           updated_at = now()
     where l.list_agent_user_id = p_from
    returning l.id)
  insert into public.member_handover_items (company_id, handover_id, listing_id)
  select v_from.company_id, v_id, moved.id from moved;

  with moved as (
    update public.contacts c
       set owner_member = v_cto.user_id, version = c.version + 1
     where c.owner_member = p_from and c.removed_at is null and c.merged_into is null
    returning c.id)
  insert into public.member_handover_items (company_id, handover_id, contact_id)
  select v_from.company_id, v_id, moved.id from moved;

  return query select 'ok'::text, v_id, v_listings, v_contacts;
end $$;
