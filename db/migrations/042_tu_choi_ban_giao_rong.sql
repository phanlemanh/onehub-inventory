-- Hàng 18a (khoa-nguoi-ban-giao), lượt chấm 2: bàn giao một người không còn giữ căn hay khách nào bị từ chối và không
-- ghi gì (quyết định 0081). Trước đây hộp bàn giao đã cũ vẫn nhận «ok» và ghi một lần bàn giao rỗng; lần rỗng ấy đứng
-- trước lần thật, nên «Hoàn tác» trả nhầm lần rỗng. Hàm giữ nguyên mọi phần khác của 039.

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
  if app.allowed('handOverMember') is distinct from 'company' then
    return query select 'forbidden'::text, null::uuid, 0, 0;
    return;
  end if;
  perform pg_advisory_xact_lock(hashtext('thanh-vien:' || v_company::text));
  if app.allowed('handOverMember') is distinct from 'company' then
    return query select 'forbidden'::text, null::uuid, 0, 0;
    return;
  end if;
  select * into v_from from public.company_members m
   where m.company_id = v_company and m.user_id = p_from for update;
  if not found then
    return query select 'not-member'::text, null::uuid, 0, 0;
    return;
  end if;
  if v_from.locked_at is null then
    return query select 'not-locked'::text, null::uuid, 0, 0;
    return;
  end if;
  select count(*) into v_listings from public.listings l
   where l.company_id = v_company and l.list_agent_user_id = p_from;
  select count(*) into v_contacts from public.contacts c
   where c.company_id = v_company and c.owner_member = p_from and c.removed_at is null and c.merged_into is null;

  -- Không còn căn hay khách nào: hộp bàn giao đã cũ (người khác vừa bàn giao). Không ghi gì, để lần bàn giao thật
  -- vẫn là lần «Hoàn tác» trả lại.
  if v_listings = 0 and v_contacts = 0 then
    return query select 'nothing-to-hand-over'::text, null::uuid, 0, 0;
    return;
  end if;

  if p_listings_to is not null or v_listings > 0 then
    select * into v_lto from public.company_members m where m.company_id = v_company and m.user_id = p_listings_to;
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
    select * into v_cto from public.company_members m where m.company_id = v_company and m.user_id = p_contacts_to;
    if not found then
      return query select 'not-member'::text, null::uuid, 0, 0;
      return;
    end if;
    if v_cto.locked_at is not null then
      return query select 'recipient-locked'::text, null::uuid, 0, 0;
      return;
    end if;
  end if;

  -- Một câu: chuyển, đếm đúng các dòng đã chuyển, rồi ghi lần bàn giao và từng dòng của nó. Căn hay khách gán cho người
  -- cũ sau lần đếm ở trên mà loại ấy chưa có người nhận thì ở lại với người cũ, không bị đặt người giữ trống.
  with ml as (
    update public.listings l
       set list_agent_user_id = v_lto.user_id, list_agent_full_name = v_lto.name, version = l.version + 1,
           updated_at = now()
     where l.company_id = v_company and l.list_agent_user_id = p_from and v_lto.user_id is not null
    returning l.id),
  mc as (
    update public.contacts c
       set owner_member = v_cto.user_id, version = c.version + 1
     where c.company_id = v_company and c.owner_member = p_from and c.removed_at is null and c.merged_into is null
       and v_cto.user_id is not null
    returning c.id),
  h as (
    insert into public.member_handovers (company_id, from_user, listings_to, contacts_to, listings_count,
                                         contacts_count, by_user)
    select v_company, p_from, case when n.l > 0 then v_lto.user_id end, case when n.c > 0 then v_cto.user_id end,
           n.l, n.c, v_caller
      from (select (select count(*)::integer from ml) as l, (select count(*)::integer from mc) as c) n
     where n.l > 0 or n.c > 0
    returning id, listings_count, contacts_count),
  il as (
    insert into public.member_handover_items (company_id, handover_id, listing_id)
    select v_company, h.id, ml.id from h, ml),
  ic as (
    insert into public.member_handover_items (company_id, handover_id, contact_id)
    select v_company, h.id, mc.id from h, mc)
  select h.id, h.listings_count, h.contacts_count into v_id, v_listings, v_contacts from h;

  -- Các dòng đổi người giữ giữa lần đếm và lần chuyển: không dòng nào chuyển thì không có lần bàn giao nào.
  if v_id is null then
    return query select 'nothing-to-hand-over'::text, null::uuid, 0, 0;
    return;
  end if;
  return query select 'ok'::text, v_id, v_listings, v_contacts;
end $$;
