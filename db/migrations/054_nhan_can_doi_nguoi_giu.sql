-- 054_nhan_can_doi_nguoi_giu.sql · Nhận căn và đổi người giữ (hàng 18d, hồ sơ nhan-can-va-doi-nguoi-giu; số do giám sát
-- cấp 18/12: 050, 051 của MacBook, 052, 053 của NT-K).
-- Đầu chủ nhận cho chính mình một căn đang mở chưa ai giữ (app.claim_listing); Trưởng nhóm đổi người giữ một căn đang mở
-- sang một Đầu chủ đang làm hay về «Chưa ai giữ» (app.change_list_agent, Hỏi-1). Hai hàm theo năm điều của giám sát như
-- app.remove_listing (044): sàn lấy từ phiên, search_path cố định và tên bảng đủ schema, chỉ vai API gọi được, gọi chéo
-- sàn không đổi gì, không SQL động. Thứ tự khoá: dòng thành viên (for share) rồi dòng căn (for update), như bàn giao 18a.
-- Trigger listing_keeper_guard từ chối vai API sửa thẳng hai cột người giữ: hôm nay vai ấy có update trên cả bảng (013).
-- Chủ bảng và vai danh tính (hai hàm mới, bàn giao và hoàn tác 18a) vẫn qua — chặn đúng vai API, không chặn rộng như 044
-- (lý do ở design.md, mục «Chặn sửa thẳng»). Lịch sử của căn nhận một loại việc mới, KeeperChanged (Hỏi-3).

-- 1. Loại việc mới của Lịch sử của căn.
alter table listing_events drop constraint if exists listing_events_kind_check;
alter table listing_events add constraint listing_events_kind_check
  check (kind in ('Created', 'PriceChanged', 'StatusChanged', 'DetailsChanged', 'OwnerConfirmed', 'KeeperChanged'));

-- 2. Hai dòng của bảng quyền (Cổng Phạm vi 18/12): Đầu chủ nhận cho chính mình, Trưởng nhóm đổi toàn sàn.
insert into app.permissions (action, role, scope) values
  ('claimListing', 'ListAgent', 'own'),
  ('changeListAgent', 'TeamLead', 'company')
on conflict do nothing;

-- 3. Nhận căn. Mã: ok · taken (kèm tên người giữ) · closed (Đã bán, Ngừng hẳn — Hỏi-6) · not-found · forbidden.
create or replace function app.claim_listing(p_id uuid)
  returns table (code text, keeper_name text)
  language plpgsql volatile security definer
  set search_path = pg_catalog, pg_temp
as $$
#variable_conflict use_column
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_scope   text := app.allowed('claimListing');
  v_member  public.company_members;
  v_status  text;
  v_keeper  uuid;
  v_name    text;
begin
  if v_company is null or v_user is null or v_scope is null then
    return query select 'forbidden'::text, null::text;
    return;
  end if;
  select * into v_member from public.company_members m
   where m.company_id = v_company and m.user_id = v_user
     for share;
  if not found or v_member.locked_at is not null or not ('ListAgent' = any (v_member.roles)) then
    return query select 'forbidden'::text, null::text;
    return;
  end if;
  select l.standard_status, l.list_agent_user_id into v_status, v_keeper
    from public.listings l
   where l.id = p_id and l.company_id = v_company and l.removed_at is null
     for update;
  if not found then
    return query select 'not-found'::text, null::text;
    return;
  end if;
  -- Tên người giữ đọc ở dòng thành viên: vai chủ hàm không được đọc cột tên trên listings (039, 044 chỉ cấp vài cột).
  select m.name into v_name from public.company_members m
   where m.company_id = v_company and m.user_id = v_keeper;
  if v_keeper is not null then
    return query select 'taken'::text, v_name;
    return;
  end if;
  if v_status in ('Closed', 'Withdrawn') then
    return query select 'closed'::text, null::text;
    return;
  end if;
  update public.listings l
     set list_agent_user_id = v_user, list_agent_full_name = v_member.name, version = l.version + 1,
         updated_at = now()
   where l.id = p_id and l.company_id = v_company;
  return query select 'ok'::text, v_member.name;
end $$;

-- 4. Đổi người giữ. p_from là người giữ người bấm đang thấy; p_to rỗng là «Chưa ai giữ». Mã: ok · changed (kèm tên người
-- giữ hiện tại) · closed · not-found · forbidden · recipient-locked · recipient-not-list-agent · not-member (cùng tên mã
-- với bàn giao 18a). Chọn đúng người đang giữ: ok, không ghi gì, version giữ nguyên.
create or replace function app.change_list_agent(p_id uuid, p_from uuid, p_to uuid)
  returns table (code text, keeper_name text)
  language plpgsql volatile security definer
  set search_path = pg_catalog, pg_temp
as $$
#variable_conflict use_column
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_to      public.company_members;
  v_status  text;
  v_keeper  uuid;
  v_name    text;
begin
  if v_company is null or v_user is null or app.allowed('changeListAgent') is distinct from 'company' then
    return query select 'forbidden'::text, null::text;
    return;
  end if;
  if p_to is not null then
    select * into v_to from public.company_members m
     where m.company_id = v_company and m.user_id = p_to
       for share;
    if not found then
      return query select 'not-member'::text, null::text;
      return;
    end if;
    if v_to.locked_at is not null then
      return query select 'recipient-locked'::text, null::text;
      return;
    end if;
    if not ('ListAgent' = any (v_to.roles)) then
      return query select 'recipient-not-list-agent'::text, null::text;
      return;
    end if;
  end if;
  select l.standard_status, l.list_agent_user_id into v_status, v_keeper
    from public.listings l
   where l.id = p_id and l.company_id = v_company and l.removed_at is null
     for update;
  if not found then
    return query select 'not-found'::text, null::text;
    return;
  end if;
  -- Tên người giữ đọc ở dòng thành viên: vai chủ hàm không được đọc cột tên trên listings (039, 044 chỉ cấp vài cột).
  select m.name into v_name from public.company_members m
   where m.company_id = v_company and m.user_id = v_keeper;
  if v_status in ('Closed', 'Withdrawn') then
    return query select 'closed'::text, null::text;
    return;
  end if;
  if v_keeper is distinct from p_from then
    return query select 'changed'::text, v_name;
    return;
  end if;
  if v_keeper is not distinct from p_to then
    return query select 'ok'::text, v_name;
    return;
  end if;
  update public.listings l
     set list_agent_user_id = p_to, list_agent_full_name = v_to.name, version = l.version + 1, updated_at = now()
   where l.id = p_id and l.company_id = v_company;
  return query select 'ok'::text, v_to.name;
end $$;

grant create on schema app to quy_hang_identity;
alter function app.claim_listing(uuid) owner to quy_hang_identity;
alter function app.change_list_agent(uuid, uuid, uuid) owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.claim_listing(uuid) from public;
revoke all on function app.change_list_agent(uuid, uuid, uuid) from public;
grant execute on function app.claim_listing(uuid) to quy_hang_app;
grant execute on function app.change_list_agent(uuid, uuid, uuid) to quy_hang_app;

-- 5. Chặn vai API sửa thẳng người giữ. Hai hàm trên và bàn giao 18a chạy dưới chủ hàm (vai danh tính) nên vẫn qua; thêm
-- căn và nạp tệp là insert, không đụng trigger này.
create or replace function app.listing_keeper_guard() returns trigger language plpgsql as $f$
begin
  if current_user = 'quy_hang_app'
     and (new.list_agent_user_id is distinct from old.list_agent_user_id
          or new.list_agent_full_name is distinct from old.list_agent_full_name) then
    raise exception 'listings: only app.claim_listing and app.change_list_agent change who keeps a listing'
      using errcode = '42501';
  end if;
  return new;
end $f$;
revoke all on function app.listing_keeper_guard() from public;
drop trigger if exists listing_keeper_guard on listings;
create trigger listing_keeper_guard before update of list_agent_user_id, list_agent_full_name on listings
  for each row execute function app.listing_keeper_guard();
