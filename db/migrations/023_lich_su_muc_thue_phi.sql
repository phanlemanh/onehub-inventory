-- 023_lich_su_muc_thue_phi.sql · Giữ các mức thuế phí đã áp và lúc đặt giá của từng tin, để đổi mức không đổi Về tay của
-- giá đã đặt (hàng 19b, hồ sơ lich-su-muc-thue-phi; quyết định wiki/decisions/0058). Bảng mới chỉ thêm
-- `company_fee_schedule_versions`: mỗi lần Lưu làm đổi mức thêm một dòng mang trọn mức và lúc bắt đầu áp; mức đầu của mỗi
-- sàn là «từ trước» (lúc bắt đầu rỗng). Cột mới `listings.price_set_at`: lúc Giá chào hay Điều kiện phí đổi lần cuối, do
-- trigger đặt. Không thêm dòng bảng quyền: đọc theo readFeeSchedule, thêm theo setFeeSchedule.

-- Mức mặc định của lõi (`defaultFeeSchedule()` ở src/modules/company-config/fee-schedule.ts), chép sang SQL để chuyển đổi
-- và để bài «mặc định SQL bằng lõi» (tests/db/lich-su-muc-thue-phi.db.test.ts) so hai bản.
create function app.fee_schedule_default() returns jsonb language sql immutable as $f$
  select jsonb_build_array(
    jsonb_build_object('code', 'pit', 'kind', 'Law', 'rateBasisPoints', 200, 'included', true),
    jsonb_build_object('code', 'registration', 'kind', 'Law', 'rateBasisPoints', 50, 'included', true),
    jsonb_build_object('code', 'brokerage', 'kind', 'Own', 'rateBasisPoints', 100, 'included', true))
$f$;
revoke all on function app.fee_schedule_default() from public;

-- Mức đang áp của một sàn, ghép từ mặc định và các dòng sống của company_fee_items theo đúng luật của `viewOf`
-- (src/modules/company-config/fee-store.ts): hai khoản luật trước, rồi khoản riêng theo thứ tự; Phí môi giới chưa có dòng
-- thì là mặc định và đứng đầu; khoản đã bỏ không vào mức. `name` chỉ có khi dòng mang tên riêng.
create function app.fee_schedule_of(p_company uuid) returns jsonb language sql stable as $f$
  with d as (
    select e.value as item, e.ordinality as ord from jsonb_array_elements(app.fee_schedule_default()) with ordinality e
  ),
  live as (
    select * from company_fee_items where company_id = p_company and retired_at is null
  ),
  law as (
    select d.ord as k1, 0 as k2, 0::bigint as k3,
           jsonb_build_object('code', d.item->>'code', 'kind', 'Law',
                              'rateBasisPoints', (d.item->>'rateBasisPoints')::int,
                              'included', coalesce(l.included, (d.item->>'included')::boolean)) as item
      from d left join live l on l.code = d.item->>'code'
     where d.item->>'kind' = 'Law'
  ),
  own_default as (
    select 10 as k1, 0 as k2, 0::bigint as k3, d.item
      from d
     where d.item->>'kind' = 'Own' and not exists (select from live l where l.code = d.item->>'code')
  ),
  own_live as (
    select 10 as k1, l.position as k2, l.id as k3,
           jsonb_strip_nulls(jsonb_build_object('code', l.code, 'kind', 'Own', 'name', l.name,
                                                'rateBasisPoints', l.rate_bp, 'included', l.included)) as item
      from live l
     where l.kind = 'Own' and not l.removed
  )
  select coalesce(jsonb_agg(item order by k1, k2, k3), '[]'::jsonb)
    from (select * from law union all select * from own_default union all select * from own_live) x
$f$;
revoke all on function app.fee_schedule_of(uuid) from public;

-- Các mức đã áp: chỉ thêm. Lúc bắt đầu rỗng là «từ trước», mỗi sàn đúng một mức như vậy.
create table company_fee_schedule_versions (
  id              bigint generated always as identity primary key,
  company_id      uuid not null references companies (id),
  items           jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 7),
  valid_from      timestamptz,
  changed_by      uuid,
  changed_by_name text check (char_length(changed_by_name) between 1 and 120),
  constraint company_fee_schedule_versions_who check ((valid_from is null) = (changed_by is null)
                                                      and (changed_by is null) = (changed_by_name is null))
);
create unique index company_fee_schedule_versions_from_before on company_fee_schedule_versions (company_id)
  where valid_from is null;
create index company_fee_schedule_versions_by_company on company_fee_schedule_versions (company_id, valid_from);

-- Mức «từ trước» cho MỌI sàn: trọn mức đang áp lúc chạy migration (đã đổi hay đang mặc định). Ghi trước khi có trigger
-- lúc bắt đầu bên dưới, để dòng này giữ lúc bắt đầu rỗng.
insert into company_fee_schedule_versions (company_id, items)
select c.id, app.fee_schedule_of(c.id) from companies c
on conflict (company_id) where valid_from is null do nothing;

-- Lúc bắt đầu của một mức mới là giờ của cơ sở dữ liệu lúc ghi, không phải giờ người gửi: lần Lưu giữ khoá của sàn
-- (pg_advisory_xact_lock ở fee-store.ts) rồi mới ghi, nên hai lần Lưu cùng lúc có lúc bắt đầu tăng theo thứ tự ghi.
create function app.fee_schedule_version_stamp() returns trigger language plpgsql as $f$
begin
  new.valid_from := clock_timestamp();
  return new;
end $f$;
revoke all on function app.fee_schedule_version_stamp() from public;
create trigger company_fee_schedule_versions_stamp before insert on company_fee_schedule_versions
  for each row execute function app.fee_schedule_version_stamp();

-- Luật theo sàn, như mọi bảng của sàn; vai ứng dụng đọc và thêm — không sửa, không xoá.
alter table company_fee_schedule_versions enable row level security;
alter table company_fee_schedule_versions force row level security;
create policy company_fee_schedule_versions_read on company_fee_schedule_versions for select
  using (company_id = app.current_company_id());
create policy company_fee_schedule_versions_insert on company_fee_schedule_versions for insert
  with check (company_id = app.current_company_id());
create policy company_fee_schedule_versions_read_by_permission on company_fee_schedule_versions as restrictive
  for select using (app.allowed('readFeeSchedule') = 'company');
create policy company_fee_schedule_versions_insert_by_permission on company_fee_schedule_versions as restrictive
  for insert with check (app.allowed('setFeeSchedule') = 'company');
revoke all on company_fee_schedule_versions from public;
grant select, insert on company_fee_schedule_versions to quy_hang_app;

-- Lúc đặt giá của từng tin. Thứ tự giữ `updated_at`: (1) thêm cột; (2) MỘT câu chép `updated_at` sang — câu không nêu
-- `updated_at` ở vế set và listings không có trigger nào đổi cột ấy (listing_activate_guard chỉ chặn khi trạng thái đổi
-- sang Active; hai trigger sau chỉ chạy khi cột trạng thái có trong câu); (3) rồi mới tạo trigger, vì trigger tạo trước sẽ
-- ép giá trị cũ và chặn chính câu (2). `alter table` giữ khoá ACCESS EXCLUSIVE trên listings tới hết giao dịch nên không
-- lối ghi nào chen giữa (2) và (3).
alter table listings add column price_set_at timestamptz;
update listings set price_set_at = updated_at;

-- Đặt lúc đặt giá khi Giá chào hay Điều kiện phí khác trước (so bằng IS DISTINCT FROM, rỗng thành có giá cũng tính), và
-- ép giữ giá trị cũ khi không khác — lối ghi nào gửi kèm cột này (upsert của nhập lại tệp) cũng không đổi được nó. Tạo
-- tin luôn nhận giờ của cơ sở dữ liệu.
create function app.listings_price_set_at() returns trigger language plpgsql as $f$
begin
  if tg_op = 'INSERT' then
    new.price_set_at := clock_timestamp();
  elsif new.list_price is distinct from old.list_price or new.fee_inclusion is distinct from old.fee_inclusion then
    new.price_set_at := clock_timestamp();
  else
    new.price_set_at := old.price_set_at;
  end if;
  return new;
end $f$;
revoke all on function app.listings_price_set_at() from public;
create trigger listings_price_set_at before insert or update of list_price, fee_inclusion, price_set_at on listings
  for each row execute function app.listings_price_set_at();
