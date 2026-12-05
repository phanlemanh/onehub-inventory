-- 026_chu_nha_cua_can.sql · Chủ nhà của căn (hàng 13, hồ sơ so-chu-nha; _acceptance/so-chu-nha/design.md §2): số chủ nhà
-- nằm ở liên hệ của sàn (`contacts`), không ở lần chào; lần chào trỏ liên hệ qua `listing_owners` (vai Chủ bán hay Chủ cho
-- thuê, gỡ thì giữ dòng với lúc gỡ và người gỡ); mỗi lần mở số để lại một dấu không mang số (`owner_phone_reveals`). Ba
-- bảng của sàn, ép luật theo dòng (SP-1), cấp quyền chỉ cho vai API. Không cột nào của `listings` đổi.
-- Ô quyền (chủ kho duyệt Hỏi-1 ở Cổng Phạm vi, 2026-12-05): viewOwnerPhone, addListingOwner, removeListingOwner — Đầu chủ
-- «của mình» (lần chào mình đứng tên giữ, mới hay cũ — d-20261205T000424Z-17), Trưởng nhóm toàn sàn, vai khác không.
-- Dấu mở số: vai API chỉ thêm, không vai nào đọc (d-20261205T000538Z-19).
-- Hàm đặc quyền thứ 12 app.contact_for_phone (Hỏi-3, chủ kho duyệt 2026-12-05): chỉ trả mã liên hệ của một số, để một
-- người một liên hệ cả khi số đã gắn ở căn người khác giữ mà người ghi không đọc được.

-- 1. Liên hệ của sàn. Số giữ dạng 10 chữ số bắt đầu bằng 0 (luật của src/modules/contacts/phone.ts), nối bằng «, »;
--    phone_key là số đầu, duy nhất theo sàn: hai người ghi cùng số cùng lúc vẫn ra một liên hệ.
create table contacts (
  id            uuid primary key default gen_random_uuid(),
  company_id    uuid not null references companies (id),
  full_name     text not null check (char_length(btrim(full_name)) between 1 and 100),
  contact_types text[] not null
                  check (cardinality(contact_types) >= 1
                         and contact_types <@ array['Seller', 'Landlord', 'Buyer', 'Tenant']),
  phones        text not null check (phones ~ '^0[0-9]{9}(, 0[0-9]{9})*$'),
  phone_key     text not null check (phone_key ~ '^0[0-9]{9}$'),
  created_by    uuid not null,
  created_at    timestamptz not null default now(),
  constraint contacts_phone_key_first check (phone_key = split_part(phones, ', ', 1)),
  constraint contacts_one_number_one_contact unique (company_id, phone_key),
  constraint contacts_id_company unique (id, company_id)
);

-- 2. Chủ nhà của một lần chào: liên hệ, lần chào và dòng nối cùng một sàn (khoá đôi). Gỡ là đặt removed_at, removed_by;
--    dòng và liên hệ ở lại. Lần chào bị xoá (hoàn tác lần nhập, 015) thì dòng nối đi theo, như listing_units.
create table listing_owners (
  id           uuid primary key default gen_random_uuid(),
  company_id   uuid not null references companies (id),
  contact_id   uuid not null,
  listing_id   uuid not null,
  contact_type text not null check (contact_type in ('Seller', 'Landlord')),
  created_by   uuid not null,
  created_at   timestamptz not null default now(),
  removed_at   timestamptz,
  removed_by   uuid,
  constraint listing_owners_removed_with_whom check ((removed_at is null) = (removed_by is null)),
  constraint listing_owners_contact foreign key (contact_id, company_id) references contacts (id, company_id),
  constraint listing_owners_listing foreign key (listing_id, company_id) references listings (id, company_id)
    on delete cascade
);
-- Một liên hệ gắn một lần vào một lần chào khi chưa gỡ; chỉ mục duy nhất chặn cả hai giao dịch chạy đua.
create unique index listing_owners_one_link on listing_owners (listing_id, contact_id) where removed_at is null;
create index listing_owners_company_idx on listing_owners (company_id);
create index listing_owners_contact_idx on listing_owners (contact_id);

-- 3. Dấu mở số: ai, lần chào nào, liên hệ nào, lúc nào. Không cột nào giữ số hay tên.
create table owner_phone_reveals (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references companies (id),
  listing_id  uuid not null,
  contact_id  uuid not null,
  user_id     uuid not null,
  revealed_at timestamptz not null default now(),
  constraint owner_phone_reveals_contact foreign key (contact_id, company_id) references contacts (id, company_id),
  constraint owner_phone_reveals_listing foreign key (listing_id, company_id) references listings (id, company_id)
    on delete cascade
);
create index owner_phone_reveals_company_idx on owner_phone_reveals (company_id);

-- 4. «Của mình» = người của phiên đứng tên giữ lần chào. Một chỗ cho luật ấy; đọc lần chào bằng quyền người gọi (luật
--    theo dòng của listings vẫn áp), không viết lại phép so ở từng luật.
create function app.listing_kept_by_me(listing uuid) returns boolean
  language sql stable
  set search_path = pg_catalog, pg_temp
as $$
  select exists (select from public.listings l
                  where l.id = listing
                    and (l.list_agent_user_id)::text = current_setting('app.user_id', true));
$$;
revoke all on function app.listing_kept_by_me(uuid) from public;
grant execute on function app.listing_kept_by_me(uuid) to quy_hang_app;

-- 5. Gỡ chủ nhà chỉ đặt lúc gỡ và người gỡ: luật theo dòng không thấy giá trị cũ, nên luật này đứng ở trigger. Chạy bằng
--    quyền người gọi.
create function app.listing_owner_removal_only() returns trigger language plpgsql as $f$
begin
  if (new.id, new.company_id, new.contact_id, new.listing_id, new.contact_type, new.created_by, new.created_at)
     is distinct from
     (old.id, old.company_id, old.contact_id, old.listing_id, old.contact_type, old.created_by, old.created_at) then
    raise exception 'listing_owners: only removed_at and removed_by change' using errcode = '42501';
  end if;
  return new;
end $f$;
revoke all on function app.listing_owner_removal_only() from public;
create trigger listing_owner_removal_only before update on listing_owners
  for each row execute function app.listing_owner_removal_only();

-- 6. Luật theo sàn, như mọi bảng của sàn.
alter table contacts enable row level security;
alter table contacts force row level security;
create policy contacts_read on contacts for select
  using (company_id = app.current_company_id());
create policy contacts_insert on contacts for insert
  with check (company_id = app.current_company_id());

alter table listing_owners enable row level security;
alter table listing_owners force row level security;
create policy listing_owners_read on listing_owners for select
  using (company_id = app.current_company_id());
create policy listing_owners_insert on listing_owners for insert
  with check (company_id = app.current_company_id());
create policy listing_owners_update on listing_owners for update
  using (company_id = app.current_company_id()) with check (company_id = app.current_company_id());

alter table owner_phone_reveals enable row level security;
alter table owner_phone_reveals force row level security;
-- Luật đọc theo sàn có cho đủ khuôn của bộ cách ly; vai API không có quyền SELECT trên bảng nên không ai đọc được.
create policy owner_phone_reveals_read on owner_phone_reveals for select
  using (company_id = app.current_company_id());
create policy owner_phone_reveals_insert on owner_phone_reveals for insert
  with check (company_id = app.current_company_id());

-- 7. Luật thu hẹp theo bảng quyền: chỉ bớt dòng, không mở thêm.
--    Chủ nhà: đọc theo viewOwnerPhone, ghi theo addListingOwner (người ghi là người của phiên, dòng chưa gỡ), gỡ theo
--    removeListingOwner (chỉ dòng chưa gỡ, và lần sửa phải là một lần gỡ do người của phiên).
create policy listing_owners_read_by_permission on listing_owners as restrictive for select
  using (app.allowed('viewOwnerPhone') = 'company'
         or (app.allowed('viewOwnerPhone') = 'own' and app.listing_kept_by_me(listing_id)));
create policy listing_owners_insert_by_permission on listing_owners as restrictive for insert
  with check ((created_by)::text = current_setting('app.user_id', true)
              and removed_at is null
              and (app.allowed('addListingOwner') = 'company'
                   or (app.allowed('addListingOwner') = 'own' and app.listing_kept_by_me(listing_id))));
create policy listing_owners_update_by_permission on listing_owners as restrictive for update
  using (removed_at is null
         and (app.allowed('removeListingOwner') = 'company'
              or (app.allowed('removeListingOwner') = 'own' and app.listing_kept_by_me(listing_id))))
  with check (removed_at is not null
              and (removed_by)::text = current_setting('app.user_id', true)
              and (app.allowed('removeListingOwner') = 'company'
                   or (app.allowed('removeListingOwner') = 'own' and app.listing_kept_by_me(listing_id))));
--    Liên hệ: đọc được khi đang gắn vào một lần chào mà người xem đọc được chủ nhà (luật đọc của listing_owners áp trong
--    câu con); thêm khi được ghi chủ nhà, người thêm là người của phiên.
create policy contacts_read_by_permission on contacts as restrictive for select
  using (app.allowed('viewOwnerPhone') is not null
         and exists (select from listing_owners o where o.contact_id = contacts.id and o.removed_at is null));
create policy contacts_insert_by_permission on contacts as restrictive for insert
  with check ((created_by)::text = current_setting('app.user_id', true)
              and app.allowed('addListingOwner') is not null);
--    Dấu mở số: chính người mở, cho một chủ nhà chưa gỡ mà người ấy đọc được (luật đọc của listing_owners áp trong câu con).
create policy owner_phone_reveals_insert_by_permission on owner_phone_reveals as restrictive for insert
  with check ((user_id)::text = current_setting('app.user_id', true)
              and app.allowed('viewOwnerPhone') is not null
              and exists (select from listing_owners o
                           where o.listing_id = owner_phone_reveals.listing_id
                             and o.contact_id = owner_phone_reveals.contact_id
                             and o.removed_at is null));

-- 8. Hàm đặc quyền thứ 12: mã liên hệ của một số ở sàn của phiên, chỉ cho người được ghi chủ nhà; không tên, không số.
--    Chủ là vai danh tính như mười một hàm trước (ca 19 của bộ cách ly); vai ấy chỉ đọc ba cột của contacts.
create function app.contact_for_phone(phone text) returns uuid
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
declare
  v_company uuid := app.current_company_id();
begin
  if v_company is null or app.allowed('addListingOwner') is null then
    raise exception 'contact_for_phone: addListingOwner does not allow this' using errcode = '42501';
  end if;
  return (select c.id from public.contacts c where c.company_id = v_company and c.phone_key = phone);
end $$;
grant select (id, company_id, phone_key) on contacts to quy_hang_identity;
-- Ngoài siêu vai, Postgres 16+ chỉ cho đổi chủ hàm khi vai mới có quyền CREATE trên schema (quyết định 0052, như 015 và
-- 020): cấp tạm, đổi chủ, thu lại trong cùng giao dịch.
grant create on schema app to quy_hang_identity;
alter function app.contact_for_phone(text) owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.contact_for_phone(text) from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.contact_for_phone(text) from %I', r);
      execute format('revoke all on function app.listing_kept_by_me(uuid) from %I', r);
      execute format('revoke all on contacts, listing_owners, owner_phone_reveals from %I', r);
    end if;
  end loop;
end $$;
grant execute on function app.contact_for_phone(text) to quy_hang_app;

-- 9. Vai API: đọc và thêm liên hệ (không sửa, không xoá); đọc, thêm và gỡ chủ nhà (không xoá); chỉ thêm dấu mở số.
revoke all on contacts, listing_owners, owner_phone_reveals from public;
grant select, insert on contacts to quy_hang_app;
grant select, insert, update on listing_owners to quy_hang_app;
grant insert on owner_phone_reveals to quy_hang_app;

-- 10. Bảng quyền (hàng 9a): ba thao tác của hàng này, chép từ ontology/actions.yaml (ô Hỏi-1).
insert into app.permissions (action, role, scope) values
  ('viewOwnerPhone', 'ListAgent', 'own'),
  ('viewOwnerPhone', 'TeamLead', 'company'),
  ('addListingOwner', 'ListAgent', 'own'),
  ('addListingOwner', 'TeamLead', 'company'),
  ('removeListingOwner', 'ListAgent', 'own'),
  ('removeListingOwner', 'TeamLead', 'company');
