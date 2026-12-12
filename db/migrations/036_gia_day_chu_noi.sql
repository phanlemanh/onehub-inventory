-- 036_gia_day_chu_noi.sql · Giá đáy chủ nói (hàng 14b, hồ sơ can-cu-tra-gia; khái niệm OwnerFloorPrice): bảng
-- `owner_floor_prices`, mỗi dòng là một lần chủ nhà nói giá thấp nhất mình chịu bán căn, quy về tay, kèm ngày nói (lịch
-- Việt Nam), người ghi và cuộc gọi đã ghi nó. Chỉ thêm cùng lần lưu cuộc gọi của 14a, trong cùng giao dịch
-- (src/modules/listings/floor-price-write.ts). Bảng riêng, không phải cột của owner_calls: owner_calls cho cả sàn đọc
-- dòng, còn giá đáy phải bị luật hàng chặn với người không được xem số chủ nhà, để một câu đọc quên lọc vẫn không trả
-- giá đáy (bản thiết kế §3.5). Có company_id, luật theo dòng ép buộc (SP-1). Vai ứng dụng chỉ đọc và thêm: nói giá khác
-- là một dòng mới; xoá theo yêu cầu của chủ nhà làm ở tầng quản trị (Hỏi-11).

-- Khoá ngoài kép tới cuộc gọi cần cặp (id, company_id) của owner_calls là duy nhất; id đã là khoá chính nên ràng buộc
-- này không loại dòng nào.
alter table owner_calls add constraint owner_calls_id_company unique (id, company_id);

create table owner_floor_prices (
  id            uuid primary key default gen_random_uuid(),
  company_id    uuid not null references companies (id),
  listing_id    uuid not null,
  owner_call_id uuid not null,
  -- Số nguyên đồng, về tay, từ 1 triệu tới 1.000 tỷ (AC-6).
  net_amount    bigint not null check (net_amount between 1000000 and 1000000000000),
  stated_on     date not null,
  -- Người ghi: không khoá ngoài tới thành viên, như owner_calls; luật thêm buộc đúng người đang làm.
  recorded_by   uuid not null,
  recorded_at   timestamptz not null default now(),
  -- Căn hay cuộc gọi bị xoá thì giá đáy xoá theo (Hỏi-10), như cuộc gọi theo căn ở 034.
  constraint owner_floor_prices_listing foreign key (listing_id, company_id)
    references listings (id, company_id) on delete cascade,
  constraint owner_floor_prices_call foreign key (owner_call_id, company_id)
    references owner_calls (id, company_id) on delete cascade
);
create index owner_floor_prices_listing_idx on owner_floor_prices (listing_id, stated_on desc, recorded_at desc);
create index owner_floor_prices_company_idx on owner_floor_prices (company_id);
create index owner_floor_prices_call_idx on owner_floor_prices (owner_call_id);

-- Luật theo sàn, như mọi bảng của sàn.
alter table owner_floor_prices enable row level security;
alter table owner_floor_prices force row level security;
create policy owner_floor_prices_read on owner_floor_prices for select
  using (company_id = app.current_company_id());
create policy owner_floor_prices_insert on owner_floor_prices for insert
  with check (company_id = app.current_company_id());
-- Luật thu hẹp: đọc theo ô xem số chủ nhà, như danh sách chủ nhà của căn (022); thêm theo đúng luật thêm cuộc gọi (034):
-- dưới mã người đang làm, người ấy là Đầu chủ và đang đứng tên giữ lần chào.
create policy owner_floor_prices_read_by_permission on owner_floor_prices as restrictive for select
  using (app.allowed('viewOwnerPhone') = 'company'
         or (app.allowed('viewOwnerPhone') = 'own' and app.listing_kept_by_me(listing_id)));
create policy owner_floor_prices_insert_by_permission on owner_floor_prices as restrictive for insert
  with check (recorded_by::text = current_setting('app.user_id', true)
              and 'ListAgent' = any (app.member_roles())
              and app.listing_kept_by_me(listing_id));

-- Vai ứng dụng: đọc và thêm, không sửa, không xoá.
revoke all on owner_floor_prices from public;
grant select, insert on owner_floor_prices to quy_hang_app;
