-- 074_giao_va_quyen_hop_thu.sql · Giao cuộc trò chuyện và quyền của Trưởng nhóm, Quản trị sàn (hàng ZL-3, hồ sơ
-- hop-thu-giao-va-quyen, quyết định 0103). Một hàm trả lời ai phụ trách một cuộc: app.messaging_in_charge. Luật theo dòng của 072
-- hỏi hàm ấy. Từng số của liên hệ mang giờ ghi và bên của nó, để biết số nào chứng minh được ai: bảng contact_numbers. Zalo trả lời
-- gì cho từng số: number_lookups. Ai đang mở cuộc nào: conversation_viewers. Chủ kho duyệt phạm vi và kế hoạch ngày 24/12/2026
-- (hop-thu-giao-va-quyen#d-20261224T103715Z-74, #d-20261224T142617Z-108).
-- Tệp này đi sau 073. Nó thay bốn hàm của 072 mà 073 không thay: messaging_tidy, messaging_store_message, messaging_service_report,
-- messaging_state. Bài đo: tests/db/giao-ai-thay.db.test.ts, tests/db/giao-nguon-so.db.test.ts, tests/db/giao-tin-cu.db.test.ts.
-- Dựa vào 073 (ZL-4) ở ba điều: (a) 073 không thay bốn hàm ấy; (b) việc sendFriendInvitation do 073 thêm vào bảng quyền, ở đây chỉ
-- nhắc tên, trong messaging_still_allowed; (c) luật đọc của messaging_relations không hỏi «cuộc nào đọc được», vì từ tệp này Trưởng
-- nhóm và Quản trị sàn đọc mọi cuộc.
-- Chủ kho cho phép ngày 25/12/2026 (quyết định 0101 đòi lời chủ kho, chi tiết ở 0103): quyền của quy_hang_messaging trên ba bảng ở
-- mục 5, và chín cột của việc và tin mà quy_hang_identity đọc ở đó.

-- 1. Cuộc trò chuyện nhớ thêm: lần giao gần nhất, và điều người lạ tự nói về mình. Không khoá ngoài tới liên hệ hay thành viên, như
--    072: ai đang giữ kênh không phải chờ một liên hệ. Người được giao ở sàn khác hay đã nghỉ thì messaging_in_charge không tính.
alter table conversations
  add column assigned_to        uuid,
  add column assigned_by        uuid,
  add column assigned_at        timestamptz,
  -- Mã dòng của lần giao hay lần bỏ giao gần nhất, cũng là số phiên bản: bỏ giao rồi vẫn còn.
  add column assignment         uuid,
  add column assignment_seen_at timestamptz,
  add column saved_contact      uuid,
  add column claimed_phone      text check (claimed_phone ~ '^0[0-9]{9}$'),
  add column claimed_result     text check (claimed_result in ('found', 'someone-else', 'nobody')),
  -- Liên hệ mà cuộc này đã gắn vào lúc 074 chạy. Không đi theo lần gộp nào, không bao giờ xoá.
  add column stood_before       uuid,
  add constraint conversations_assignment check (
    (assigned_by is null) = (assigned_at is null) and (assigned_by is null) = (assignment is null)
    and (assigned_to is null or assignment is not null) and (assignment_seen_at is null or assigned_to is not null)),
  add constraint conversations_claim check (claimed_result is null or claimed_phone is not null);

-- 2. Hai loại dòng mới trong cuộc. Dòng giao: cho ai, cả hai ô trống là bỏ giao; không có người viết thì là lần giao cho người ấy đã
--    tự hết, vì cuộc sang liên hệ khác (075). Dòng gọi xác nhận: gọi số nào, của chủ nhà nào, lúc
--    ấy có người khác đứng ở đó không. Hai loại này không có chữ và không có mã tin của Zalo. Danh sách loại đứng ở một ràng buộc
--    riêng một cột.
alter table conversation_entries
  add column about_user_id    uuid,
  add column about_name       text check (char_length(about_name) between 1 and 200),
  add column number_id        uuid,
  add column owner_contact_id uuid,
  add column told_apart       boolean,
  drop constraint conversation_entries_kind_check,
  drop constraint conversation_entries_ref,
  drop constraint conversation_entries_text,
  drop constraint conversation_entries_author,
  add constraint conversation_entries_author check (
    (author_user_id is null) = (author_name is null) and (kind = 'in') = (request_id is null)
    and case kind when 'in' then author_user_id is null
                  when 'assign' then author_user_id is not null or about_user_id is not null
                  else author_user_id is not null end),
  add constraint conversation_entries_kind_check check (kind in ('in', 'out', 'note', 'assign', 'confirm')),
  add constraint conversation_entries_ref check (
    case kind when 'in' then message_ref is not null when 'out' then true else message_ref is null end),
  add constraint conversation_entries_text check (
    case when kind in ('assign', 'confirm') then body = 'text' and text is null and not cut
         else (body = 'text') = (text is not null)
              and (kind = 'in' or (body = 'text' and not cut and char_length(text) <= 2000 and btrim(text, E' \t\r\n') <> '')) end),
  add constraint conversation_entries_about check (
    (about_user_id is null) = (about_name is null) and (kind = 'assign' or about_user_id is null)),
  add constraint conversation_entries_call check (
    (kind = 'confirm') = (number_id is not null) and (kind = 'confirm') = (owner_contact_id is not null)
    and (kind = 'confirm') = (told_apart is not null));

-- 3. Kênh nhớ lúc nối lần đầu và lúc đổi số lần đầu ('infinity': chưa đổi). Trống ở một kênh đang nối thì đọc là đã đổi.
alter table messaging_channels
  add column first_connected_at timestamptz,
  add column account_changed_at timestamptz;

-- 4. Căn này là của bên nào, theo liên hệ như lúc chưa gộp. Trống: không biết, hay cả hai bên của lần gộp cùng làm chủ.
alter table listing_owners
  add column side uuid,
  add constraint listing_owners_side foreign key (side, company_id) references contacts (id, company_id);

-- 5. Ba bảng mới. Vai API không có quyền nào trên ba bảng; mọi lối đọc là một hàm. Luật theo sàn vẫn có, làm lớp thứ hai.
create table contact_numbers (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references companies (id),
  contact_id  uuid not null,
  -- Trống: số đã bỏ. Chữ số không giữ, chỉ còn lúc bỏ (chủ kho: «Không giữ dấu»).
  phone       text check (phone ~ '^0[0-9]{9}$'),
  -- Liên hệ mà số này được ghi cho, giữ qua mọi lần gộp. Trống: không ai biết được nữa.
  side        uuid,
  entered_at  timestamptz not null default now(),
  gone_at     timestamptz,
  constraint contact_numbers_gone check ((phone is null) = (gone_at is not null)),
  constraint contact_numbers_one_a_side unique (contact_id, phone, side),
  constraint contact_numbers_contact foreign key (contact_id, company_id) references contacts (id, company_id) on delete cascade,
  constraint contact_numbers_side foreign key (side, company_id) references contacts (id, company_id)
);
create index contact_numbers_phone_idx on contact_numbers (company_id, phone) where phone is not null;

create table number_lookups (
  company_id       uuid not null references companies (id),
  -- Không khoá ngoài tới contact_numbers, cùng lẽ như ở mục 1; dòng mồ côi do messaging_tidy dọn.
  number_id        uuid not null,
  account          text not null check (char_length(account) between 1 and 100),
  -- Trống: không ai dùng số này trên Zalo.
  conversation_id  uuid,
  first_at         timestamptz not null default now(),
  last_at          timestamptz not null default now(),
  constraint number_lookups_one_answer unique nulls not distinct (number_id, account, conversation_id),
  constraint number_lookups_order check (first_at <= last_at),
  constraint number_lookups_conversation foreign key (company_id, conversation_id)
    references conversations (company_id, id) on delete cascade
);
create index number_lookups_conversation_idx on number_lookups (conversation_id) where conversation_id is not null;
create index number_lookups_company_idx on number_lookups (company_id);

create table conversation_viewers (
  company_id       uuid not null references companies (id),
  conversation_id  uuid not null,
  user_id          uuid not null,
  seen_at          timestamptz not null default now(),
  constraint conversation_viewers_one primary key (conversation_id, user_id),
  constraint conversation_viewers_conversation foreign key (company_id, conversation_id)
    references conversations (company_id, id) on delete cascade
);
create index conversation_viewers_company_idx on conversation_viewers (company_id);

alter table contact_numbers enable row level security;
alter table contact_numbers force row level security;
create policy contact_numbers_read on contact_numbers for select using (company_id = app.current_company_id());
alter table number_lookups enable row level security;
alter table number_lookups force row level security;
create policy number_lookups_read on number_lookups for select using (company_id = app.current_company_id());
alter table conversation_viewers enable row level security;
alter table conversation_viewers force row level security;
create policy conversation_viewers_read on conversation_viewers for select using (company_id = app.current_company_id());

revoke all on contact_numbers, number_lookups, conversation_viewers from public;
-- Vai danh tính ghi nguồn của số, đọc và xoá bên của căn, đọc loại của liên hệ, và ở tệp này đọc sáu cột của cuộc: không mã Zalo, không
-- số tự khai. Của một việc đang chờ: việc gì, của ai, về liên hệ nào, cho tin nào; không số, không mã Zalo, không chữ nào của tin.
grant select, insert, update, delete on contact_numbers to quy_hang_identity;
grant select (side), update (side) on listing_owners to quy_hang_identity;
grant select (contact_types) on contacts to quy_hang_identity;
grant select (id, company_id, contact_id, assigned_to, assigned_at, saved_contact) on conversations to quy_hang_identity;
grant select (id, company_id, kind, requested_by, contact_id, entry_id, state) on messaging_tasks to quy_hang_identity;
grant select (id, conversation_id) on conversation_entries to quy_hang_identity;
-- Vai của dịch vụ chỉ biết dòng nào còn đó, để dọn number_lookups: không số, không liên hệ nào, không sàn nào.
grant select (id) on contact_numbers to quy_hang_messaging;
grant select, insert, update, delete on number_lookups, conversation_viewers to quy_hang_messaging;

-- 6. Điều các dòng cũ còn nói được. Giờ của một lần gộp là removed_at của dòng có merged_into; dòng ấy vẫn giữ số của chính nó.
--    Chỗ nào không phân biệt được thì để trống bên: khoá nhiều hơn, không bao giờ ít hơn.
do $$
declare
  r record;
  v_first timestamptz;
begin
  create temporary table trees on commit drop as
    with recursive t as (
      select c.id, c.id as root from public.contacts c where c.merged_into is null
      union all
      select c.id, t.root from public.contacts c join t on c.merged_into = t.id
    )
    select t.id, t.root, c.company_id, string_to_array(c.phones, ', ') as phones, c.created_at, c.updated_at,
           coalesce(c.updated_at, c.created_at) as last_at, c.erased_at,
           not exists (select from public.contacts m where m.merged_into = t.id) as leaf,
           min(c.removed_at) filter (where c.merged_into is not null) over (partition by t.root) as first_merge
      from t join public.contacts c on c.id = t.id;
  create index on trees (root);
  -- Số riêng của liên hệ được giữ còn phân biệt được: gộp vào đúng một lần, và từ lần ấy chưa ai sửa gì.
  create temporary table roots on commit drop as
    select t.*, t.leaf as alone,
           (select count(*) = 1 and bool_and(m.removed_at = t.updated_at and m.erased_at is null)
              from public.contacts m where m.merged_into = t.id) as clean,
           (select max(m.removed_at) from public.contacts m where m.merged_into = t.id) as merged_at
      from trees t where t.id = t.root and t.erased_at is null;

  -- 6a. Số còn đứng ở liên hệ được giữ.
  insert into public.contact_numbers (company_id, contact_id, phone, side, entered_at)
    select distinct x.company_id, x.root, p, x.id, x.last_at
      from roots k join trees x on x.root = k.id and x.id <> k.id and x.leaf
      cross join lateral unnest(x.phones) p
     where p = any (k.phones);
  insert into public.contact_numbers (company_id, contact_id, phone, side, entered_at)
    select distinct k.company_id, k.id, p,
           case when k.alone then k.id when k.clean and not c.carried then k.id end,
           case when k.clean and not c.carried then k.merged_at - interval '1 microsecond' else k.last_at end
      from roots k cross join lateral unnest(k.phones) p
      cross join lateral (
        select exists (select from trees x where x.root = k.id and x.id <> k.id and p = any (x.phones)) as carried) c
     where not exists (select from public.contact_numbers n where n.contact_id = k.id and n.phone = p);
  -- 6b. Số đã bỏ mà dòng cũ còn cho biết, hay không loại trừ được: một liên hệ đã sửa có thể đã bỏ một số.
  insert into public.contact_numbers (company_id, contact_id, side, entered_at, gone_at)
    select x.company_id, x.root, case when x.leaf then x.id end, x.last_at, greatest(k.last_at, x.last_at)
      from roots k join trees x on x.root = k.id and x.id <> k.id
     where not x.phones <@ k.phones;
  insert into public.contact_numbers (company_id, contact_id, side, entered_at, gone_at)
    select k.company_id, k.id, case when k.alone then k.id end, k.created_at, k.updated_at
      from roots k where k.updated_at is not null and not coalesce(k.clean, false);

  -- 6c. Bên của từng căn: trước lần gộp đầu là của chính liên hệ; rồi đi lại từng lần gộp theo thứ tự.
  update public.listing_owners o set side = o.contact_id
    from trees t where t.id = o.contact_id and (t.first_merge is null or o.created_at < t.first_merge);
  for r in select m.id, m.merged_into, m.removed_at from public.contacts m
            where m.merged_into is not null order by m.removed_at, m.id loop
    update public.listing_owners o set side = g.side
      from public.listing_owners g
     where o.contact_id = r.merged_into and o.created_at = r.removed_at
       and g.contact_id = r.id and g.listing_id = o.listing_id and g.removed_at = r.removed_at;
    update public.listing_owners o set side = null
     where o.contact_id = r.merged_into and o.created_at < r.removed_at
       and (o.removed_at is null or o.removed_at > r.removed_at)
       and exists (select from public.listing_owners g
                    where g.contact_id = r.id and g.listing_id = o.listing_id and g.removed_at = r.removed_at);
  end loop;

  -- 6d. Ai đã gắn thì nhớ chỗ đứng; và ở liên hệ chưa từng gộp thì coi mỗi số của họ là đã tìm ra người ấy, để không chủ nhà
  --     nào bị khoá vì ngày phát hành. Liên hệ đã từng gộp thì phải tìm lại.
  update public.conversations v set stood_before = v.contact_id where v.contact_id is not null;
  insert into public.number_lookups (company_id, number_id, account, conversation_id, first_at, last_at)
    select v.company_id, n.id, v.account, v.id, '-infinity', '-infinity'
      from public.conversations v
      join public.contact_numbers n on n.contact_id = v.contact_id and n.company_id = v.company_id and n.phone is not null
     where not exists (select from public.contacts m where m.merged_into = v.contact_id);

  -- 6e. Kênh. Nối một lần: chưa đổi số. Nối lại từ hai lần: có thể đã đổi, nên tính là đổi ngay từ lúc nối đầu. Trước khi 072 chạy
  --     không tin nào ghi được, nên giờ ấy không muộn hơn lần nối đầu.
  if to_regclass('public.schema_migrations') is not null then
    execute 'select min(applied_at) from public.schema_migrations where name = $1' into v_first using '072_hop_thu_zalo.sql';
  end if;
  update public.messaging_channels c
     set first_connected_at = f.at, account_changed_at = case when c.generation = 1 then 'infinity' else f.at end
    from (select k.id, least(k.connected_at,
                 (select min(v.started_at) from public.conversations v where v.channel_id = k.id),
                 (select min(t.placed_at) from public.messaging_tasks t where t.channel_id = k.id),
                 case when k.generation > 1 then v_first end) as at
            from public.messaging_channels k where k.generation > 0) f
   where f.id = c.id;
end $$;

-- 7. Nguồn của từng số, ghi cùng lúc với danh sách số của liên hệ, dù sửa từ màn nào hay từ tệp nhập. So với các dòng đang đứng, không
--    so với danh sách cũ: lần gộp đã dời dòng của bên kia sang trước khi danh sách của bên được giữ đổi.
create function app.keep_contact_numbers() returns trigger
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
begin
  if new.erased_at is not null then
    delete from public.contact_numbers n where n.contact_id = new.id;
    return null;
  end if;
  if new.merged_into is not null then
    update public.contact_numbers n set contact_id = new.merged_into where n.contact_id = new.id;
    return null;
  end if;
  update public.contact_numbers n set phone = null, gone_at = now()
   where n.contact_id = new.id and n.phone <> all (string_to_array(new.phones, ', '));
  insert into public.contact_numbers (company_id, contact_id, phone, side)
    select distinct new.company_id, new.id, p, new.id
      from unnest(string_to_array(new.phones, ', ')) p
     where not exists (select from public.contact_numbers n where n.contact_id = new.id and n.phone = p);
  return null;
end $f$;
create trigger keep_contact_numbers_added after insert on contacts
  for each row execute function app.keep_contact_numbers();
create trigger keep_contact_numbers_changed after update of phones, merged_into, erased_at on contacts
  for each row when (new.phones is distinct from old.phones or new.merged_into is distinct from old.merged_into
                     or new.erased_at is distinct from old.erased_at)
  execute function app.keep_contact_numbers();

-- 8. Bên của căn. Chủ nhà ghi bằng một số thì căn là của bên mà số ấy được ghi cho; hai bên cùng mang số ấy, hay số ghi sau khi bên ấy
--    đã nhận một lần gộp, thì không nói được gì. Không có số: chính liên hệ ấy khi chưa từng gộp.
--    Chỉ người được ghi chủ nhà mới hỏi được, như app.contact_for_phone (022).
create function app.contact_number_side(p_contact uuid, p_phone text) returns uuid
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
begin
  if v_company is null or app.allowed('addListingOwner') is null then
    raise exception 'contact_number_side: addListingOwner does not allow this' using errcode = '42501';
  end if;
  if p_phone is null then
    return (select c.id from public.contacts c
             where c.id = p_contact and c.company_id = v_company and c.merged_into is null
               and not exists (select from public.contacts m where m.merged_into = c.id));
  end if;
  return (select case when count(*) = 1 and bool_and(n.side is not null and not exists (
                             select from public.contacts m where m.merged_into = n.side and m.removed_at <= n.entered_at))
                      then (array_agg(n.side))[1] end
            from public.contact_numbers n
           where n.contact_id = p_contact and n.company_id = v_company and n.phone = p_phone);
end $f$;

--    Lần gộp đóng dòng của bên này và mở dòng ở bên kia: dòng mở ra mang bên của dòng vừa đóng. Cả hai bên cùng làm chủ một căn thì
--    chỉ một dòng ở lại, và dòng ấy thôi nói về bên nào.
create function app.keep_owner_side() returns trigger
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_side uuid;
begin
  if tg_op = 'INSERT' then
    select o.side into v_side
      from public.listing_owners o join public.contacts c on c.id = o.contact_id
     where o.listing_id = new.listing_id and o.company_id = new.company_id and o.removed_at = now()
       and c.merged_into = new.contact_id and c.removed_at = now();
    if found then
      new.side := v_side;
    end if;
    return new;
  end if;
  update public.listing_owners o set side = null
    from public.contacts c
   where c.id = new.contact_id and c.merged_into is not null and c.removed_at = now()
     and o.contact_id = c.merged_into and o.listing_id = new.listing_id and o.removed_at is null and o.side is not null;
  return null;
end $f$;
create trigger keep_owner_side_opened before insert on listing_owners
  for each row execute function app.keep_owner_side();
create trigger keep_owner_side_closed after update of removed_at on listing_owners
  for each row when (old.removed_at is null and new.removed_at is not null)
  execute function app.keep_owner_side();

--    Luật của 022 thêm một vế: bên của căn chỉ mất đi được, không ai viết lại nó.
create or replace function app.listing_owner_removal_only() returns trigger language plpgsql as $f$
begin
  if (new.id, new.company_id, new.contact_id, new.listing_id, new.contact_type, new.created_by, new.created_at)
     is distinct from
     (old.id, old.company_id, old.contact_id, old.listing_id, old.contact_type, old.created_by, old.created_at)
     or (new.side is not null and new.side is distinct from old.side) then
    raise exception 'listing_owners: only removed_at and removed_by change' using errcode = '42501';
  end if;
  return new;
end $f$;

-- 9. Ai phụ trách một cuộc: một luật, ở đây và không ở đâu khác. Người còn làm ở sàn, mang một vai được nhắn, và đang giữ một căn của
--    chủ nhà ấy ('unit') hay được giao cuộc sau lần vào sàn gần nhất ('assigned'). Giữ căn mà cũng được giao thì là 'unit'. Khoá, gỡ
--    hay mời lại một người không phải ghi gì vào cuộc. Vai Đầu khách không bao giờ tính ở đây, dù bảng quyền sau này cho vai ấy nhắn:
--    ai mất vai Đầu chủ mà căn còn đứng tên thì không đọc lại được cuộc với chủ nhà.
create function app.messaging_in_charge(p_company uuid, p_user uuid default null, p_conversation uuid default null)
  returns table (conversation_id uuid, user_id uuid, how text)
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  with working as materialized (
    select m.user_id, coalesce(m.invited_at, '-infinity') as since
      from public.company_members m
     where m.company_id = p_company and (p_user is null or m.user_id = p_user)
       and m.locked_at is null and m.removed_at is null
       and exists (select from app.permissions p where p.action = 'sendMessage' and p.role = any (m.roles) and p.role <> 'BuyerAgent')
  )
  select x.conversation_id, x.user_id, max(x.how)
    from (select v.id as conversation_id, w.user_id, 'unit' as how
            from working w
            join public.listings l on l.company_id = p_company and l.list_agent_user_id = w.user_id and l.removed_at is null
            join public.listing_owners o on o.listing_id = l.id and o.company_id = p_company and o.removed_at is null
            join public.conversations v on v.contact_id = o.contact_id and v.company_id = p_company
           where p_conversation is null or v.id = p_conversation
          union all
          select v.id, w.user_id, 'assigned'
            from working w
            join public.conversations v on v.assigned_to = w.user_id and v.company_id = p_company and v.assigned_at >= w.since
           where p_conversation is null or v.id = p_conversation) x
   group by x.conversation_id, x.user_id;
$f$;

--    Các cuộc người của phiên phụ trách, cho luật theo dòng.
create function app.my_conversations() returns setof uuid
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select g.conversation_id from app.messaging_in_charge(app.current_company_id(), identity.session_user_id()) g;
$f$;

--    Cuộc nào của sàn đang có người phụ trách: chỉ mã cuộc, và chỉ trong phiên của một người. Vai của dịch vụ không gọi được
--    messaging_in_charge, vì hàm ấy nói ai giữ căn của người nhắn.
create function app.conversations_in_charge() returns setof uuid
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select distinct g.conversation_id from app.messaging_in_charge(app.current_company_id()) g
   where identity.session_user_id() is not null;
$f$;

--    Luật, ở một chỗ: người này còn quyền làm việc này không. Phạm vi toàn sàn thì được. Phạm vi của mình: hỏi về một cuộc thì phải
--    đang phụ trách cuộc ấy; hỏi về một liên hệ thì phải đang giữ một căn của người ấy, như 072, qua một vai khác Đầu khách. Chỉ hai
--    hàm hỏi ở dưới gọi hàm này; vai của dịch vụ không gọi được.
create function app.messaging_right_holds(p_company uuid, p_user uuid, p_contact uuid, p_action text, p_conversation uuid)
  returns boolean
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select case
    when s.widest is null then false
    -- Liên hệ đã gỡ: không ai đọc được cuộc của họ (mục 11), nên cũng không ai gửi, giao, hay báo mình đang mở được.
    when exists (select from public.contacts c
                  where c.company_id = p_company and c.removed_at is not null and c.merged_into is null
                    and c.id = coalesce(p_contact, (select coalesce(v.contact_id, v.saved_contact) from public.conversations v
                                                     where v.id = p_conversation and v.company_id = p_company))) then false
    when s.widest = 'company' then true
    when p_conversation is not null then
      exists (select from app.messaging_in_charge(p_company, p_user, p_conversation))
    when p_contact is null then true
    else
      s.beside_buyers and exists (select from public.listing_owners o
                join public.listings l on l.id = o.listing_id and l.company_id = o.company_id
               where o.contact_id = p_contact and o.company_id = p_company and o.removed_at is null
                 and l.removed_at is null and l.list_agent_user_id = p_user)
  end
  from (select case when bool_or(p.scope = 'company') then 'company' when count(*) > 0 then 'own' end as widest,
               bool_or(p.role <> 'BuyerAgent') as beside_buyers
          from public.company_members m
          join app.permissions p on p.role = any (m.roles) and p.action = p_action
         where m.company_id = p_company and m.user_id = p_user and m.locked_at is null and m.removed_at is null) s;
$f$;
--    Người chỉ là khách mua, khách thuê: chưa từng đứng tên căn nào, và loại liên hệ không có chủ nhà. Không ai tìm hay mời họ trên Zalo.
create function app.messaging_only_buys(p_company uuid, p_contact uuid) returns boolean
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select not exists (select from public.listing_owners o where o.contact_id = p_contact and o.company_id = p_company)
     and not exists (select from public.contacts c
                      where c.id = p_contact and c.company_id = p_company and c.contact_types && array['Seller', 'Landlord']);
$f$;
--    Câu hỏi về một người, lúc bấm. Vế khách mua chỉ được trả lời trong phiên của chính người bấm: hai hàm mà dịch vụ gọi từ chối phiên
--    của người, nên câu này không cho chúng biết ai là khách mua. Từ 076 cả câu chỉ còn được trả lời
--    trong phiên ấy: khi đó chỉ đổi hàm này, không đổi luật ở trên, vì câu hỏi theo mã việc đứng trên luật chứ không đứng trên hàm này.
drop function app.messaging_still_allowed(uuid, uuid, uuid, text);
create function app.messaging_still_allowed(p_company uuid, p_user uuid, p_contact uuid, p_action text,
                                            p_conversation uuid default null) returns boolean
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select app.messaging_right_holds(p_company, p_user, p_contact, p_action, p_conversation)
     and (p_contact is null or p_action not in ('findOwnerOnZalo', 'sendFriendInvitation')
          or identity.session_user_id() is distinct from p_user
          or not app.messaging_only_buys(p_company, p_contact));
$f$;
--    Câu hỏi về một việc đang chờ, lúc giao: việc này còn được đi không. Theo mã của việc, không theo liên hệ nào; hỏi lại đúng luật ở
--    trên cho người đã bấm, và tìm hay mời thì người kia vẫn không chỉ là khách mua. Mọi câu «không» như nhau: đổi vai, thôi giữ căn,
--    thành khách mua, hay không có việc ấy. Sàn lấy từ dòng của việc. Việc máy tự đặt (đọc hồ sơ) không có người bấm: không hỏi ở đây.
--    messaging_refusal hỏi câu này từ 076, trên thân hàm của 073, và quyền gọi cũng cấp ở đó; ZL-8a (083) thay thân hàm này.
create function app.messaging_task_still_stands(p_task uuid) returns boolean
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select exists (
    select from public.messaging_tasks t left join public.conversation_entries e on e.id = t.entry_id
     where t.id = p_task and t.state = 'waiting' and t.requested_by is not null
       and app.messaging_right_holds(t.company_id, t.requested_by, t.contact_id, app.messaging_task_action(t.kind), e.conversation_id)
       and (t.kind = 'send-text' or t.contact_id is null or not app.messaging_only_buys(t.company_id, t.contact_id)));
$f$;

-- 10. Bảng quyền (Hỏi-4, chủ kho duyệt ở Cổng Phạm vi): Trưởng nhóm và Quản trị sàn đọc, trả lời, ghi chú, bấm Xong ở mọi cuộc của sàn;
--     tìm trên Zalo thêm Trưởng nhóm. Quyền giao, lưu người lạ và mở khoá đi cùng tệp mở cửa của chúng.
insert into app.permissions (action, role, scope) values
  ('viewConversations', 'TeamLead', 'company'),
  ('viewConversations', 'CompanyAdmin', 'company'),
  ('sendMessage', 'TeamLead', 'company'),
  ('sendMessage', 'CompanyAdmin', 'company'),
  ('addInternalNote', 'TeamLead', 'company'),
  ('addInternalNote', 'CompanyAdmin', 'company'),
  ('changeConversationStatus', 'TeamLead', 'company'),
  ('changeConversationStatus', 'CompanyAdmin', 'company'),
  ('findOwnerOnZalo', 'TeamLead', 'company');

-- 11. Bốn luật thu hẹp của 072 viết lại trên hàm ở mục 9. Tin của người lạ chưa lưu chỉ đọc được trong 30 ngày, kể cả khi chưa dọn;
--     câu con đọc bảng cuộc dưới luật của chính bảng ấy.
--     Cuộc của liên hệ đã gỡ không đọc được, nên cũng không ghi chú, không bấm Xong được, với mọi vai. Vẫn được giữ: gắn sang một liên
--     hệ đang dùng thì hiện lại. Người lạ đã lưu thành liên hệ mà chưa gắn chủ nhà nào thì theo liên hệ đã lưu; đã gắn thì chỉ theo
--     liên hệ đang gắn. Gộp cũng đặt removed_at, nhưng là một người sang bên giữ lại, không phải bị gỡ.
create function app.conversations_of_removed_contacts() returns setof uuid
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select v.id from public.conversations v
    join public.contacts c on c.id = coalesce(v.contact_id, v.saved_contact) and c.company_id = v.company_id
   where v.company_id = app.current_company_id() and c.removed_at is not null and c.merged_into is null;
$f$;
drop policy conversations_read_by_permission on conversations;
create policy conversations_read_by_permission on conversations as restrictive for select
  using (((select app.allowed('viewConversations')) = 'company'
          or ((select app.allowed('viewConversations')) = 'own' and id in (select app.my_conversations())))
         and id not in (select app.conversations_of_removed_contacts()));
drop policy conversations_update_by_permission on conversations;
create policy conversations_update_by_permission on conversations as restrictive for update
  using (((select app.allowed('changeConversationStatus')) = 'company'
          or ((select app.allowed('changeConversationStatus')) = 'own' and id in (select app.my_conversations())))
         and id not in (select app.conversations_of_removed_contacts()))
  with check (((select app.allowed('changeConversationStatus')) = 'company'
               or ((select app.allowed('changeConversationStatus')) = 'own' and id in (select app.my_conversations())))
              and id not in (select app.conversations_of_removed_contacts()));
drop policy conversation_entries_read_by_permission on conversation_entries;
create policy conversation_entries_read_by_permission on conversation_entries as restrictive for select
  using (conversation_id in (select c.id from conversations c)
         and (arrived_at > now() - interval '30 days'
              or conversation_id in (select c.id from conversations c
                                      where c.contact_id is not null or c.saved_contact is not null)));
drop policy conversation_entries_insert_by_permission on conversation_entries;
create policy conversation_entries_insert_by_permission on conversation_entries as restrictive for insert
  with check (((select app.allowed('addInternalNote')) = 'company'
               or ((select app.allowed('addInternalNote')) = 'own' and conversation_id in (select app.my_conversations())))
              and kind = 'note' and author_user_id::text = current_setting('app.user_id', true)
              and conversation_id in (select c.id from conversations c));

-- 12. Bốn hàm của 072, chép nguyên thân và chỉ đổi chỗ nói ở đây.
--     Dọn: cuộc đã lưu thành liên hệ thì không mất tin, không mất cuộc; thêm một câu dọn number_lookups.
create or replace function app.messaging_tidy(p_company uuid) returns void language plpgsql
  set search_path = pg_catalog, pg_temp
as $f$
declare
  r record;
begin
  for r in
    select t.id, t.state, t.kind, t.placed_at, t.granted_at, c.service_seen_at,
           c.state in ('new', 'expired', 'disconnected') as closed,
           c.account_generation = c.generation and c.account <> t.account as other_account
      from public.messaging_tasks t join public.messaging_channels c on c.id = t.channel_id
     where t.state in ('waiting', 'granted') and (p_company is null or t.company_id = p_company)
     order by t.placed_at
  loop
    if r.state = 'granted' then
      if r.granted_at <= now() - interval '60 seconds' then
        perform app.messaging_end_task(r.id, 'unclear', null, r.granted_at + interval '60 seconds');
      end if;
    elsif r.closed then
      perform app.messaging_end_task(r.id, 'not-done', 'offline');
    elsif r.other_account then
      perform app.messaging_end_task(r.id, 'not-done', 'wrong-account');
    elsif r.kind = 'read-profile' then
      if r.placed_at <= now() - interval '1 day' then
        perform app.messaging_end_task(r.id, 'not-done', 'waited');
      end if;
    elsif r.placed_at <= now() - interval '60 seconds' then
      -- Dịch vụ còn nói trong nửa sau của phút ấy thì nó bận, không phải im.
      perform app.messaging_end_task(
        r.id, 'not-done', case when r.service_seen_at >= r.placed_at + interval '30 seconds' then 'waited' else 'offline' end,
        r.placed_at + interval '60 seconds');
    end if;
  end loop;

  update public.messaging_tasks t set found_name = null, found_avatar = null, greeting = null
   where t.ended_at <= now() - interval '2 minutes' and (p_company is null or t.company_id = p_company)
     and (t.found_name is not null or t.found_avatar is not null or t.greeting is not null);
  update public.messaging_tasks t set phone = null, zalo_user = null
   where t.ended_at <= now() - interval '15 minutes' and (p_company is null or t.company_id = p_company)
     and (t.phone is not null or t.zalo_user is not null);

  delete from public.conversation_entries e using public.conversations v
   where v.id = e.conversation_id and v.contact_id is null and v.saved_contact is null and e.arrived_at <= now() - interval '30 days'
     and (p_company is null or v.company_id = p_company);
  delete from public.conversations v
   where v.contact_id is null and v.saved_contact is null and (p_company is null or v.company_id = p_company)
     and not exists (select from public.conversation_entries e where e.conversation_id = v.id);
  -- Số của liên hệ đã xoá dữ liệu thì điều Zalo trả lời về nó cũng hết nghĩa.
  delete from public.number_lookups l
   where (p_company is null or l.company_id = p_company)
     and not exists (select from public.contact_numbers n where n.id = l.number_id);
  -- Chỉ giữ ai đang mở lúc này, không giữ ai đã xem. Dòng ai đang ghi thì để lần sau.
  delete from public.conversation_viewers w
   where (w.conversation_id, w.user_id) in (
     select s.conversation_id, s.user_id from public.conversation_viewers s
      where s.seen_at <= now() - interval '45 seconds' and (p_company is null or s.company_id = p_company)
        for update skip locked);
end $f$;

--     Nhận một tin: tin cũ hơn 30 ngày chỉ bị bỏ khi cuộc chưa gắn liên hệ và cũng chưa lưu thành liên hệ.
create or replace function app.messaging_store_message(p_instance uuid, p_message jsonb) returns boolean language plpgsql
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_channel public.messaging_channels;
  v_id      uuid;
  v_contact uuid;
  v_seq     bigint;
  v_from    text := p_message ->> 'from';
  v_ref     text := p_message ->> 'messageRef';
  v_body    text := p_message -> 'body' ->> 'kind';
  v_wrote   timestamptz := now() - least((p_message ->> 'agoMs')::bigint, 31536000000) * interval '1 millisecond';
begin
  select * into v_channel from public.messaging_channels c
   where c.id = (p_message ->> 'channelId')::uuid and c.lease_instance = p_instance
     and c.state in ('connected', 'dropped', 'expired');
  if not found then
    return true;
  end if;
  if v_channel.account_generation is distinct from v_channel.generation then
    return false;
  end if;
  if v_channel.account <> p_message ->> 'account' or v_wrote < v_channel.account_since then
    return true;
  end if;
  select v.id, coalesce(v.contact_id, v.saved_contact) into v_id, v_contact from public.conversations v
   where v.channel_id = v_channel.id and v.account = v_channel.account and v.zalo_user = v_from for update;
  -- Tin của người chưa nhận ra chỉ giữ 30 ngày: lần nối lại sau không đưa tin đã hết hạn về lần nữa.
  if v_contact is null and v_wrote <= now() - interval '30 days' then
    return true;
  end if;
  if v_id is null then
    if v_body = 'unreadable' or v_wrote < v_channel.erased_at then
      return true;
    end if;
    insert into public.conversations (company_id, channel_id, account, zalo_user)
      values (v_channel.company_id, v_channel.id, v_channel.account, v_from) returning id into v_id;
    if 'read-profile' = any (v_channel.can) then
      insert into public.messaging_tasks (company_id, channel_id, account, kind, zalo_user)
        values (v_channel.company_id, v_channel.id, v_channel.account, 'read-profile', v_from);
    end if;
  elsif exists (select from public.conversation_entries e where e.conversation_id = v_id and e.message_ref = v_ref) then
    return true;
  end if;
  insert into public.conversation_entries (company_id, conversation_id, kind, body, text, cut, message_ref, wrote_at)
    values (v_channel.company_id, v_id, 'in', v_body, p_message -> 'body' ->> 'text',
            coalesce((p_message -> 'body' ->> 'cut')::boolean, false), v_ref, v_wrote)
    returning seq into v_seq;
  update public.conversations v
     set status = 'open', last_in_seq = v_seq, last_entry_at = now(),
         -- Tìm thấy họ từ trước mà nay họ mới nhắn: cuộc bắt đầu từ tin này, không từ lúc tìm.
         started_at = case when v.last_in_seq is null then v_wrote else least(v.started_at, v_wrote) end
   where v.id = v_id;
  update public.messaging_channels c set asked_at = now() where c.id = v_channel.id;
  if v_contact is null then
    perform app.messaging_count_held(v_channel.id);
  end if;
  return true;
end $f$;

--     Báo cáo của dịch vụ: ghi thêm lúc nối lần đầu và lúc đổi số lần đầu.
create or replace function app.messaging_service_report(p_instance text, p_report jsonb) returns jsonb
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_instance uuid := p_instance::uuid;
  v_run      uuid := (p_report ->> 'run')::uuid;
  v_channel  public.messaging_channels;
  v_code     public.messaging_channel_codes;
  v_accepted jsonb := '[]';
  v_settled  jsonb := '[]';
  v_received jsonb := '[]';
  v_at       timestamptz;
  v_stored   boolean;
  -- Tuổi dài nhất còn tính, để một con số vô lý không làm hỏng cả báo cáo.
  c_oldest   constant bigint := 31536000000;
  r          record;
begin
  if coalesce(current_setting('app.user_id', true), '') <> '' or coalesce(current_setting('app.company_id', true), '') <> '' then
    raise exception 'messaging_service_report: not for a person' using errcode = '42501';
  end if;
  perform 1 from public.messaging_channels c order by c.id for update;
  perform app.messaging_clean_codes();
  perform app.messaging_tidy(null);

  for r in
    select * from jsonb_to_recordset(p_report -> 'channels')
      as x("channelId" uuid, "generation" bigint, "state" text, "sinceMs" bigint, "reason" text, "lastMessageAgoMs" bigint)
  loop
    select * into v_channel from public.messaging_channels c
     where c.id = r."channelId" and c.generation = r."generation" and c.lease_instance = v_instance
       and c.state in ('connected', 'dropped');
    continue when not found;
    -- Một bản không có tệp chìa không được kết thúc phiên của bản khác.
    continue when r."reason" = 'key-missing' and v_channel.owner_instance is distinct from v_instance;
    v_at := greatest(v_channel.connected_at, now() - least(r."sinceMs", c_oldest) * interval '1 millisecond');
    -- Dịch vụ đã im quá 90 giây thì lúc mất không muộn hơn lần báo cuối của nó.
    if r."state" = 'dropped' and v_channel.service_seen_at < now() - interval '90 seconds' then
      v_at := least(v_at, v_channel.service_seen_at);
    end if;
    update public.messaging_channels c
       set state = case r."state" when 'open' then 'connected' else r."state" end,
           expired_reason = case when r."state" = 'expired' then coalesce(r."reason", 'refused') end,
           state_at = case when c.state = (case r."state" when 'open' then 'connected' else r."state" end)
                           then c.state_at else v_at end,
           last_message_at = greatest(c.last_message_at,
             case when r."lastMessageAgoMs" is not null then
               greatest(c.connected_at, now() - least(r."lastMessageAgoMs", c_oldest) * interval '1 millisecond') end),
           -- Đứt từ lần nghe cuối khi dịch vụ đã im quá 60 giây, không thì từ lúc kết nối thôi mở.
           out_since = coalesce(c.out_since,
             case when c.service_seen_at < now() - interval '60 seconds' then c.service_seen_at
                  when r."state" <> 'open' and c.state = 'connected' then v_at end),
           service_seen_at = now()
     where c.id = v_channel.id;
    -- Kết nối mở suốt lúc im thì v_at đứng trước chỗ đứt: không thiếu tin nào, và lần đứt được quên.
    if r."state" = 'open' and v_channel.account_generation = v_channel.generation then
      perform app.messaging_end_outage(v_channel.id, v_at);
    end if;
  end loop;

  for r in
    select * from jsonb_to_recordset(p_report -> 'attempts') as x("attemptId" uuid, "step" text, "image" text, "name" text)
  loop
    select * into v_code from public.messaging_channel_codes k where k.id = r."attemptId";
    continue when not found;
    select * into v_channel from public.messaging_channels c where c.id = v_code.channel_id;
    continue when v_channel.lease_instance is distinct from v_instance;

    if r."step" = 'connected' and v_code.step = 'connected' then
      -- Đã nhận rồi mà lời đáp không tới nơi. Nếu sàn đã ngắt từ lúc ấy thì không nhận lại.
      if v_channel.state in ('connected', 'dropped') and v_channel.owner_instance = v_instance then
        v_accepted := v_accepted
          || jsonb_build_object('attemptId', v_code.id, 'generation', v_channel.generation);
      end if;
    elsif v_code.step not in ('asking', 'waiting', 'scanned') then
      continue;
    elsif r."step" = 'connected' then
      update public.messaging_channels c
         set state = 'connected', state_at = now(), expired_reason = null,
             account_name = nullif(left(r."name", 200), ''),
             connected_by = v_code.requested_by, connected_at = now(),
             first_connected_at = coalesce(c.first_connected_at, now()),
             out_since = coalesce(c.out_since, c.disconnected_at),
             disconnected_by = null, disconnected_at = null,
             last_message_at = null, service_seen_at = now(),
             generation = c.generation + 1, owner_instance = v_instance
       where c.id = v_channel.id
      returning c.generation into v_channel.generation;
      update public.messaging_channel_codes k set step = 'connected', image = null, name = null where k.id = v_code.id;
      v_accepted := v_accepted || jsonb_build_object('attemptId', v_code.id, 'generation', v_channel.generation);
    elsif r."step" <> v_code.step and not (r."step" = 'waiting' and v_code.step = 'scanned') then
      update public.messaging_channel_codes k
         set step = r."step",
             image = case when r."step" = 'waiting' then r."image" end,
             name = case when r."step" = 'scanned' then nullif(left(r."name", 200), '') end,
             expires_at = coalesce(k.expires_at, now() + interval '100 seconds')
       where k.id = v_code.id;
    end if;
  end loop;

  if v_run is null then
    return jsonb_build_object('accepted', v_accepted);
  end if;

  if p_report ? 'can' then
    update public.messaging_channels c
       set can = array(select jsonb_array_elements_text(p_report -> 'can'))
     where c.lease_instance = v_instance;
  end if;

  -- Tài khoản của lần nối này, nghe lần đầu. Cùng số thì đứt bao lâu nói bấy lâu; số khác thì bắt đầu lại từ lúc nối.
  for r in
    select * from jsonb_to_recordset(p_report -> 'accounts') as x("channelId" uuid, "generation" bigint, "account" text)
  loop
    select * into v_channel from public.messaging_channels c
     where c.id = r."channelId" and c.generation = r."generation" and c.lease_instance = v_instance
       and c.state in ('connected', 'dropped') and c.account_generation is distinct from c.generation;
    continue when not found;
    if v_channel.account = r."account" then
      perform app.messaging_end_outage(v_channel.id, v_channel.state_at);
      update public.messaging_channels c set account_generation = c.generation where c.id = v_channel.id;
    else
      update public.messaging_channels c
         set account = r."account", account_generation = c.generation, account_since = c.connected_at,
             -- Số đầu tiên: chưa đổi lần nào. Số khác: giữ lúc đổi đầu tiên, vì từ đó có người đã nhắn mà ở đây không thấy.
             account_changed_at = case when c.account is null then coalesce(c.account_changed_at, 'infinity')
                                       else least(c.account_changed_at, c.connected_at) end,
             out_since = null, gap_from = null, gap_to = null
       where c.id = v_channel.id;
      perform app.messaging_count_held(v_channel.id);
    end if;
  end loop;

  for r in select x.value from jsonb_array_elements(p_report -> 'results') x loop
    perform app.messaging_take_result(v_run, r.value);
    v_settled := v_settled || jsonb_build_array(r.value -> 'taskId');
  end loop;

  for r in select x.value from jsonb_array_elements(p_report -> 'messages') with ordinality x order by x.ordinality loop
    begin
      v_stored := app.messaging_store_message(v_instance, r.value);
    exception when data_exception or integrity_constraint_violation then
      begin
        v_stored := app.messaging_store_message(v_instance, r.value || '{"body": {"kind": "unreadable"}}');
      exception when data_exception or integrity_constraint_violation then
        v_stored := true;
      end;
    end;
    if v_stored then
      v_received := v_received || jsonb_build_array(r.value -> 'messageRef');
    end if;
  end loop;

  return jsonb_build_object('accepted', v_accepted, 'settled', v_settled, 'received', v_received);
end $f$;

--     Zalo của sàn đang thế nào: «có người chưa nhận ra» chỉ khi còn một người lạ đọc được mà chưa ai phụ trách và chưa lưu.
create or replace function app.messaging_state() returns jsonb
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_channel public.messaging_channels;
  v_state   text;
  v_since   timestamptz;
begin
  if v_company is null or v_user is null
     or not app.messaging_still_allowed(v_company, v_user, null, 'viewConversations') then
    return null;
  end if;
  select * into v_channel from public.messaging_channels c where c.company_id = v_company;
  if v_channel.asked_at is null or v_channel.asked_at <= now() - interval '10 seconds' then
    perform 1 from public.messaging_channels c where c.id = v_channel.id for update;
    perform app.messaging_tidy(v_company);
    update public.messaging_channels c set asked_at = now() where c.id = v_channel.id returning * into v_channel;
  end if;

  if v_channel.id is null or v_channel.state in ('new', 'disconnected') then
    v_state := 'not-connected';
  elsif v_channel.state = 'expired' then
    v_state := 'expired';
    v_since := v_channel.state_at;
  elsif app.messaging_ready(v_channel) then
    v_state := 'connected';
  else
    v_state := 'lost';
    v_since := case when v_channel.state = 'dropped' then v_channel.state_at
                    when v_channel.account_generation = v_channel.generation then v_channel.service_seen_at
                    else coalesce(v_channel.out_since, v_channel.connected_at) end;
  end if;
  return jsonb_strip_nulls(jsonb_build_object(
    'state', v_state, 'since', v_since, 'account', v_channel.account,
    'admins', case when v_state in ('expired', 'not-connected') then to_jsonb(app.company_admin_names()) end,
    'gap', case when v_channel.gap_to > now() - interval '24 hours'
                then jsonb_build_object('from', v_channel.gap_from, 'to', v_channel.gap_to) end,
    'held', v_state = 'connected' and exists (
       select from public.conversations v
        where v.company_id = v_company and v.channel_id = v_channel.id and v.account = v_channel.account
          and v.contact_id is null and v.saved_contact is null
          and exists (select from public.conversation_entries e
                       where e.conversation_id = v.id and e.arrived_at > now() - interval '30 days')
          and v.id not in (select g.id from app.conversations_in_charge() g (id))),
    'room', jsonb_build_object('find-user', app.messaging_day_has_room(v_company, 'find-user'),
                               'ask-friend', app.messaging_day_has_room(v_company, 'ask-friend'))));
end $f$;

-- 13. Chủ và quyền gọi, như 072. Vai API gọi được đúng ba hàm mới: cuộc của mình và cuộc của liên hệ đã gỡ, cho luật theo dòng, và
--     bên của một số, cho cửa ghi chủ nhà.
grant create on schema app to quy_hang_identity;
do $$
declare
  f text;
  r text;
begin
  foreach f in array array[
    'app.keep_contact_numbers()', 'app.contact_number_side(uuid, text)', 'app.keep_owner_side()',
    'app.messaging_in_charge(uuid, uuid, uuid)', 'app.my_conversations()', 'app.conversations_in_charge()', 'app.conversations_of_removed_contacts()',
    'app.messaging_still_allowed(uuid, uuid, uuid, text, uuid)', 'app.messaging_only_buys(uuid, uuid)',
    'app.messaging_right_holds(uuid, uuid, uuid, text, uuid)', 'app.messaging_task_still_stands(uuid)'] loop
    execute format('alter function %s owner to quy_hang_identity', f);
    execute format('revoke all on function %s from public', f);
  end loop;
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on contact_numbers, number_lookups, conversation_viewers from %I', r);
      foreach f in array array[
        'app.keep_contact_numbers()', 'app.contact_number_side(uuid, text)', 'app.keep_owner_side()',
        'app.messaging_in_charge(uuid, uuid, uuid)', 'app.my_conversations()', 'app.conversations_in_charge()', 'app.conversations_of_removed_contacts()',
        'app.messaging_still_allowed(uuid, uuid, uuid, text, uuid)', 'app.messaging_only_buys(uuid, uuid)',
        'app.messaging_right_holds(uuid, uuid, uuid, text, uuid)', 'app.messaging_task_still_stands(uuid)'] loop
        execute format('revoke all on function %s from %I', f, r);
      end loop;
    end if;
  end loop;
end $$;
revoke create on schema app from quy_hang_identity;
grant execute on function app.conversations_in_charge(), app.messaging_still_allowed(uuid, uuid, uuid, text, uuid)
  to quy_hang_messaging;
-- app.messaging_task_still_stands chưa cấp cho ai. 076 cấp cho vai của dịch vụ, cùng lúc đóng câu hỏi về người ở ngoài phiên: có cả hai
-- câu trả lời cạnh nhau thì chỗ lệch nói ra «khách mua».
grant execute on function app.messaging_task_action(text) to quy_hang_identity;
grant execute on function app.my_conversations(), app.conversations_of_removed_contacts(), app.contact_number_side(uuid, text)
  to quy_hang_app;
