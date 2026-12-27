-- 072_hop_thu_zalo.sql · Hộp thư Zalo (hàng ZL-2, hồ sơ hop-thu-doc-va-tra-loi, quyết định 0101): cuộc trò chuyện với chủ nhà,
-- từng tin và ghi chú trong đó, và việc giao cho dịch vụ giữ kết nối. Ba bảng của sàn, luật theo dòng ép buộc (SP-1). Đầu chủ
-- thấy cuộc của chủ nhà đang có căn mình giữ; không có danh sách phân cuộc nào. Tin đi chỉ ghi được qua app.messaging_place_task,
-- mang tên người bấm, tới đúng một người (SP-3); dịch vụ làm mỗi việc nhiều nhất một lần.
-- Chủ kho duyệt phần dịch vụ chạm thêm ở Cổng Phạm vi (hop-thu-doc-va-tra-loi#d-20261224T040817Z-25, Hỏi-4) và tám hàm đặc
-- quyền mới ở Cổng 1.5 (#d-20261224T044759Z-29). Mọi nơi giữ khoá theo một thứ tự: kênh, cuộc, việc. Ba bảng không khoá ngoài
-- tới liên hệ hay thành viên, nên không ai đang giữ kênh phải chờ một liên hệ. Các con số 20 giây, 60 giây, 100 lượt là của
-- LIMITS ở src/modules/messaging/service-protocol.ts; bài đo: tests/db/hop-thu.db.test.ts, tests/db/hop-thu-viec.db.test.ts.

-- 1. Kênh nhớ thêm: tài khoản đang nối (chỉ dấu băm) và lần nối đã báo nó; việc bản dịch vụ làm được; lần đứt gần nhất; giờ xoá
--    dữ liệu cá nhân gần nhất; tin của người chưa nhận ra còn giữ tới lúc nào; lúc gần nhất có người hay tin cần dịch vụ.
alter table messaging_channels
  add column account             text check (char_length(account) between 1 and 100),
  add column account_generation  integer,
  add column account_since       timestamptz,
  add column can                 text[] not null default '{}',
  add column out_since           timestamptz,
  add column gap_from            timestamptz,
  add column gap_to              timestamptz,
  add column erased_at           timestamptz,
  add column held_until          timestamptz,
  add column asked_at            timestamptz,
  add constraint messaging_channels_account check (
    (account is null) = (account_since is null) and (account is null) = (account_generation is null)),
  add constraint messaging_channels_gap check ((gap_from is null) = (gap_to is null));

-- 2. Cuộc trò chuyện: một người dùng Zalo trên một tài khoản của sàn. Chưa có liên hệ khi chưa nhận ra người ấy.
create table conversations (
  id                 uuid primary key default gen_random_uuid(),
  company_id         uuid not null references companies (id),
  channel_id         uuid not null,
  account            text not null,
  zalo_user          text not null check (char_length(zalo_user) between 1 and 100),
  contact_id         uuid,
  status             text not null default 'open' check (status in ('open', 'done')),
  -- Giờ viết của tin sớm nhất đã có, hay lúc tìm thấy người ấy trên Zalo. Hàng ZL-3 so với giờ thêm số của liên hệ.
  started_at         timestamptz not null default now(),
  -- Chỗ, theo thứ tự vào sản phẩm, của tin cuối chủ nhà nhắn và của tin cuối đã chắc chắn tới chủ nhà.
  last_in_seq        bigint,
  last_delivered_seq bigint,
  -- Giờ của tin cuối, không tính ghi chú. Trống: đã thấy trên Zalo mà chưa có tin nào.
  last_entry_at      timestamptz,
  -- Một số của liên hệ đã bị bỏ: khoá gửi tới khi tìm lại ra đúng người.
  phone_changed_at   timestamptz,
  constraint conversations_company_id_id unique (company_id, id),
  constraint conversations_one_person unique (channel_id, account, zalo_user),
  constraint conversations_channel foreign key (company_id, channel_id) references messaging_channels (company_id, id)
);
create index conversations_contact_idx on conversations (company_id, contact_id);
create index conversations_unknown_idx on conversations (company_id) where contact_id is null;

-- 3. Tin và ghi chú. Chỉ tin đi và ghi chú có người viết; chỉ tin đi có kết cục chuyển. Ghi chú là một loại dòng khác tin.
create table conversation_entries (
  id               uuid primary key default gen_random_uuid(),
  seq              bigint not null generated always as identity,
  company_id       uuid not null references companies (id),
  conversation_id  uuid not null,
  kind             text not null check (kind in ('in', 'out', 'note')),
  author_user_id   uuid,
  author_name      text check (char_length(author_name) between 1 and 200),
  body             text not null default 'text'
                     check (body in ('text', 'photo', 'file', 'voice', 'sticker', 'other', 'unreadable')),
  text             text check (char_length(text) <= 10000),
  cut              boolean not null default false,
  message_ref      text check (char_length(message_ref) between 1 and 200),
  wrote_at         timestamptz not null default now(),
  arrived_at       timestamptz not null default now(),
  delivery         text check (delivery in ('sending', 'delivered', 'not-sent', 'unclear')),
  why              text,
  request_id       uuid,
  constraint conversation_entries_kind unique (company_id, id, kind),
  constraint conversation_entries_one_message unique (conversation_id, message_ref),
  constraint conversation_entries_one_request unique (company_id, request_id),
  constraint conversation_entries_conversation foreign key (company_id, conversation_id)
    references conversations (company_id, id) on delete cascade,
  constraint conversation_entries_author check (
    (kind = 'in') = (author_user_id is null) and (kind = 'in') = (author_name is null)
    and (kind = 'in') = (request_id is null)),
  constraint conversation_entries_delivery check ((kind = 'out') = (delivery is not null) and (kind = 'out' or why is null)),
  constraint conversation_entries_ref check (case kind when 'in' then message_ref is not null when 'note' then message_ref is null else true end),
  constraint conversation_entries_text check (
    (body = 'text') = (text is not null)
    and (kind = 'in' or (body = 'text' and not cut and char_length(text) <= 2000 and btrim(text, E' \t\r\n') <> '')))
);
create index conversation_entries_order_idx on conversation_entries (conversation_id, seq);

-- 4. Việc giao cho dịch vụ, mỗi việc nhắm đúng một người. Việc gửi trỏ tới một dòng loại «out»: khoá ngoài mang cả loại dòng,
--    nên không vai nào giao được một ghi chú. Chỉ read-profile không có người bấm: nó đọc, không gửi gì cho ai.
create table messaging_tasks (
  id            uuid primary key default gen_random_uuid(),
  company_id    uuid not null references companies (id),
  channel_id    uuid,
  account       text,
  kind          text not null check (kind in ('send-text', 'find-user', 'read-profile', 'ask-friend')),
  requested_by  uuid,
  request_id    uuid,
  contact_id    uuid,
  phone         text check (phone ~ '^0[0-9]{9}$'),
  zalo_user     text check (char_length(zalo_user) between 1 and 100),
  card          boolean not null default false,
  greeting      text check (char_length(greeting) between 1 and 150),
  entry_id      uuid,
  entry_kind    text not null generated always as ('out') stored,
  state         text not null default 'waiting' check (state in ('waiting', 'granted', 'done', 'not-done', 'unclear')),
  why           text,
  code          integer,
  run           uuid,
  placed_at     timestamptz not null default now(),
  granted_at    timestamptz,
  ended_at      timestamptz,
  found         boolean,
  found_name    text,
  found_avatar  text,
  relation      text check (relation in ('friend', 'asked', 'asked-us', 'none', 'unknown')),
  now_state     text check (now_state in ('asked', 'friend')),
  constraint messaging_tasks_channel foreign key (company_id, channel_id) references messaging_channels (company_id, id),
  constraint messaging_tasks_entry foreign key (company_id, entry_id, entry_kind)
    references conversation_entries (company_id, id, kind) on delete cascade,
  constraint messaging_tasks_person check (
    (kind = 'read-profile') = (requested_by is null) and (kind = 'read-profile') = (request_id is null)),
  constraint messaging_tasks_sends_an_entry check ((kind = 'send-text') = (entry_id is not null)),
  constraint messaging_tasks_state check (
    (state in ('waiting', 'granted')) = (ended_at is null) and (run is null) = (granted_at is null)
    and (state <> 'waiting' or run is null) and (state <> 'granted' or run is not null)
    -- Sàn chưa từng nối Zalo thì việc hết ngay từ lúc đặt.
    and (state = 'not-done' or (channel_id is not null and account is not null)))
);
create unique index messaging_tasks_one_request on messaging_tasks (company_id, request_id) where request_id is not null;
create unique index messaging_tasks_one_at_a_time on messaging_tasks (channel_id) where state = 'granted';
create index messaging_tasks_going_idx on messaging_tasks (company_id) where state in ('waiting', 'granted');
create index messaging_tasks_day_idx on messaging_tasks (company_id, kind, placed_at);
create index messaging_tasks_entry_idx on messaging_tasks (entry_id) where entry_id is not null;
create index messaging_tasks_inputs_idx on messaging_tasks (ended_at)
  where phone is not null or zalo_user is not null or greeting is not null or found_name is not null or found_avatar is not null;

-- 5. Bảng quyền: năm thao tác, chỉ Đầu chủ, «của mình» là căn mình giữ (Cổng Phạm vi, 24/12/2026).
insert into app.permissions (action, role, scope) values
  ('viewConversations', 'ListAgent', 'own'),
  ('sendMessage', 'ListAgent', 'own'),
  ('addInternalNote', 'ListAgent', 'own'),
  ('changeConversationStatus', 'ListAgent', 'own'),
  ('findOwnerOnZalo', 'ListAgent', 'own');

-- 6. Các liên hệ đang là chủ nhà của ít nhất một căn người của phiên giữ. Chạy bằng quyền người gọi: luật của căn và của chủ
--    nhà vẫn áp, nên căn đã xoá hay của sàn khác không tính. Vai API không vào được schema identity, nên đọc người của phiên như
--    mọi luật theo dòng khác.
create function app.my_owner_contacts() returns setof uuid
  language sql stable
  set search_path = pg_catalog, pg_temp
as $$
  select o.contact_id
    from public.listings l
    join public.listing_owners o on o.listing_id = l.id and o.company_id = l.company_id and o.removed_at is null
   where l.company_id = app.current_company_id()
     and l.list_agent_user_id::text = current_setting('app.user_id', true);
$$;

-- 7. Luật theo dòng. Mỗi luật thu hẹp hỏi quyền một lần cho cả câu.
alter table conversations enable row level security;
alter table conversations force row level security;
create policy conversations_read on conversations for select using (company_id = app.current_company_id());
create policy conversations_update on conversations for update
  using (company_id = app.current_company_id()) with check (company_id = app.current_company_id());
create policy conversations_read_by_permission on conversations as restrictive for select
  using ((select app.allowed('viewConversations')) = 'own' and contact_id in (select app.my_owner_contacts()));
create policy conversations_update_by_permission on conversations as restrictive for update
  using ((select app.allowed('changeConversationStatus')) = 'own' and contact_id in (select app.my_owner_contacts()))
  with check ((select app.allowed('changeConversationStatus')) = 'own' and contact_id in (select app.my_owner_contacts()));

alter table conversation_entries enable row level security;
alter table conversation_entries force row level security;
create policy conversation_entries_read on conversation_entries for select using (company_id = app.current_company_id());
create policy conversation_entries_insert on conversation_entries for insert
  with check (company_id = app.current_company_id());
-- Câu con đọc bảng cuộc dưới luật của chính bảng ấy.
create policy conversation_entries_read_by_permission on conversation_entries as restrictive for select
  using ((select app.allowed('viewConversations')) = 'own' and conversation_id in (select c.id from conversations c));
create policy conversation_entries_insert_by_permission on conversation_entries as restrictive for insert
  with check ((select app.allowed('addInternalNote')) = 'own' and kind = 'note'
              and author_user_id::text = current_setting('app.user_id', true)
              and conversation_id in (select c.id from conversations c));

alter table messaging_tasks enable row level security;
alter table messaging_tasks force row level security;
create policy messaging_tasks_read on messaging_tasks for select using (company_id = app.current_company_id());
create policy messaging_tasks_read_own on messaging_tasks as restrictive for select
  using (requested_by::text = current_setting('app.user_id', true));

-- Vai API: đọc cuộc và tin, đổi trạng thái cuộc, thêm ghi chú. Tin đi và việc chỉ qua các hàm ở mục 10; không xoá gì. Vai
-- API không có quyền nào trên messaging_tasks: kết cục đọc qua app.messaging_read_task; hai luật đọc ở trên là lớp thứ hai.
revoke all on conversations, conversation_entries, messaging_tasks from public;
grant select, update (status) on conversations to quy_hang_app;
grant select, insert (company_id, conversation_id, kind, author_user_id, author_name, text, request_id)
  on conversation_entries to quy_hang_app;

-- Vai của dịch vụ: đúng ba bảng mới này, cạnh hai bảng của 064. Tin đã có chỉ đổi được kết cục chuyển.
grant select, insert, update, delete on conversations, messaging_tasks to quy_hang_messaging;
grant select, insert, update (delivery, why, message_ref), delete on conversation_entries to quy_hang_messaging;
grant usage on schema identity to quy_hang_messaging;
grant execute on function app.current_company_id() to quy_hang_messaging;
grant execute on function identity.session_user_id() to quy_hang_messaging;
-- Hàm này chỉ trả số trong phiên của một người; hai hàm của dịch vụ từ chối phiên ấy.
grant execute on function app.contact_phones(uuid) to quy_hang_messaging;

-- 8. Hai câu hỏi hẹp vào phần dữ liệu khác, và tên người để nhờ. Chủ là vai danh tính; chỉ vai của dịch vụ gọi được.
--    Số này là liên hệ nào của sàn này: đúng một liên hệ đang dùng mang số ấy, là hay từng là chủ nhà. Hai người cùng mang số thì
--    không trả ai, trừ khi người bấm đã chọn một trong hai.
create function app.messaging_contact_for_phone(p_company uuid, p_phone text, p_chosen uuid default null) returns uuid
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_ids uuid[];
begin
  if p_phone is null or p_phone !~ '^0[0-9]{9}$' then
    return null;
  end if;
  select array_agg(c.id) into v_ids from public.contacts c
   where c.company_id = p_company and c.removed_at is null and c.erased_at is null
     and p_phone = any (string_to_array(c.phones, ', '));
  if p_chosen is not null then
    return case when p_chosen = any (v_ids) then p_chosen end;
  end if;
  if cardinality(v_ids) = 1
     and exists (select from public.listing_owners o where o.contact_id = v_ids[1] and o.company_id = p_company) then
    return v_ids[1];
  end if;
  return null;
end $f$;

--    Người này còn được làm việc này không: còn làm ở sàn, có thao tác ấy và, khi việc nhắm tới một chủ nhà, còn giữ một căn của
--    người ấy.
create function app.messaging_still_allowed(p_company uuid, p_user uuid, p_contact uuid, p_action text) returns boolean
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select exists (select from public.company_members m
                  join app.permissions p on p.role = any (m.roles) and p.action = p_action
                 where m.company_id = p_company and m.user_id = p_user and m.locked_at is null and m.removed_at is null)
     and (p_contact is null
          or exists (select from public.listing_owners o
                       join public.listings l on l.id = o.listing_id and l.company_id = o.company_id
                      where o.contact_id = p_contact and o.company_id = p_company and o.removed_at is null
                        and l.removed_at is null and l.list_agent_user_id = p_user));
$f$;

create function app.company_admin_names() returns text[]
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select coalesce(array_agg(m.name order by m.name, m.user_id), '{}')
    from public.company_members m
   where m.company_id = app.current_company_id() and 'CompanyAdmin' = any (m.roles)
     and m.locked_at is null and m.removed_at is null;
$f$;

-- 9. Phần chung của các hàm ở mục 10. Chạy bằng quyền người gọi, chỉ vai của dịch vụ gọi được. Người gọi đã giữ dòng kênh.
--    Trần mỗi ngày của cả sàn, và thao tác của bảng quyền mà mỗi loại việc cần: hàng ZL-4 đổi hai hàm này.
create function app.messaging_day_limit(p_kind text) returns integer language sql immutable
  set search_path = pg_catalog, pg_temp
as $f$ select 100 $f$;

create function app.messaging_task_action(p_kind text) returns text language sql immutable
  set search_path = pg_catalog, pg_temp
as $f$ select case p_kind when 'send-text' then 'sendMessage' when 'find-user' then 'findOwnerOnZalo' end $f$;

--    Ngày tính theo giờ Việt Nam. Việc chưa chạm tới Zalo trả lại lượt.
create function app.messaging_day_has_room(p_company uuid, p_kind text) returns boolean language sql stable
  set search_path = pg_catalog, pg_temp
as $f$
  select count(*) < app.messaging_day_limit(p_kind)
    from public.messaging_tasks t
   where t.company_id = p_company and t.kind = p_kind
     and t.placed_at >= date_trunc('day', now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh'
     and (t.state <> 'not-done' or t.why = 'refused');
$f$;

--    Gửi được ngay: đang nối, tài khoản của lần nối này đã báo, và dịch vụ chưa im quá 90 giây.
create function app.messaging_ready(p_channel public.messaging_channels) returns boolean language sql stable
  set search_path = pg_catalog, pg_temp
as $f$
  select coalesce(p_channel.state = 'connected' and p_channel.account_generation = p_channel.generation
                  and coalesce(p_channel.service_seen_at, p_channel.state_at) > now() - interval '90 seconds', false);
$f$;

--    Tin của người chưa nhận ra, trên tài khoản đang nối, còn giữ tới lúc nào.
create function app.messaging_count_held(p_channel uuid) returns void language sql
  set search_path = pg_catalog, pg_temp
as $f$
  update public.messaging_channels c
     set held_until = (select max(v.last_entry_at) + interval '30 days' from public.conversations v
                        where v.company_id = c.company_id and v.channel_id = c.id and v.account = c.account
                          and v.contact_id is null)
   where c.id = p_channel;
$f$;

--    Vì sao việc này không được làm; rỗng là được. Hỏi lúc bấm và hỏi lại lúc cho làm, để điều đổi ở giữa hai lúc cũng chặn.
create function app.messaging_refusal(p_channel public.messaging_channels, p_user uuid, p_kind text, p_contact uuid, p_phone text,
                                      p_conversation uuid) returns text language plpgsql stable
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_talk public.conversations;
begin
  if p_kind = 'send-text' then
    select * into v_talk from public.conversations v where v.id = p_conversation and v.company_id = p_channel.company_id;
    if v_talk.contact_id is null
       or not app.messaging_still_allowed(p_channel.company_id, p_user, v_talk.contact_id, app.messaging_task_action(p_kind)) then
      return 'not-allowed';
    elsif v_talk.last_in_seq is null then
      return 'never-wrote';
    elsif v_talk.phone_changed_at is not null then
      return 'number-changed';
    elsif v_talk.account <> p_channel.account then
      return 'old-account';
    end if;
  elsif not app.messaging_still_allowed(p_channel.company_id, p_user, p_contact, app.messaging_task_action(p_kind)) then
    return 'not-allowed';
  elsif p_contact is not null and app.messaging_contact_for_phone(p_channel.company_id, p_phone, p_contact) is null then
    return 'number-changed';
  end if;
  return null;
end $f$;

--    Kết thúc một việc, và tin của nó nếu có.
create function app.messaging_end_task(p_task uuid, p_state text, p_why text default null, p_at timestamptz default now(),
                                       p_code integer default null, p_ref text default null) returns void language plpgsql
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_entry        uuid;
  v_conversation uuid;
  v_seq          bigint;
begin
  update public.messaging_tasks t set state = p_state, why = p_why, code = p_code, ended_at = p_at
   where t.id = p_task
  returning t.entry_id into v_entry;
  if v_entry is null then
    return;
  end if;
  update public.conversation_entries e
     set delivery = case p_state when 'done' then 'delivered' when 'not-done' then 'not-sent' else 'unclear' end,
         why = p_why,
         -- Một mã đã có trong cuộc thì bỏ mã, không bỏ cả báo cáo.
         message_ref = case when not exists (select from public.conversation_entries x
                                              where x.conversation_id = e.conversation_id and x.message_ref = p_ref)
                            then p_ref end
   where e.id = v_entry
  returning e.conversation_id, e.seq into v_conversation, v_seq;
  if p_state = 'done' then
    update public.conversations c set last_delivered_seq = greatest(c.last_delivered_seq, v_seq) where c.id = v_conversation;
  end if;
end $f$;

--    Dọn: việc quá hạn, đầu vào quá hạn, tin chưa nhận ra ai quá 30 ngày. Của một sàn, hay của mọi sàn khi dịch vụ gọi (null).
--    Một việc đọc hồ sơ không có người chờ nên đợi được một ngày; việc người bấm thì 60 giây.
create function app.messaging_tidy(p_company uuid) returns void language plpgsql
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
   where v.id = e.conversation_id and v.contact_id is null and e.arrived_at <= now() - interval '30 days'
     and (p_company is null or v.company_id = p_company);
  delete from public.conversations v
   where v.contact_id is null and (p_company is null or v.company_id = p_company)
     and not exists (select from public.conversation_entries e where e.conversation_id = v.id);
end $f$;

--    Hết một lần đứt, lúc p_to. Từ 60 giây trở lên thì Hộp thư nói ra trong 24 giờ; lần ngắn không thay lần dài còn trong hạn.
create function app.messaging_end_outage(p_channel uuid, p_to timestamptz) returns void language sql
  set search_path = pg_catalog, pg_temp
as $f$
  with told as (
    select c.id, c.out_since,
           p_to - c.out_since >= interval '60 seconds'
             and (c.gap_to is null or c.gap_to <= now() - interval '24 hours' or p_to - c.out_since >= c.gap_to - c.gap_from) as tell
      from public.messaging_channels c where c.id = p_channel and c.out_since is not null
  )
  update public.messaging_channels c
     set gap_from = case when told.tell then told.out_since else c.gap_from end,
         gap_to = case when told.tell then p_to else c.gap_to end,
         out_since = null
    from told where c.id = told.id;
$f$;

--    Gắn một người dùng Zalo với một liên hệ. Đã gắn với liên hệ khác thì để nguyên và trả false.
create function app.messaging_attach(p_channel uuid, p_account text, p_user text, p_contact uuid) returns boolean
  language plpgsql
  set search_path = pg_catalog, pg_temp
as $f$
begin
  insert into public.conversations as v (company_id, channel_id, account, zalo_user, contact_id)
    select c.company_id, c.id, p_account, p_user, p_contact from public.messaging_channels c where c.id = p_channel
  on conflict (channel_id, account, zalo_user) do update set contact_id = p_contact, phone_changed_at = null
    where v.contact_id is null or v.contact_id = p_contact;
  if not found then
    return false;
  end if;
  perform app.messaging_count_held(p_channel);
  return true;
end $f$;

--    Ghi một tin tới. Trả false khi chưa nhận được lúc này: dịch vụ giữ lại rồi gửi lần nữa. Bỏ tin đã có, tin viết trước lần nối
--    đầu của tài khoản, và tin của người chưa có cuộc mà viết trước lần xoá dữ liệu cá nhân gần nhất.
create function app.messaging_store_message(p_instance uuid, p_message jsonb) returns boolean language plpgsql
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
  select v.id, v.contact_id into v_id, v_contact from public.conversations v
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
     set status = 'open', last_in_seq = v_seq, last_entry_at = now(), started_at = least(v.started_at, v_wrote)
   where v.id = v_id;
  update public.messaging_channels c set asked_at = now() where c.id = v_channel.id;
  if v_contact is null then
    perform app.messaging_count_held(v_channel.id);
  end if;
  return true;
end $f$;

--    Nhận một kết quả. Chỉ của đúng lần chạy đã được cho làm, kể cả khi tới muộn; mọi thứ khác bỏ qua.
create function app.messaging_take_result(p_run uuid, p_result jsonb) returns void language plpgsql
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_task    public.messaging_tasks;
  v_outcome text := p_result ->> 'outcome';
  v_contact uuid;
begin
  select * into v_task from public.messaging_tasks t
   where t.id = (p_result ->> 'taskId')::uuid and t.run = p_run and t.state in ('granted', 'unclear') for update;
  if not found or (v_outcome = 'done' and v_task.kind is distinct from p_result ->> 'kind') then
    return;
  end if;
  if v_outcome <> 'done' then
    perform app.messaging_end_task(v_task.id, v_outcome, p_result ->> 'why', now(), (p_result ->> 'code')::integer);
    return;
  end if;
  perform app.messaging_end_task(v_task.id, 'done', null, now(), null, p_result ->> 'messageRef');

  if v_task.kind = 'ask-friend' then
    update public.messaging_tasks t set now_state = p_result ->> 'now' where t.id = v_task.id;
  elsif v_task.kind = 'read-profile' then
    -- Số đọc được chỉ dùng để hỏi, không ghi ở đâu. Người đã gắn thì thôi.
    v_contact := app.messaging_contact_for_phone(v_task.company_id, p_result ->> 'phone');
    if v_contact is not null and exists (
         select from public.conversations v
          where v.channel_id = v_task.channel_id and v.account = v_task.account and v.zalo_user = v_task.zalo_user
            and v.contact_id is null) then
      perform app.messaging_attach(v_task.channel_id, v_task.account, v_task.zalo_user, v_contact);
    end if;
  elsif v_task.kind = 'find-user' then
    update public.messaging_tasks t
       set found = (p_result ->> 'found')::boolean, zalo_user = p_result ->> 'user', relation = p_result ->> 'relation',
           why = case when not (p_result ->> 'found')::boolean then 'not-found' end,
           found_name = case when t.card then nullif(left(p_result ->> 'name', 200), '') end,
           found_avatar = case when t.card then p_result ->> 'avatarUrl' end
     where t.id = v_task.id;
    if (p_result ->> 'found')::boolean then
      v_contact := app.messaging_contact_for_phone(v_task.company_id, v_task.phone, v_task.contact_id);
      if v_contact is not null then
        if not app.messaging_attach(v_task.channel_id, v_task.account, p_result ->> 'user', v_contact) then
          update public.messaging_tasks t set why = 'attached' where t.id = v_task.id;
        end if;
      elsif v_task.contact_id is not null then
        -- Số thôi là của liên hệ ấy trong lúc tìm: không gắn vào ai, và không nói là đã thấy.
        update public.messaging_tasks t set state = 'unclear', found = null, zalo_user = null where t.id = v_task.id;
      end if;
    end if;
  end if;
end $f$;

-- 10. Hai hàm của dịch vụ (064) làm thêm. Báo cáo: tài khoản của mỗi lần nối, việc bản này làm được, kết quả, tin tới. Mỗi tin
--     ghi riêng: tin hỏng thành «không đọc được», không làm hỏng tin khác. Dọn trước khi nhận báo cáo, để biết dịch vụ đã im hay bận.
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

--     Việc: mời, rồi cho làm. p_holds là danh sách tệp chìa (lời gọi của ZL-1) hay một đối tượng mang thêm run, can, claims. Một
--     kênh cầm một việc; quyền của người bấm được hỏi lại đúng lúc cho làm; hạn 20 giây tính từ lần cho đầu tiên. Mọi việc được
--     xin mà đã hết, bị từ chối hay không còn thì nằm trong settled, để không lời xin nào giữ kênh mãi.
create or replace function app.messaging_service_work(p_instance text, p_holds jsonb) returns jsonb
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_instance uuid := p_instance::uuid;
  v_run      uuid := (p_holds ->> 'run')::uuid;
  v_keys     jsonb := case jsonb_typeof(p_holds) when 'object' then p_holds -> 'holds' else p_holds end;
  v_channel  public.messaging_channels;
  v_task     public.messaging_tasks;
  v_holds    bigint;
  v_free     boolean;
  v_want     text;
  v_attempt  uuid;
  v_mine     uuid[] := '{}';
  v_channels jsonb := '[]';
  v_attempts jsonb := '[]';
  v_granted  jsonb := '[]';
  v_settled  jsonb := '[]';
  v_offers   jsonb;
  v_left     integer;
  v_answer   jsonb;
  v_why      text;
  r          record;
begin
  if coalesce(current_setting('app.user_id', true), '') <> '' or coalesce(current_setting('app.company_id', true), '') <> '' then
    raise exception 'messaging_service_work: not for a person' using errcode = '42501';
  end if;
  perform 1 from public.messaging_channels c order by c.id for update;
  perform app.messaging_clean_codes();
  perform app.messaging_tidy(null);

  for v_channel in select * from public.messaging_channels c order by c.id loop
    select max(h."generation") into v_holds
      from jsonb_to_recordset(v_keys) as h("companyId" uuid, "generation" bigint)
     where h."companyId" = v_channel.company_id;
    v_free := v_channel.lease_instance is null or v_channel.lease_instance = v_instance or v_channel.lease_until <= now();
    v_want := null;
    v_attempt := null;
    if v_channel.state in ('connected', 'dropped') then
      if v_free and (v_holds = v_channel.generation or v_channel.owner_instance = v_instance) then
        v_want := 'open';
        v_mine := v_mine || v_channel.id;
      elsif v_holds <> v_channel.generation then
        v_want := 'closed';
      end if;
    else
      if v_holds is not null then
        v_want := 'closed';
      end if;
      if v_free then
        select k.id into v_attempt from public.messaging_channel_codes k
         where k.channel_id = v_channel.id and k.step in ('asking', 'waiting', 'scanned');
      end if;
    end if;

    if v_want is not null then
      v_channels := v_channels || jsonb_build_object('channelId', v_channel.id, 'companyId', v_channel.company_id,
                                                     'generation', v_channel.generation, 'want', v_want);
    end if;
    if v_attempt is not null then
      v_attempts := v_attempts || jsonb_build_object('attemptId', v_attempt, 'channelId', v_channel.id,
                                                     'companyId', v_channel.company_id);
    end if;
    if v_want = 'open' or v_attempt is not null then
      update public.messaging_channels c
         set lease_instance = v_instance, lease_until = now() + interval '90 seconds'
       where c.id = v_channel.id;
    end if;
  end loop;

  v_answer := jsonb_build_object('channels', v_channels, 'attempts', v_attempts);
  if v_run is null then
    return v_answer;
  end if;

  -- Tiến trình đã được cho làm nay không còn: không ai biết việc ấy đã đi hay chưa.
  for r in select t.id from public.messaging_tasks t
            where t.channel_id = any (v_mine) and t.state = 'granted' and t.run <> v_run loop
    perform app.messaging_end_task(r.id, 'unclear');
  end loop;

  for r in select x.value::uuid as id from jsonb_array_elements_text(p_holds -> 'claims') with ordinality x order by x.ordinality
  loop
    select * into v_task from public.messaging_tasks t where t.id = r.id and t.channel_id = any (v_mine) for update;
    if not found or v_task.state not in ('waiting', 'granted') then
      v_settled := v_settled || jsonb_build_array(r.id);
    elsif v_task.state = 'granted' then
      v_left := 20000 - floor(extract(epoch from now() - v_task.granted_at) * 1000);
      if v_left > 0 then
        v_granted := v_granted || jsonb_build_object('taskId', r.id, 'forMs', v_left);
      else
        perform app.messaging_end_task(r.id, 'unclear');
        v_settled := v_settled || jsonb_build_array(r.id);
      end if;
    elsif exists (select from public.messaging_tasks t where t.channel_id = v_task.channel_id and t.state = 'granted') then
      continue;
    else
      v_why := null;
      if v_task.requested_by is not null then
        select app.messaging_refusal(c, v_task.requested_by, v_task.kind, v_task.contact_id, v_task.phone,
                                     (select e.conversation_id from public.conversation_entries e where e.id = v_task.entry_id))
          into v_why from public.messaging_channels c where c.id = v_task.channel_id;
      end if;
      if v_why is null then
        update public.messaging_tasks t set state = 'granted', run = v_run, granted_at = now() where t.id = r.id;
        v_granted := v_granted || jsonb_build_object('taskId', r.id, 'forMs', 20000);
      else
        -- «Chưa ai nhắn» không xảy ra được ở một tin đã bấm: không có câu riêng cho nó.
        perform app.messaging_end_task(
          r.id, 'not-done', case v_why when 'old-account' then 'wrong-account' when 'never-wrote' then null else v_why end);
        v_settled := v_settled || jsonb_build_array(r.id);
      end if;
    end if;
  end loop;

  if p_holds ? 'can' then
    select coalesce(jsonb_agg(o.offer order by o.by_machine, o.placed_at, o.id), '[]') into v_offers
      from public.messaging_channels c
     cross join lateral (
       select t.id, t.placed_at, t.kind = 'read-profile' as by_machine,
              jsonb_build_object('taskId', t.id, 'channelId', c.id, 'generation', c.generation, 'account', t.account,
                                 'kind', t.kind)
              || case t.kind
                   when 'send-text' then jsonb_build_object('to', t.zalo_user, 'text', e.text)
                   when 'find-user' then jsonb_build_object('phone', t.phone, 'card', t.card)
                   when 'read-profile' then jsonb_build_object('user', t.zalo_user)
                   else jsonb_build_object('to', t.zalo_user, 'greeting', t.greeting) end as offer
         from public.messaging_tasks t left join public.conversation_entries e on e.id = t.entry_id
        where t.channel_id = c.id and t.state = 'waiting' and p_holds -> 'can' ? t.kind
        order by t.kind = 'read-profile', t.placed_at, t.id
        limit 5) o
     where c.id = any (v_mine) and c.account_generation = c.generation;
    v_answer := v_answer || jsonb_build_object('offers', v_offers);
  end if;
  if exists (select from public.messaging_channels c where c.id = any (v_mine) and c.asked_at > now() - interval '60 seconds') then
    v_answer := v_answer || '{"busy": true}';
  end if;
  return v_answer || jsonb_build_object('granted', v_granted, 'settled', v_settled);
end $f$;

-- 11. Bốn hàm của người đang đăng nhập. Sàn và người lấy từ phiên.
--     Đặt một việc: hỏi quyền, kết nối, tài khoản, lượt của ngày trong cùng một lần giữ kênh, rồi ghi tin và việc cùng lúc. Trả
--     { taskId, entryId }, hay { why } mà không ghi gì. Cùng requestId thì ra cùng một việc. Kênh không gửi được thì tin vẫn ghi,
--     «chưa đi» ngay.
create function app.messaging_place_task(p jsonb) returns jsonb
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_kind    text := p ->> 'kind';
  v_request uuid := (p ->> 'requestId')::uuid;
  v_contact uuid := (p ->> 'contactId')::uuid;
  v_channel public.messaging_channels;
  v_talk    public.conversations;
  v_task    public.messaging_tasks;
  v_entry   uuid;
  v_why     text;
begin
  if v_company is null or v_user is null then
    raise exception 'messaging_place_task: no person and company' using errcode = '42501';
  end if;
  if v_request is null or v_kind is null or v_kind not in ('send-text', 'find-user') then
    raise exception 'messaging_place_task: not a task' using errcode = '22023';
  end if;
  select * into v_channel from public.messaging_channels c where c.company_id = v_company for update;

  select * into v_task from public.messaging_tasks t where t.company_id = v_company and t.request_id = v_request;
  if found then
    if v_task.requested_by <> v_user or v_task.kind <> v_kind then
      return '{"why": "not-allowed"}';
    end if;
    return jsonb_strip_nulls(jsonb_build_object('taskId', v_task.id, 'entryId', v_task.entry_id));
  end if;
  if v_channel.id is not null then
    perform app.messaging_tidy(v_company);
    update public.messaging_channels c set asked_at = now() where c.id = v_channel.id;
  end if;

  if v_kind = 'send-text' then
    select * into v_talk from public.conversations v
     where v.id = (p ->> 'conversationId')::uuid and v.company_id = v_company for update;
    v_contact := v_talk.contact_id;
  elsif v_contact is not null and not coalesce((p ->> 'phone') = any (app.contact_phones(v_contact)), false) then
    return '{"why": "not-allowed"}';
  end if;
  v_channel.company_id := v_company;
  v_why := app.messaging_refusal(v_channel, v_user, v_kind, v_contact, p ->> 'phone', v_talk.id);
  if v_why is not null then
    return jsonb_build_object('why', v_why);
  end if;

  v_task.state := 'waiting';
  if v_channel.id is null or not app.messaging_ready(v_channel) or not v_kind = any (v_channel.can) then
    v_task.state := 'not-done';
    v_task.why := 'offline';
    v_task.ended_at := now();
  elsif v_kind <> 'send-text' and not app.messaging_day_has_room(v_company, v_kind) then
    return '{"why": "day-full"}';
  end if;

  if v_kind = 'send-text' then
    insert into public.conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, delivery, why,
                                             request_id)
      values (v_company, v_talk.id, 'out', v_user, p ->> 'author', p ->> 'text',
              case v_task.state when 'waiting' then 'sending' else 'not-sent' end, v_task.why, v_request)
      returning id into v_entry;
    update public.conversations v set last_entry_at = now() where v.id = v_talk.id;
  end if;
  insert into public.messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, contact_id, phone,
                                      zalo_user, card, entry_id, state, why, ended_at)
    values (v_company, v_channel.id, v_channel.account, v_kind, v_user, v_request, v_contact,
            case v_kind when 'find-user' then p ->> 'phone' end, v_talk.zalo_user,
            v_kind = 'find-user' and coalesce((p ->> 'card')::boolean, false), v_entry,
            v_task.state, v_task.why, v_task.ended_at)
    returning id into v_task.id;
  return jsonb_strip_nulls(jsonb_build_object('taskId', v_task.id, 'entryId', v_entry));
end $f$;

--     Đọc một việc. Người bấm đọc trọn kết quả tới hạn của nó (tên, ảnh 2 phút; mã người dùng 15 phút). Người khác chỉ đọc kết cục và
--     giờ, và chỉ khi được xem số của liên hệ ấy; còn lại như không có việc nào.
create function app.messaging_read_task(p_task uuid) returns jsonb
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_task    public.messaging_tasks;
  v_view    jsonb;
begin
  if v_company is null or v_user is null then
    return null;
  end if;
  select * into v_task from public.messaging_tasks t where t.id = p_task and t.company_id = v_company;
  if not found or (v_task.requested_by is distinct from v_user
                   and (v_task.contact_id is null or cardinality(app.contact_phones(v_task.contact_id)) = 0)) then
    return null;
  end if;
  if v_task.state in ('waiting', 'granted')
     and coalesce(v_task.granted_at, v_task.placed_at) <= now() - interval '60 seconds' then
    perform 1 from public.messaging_channels c where c.id = v_task.channel_id for update;
    perform app.messaging_tidy(v_company);
    select * into v_task from public.messaging_tasks t where t.id = p_task;
  end if;
  v_view := jsonb_strip_nulls(jsonb_build_object(
    'state', case when v_task.state in ('waiting', 'granted') then 'going' else v_task.state end,
    'why', v_task.why, 'at', v_task.ended_at, 'now', v_task.now_state));
  if v_task.requested_by is distinct from v_user or v_task.state <> 'done' then
    return v_view;
  end if;
  return v_view || jsonb_build_object('result', jsonb_strip_nulls(
    jsonb_build_object('taskId', v_task.id, 'outcome', 'done', 'kind', v_task.kind, 'found', v_task.found,
                       'relation', v_task.relation, 'now', v_task.now_state,
                       'messageRef', (select e.message_ref from public.conversation_entries e where e.id = v_task.entry_id))
    || case when v_task.kind = 'find-user' and v_task.ended_at > now() - interval '15 minutes'
            then jsonb_build_object('user', v_task.zalo_user) else '{}' end
    || case when v_task.ended_at > now() - interval '2 minutes'
            then jsonb_build_object('name', v_task.found_name, 'avatarUrl', v_task.found_avatar) else '{}' end));
end $f$;

--     Zalo của sàn đang thế nào, cho người có Hộp thư: không ảnh mã, tên tài khoản hay người nối. `account` chỉ để máy chủ so cuộc
--     với tài khoản đang nối, không ra khỏi cửa nào. Lần gọi này cũng dọn sàn mình và báo dịch vụ là có người đang xem.
create function app.messaging_state() returns jsonb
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
    'held', coalesce(v_state = 'connected' and v_channel.held_until > now(), false),
    'room', jsonb_build_object('find-user', app.messaging_day_has_room(v_company, 'find-user'),
                               'ask-friend', app.messaging_day_has_room(v_company, 'ask-friend'))));
end $f$;

--     Gắn người vừa tìm thấy với một liên hệ lưu sau đó: chỉ lần tìm của chính người bấm, trong 15 phút, và liên hệ đang mang đúng
--     số đã tìm.
create function app.messaging_link_found(p_task uuid, p_contact uuid) returns text
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_task    public.messaging_tasks;
begin
  if v_company is null or v_user is null
     or not app.messaging_still_allowed(v_company, v_user, null, app.messaging_task_action('find-user')) then
    return 'not-found';
  end if;
  perform 1 from public.messaging_channels c where c.company_id = v_company for update;
  select * into v_task from public.messaging_tasks t
   where t.id = p_task and t.company_id = v_company and t.requested_by = v_user and t.kind = 'find-user'
     and t.state = 'done' and t.found and t.ended_at > now() - interval '15 minutes';
  if not found or not coalesce(v_task.phone = any (app.contact_phones(p_contact)), false) then
    return 'not-found';
  end if;
  if not app.messaging_attach(v_task.channel_id, v_task.account, v_task.zalo_user, p_contact) then
    return 'attached';
  end if;
  update public.messaging_tasks t set contact_id = p_contact, why = null where t.id = v_task.id;
  return 'linked';
end $f$;

-- 12. Cuộc trò chuyện đi theo liên hệ: gộp thì chuyển sang người được giữ lại, xoá dữ liệu cá nhân thì mất cùng mọi tin, ghi chú
--     và việc, bỏ một số thì khoá gửi. Chạy ở cuối giao dịch của Trưởng nhóm hay Đầu chủ: lúc ấy mọi liên hệ đã được giữ, nên hai
--     lần gộp cùng lúc không chờ vòng nhau qua dòng kênh. Sàn chưa từng nối Zalo thì không làm gì.
create function app.messaging_follow_contact() returns trigger
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_channel uuid;
begin
  -- Đọc trước khi giữ khoá: thêm số hay thêm một liên hệ thì không ai phải chờ kênh.
  if new.erased_at is not distinct from old.erased_at and new.merged_into is not distinct from old.merged_into
     and string_to_array(old.phones, ', ') <@ string_to_array(new.phones, ', ') then
    return null;
  end if;
  select c.id into v_channel from public.messaging_channels c where c.company_id = new.company_id for update;
  if v_channel is null then
    return null;
  end if;
  if new.erased_at is distinct from old.erased_at then
    delete from public.messaging_tasks t
     where t.company_id = new.company_id
       and (t.contact_id = new.id or t.phone = any (string_to_array(old.phones, ', '))
            or t.zalo_user in (select v.zalo_user from public.conversations v
                                where v.company_id = new.company_id and v.contact_id = new.id));
    delete from public.conversations v where v.company_id = new.company_id and v.contact_id = new.id;
    -- Tin cũ bù về sau giờ này không tạo lại cuộc của người vừa xoá.
    update public.messaging_channels c set erased_at = clock_timestamp() where c.id = v_channel;
  elsif new.merged_into is distinct from old.merged_into then
    update public.conversations v set contact_id = new.merged_into
     where v.company_id = new.company_id and v.contact_id = new.id;
    update public.messaging_tasks t set contact_id = new.merged_into
     where t.company_id = new.company_id and t.contact_id = new.id;
  else
    update public.conversations v set phone_changed_at = now()
     where v.company_id = new.company_id and v.contact_id = new.id;
  end if;
  return null;
end $f$;
create constraint trigger messaging_follow_contact after update of erased_at, merged_into, phones on contacts
  deferrable initially deferred for each row
  when (new.erased_at is distinct from old.erased_at or new.merged_into is distinct from old.merged_into
        or new.phones is distinct from old.phones)
  execute function app.messaging_follow_contact();

--     Tin đi và ghi chú mang đúng tên người viết ở sàn ấy lúc viết (AC-4), dù hàm nào ghi. Chỉ hai loại này: tên của chúng đến từ
--     lời gọi. Các loại dòng khác hàng sau thêm vào có thể chép lại một tên cũ, nên không hỏi ở đây. Hàm thuộc vai danh tính, vai
--     đọc được thành viên từ 002, vì tin đi do vai của dịch vụ ghi mà vai ấy không đọc được tên ai. Không ai gọi được nó, chỉ
--     trigger chạy. Hỏi sau khi ghi, nên luật theo dòng và các ràng buộc của bảng từ chối trước.
create function app.messaging_author_name() returns trigger language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
begin
  if not exists (select from public.company_members m
                  where m.company_id = new.company_id and m.user_id = new.author_user_id and m.name = new.author_name) then
    raise exception 'conversation_entries: not the name of the person who writes'
      using errcode = '23514', constraint = 'conversation_entries_author_name', table = 'conversation_entries';
  end if;
  return null;
end $f$;
create trigger conversation_entries_author_name after insert on conversation_entries
  for each row when (new.kind in ('out', 'note')) execute function app.messaging_author_name();

-- 13. Chủ và quyền gọi. Đổi chủ cần quyền CREATE trên schema, chỉ trong lúc đổi (như 032). Vai API gọi được đúng bốn hàm của mục 11
--     và hàm của luật theo dòng; hai hàm của dịch vụ giữ quyền của 064.
grant create on schema app to quy_hang_messaging, quy_hang_identity;
do $$
declare
  f text;
  r text;
begin
  foreach f in array array[
    'app.messaging_contact_for_phone(uuid, text, uuid)', 'app.messaging_still_allowed(uuid, uuid, uuid, text)',
    'app.company_admin_names()'] loop
    execute format('alter function %s owner to quy_hang_identity', f);
    execute format('revoke all on function %s from public', f);
    execute format('grant execute on function %s to quy_hang_messaging', f);
  end loop;
  alter function app.messaging_author_name() owner to quy_hang_identity;
  revoke all on function app.messaging_author_name() from public;
  foreach f in array array[
    'app.messaging_day_limit(text)', 'app.messaging_task_action(text)', 'app.messaging_day_has_room(uuid, text)',
    'app.messaging_ready(public.messaging_channels)', 'app.messaging_count_held(uuid)',
    'app.messaging_refusal(public.messaging_channels, uuid, text, uuid, text, uuid)',
    'app.messaging_end_task(uuid, text, text, timestamptz, integer, text)', 'app.messaging_tidy(uuid)',
    'app.messaging_end_outage(uuid, timestamptz)', 'app.messaging_attach(uuid, text, text, uuid)',
    'app.messaging_store_message(uuid, jsonb)', 'app.messaging_take_result(uuid, jsonb)',
    'app.messaging_follow_contact()', 'app.messaging_place_task(jsonb)', 'app.messaging_read_task(uuid)',
    'app.messaging_state()', 'app.messaging_link_found(uuid, uuid)'] loop
    execute format('alter function %s owner to quy_hang_messaging', f);
    execute format('revoke all on function %s from public', f);
  end loop;
  revoke all on function app.my_owner_contacts() from public;
  -- Ba vai của Supabase không chạm được gì mới ở đây.
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on conversations, conversation_entries, messaging_tasks from %I', r);
      for f in select p.oid::regprocedure::text from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                where n.nspname = 'app'
                  and (p.proname like 'messaging\_%' or p.proname in ('my_owner_contacts', 'company_admin_names')) loop
        execute format('revoke all on function %s from %I', f, r);
      end loop;
    end if;
  end loop;
end $$;
revoke create on schema app from quy_hang_messaging, quy_hang_identity;
grant execute on function app.my_owner_contacts(), app.messaging_place_task(jsonb), app.messaging_read_task(uuid),
  app.messaging_state(), app.messaging_link_found(uuid, uuid) to quy_hang_app;
