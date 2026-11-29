-- 022_lich_su_tin_rao.sql · Lịch sử của căn (hàng 3c, hồ sơ lich-su-cua-can; quyết định 0057): sổ chỉ thêm
-- `listing_events`, mỗi dòng là một việc người làm trên một lần chào — tạo, đổi giá, đổi trạng thái, đổi thông tin, xác
-- nhận với chủ nhà — kèm vai của người làm lúc ấy và lúc làm, không tên, không số điện thoại. Mã ứng dụng ghi việc trong
-- cùng giao dịch với thay đổi (src/modules/listings/record-events.ts); bảng `listings` vẫn là nguồn giá trị và tệp này
-- không thêm cột, trigger hay luật nào trên nó (ranh giới với hàng 19b). Có company_id, luật theo dòng ép buộc (SP-1).
-- Không ai sửa được một việc, kể cả chủ bảng; việc chỉ mất theo lần chào của nó (hoàn tác lần nhập xoá lần chào).
create table listing_events (
  id            uuid primary key default gen_random_uuid(),
  company_id    uuid not null references companies (id),
  listing_id    uuid not null,
  -- Thứ tự ghi trong toàn sàn: tách hai việc cùng một lúc.
  seq           bigint generated always as identity,
  kind          text not null
                  check (kind in ('Created', 'PriceChanged', 'StatusChanged', 'DetailsChanged', 'OwnerConfirmed')),
  change        jsonb not null default '{}'::jsonb check (jsonb_typeof(change) = 'object'),
  -- Người làm: không khoá ngoài tới thành viên, vì việc còn lại khi người ấy rời sàn; luật thêm buộc đúng người đang làm.
  actor_user_id uuid not null,
  actor_roles   text[] not null
                  check (actor_roles <@ array['ListAgent', 'BuyerAgent', 'TeamLead', 'CompanyAdmin']::text[]),
  occurred_at   timestamptz not null default now(),
  constraint listing_events_listing foreign key (listing_id, company_id)
    references listings (id, company_id) on delete cascade
);
create index listing_events_listing_idx on listing_events (listing_id, occurred_at desc, seq desc);
create index listing_events_company_idx on listing_events (company_id);

-- Chỉ thêm: từ chối sửa luôn luôn; từ chối xoá trừ khi đến từ xoá dây chuyền của lần chào (khi ấy trigger này chạy lồng
-- trong trigger khoá ngoài, độ sâu > 1); từ chối xoá sạch bảng. Chạy bằng quyền người gọi, chủ bảng cũng bị chặn.
create function app.listing_events_append_only() returns trigger language plpgsql as $f$
begin
  if tg_op = 'DELETE' and pg_trigger_depth() > 1 then
    return old;
  end if;
  raise exception 'listing_events_append_only: % is refused', lower(tg_op) using errcode = '42501';
end $f$;
revoke all on function app.listing_events_append_only() from public;
create trigger listing_events_append_only before update or delete on listing_events
  for each row execute function app.listing_events_append_only();
create trigger listing_events_no_truncate before truncate on listing_events
  for each statement execute function app.listing_events_append_only();

-- Luật theo sàn, như mọi bảng của sàn.
alter table listing_events enable row level security;
alter table listing_events force row level security;
create policy listing_events_read on listing_events for select
  using (company_id = app.current_company_id());
create policy listing_events_insert on listing_events for insert
  with check (company_id = app.current_company_id());
-- Luật thu hẹp: đọc cần viewListings như chính lần chào; thêm chỉ dưới mã người đang làm, và chỉ người sửa được hay tạo
-- được lần chào (updateListing, createListing) mới ghi việc.
create policy listing_events_read_by_permission on listing_events as restrictive for select
  using (app.allowed('viewListings') = 'company');
create policy listing_events_insert_by_permission on listing_events as restrictive for insert
  with check (actor_user_id::text = current_setting('app.user_id', true)
              and (app.allowed('updateListing') is not null or app.allowed('createListing') is not null));

-- Vai ứng dụng: đọc và thêm, không sửa, không xoá.
revoke all on listing_events from public;
grant select, insert on listing_events to quy_hang_app;
