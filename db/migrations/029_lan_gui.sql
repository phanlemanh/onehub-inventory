-- 029_lan_gui.sql · Lần gửi link cho khách (hàng 16, hồ sơ gui-link; trang quyết định 0072): bảng `share_link` (một link
-- một người gửi cho một người nhận) và `share_link_listing` (căn trong link, giữ thứ tự người gửi chọn). Hai thao tác
-- createShareLink và listShareLinks chuyển live. Mọi bảng mới có company_id, luật theo dòng bật và ép (SP-1). Người gửi
-- luôn là người của phiên, ngay ở luật theo dòng (AC-5). Luật «1–30 căn đang bán, Sẵn sàng bán» ở
-- src/modules/sharing/create-share-link.ts; ở đây giữ luật dữ liệu và quyền. Số 029 do giám sát giữ chỗ (phiếu #236).

-- 1. Link. Không giữ lời nhắn (luật message-is-not-stored). Mã 22 ký tự base64url, duy nhất (luật code-is-random). Số
--    lượt mở và quan tâm thuộc hàng 18; ở đây luôn 0 khi tạo.
create table share_link (
  id             uuid primary key default gen_random_uuid(),
  company_id     uuid not null references companies (id),
  sender_id      uuid not null,
  recipient_name text check (recipient_name is null or char_length(recipient_name) between 1 and 80),
  code           text not null unique check (code ~ '^[A-Za-z0-9_-]{22}$'),
  sent_at        timestamptz not null default now(),
  open_count     integer not null default 0 check (open_count >= 0),
  interest_count integer not null default 0 check (interest_count >= 0),
  last_opened_at timestamptz,
  constraint share_link_opened check ((open_count = 0) = (last_opened_at is null)),
  constraint share_link_id_company unique (id, company_id)
);
create index share_link_sender_idx on share_link (company_id, sender_id, sent_at desc);

-- 2. Căn trong link: cùng sàn với link và với căn (khoá ngoài hai cột), không trùng căn, thứ tự 0..29 không trùng.
create table share_link_listing (
  share_link_id uuid not null,
  listing_id    uuid not null,
  company_id    uuid not null references companies (id),
  position      smallint not null check (position between 0 and 29),
  primary key (share_link_id, listing_id),
  constraint share_link_listing_position unique (share_link_id, position),
  constraint share_link_listing_link foreign key (share_link_id, company_id) references share_link (id, company_id),
  constraint share_link_listing_listing foreign key (listing_id, company_id) references listings (id, company_id)
);

-- 3. Luật theo sàn, như mọi bảng của sàn.
alter table share_link enable row level security;
alter table share_link force row level security;
create policy share_link_read on share_link for select
  using (company_id = app.current_company_id());
create policy share_link_insert on share_link for insert
  with check (company_id = app.current_company_id());

alter table share_link_listing enable row level security;
alter table share_link_listing force row level security;
create policy share_link_listing_read on share_link_listing for select
  using (company_id = app.current_company_id());
create policy share_link_listing_insert on share_link_listing for insert
  with check (company_id = app.current_company_id());

-- 4. Vai ứng dụng: đọc và thêm. Không sửa, không xoá: link đã gửi không sửa (vòng đời hàng 1t); tắt link là hàng 18.
revoke all on share_link, share_link_listing from public;
grant select, insert on share_link, share_link_listing to quy_hang_app;

-- 5. Bảng quyền: chép từ ontology/actions.yaml (chủ kho duyệt Cổng Phạm vi 08/12/2026, Hỏi-1): tạo link là của Đầu
--    khách, Đầu chủ, Trưởng nhóm, mỗi người cho link của mình; xem thì Trưởng nhóm cả sàn, hai vai kia của mình. Quản trị
--    sàn không có cả hai.
insert into app.permissions (action, role, scope) values
  ('createShareLink', 'BuyerAgent', 'own'),
  ('createShareLink', 'ListAgent', 'own'),
  ('createShareLink', 'TeamLead', 'own'),
  ('listShareLinks', 'BuyerAgent', 'own'),
  ('listShareLinks', 'ListAgent', 'own'),
  ('listShareLinks', 'TeamLead', 'company');

-- 6. Luật thu hẹp. Đọc link với listShareLinks: cả sàn, hay link mình gửi. Thêm link với createShareLink, và người gửi
--    phải là người của phiên. Căn trong link theo link: đọc được khi đọc được link; thêm được vào link mình vừa gửi.
create policy share_link_read_by_permission on share_link as restrictive for select
  using (app.allowed('listShareLinks') = 'company'
         or (app.allowed('listShareLinks') = 'own' and sender_id::text = current_setting('app.user_id', true)));
create policy share_link_insert_by_permission on share_link as restrictive for insert
  with check (app.allowed('createShareLink') is not null
              and sender_id::text = current_setting('app.user_id', true));
create policy share_link_listing_read_by_permission on share_link_listing as restrictive for select
  using (exists (select from share_link l where l.id = share_link_listing.share_link_id));
create policy share_link_listing_insert_by_permission on share_link_listing as restrictive for insert
  with check (app.allowed('createShareLink') is not null
              and exists (select from share_link l
                          where l.id = share_link_listing.share_link_id
                            and l.sender_id::text = current_setting('app.user_id', true)));
