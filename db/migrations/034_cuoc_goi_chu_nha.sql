-- 034_cuoc_goi_chu_nha.sql · Cuộc gọi chủ nhà (hàng 14a, hồ sơ ghi-cuoc-goi; khái niệm OwnerCall): bảng `owner_calls`,
-- mỗi dòng là một cuộc gọi Đầu chủ gọi chủ nhà của một lần chào, lưu một lần từ trạng thái Gọi của hồ sơ căn: kết quả
-- (một trong sáu), ghi chú tuỳ chọn tối đa 500 ký tự, người gọi và vai lúc ấy, lúc lưu. Bảng riêng, không phải một việc
-- của sổ việc `listing_events`: sổ việc chỉ thêm và không giữ chữ tự do (quyết định 0057), ghi chú cuộc gọi là chữ tự do.
-- Mã ứng dụng ghi cuộc gọi cùng giao dịch với thay đổi của lần chào (src/modules/listings/owner-calls.ts); ghi chú chỉ
-- trả về cho người được xem số chủ nhà, lọc ở câu đọc. Có company_id, luật theo dòng ép buộc (SP-1). Vai ứng dụng chỉ
-- đọc và thêm; không khoá chỉ-thêm cứng như sổ việc, để yêu cầu xoá dữ liệu cá nhân còn đường làm ở tầng quản trị.
create table owner_calls (
  id             uuid primary key default gen_random_uuid(),
  company_id     uuid not null references companies (id),
  listing_id     uuid not null,
  outcome        text not null
                   check (outcome in ('PriceLowered', 'PriceKept', 'Deposited', 'SoldHere', 'SoldElsewhere', 'NoAnswer')),
  -- Đếm ký tự người thấy (char_length), không đếm byte: 500 chữ tiếng Việt có dấu vẫn vừa (Hỏi-5).
  note           text check (note is null or char_length(note) between 1 and 500),
  -- Người gọi: không khoá ngoài tới thành viên, vì cuộc gọi còn lại khi người ấy rời sàn; luật thêm buộc đúng người.
  caller_user_id uuid not null,
  caller_roles   text[] not null
                   check (caller_roles <@ array['ListAgent', 'BuyerAgent', 'TeamLead', 'CompanyAdmin']::text[]),
  called_at      timestamptz not null default now(),
  constraint owner_calls_listing foreign key (listing_id, company_id)
    references listings (id, company_id) on delete cascade
);
create index owner_calls_listing_idx on owner_calls (listing_id, called_at desc);
create index owner_calls_company_idx on owner_calls (company_id);

-- Luật theo sàn, như mọi bảng của sàn.
alter table owner_calls enable row level security;
alter table owner_calls force row level security;
create policy owner_calls_read on owner_calls for select
  using (company_id = app.current_company_id());
create policy owner_calls_insert on owner_calls for insert
  with check (company_id = app.current_company_id());
-- Luật thu hẹp: đọc cần viewListings như chính lần chào; thêm chỉ dưới mã người đang làm, người ấy là Đầu chủ và đang
-- đứng tên giữ lần chào (app.listing_kept_by_me). Lần chào phải «Đang bán» là luật của mã ứng dụng, kiểm cùng giao dịch.
create policy owner_calls_read_by_permission on owner_calls as restrictive for select
  using (app.allowed('viewListings') = 'company');
create policy owner_calls_insert_by_permission on owner_calls as restrictive for insert
  with check (caller_user_id::text = current_setting('app.user_id', true)
              and 'ListAgent' = any (app.member_roles())
              and app.listing_kept_by_me(listing_id));

-- Vai ứng dụng: đọc và thêm, không sửa, không xoá.
revoke all on owner_calls from public;
grant select, insert on owner_calls to quy_hang_app;
