-- 073_quan_he_zalo.sql · Quan hệ kết bạn (hàng ZL-4, hồ sơ so-co-zalo-va-ket-ban, quyết định 0102): điều sàn biết gần nhất về một chủ
-- nhà trên Zalo, ai tìm, ai mời, lúc nào; và mỗi lần bấm gửi đúng một lời mời tới đúng một người (SP-3). Dấu gắn với cuộc trò chuyện
-- của Hộp thư, nên theo sang khi gộp, thôi tính khi bỏ số hay đổi số Zalo của sàn, và mất khi xoá dữ liệu cá nhân. Không cột nào giữ
-- số, tên, ảnh, mã người dùng Zalo hay lời chào. Mọi nơi giữ khoá theo thứ tự của 072: kênh, cuộc, việc, rồi bảng này.
-- Bài đo: tests/db/ket-ban.db.test.ts, tests/db/ket-ban-chuyen-cuoc.db.test.ts.

-- 1. Để một bảng của sàn trỏ được tới một việc của đúng sàn ấy.
alter table messaging_tasks add constraint messaging_tasks_of_company unique (company_id, id);

-- 2. Mỗi người Zalo một dòng, theo cuộc trò chuyện; hoặc một dòng theo liên hệ khi lần tìm không gắn được ai.
--    contact_id không có khoá ngoài, như 072: người ghi đang giữ kênh, còn người gộp hay xoá đang giữ liên hệ và chờ kênh.
create table messaging_relations (
  id              uuid primary key default gen_random_uuid(),
  company_id      uuid not null references companies (id),
  conversation_id uuid,
  contact_id      uuid,
  -- Hai cột chỉ của dòng theo liên hệ: tài khoản của sàn lúc tìm (dấu băm), và vì sao không gắn được ai.
  account         text check (char_length(account) between 1 and 100),
  result          text check (result in ('not-found', 'attached')),
  -- Zalo báo gần nhất, và lúc báo.
  relation        text check (relation in ('friend', 'asked', 'asked-us', 'none', 'unknown')),
  found_at        timestamptz,
  -- Lần tìm gần nhất, thấy hay không.
  looked_at       timestamptz,
  looked_by       uuid,
  -- Lời mời gần nhất. Kết cục đọc ở dòng việc, không chép.
  invited_at      timestamptz,
  invited_by      uuid,
  invite_task     uuid,
  -- Lần tìm sau cho biết lời mời «chưa rõ» ấy đã đi.
  confirmed_at    timestamptz,
  constraint messaging_relations_one_person unique (conversation_id),
  constraint messaging_relations_one_contact unique (company_id, contact_id, account),
  constraint messaging_relations_conversation foreign key (company_id, conversation_id)
    references conversations (company_id, id) on delete cascade,
  constraint messaging_relations_task foreign key (company_id, invite_task)
    references messaging_tasks (company_id, id) on delete set null (invite_task),
  constraint messaging_relations_of_one check ((conversation_id is null) <> (contact_id is null)),
  constraint messaging_relations_contact check (
    (contact_id is null) = (account is null) and (contact_id is null) = (result is null)),
  constraint messaging_relations_found check ((relation is null) = (found_at is null)),
  constraint messaging_relations_looked check ((looked_at is null) = (looked_by is null)),
  constraint messaging_relations_invited check (
    (invited_at is null) = (invited_by is null) and (invited_at is null or conversation_id is not null)
    and (invited_at is not null or (invite_task is null and confirmed_at is null)))
);
create index messaging_relations_task_idx on messaging_relations (company_id, invite_task) where invite_task is not null;

-- 3. Bảng quyền và luật theo dòng. Người đọc được là Đầu chủ đang giữ căn của chủ nhà ấy.
insert into app.permissions (action, role, scope) values ('sendFriendInvitation', 'ListAgent', 'own');

alter table messaging_relations enable row level security;
alter table messaging_relations force row level security;
create policy messaging_relations_read on messaging_relations for select using (company_id = app.current_company_id());
-- Vế theo cuộc hỏi thẳng chủ nhà của căn mình giữ, không dựa vào «đọc được cuộc»: hàng ZL-3 cho người được giao đọc cuộc, mà người ấy
-- không giữ căn thì không thấy quan hệ.
create policy messaging_relations_read_by_permission on messaging_relations as restrictive for select
  using ((select app.allowed('findOwnerOnZalo')) = 'own'
         and (contact_id in (select app.my_owner_contacts())
              or conversation_id in (select c.id from conversations c where c.contact_id in (select app.my_owner_contacts()))));

-- Vai API chỉ đọc. Mọi lần ghi đi qua các hàm bên dưới.
revoke all on messaging_relations from public;
grant select on messaging_relations to quy_hang_app;
grant select, insert, update, delete on messaging_relations to quy_hang_messaging;

-- 4. Trần mỗi ngày của cả sàn, thao tác mỗi loại việc cần (hai hàm 072 để sẵn cho hàng này), và số ngày lịch theo giờ Việt Nam.
create or replace function app.messaging_day_limit(p_kind text) returns integer language sql immutable
  set search_path = pg_catalog, pg_temp
as $f$ select case p_kind when 'ask-friend' then 20 else 100 end $f$;

create or replace function app.messaging_task_action(p_kind text) returns text language sql immutable
  set search_path = pg_catalog, pg_temp
as $f$
  select case p_kind when 'send-text' then 'sendMessage' when 'find-user' then 'findOwnerOnZalo'
                     when 'ask-friend' then 'sendFriendInvitation' end
$f$;

create function app.messaging_days_since(p_at timestamptz) returns integer language sql stable
  set search_path = pg_catalog, pg_temp
as $f$ select (now() at time zone 'Asia/Ho_Chi_Minh')::date - (p_at at time zone 'Asia/Ho_Chi_Minh')::date $f$;

-- 5. Hai câu hỏi hẹp vào phần dữ liệu khác. Chủ là vai danh tính.
--    Tên người đã tìm hay đã mời, kể cả người đã khoá hay đã gỡ khỏi sàn. Chỉ sàn của phiên, và chỉ cho người tìm được.
create function app.messaging_member_names(p_users uuid[]) returns table (user_id uuid, name text)
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
begin
  if v_company is null or app.allowed('findOwnerOnZalo') is null then
    return;
  end if;
  return query select m.user_id, m.name from public.company_members m
                where m.company_id = v_company and m.user_id = any (p_users);
end $f$;

--    Liên hệ này của sàn này đã bị xoá khỏi sàn, không phải vì gộp hay xoá dữ liệu, VÀ không còn là chủ một căn nào đang dùng. Căn đã xoá không
--    tính, như ở cửa xoá liên hệ (dòng ghi chủ nhà của căn ấy vẫn ở lại). Chỉ trả có hay không. Luật «còn là chủ căn thì không xoá
--    được» nằm ở cửa của liên hệ, nên ở đây xét lại, không dựa vào cửa.
create function app.messaging_contact_removed(p_company uuid, p_contact uuid) returns boolean
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select exists (select from public.contacts c
                  where c.id = p_contact and c.company_id = p_company and c.removed_at is not null and c.merged_into is null and c.erased_at is null
                    and not exists (select from public.listing_owners o
                                      join public.listings l on l.id = o.listing_id and l.company_id = o.company_id
                                     where o.contact_id = c.id and o.company_id = c.company_id
                                       and o.removed_at is null and l.removed_at is null));
$f$;

-- 6. Vì sao chưa được mời người của cuộc này; rỗng là được. p_task là việc sắp cho đi: dấu của chính nó không chặn nó.
--    Lời mời «đã đi» là Zalo nhận, hoặc lần tìm sau xác nhận, hoặc dòng việc không còn. Lời mời chưa đi thì không tính ở đâu.
create function app.messaging_invite_refusal(p_talk public.conversations, p_task uuid) returns text
  language plpgsql stable
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_own  record;
  v_says text;
begin
  select r.relation, r.found_at, r.looked_at, r.invited_at, t.now_state, t.ended_at,
         case when r.invited_at is null or (p_task is not null and r.invite_task = p_task) then 'none'
              when r.confirmed_at is not null or t.id is null or t.state = 'done' then 'went'
              when t.state = 'not-done' then 'none'
              when t.state = 'unclear' then 'unclear' else 'going' end as invited
    into v_own
    from public.messaging_relations r left join public.messaging_tasks t on t.id = r.invite_task
   where r.conversation_id = p_talk.id;

  v_says := case when v_own.now_state is not null and (v_own.found_at is null or v_own.ended_at > v_own.found_at)
                 then v_own.now_state else v_own.relation end;
  if v_says = 'friend' then
    return 'friend';
  end if;

  -- Khoá tính theo chủ nhà: mọi người Zalo dùng được của liên hệ này, trên tài khoản đang nối.
  if exists (
       select from public.conversations v
         join public.messaging_relations r on r.conversation_id = v.id
         left join public.messaging_tasks t on t.id = r.invite_task
        where v.company_id = p_talk.company_id and v.contact_id = p_talk.contact_id and v.account = p_talk.account
          and v.phone_changed_at is null and r.invited_at is not null
          and (p_task is null or r.invite_task is distinct from p_task)
          and (t.state in ('waiting', 'granted')
               or ((r.confirmed_at is not null or t.id is null or t.state = 'done')
                   and app.messaging_days_since(r.invited_at) <= 30))) then
    return 'asked';
  end if;

  if v_own.invited = 'went' then
    -- Quá 30 ngày: phải có một lần tìm sau ngày thứ 30. Lần ấy vẫn báo đang chờ thì vẫn là đã mời; không thấy thì mời được.
    if v_own.looked_at is null
       or app.messaging_days_since(v_own.invited_at) - app.messaging_days_since(v_own.looked_at) <= 30 then
      return 'look-first';
    elsif v_own.relation = 'asked' and v_own.found_at >= v_own.looked_at then
      return 'asked';
    end if;
  elsif v_own.invited = 'unclear' then
    if v_own.looked_at is null or v_own.looked_at <= v_own.ended_at then
      return 'look-first';
    end if;
  elsif v_own.relation = 'asked' then
    return 'asked';
  end if;
  return null;
end $f$;

-- 7. Vì sao một việc không được làm. Thêm tham số thứ bảy, nên bỏ hàm cũ rồi tạo lại.
drop function app.messaging_refusal(public.messaging_channels, uuid, text, uuid, text, uuid);
create function app.messaging_refusal(p_channel public.messaging_channels, p_user uuid, p_kind text, p_contact uuid, p_phone text,
                                      p_conversation uuid, p_task uuid default null) returns text language plpgsql stable
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_talk public.conversations;
begin
  if p_kind in ('send-text', 'ask-friend') then
    select * into v_talk from public.conversations v where v.id = p_conversation and v.company_id = p_channel.company_id;
    if v_talk.contact_id is null
       or not app.messaging_still_allowed(p_channel.company_id, p_user, v_talk.contact_id, app.messaging_task_action(p_kind)) then
      return 'not-allowed';
    elsif p_kind = 'send-text' and v_talk.last_in_seq is null then
      return 'never-wrote';
    elsif v_talk.phone_changed_at is not null then
      return 'number-changed';
    elsif v_talk.account <> p_channel.account then
      return 'old-account';
    elsif p_kind = 'ask-friend' then
      return app.messaging_invite_refusal(v_talk, p_task);
    end if;
  elsif not app.messaging_still_allowed(p_channel.company_id, p_user, p_contact, app.messaging_task_action(p_kind)) then
    return 'not-allowed';
  elsif p_contact is not null and app.messaging_contact_for_phone(p_channel.company_id, p_phone, p_contact) is null then
    return 'number-changed';
  end if;
  return null;
end $f$;

-- 8. Gắn một người với một liên hệ. p_moves: có người vừa bấm tìm, nên cuộc của một liên hệ đã bị xoá khỏi sàn được chuyển sang; không
--    vì lý do nào khác, kể cả khi cuộc đang khoá hay liên hệ kia đã bỏ đúng số này. started_at giữ nguyên: tin cũ bao nhiêu vẫn cũ bấy
--    nhiêu. Chỉ gỡ ĐÚNG khoá vì đổi số (phone_changed_at). Hàng ZL-3 thêm khoá sau khi gộp thì khoá ấy phải đi theo cuộc, không gỡ ở
--    đây: gỡ thì gộp, xoá liên hệ, tạo lại rồi tìm là tránh được nó.
--    earlier_contact_ids: mọi liên hệ mà cuộc đã rời đi, chỉ có mã. Khi người ấy xin xoá dữ liệu ở liên hệ cũ thì Trưởng nhóm được
--    nhắc xoá cả liên hệ đang giữ cuộc (mục 11b). Mã mất cùng cuộc trò chuyện.
drop function app.messaging_attach(uuid, text, text, uuid);
alter table conversations add column earlier_contact_ids uuid[] not null default '{}';
create function app.messaging_attach(p_channel uuid, p_account text, p_user text, p_contact uuid,
                                     p_moves boolean default false) returns boolean
  language plpgsql
  set search_path = pg_catalog, pg_temp
as $f$
begin
  insert into public.conversations as v (company_id, channel_id, account, zalo_user, contact_id)
    select c.company_id, c.id, p_account, p_user, p_contact from public.messaging_channels c where c.id = p_channel
  on conflict (channel_id, account, zalo_user) do update set contact_id = p_contact, phone_changed_at = null,
      earlier_contact_ids = case when v.contact_id is null or v.contact_id = p_contact then v.earlier_contact_ids
                                 else array_append(array_remove(v.earlier_contact_ids, v.contact_id), v.contact_id) end
    where v.contact_id is null or v.contact_id = p_contact
       or (p_moves and app.messaging_contact_removed(v.company_id, v.contact_id))
  ;
  if not found then
    return false;
  end if;
  -- Lời mời gần nhất đi cùng cuộc, để người giữ căn mới đọc được kết cục của nó.
  update public.messaging_tasks t set contact_id = p_contact
    from public.messaging_relations r join public.conversations v on v.id = r.conversation_id
   where v.channel_id = p_channel and v.account = p_account and v.zalo_user = p_user
     and t.id = r.invite_task and t.contact_id is distinct from p_contact;
  perform app.messaging_count_held(p_channel);
  return true;
end $f$;

-- 9. Điều một lần tìm cho biết, ghi lúc người bấm đọc kết quả. Đọc hai lần ghi một lần; lần tìm cũ đọc muộn không đè lần mới.
create function app.messaging_note_lookup(p_task uuid) returns void language plpgsql
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_task    public.messaging_tasks;
  v_contact uuid;
  v_talk    uuid;
  v_looked  timestamptz;
  v_many    integer;
begin
  perform 1 from public.messaging_channels c
    where c.id = (select t.channel_id from public.messaging_tasks t where t.id = p_task) for update;
  -- Đọc sau khi giữ kênh: ai vừa gộp, xoá hay bỏ số đã xong trước ta, hoặc đang chờ sau ta và sẽ dọn điều ta ghi.
  select * into v_task from public.messaging_tasks t
   where t.id = p_task and t.kind = 'find-user' and t.state = 'done' and t.found is not null;
  if not found then
    return;
  end if;

  if v_task.found and v_task.why is distinct from 'attached' then
    -- Số vừa gõ mà là số của một chủ nhà thì việc không có liên hệ, nhưng người ấy đã được gắn.
    v_contact := coalesce(v_task.contact_id, app.messaging_contact_for_phone(v_task.company_id, v_task.phone));
    select v.id into v_talk from public.conversations v
     where v.channel_id = v_task.channel_id and v.account = v_task.account and v.zalo_user = v_task.zalo_user
       and v.contact_id = v_contact;
    if v_talk is null then
      return;
    end if;
    insert into public.messaging_relations as r (company_id, conversation_id, relation, found_at, looked_at, looked_by)
      values (v_task.company_id, v_talk, coalesce(v_task.relation, 'unknown'), v_task.ended_at, v_task.ended_at,
              v_task.requested_by)
    on conflict (conversation_id) do update
      -- Zalo không nói rõ thì không xoá điều đã biết «đã là bạn», dù lần tìm hay lời mời cho biết. Quan hệ khác thì ghi là không rõ:
      -- giữ lại thì «đang chờ» khoá mãi, và «chưa kết bạn» che mất câu hỏi lời mời trước đã đi chưa.
      set relation = case when excluded.relation = 'unknown' and coalesce(
                                 (select t.now_state from public.messaging_tasks t
                                   where t.id = r.invite_task and (r.found_at is null or t.ended_at > r.found_at)),
                                 r.relation) = 'friend'
                          then 'friend' else excluded.relation end,
          found_at = excluded.found_at, looked_at = excluded.looked_at, looked_by = excluded.looked_by,
          confirmed_at = case when excluded.relation = 'asked' and exists (
                                     select from public.messaging_tasks t
                                      where t.id = r.invite_task and t.state = 'unclear' and t.ended_at < excluded.looked_at)
                              then coalesce(r.confirmed_at, excluded.looked_at) else r.confirmed_at end
      where r.looked_at is null or r.looked_at < excluded.looked_at;
    return;
  end if;

  -- Không gắn được ai. Chỉ ghi khi số đã tìm vẫn là số của liên hệ ấy.
  if v_task.contact_id is null
     or app.messaging_contact_for_phone(v_task.company_id, v_task.phone, v_task.contact_id) is null then
    return;
  end if;
  if not v_task.found then
    select x.id, x.looked_at, x.many into v_talk, v_looked, v_many from (
      select v.id, r.looked_at, count(*) over () as many
        from public.conversations v left join public.messaging_relations r on r.conversation_id = v.id
       where v.company_id = v_task.company_id and v.contact_id = v_task.contact_id and v.account = v_task.account
         and v.phone_changed_at is null
       order by r.looked_at desc nulls last, v.id
       limit 1) x;
    if v_talk is not null then
      -- Đã biết một người thì không xoá điều đã biết, chỉ ghi là vừa tìm lại. Nhiều người thì ghi cho người tìm gần nhất; chưa ai
      -- từng được tìm thì không đoán.
      if v_many = 1 or v_looked is not null then
        insert into public.messaging_relations as r (company_id, conversation_id, looked_at, looked_by)
          values (v_task.company_id, v_talk, v_task.ended_at, v_task.requested_by)
        on conflict (conversation_id) do update set looked_at = excluded.looked_at, looked_by = excluded.looked_by
          where r.looked_at is null or r.looked_at < excluded.looked_at;
      end if;
      return;
    end if;
  end if;
  insert into public.messaging_relations as r (company_id, contact_id, account, result, relation, found_at, looked_at, looked_by)
    values (v_task.company_id, v_task.contact_id, v_task.account, case when v_task.found then 'attached' else 'not-found' end,
            case when v_task.found then coalesce(v_task.relation, 'unknown') end, case when v_task.found then v_task.ended_at end,
            v_task.ended_at, v_task.requested_by)
  on conflict (company_id, contact_id, account) do update
    set result = excluded.result, relation = excluded.relation, found_at = excluded.found_at,
        looked_at = excluded.looked_at, looked_by = excluded.looked_by
    where r.looked_at < excluded.looked_at;
end $f$;

-- 10. Các hàm của 072, chép lại và đổi đúng chỗ cần.
--     Kết quả một lần tìm do người bấm thì được chuyển cuộc (p_moves); việc đọc hồ sơ của máy thì không.
create or replace function app.messaging_take_result(p_run uuid, p_result jsonb) returns void language plpgsql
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
        if not app.messaging_attach(v_task.channel_id, v_task.account, p_result ->> 'user', v_contact, true) then
          update public.messaging_tasks t set why = 'attached' where t.id = v_task.id;
        end if;
      elsif v_task.contact_id is not null then
        -- Số thôi là của liên hệ ấy trong lúc tìm: không gắn vào ai, và không nói là đã thấy.
        update public.messaging_tasks t set state = 'unclear', found = null, zalo_user = null where t.id = v_task.id;
      end if;
    end if;
  end if;
end $f$;

--     Người bấm đọc kết quả tìm thì ghi luôn điều vừa biết.
create or replace function app.messaging_read_task(p_task uuid) returns jsonb
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_task    public.messaging_tasks;
  v_view    jsonb;
  v_mine    boolean;
  v_keeps   boolean;
begin
  if v_company is null or v_user is null then
    return null;
  end if;
  select * into v_task from public.messaging_tasks t where t.id = p_task and t.company_id = v_company;
  v_mine := found and v_task.requested_by is not distinct from v_user;
  -- Người bấm còn vai thì biết việc đã kết thúc ra sao. Người khác thì phải đang giữ một căn của chủ nhà ấy (SP-1, AC-7): xem được số
  -- là chưa đủ, vì Trưởng nhóm và người phụ trách một chủ nhà cũ cũng xem được số.
  if not found or not app.messaging_still_allowed(v_company, v_user, case when not v_mine then v_task.contact_id end,
                                                  app.messaging_task_action(v_task.kind))
     or (not v_mine and v_task.contact_id is null) then
    return null;
  end if;
  if v_task.state in ('waiting', 'granted')
     and coalesce(v_task.granted_at, v_task.placed_at) <= now() - interval '60 seconds' then
    perform 1 from public.messaging_channels c where c.id = v_task.channel_id for update;
    perform app.messaging_tidy(v_company);
    select * into v_task from public.messaging_tasks t where t.id = p_task;
  end if;
  if v_task.kind = 'find-user' and v_task.state = 'done' and v_mine then
    perform app.messaging_note_lookup(p_task);
    -- Lúc chờ kênh, liên hệ có thể vừa bị xoá hay gộp: đọc lại.
    select * into v_task from public.messaging_tasks t where t.id = p_task;
    if not found then
      return null;
    end if;
  end if;
  -- Người bấm đã giao căn cho người khác: chỉ biết việc đã xong hay chưa. Lý do cũng không, vì «không tìm thấy» và «bị từ chối»
  -- là điều Zalo nói về chủ nhà ấy.
  v_keeps := v_task.contact_id is null
             or app.messaging_still_allowed(v_company, v_user, v_task.contact_id, app.messaging_task_action(v_task.kind));
  v_view := jsonb_strip_nulls(jsonb_build_object(
    'state', case when v_task.state in ('waiting', 'granted') then 'going' else v_task.state end,
    -- Số vừa gõ chưa lưu cho ai: không nói người ấy đã gắn với một liên hệ khác.
    'why', case when not v_keeps or (v_task.why = 'attached' and v_task.contact_id is null) then null else v_task.why end,
    'at', v_task.ended_at, 'now', case when v_keeps then v_task.now_state end));
  if not v_mine or not v_keeps or v_task.state <> 'done' then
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

--     Lưu chủ nhà sau khi tìm: nhận cả lần tìm không thấy ai ('missed'), và đòi người bấm đang giữ một căn của chủ nhà ấy.
create or replace function app.messaging_link_found(p_task uuid, p_contact uuid) returns text
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_task    public.messaging_tasks;
begin
  if v_company is null or v_user is null
     or not app.messaging_still_allowed(v_company, v_user, p_contact, app.messaging_task_action('find-user')) then
    return 'not-found';
  end if;
  perform 1 from public.messaging_channels c where c.company_id = v_company for update;
  select * into v_task from public.messaging_tasks t
   where t.id = p_task and t.company_id = v_company and t.requested_by = v_user and t.kind = 'find-user'
     and t.state = 'done' and t.found is not null and t.ended_at > now() - interval '15 minutes';
  if not found or not coalesce(v_task.phone = any (app.contact_phones(p_contact)), false) then
    return 'not-found';
  end if;
  if not v_task.found then
    update public.messaging_tasks t set contact_id = p_contact where t.id = v_task.id;
    perform app.messaging_note_lookup(v_task.id);
    return 'missed';
  elsif not app.messaging_attach(v_task.channel_id, v_task.account, v_task.zalo_user, p_contact, true) then
    update public.messaging_tasks t set contact_id = p_contact, why = 'attached' where t.id = v_task.id;
    perform app.messaging_note_lookup(v_task.id);
    return 'attached';
  end if;
  update public.messaging_tasks t set contact_id = p_contact, why = null where t.id = v_task.id;
  perform app.messaging_note_lookup(v_task.id);
  return 'linked';
end $f$;

--     Đặt việc: thêm lời mời. Người và liên hệ lấy từ cuộc trò chuyện, không lấy từ người gọi.
create or replace function app.messaging_place_task(p jsonb) returns jsonb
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
  if v_request is null or v_kind is null or v_kind not in ('send-text', 'find-user', 'ask-friend')
     or (v_kind = 'ask-friend' and p ->> 'greeting' is null) then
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

  if v_kind in ('send-text', 'ask-friend') then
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
    -- Nối vẫn tốt mà bản dịch vụ đang chạy chưa biết làm loại việc này: khác với mất kết nối.
    v_task.why := case when app.messaging_ready(v_channel) then 'unsupported' else 'offline' end;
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
                                      zalo_user, card, greeting, entry_id, state, why, ended_at)
    values (v_company, v_channel.id, v_channel.account, v_kind, v_user, v_request, v_contact,
            case v_kind when 'find-user' then p ->> 'phone' end, v_talk.zalo_user,
            v_kind = 'find-user' and coalesce((p ->> 'card')::boolean, false),
            case v_kind when 'ask-friend' then p ->> 'greeting' end, v_entry,
            v_task.state, v_task.why, v_task.ended_at)
    returning id into v_task.id;
  if v_kind = 'ask-friend' and v_task.state = 'waiting' then
    -- Dấu ghi ngay lúc bấm, cùng giao dịch với việc. «Đang chờ» Zalo báo từ trước mà nay thôi tính thì ghi lại là «không rõ», để
    -- lúc cho đi không bị chính nó chặn.
    insert into public.messaging_relations as r (company_id, conversation_id, invited_at, invited_by, invite_task)
      values (v_company, v_talk.id, now(), v_user, v_task.id)
    on conflict (conversation_id) do update
      set invited_at = excluded.invited_at, invited_by = excluded.invited_by, invite_task = excluded.invite_task,
          confirmed_at = null, relation = case when r.relation = 'asked' then 'unknown' else r.relation end;
  end if;
  return jsonb_strip_nulls(jsonb_build_object('taskId', v_task.id, 'entryId', v_entry));
end $f$;

--     Dịch vụ xin làm: hỏi lại mọi lý do ngay trước khi cho lời mời đi.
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
                                     case v_task.kind
                                       when 'ask-friend' then
                                         (select v.id from public.conversations v
                                           where v.company_id = v_task.company_id and v.channel_id = v_task.channel_id
                                             and v.account = v_task.account and v.zalo_user = v_task.zalo_user)
                                       else (select e.conversation_id from public.conversation_entries e where e.id = v_task.entry_id)
                                     end, v_task.id)
          into v_why from public.messaging_channels c where c.id = v_task.channel_id;
      end if;
      if v_why is null then
        update public.messaging_tasks t set state = 'granted', run = v_run, granted_at = now() where t.id = r.id;
        v_granted := v_granted || jsonb_build_object('taskId', r.id, 'forMs', 20000);
      else
        -- «Chưa ai nhắn» không xảy ra được ở một tin đã bấm: không có câu riêng cho nó. Đã mời, đã là bạn, hay phải tìm lại thì
        -- cũng không có lý do: màn hiện điều đang biết về người ấy.
        perform app.messaging_end_task(
          r.id, 'not-done', case v_why when 'old-account' then 'wrong-account' when 'never-wrote' then null
                                       when 'asked' then null when 'friend' then null when 'look-first' then null else v_why end);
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

-- 11. Đi theo liên hệ: thêm lúc một liên hệ bị xoá khỏi sàn. Trigger phải tạo lại, vì tên cột nằm ở cả hai chỗ của nó.
create or replace function app.messaging_follow_contact() returns trigger
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_channel uuid;
  v_removed boolean := new.removed_at is not null and old.removed_at is null;
  r         record;
begin
  -- Đọc trước khi giữ khoá: thêm số hay thêm một liên hệ thì không ai phải chờ kênh.
  if new.erased_at is not distinct from old.erased_at and new.merged_into is not distinct from old.merged_into
     and not v_removed and string_to_array(old.phones, ', ') <@ string_to_array(new.phones, ', ') then
    return null;
  end if;
  select c.id into v_channel from public.messaging_channels c where c.company_id = new.company_id for update;
  if v_channel is null then
    return null;
  end if;
  -- Dòng ghi theo liên hệ mất ở cả ba ca. Dòng của một người thì theo cuộc trò chuyện của họ.
  delete from public.messaging_relations m where m.company_id = new.company_id and m.contact_id = new.id;
  if new.erased_at is distinct from old.erased_at then
    delete from public.messaging_tasks t
     where t.company_id = new.company_id
       and (t.contact_id = new.id or t.phone = any (string_to_array(old.phones, ', '))
            or t.zalo_user in (select v.zalo_user from public.conversations v
                                where v.company_id = new.company_id and v.contact_id = new.id));
    -- Dòng «đang gắn với một liên hệ khác» không ghi là gắn với ai, mà giữ điều Zalo báo về người ấy. Người vừa xoá có thể là
    -- người ấy, nên mọi dòng như vậy của sàn mất theo: chủ nhà ấy về «chưa tìm», ai cần thì tìm lại. Người chưa từng có trên
    -- Zalo thì không đụng tới.
    delete from public.messaging_relations m
     where m.company_id = new.company_id and m.result = 'attached'
       and exists (select from public.conversations v where v.company_id = new.company_id and v.contact_id = new.id);
    delete from public.conversations v where v.company_id = new.company_id and v.contact_id = new.id;
    -- Tin cũ bù về sau giờ này không tạo lại cuộc của người vừa xoá.
    update public.messaging_channels c set erased_at = clock_timestamp() where c.id = v_channel;
  elsif new.merged_into is distinct from old.merged_into then
    -- Nhớ mọi liên hệ đã gộp đi, có dấu chờ xoá hay chưa: dấu ấy có thể tới ngay sau lần gộp, khi hai việc chạy cùng lúc.
    update public.conversations v set contact_id = new.merged_into,
           earlier_contact_ids = array_append(array_remove(v.earlier_contact_ids, new.id), new.id)
     where v.company_id = new.company_id and v.contact_id = new.id;
    update public.messaging_tasks t set contact_id = new.merged_into
     where t.company_id = new.company_id and t.contact_id = new.id;
  else
    update public.conversations v set phone_changed_at = now()
     where v.company_id = new.company_id and v.contact_id = new.id;
    -- Lời mời còn chờ dịch vụ thì dừng ngay. Lời mời đã được cho đi thì đang ở phía Zalo, để yên.
    for r in select t.id from public.messaging_tasks t
              where t.company_id = new.company_id and t.contact_id = new.id and t.kind = 'ask-friend' and t.state = 'waiting' loop
      perform app.messaging_end_task(r.id, 'not-done', 'number-changed');
    end loop;
  end if;
  return null;
end $f$;
drop trigger messaging_follow_contact on contacts;
create constraint trigger messaging_follow_contact after update of erased_at, merged_into, phones, removed_at on contacts
  deferrable initially deferred for each row
  when (new.erased_at is distinct from old.erased_at or new.merged_into is distinct from old.merged_into
        or new.phones is distinct from old.phones or new.removed_at is distinct from old.removed_at)
  execute function app.messaging_follow_contact();

-- 11b. Dấu «đến hạn xoá» của 049, thêm một nhánh: xoá dữ liệu của một liên hệ thì đánh dấu cả liên hệ đang giữ cuộc trò chuyện từng
--      thuộc nó, kể cả khi liên hệ ấy đang dùng và mang số khác. Vẫn chỉ trả mã, chỉ cho Trưởng nhóm, chỉ trong sàn của phiên, và
--      không nói vì sao người ấy được đánh dấu. Ngày sớm hơn vẫn thắng. Phần còn lại chép nguyên từ 049.
create or replace function app.mark_same_number_for_erase(contact uuid, phone text, requested_on date)
  returns setof uuid
  language plpgsql volatile security definer
  set search_path = pg_catalog, pg_temp
as $$
declare
  v_company uuid := app.current_company_id();
  v_numbers text[];
  v_chain   uuid[];
  v_marked  uuid[];
begin
  if v_company is null or app.allowed('eraseContactPersonalData') is distinct from 'company' then
    raise exception 'mark_same_number_for_erase: eraseContactPersonalData does not allow this' using errcode = '42501';
  end if;
  if requested_on is null or requested_on > (now() at time zone 'Asia/Ho_Chi_Minh')::date then
    return;
  end if;
  -- Liên hệ sắp xoá và mọi dòng đã gộp vào nó (mọi tầng), cùng sàn.
  with recursive chain (id) as (
    select c.id from public.contacts c where c.id = contact and c.company_id = v_company
    union
    select m.id
      from public.contacts m
      join chain on m.merged_into = chain.id
     where m.company_id = v_company
  )
  select array_agg(chain.id) into v_chain from chain;
  v_chain := coalesce(v_chain, '{}');
  select coalesce(array_agg(distinct n), '{}') into v_numbers
    from (
      select unnest(string_to_array(c.phones, ', ')) as n
        from public.contacts c
       where c.id = any (v_chain) and c.company_id = v_company and c.phones is not null
      union all
      select phone where phone ~ '^[0-9]{10}$'
    ) s
   where n ~ '^[0-9]{10}$';
  -- Người đã gỡ khớp số: chính nó hay một dòng trong chuỗi gộp vào nó mang một số trong tập.
  with recursive chain (head, id) as (
    select c.id, c.id
      from public.contacts c
     where c.company_id = v_company and c.removed_at is not null and c.erased_at is null and c.merged_into is null
       and not (c.id = any (v_chain))
    union
    select chain.head, m.id
      from public.contacts m
      join chain on m.merged_into = chain.id
     where m.company_id = v_company
  )
  select coalesce(array_agg(distinct chain.head), '{}') into v_marked
    from chain
    join public.contacts c on c.id = chain.id and c.company_id = v_company
   where c.phones is not null and string_to_array(c.phones, ', ') && v_numbers;
  -- Người đang giữ một cuộc trò chuyện từng thuộc liên hệ sắp xoá: đang dùng hay đã gỡ, cùng số hay không.
  select v_marked || coalesce(array_agg(distinct c.id), '{}') into v_marked
    from public.conversations v
    join public.contacts c on c.id = v.contact_id and c.company_id = v.company_id
   where v.company_id = v_company and v.earlier_contact_ids && v_chain
     and c.erased_at is null and not (c.id = any (v_chain)) and not (c.id = any (v_marked));
  update public.contacts x
     set erase_due_on = least(coalesce(x.erase_due_on, requested_on), requested_on)
   where x.id = any (v_marked) and x.company_id = v_company
     and x.erase_due_on is distinct from least(coalesce(x.erase_due_on, requested_on), requested_on);
  return query select unnest(v_marked);
end $$;
grant select (company_id, contact_id, earlier_contact_ids) on conversations to quy_hang_identity;

-- 11c. Cuộc trò chuyện rời liên hệ đang xoá giữa lúc đánh dấu (11b) và lúc lưu thì không ai được nhắc: 11b không giữ kênh. Hàm này xem
--      lại lần cuối, và báo 40001 để CẢ lần xoá lùi lại; cửa xoá làm lại từ đầu thì 11b thấy nơi mới. Chỉ đọc, không đánh dấu và không giữ khoá
--      nào: gộp và sửa giữ liên hệ rồi mới xin kênh, nên giữ thêm liên hệ ở đây là hai bên chờ nhau.
--      Thứ tự: trigger cùng sự kiện chạy theo tên, nên tên trigger phải đứng SAU messaging_follow_contact, hàm giữ kênh. Đứng trước thì
--      đọc khi lần chuyển kia chưa lưu, và im lặng cho qua. Hàm phải là volatile: mỗi câu lệnh đọc dữ liệu mới nhất, sau khi có khoá.
--      Vai danh tính đọc được dấu chờ xoá (049) và ba cột mã của cuộc (11b); vai của dịch vụ thì không, và không gọi được hàm này.
--      Dấu nằm ở dòng đã gộp vào người đang giữ cuộc cũng tính: màn nhắc tên người giữ lại. Dấu của một yêu cầu khác, ngày muộn hơn, thì
--      không tính: 11b lấy ngày nhỏ hơn, nên làm lại là qua.
create function app.messaging_nobody_left_behind() returns trigger
  language plpgsql volatile security definer
  set search_path = pg_catalog, pg_temp
as $f$
begin
  if exists (
       select from public.conversations v
         join public.contacts h on h.id = v.contact_id and h.company_id = v.company_id
        where v.company_id = new.company_id and new.id = any (v.earlier_contact_ids) and h.erased_at is null
          and not exists (
                with recursive held (id) as (
                  select h.id
                  union
                  select m.id from public.contacts m join held on m.merged_into = held.id where m.company_id = new.company_id
                )
                select from held join public.contacts c on c.id = held.id where c.erase_due_on <= new.erase_requested_on)) then
    raise exception 'messaging_nobody_left_behind: the conversation moved to a contact nobody was told of' using errcode = '40001';
  end if;
  return null;
end $f$;
create constraint trigger messaging_follow_contact_then_look_again after update of erased_at on contacts
  deferrable initially deferred for each row
  when (new.erased_at is not null and old.erased_at is null)
  execute function app.messaging_nobody_left_behind();

-- 12. Chủ và quyền gọi, như mục 13 của 072. Hàm chép lại bằng «create or replace» giữ nguyên chủ và quyền cũ.
grant create on schema app to quy_hang_messaging, quy_hang_identity;
do $$
declare
  f text;
  r text;
begin
  foreach f in array array['app.messaging_member_names(uuid[])', 'app.messaging_contact_removed(uuid, uuid)',
                           'app.messaging_nobody_left_behind()'] loop
    execute format('alter function %s owner to quy_hang_identity', f);
    execute format('revoke all on function %s from public', f);
  end loop;
  foreach f in array array[
    'app.messaging_days_since(timestamptz)', 'app.messaging_invite_refusal(public.conversations, uuid)',
    'app.messaging_refusal(public.messaging_channels, uuid, text, uuid, text, uuid, uuid)',
    'app.messaging_attach(uuid, text, text, uuid, boolean)', 'app.messaging_note_lookup(uuid)'] loop
    execute format('alter function %s owner to quy_hang_messaging', f);
    execute format('revoke all on function %s from public', f);
  end loop;
  -- Ba vai của Supabase không chạm được gì mới ở đây.
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on messaging_relations from %I', r);
      for f in select p.oid::regprocedure::text from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                where n.nspname = 'app' and p.proname like 'messaging\_%' loop
        execute format('revoke all on function %s from %I', f, r);
      end loop;
    end if;
  end loop;
end $$;
revoke create on schema app from quy_hang_messaging, quy_hang_identity;
grant execute on function app.messaging_days_since(timestamptz), app.messaging_member_names(uuid[]) to quy_hang_app;
grant execute on function app.messaging_contact_removed(uuid, uuid) to quy_hang_messaging;
