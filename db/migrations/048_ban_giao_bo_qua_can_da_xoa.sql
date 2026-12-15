-- 048_ban_giao_bo_qua_can_da_xoa.sql · Bàn giao, hoàn tác bàn giao và danh sách bàn giao (hàng 18a) bỏ qua căn đã xoá
-- (hàng 18b, hồ sơ sua-go-xoa-du-lieu, lượt chấm 5; số do giám sát cấp, G 16/12: 046 và 047 của NT-G).
-- Từ 044 một căn đã xoá không đổi nữa: trigger listing_remove_guard từ chối mọi câu sửa, kể cả câu chạy dưới vai danh
-- tính. Ba hàm dưới đây chạy dưới vai ấy, vượt luật đọc listings_read_not_removed, và có từ trước cột removed_at; nên chỉ
-- một căn đã xoá là cả lần bàn giao của người giữ nó bị huỷ, hay cả lần hoàn tác khi người nhận xoá một căn vừa nhận.
-- Nay căn đã xoá ở lại với người giữ lúc xoá: bàn giao không chuyển và không đếm nó, hoàn tác ghi nó là giữ lại ('kept').
-- Liên hệ đã gỡ hay đã xoá vốn được bỏ qua. Mọi phần khác chép nguyên: hàm 1 từ 042, hàm 2 và 3 từ 039. Chủ hàm và quyền
-- gọi giữ như 038; vai danh tính đã đọc được cột removed_at từ 044.

-- 1. Bàn giao.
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
   where l.company_id = v_company and l.list_agent_user_id = p_from and l.removed_at is null;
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
     where l.company_id = v_company and l.list_agent_user_id = p_from and l.removed_at is null
       and v_lto.user_id is not null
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

-- 2. Hoàn tác bàn giao.
create or replace function app.member_hand_over_undo(p_handover uuid)
  returns table (status text, restored_listings integer, restored_contacts integer, kept integer)
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $$
#variable_conflict use_column
declare
  v_company  uuid := app.current_company_id();
  v_caller   uuid := identity.session_user_id();
  v_h        public.member_handovers;
  v_from     public.company_members;
  v_listings integer;
  v_contacts integer;
  v_total    integer;
begin
  if v_company is null then
    return query select 'forbidden'::text, 0, 0, 0;
    return;
  end if;
  if app.allowed('undoHandover') is distinct from 'company' then
    return query select 'forbidden'::text, 0, 0, 0;
    return;
  end if;
  perform pg_advisory_xact_lock(hashtext('thanh-vien:' || v_company::text));
  if app.allowed('undoHandover') is distinct from 'company' then
    return query select 'forbidden'::text, 0, 0, 0;
    return;
  end if;
  select * into v_h from public.member_handovers h where h.id = p_handover and h.company_id = v_company for update;
  if not found then
    return query select 'not-handed-over'::text, 0, 0, 0;
    return;
  end if;
  if v_h.undone_at is not null then
    return query select 'ok'::text, 0, 0, 0;
    return;
  end if;
  select * into v_from from public.company_members m where m.company_id = v_company and m.user_id = v_h.from_user;

  with back as (
    update public.listings l
       set list_agent_user_id = v_from.user_id, list_agent_full_name = v_from.name, version = l.version + 1,
           updated_at = now()
      from public.member_handover_items i
     where i.handover_id = v_h.id and i.listing_id = l.id and l.company_id = v_company
       and l.list_agent_user_id = v_h.listings_to and l.removed_at is null
    returning i.id)
  update public.member_handover_items i set undo_result = 'restored' from back where back.id = i.id;
  get diagnostics v_listings = row_count;

  with back as (
    update public.contacts c
       set owner_member = v_from.user_id, version = c.version + 1
      from public.member_handover_items i
     where i.handover_id = v_h.id and i.contact_id = c.id and c.company_id = v_company
       and c.owner_member = v_h.contacts_to and c.removed_at is null and c.merged_into is null
    returning i.id)
  update public.member_handover_items i set undo_result = 'restored' from back where back.id = i.id;
  get diagnostics v_contacts = row_count;

  update public.member_handover_items i set undo_result = 'kept'
   where i.handover_id = v_h.id and i.undo_result is null;
  get diagnostics v_total = row_count;

  update public.member_handovers h
     set undone_at = now(), undone_by = v_caller, restored_listings = v_listings, restored_contacts = v_contacts,
         kept = v_total
   where h.id = v_h.id;
  return query select 'ok'::text, v_listings, v_contacts, v_total;
end $$;

-- 3. Danh sách người đã khoá còn giữ căn hay khách.
create or replace function app.handover_list()
  returns table (user_id uuid, name text, listings integer, contacts integer, handover_id uuid,
                 handed_over_at timestamptz, listings_to_name text, contacts_to_name text, undone_at timestamptz)
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
#variable_conflict use_column
declare
  v_company uuid := app.current_company_id();
begin
  if v_company is null or app.allowed('listHandovers') is distinct from 'company' then
    return;
  end if;
  return query
    select * from (
      select m.user_id, m.name,
             (select count(*)::integer from public.listings l
               where l.company_id = v_company and l.list_agent_user_id = m.user_id
                 and l.removed_at is null) as listings,
             (select count(*)::integer from public.contacts c
               where c.company_id = v_company and c.owner_member = m.user_id and c.removed_at is null
                 and c.merged_into is null) as contacts,
             h.id as handover_id, h.at as handed_over_at, lt.name as listings_to_name, ct.name as contacts_to_name,
             h.undone_at
        from public.company_members m
        left join lateral (
          select x.* from public.member_handovers x
           where x.company_id = v_company and x.from_user = m.user_id and x.undone_at is null
           order by x.at desc limit 1) h on true
        left join public.company_members lt on lt.company_id = v_company and lt.user_id = h.listings_to
        left join public.company_members ct on ct.company_id = v_company and ct.user_id = h.contacts_to
       where m.company_id = v_company and m.locked_at is not null) r
     where r.listings > 0 or r.contacts > 0 or r.handover_id is not null
     order by r.name, r.user_id;
end $$;
