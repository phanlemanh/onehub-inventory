-- NHÁP, CHƯA CHẠY. Không phải migration: tệp thật là db/migrations/073_quan_he_zalo.sql, viết khi chủ kho đã trả lời hai điều ở
-- mục «Chờ lời chủ kho» của quyết định 0102. Đây là phần của hàng ZL-4 KHÔNG cần hai điều ấy. Chưa được áp một mình: thiếu dấu đã
-- mời thì một người có thể bị mời hai lần. Hai chỗ «CHỜ LỜI CHỦ KHO» là nơi phần còn lại ghép vào.
-- Chép từ 072 tại fa2b81ded, chỉ đổi những dòng đã nói trong kế hoạch. Hộp thư đổi thêm thì chép lại.
-- Bài đo: tests/db/ket-ban.db.test.ts.

-- 1. Quyền mới, và khoá để một bảng của sàn trỏ được tới một việc của đúng sàn ấy.
insert into app.permissions (action, role, scope) values ('sendFriendInvitation', 'ListAgent', 'own');
alter table messaging_tasks add constraint messaging_tasks_of_company unique (company_id, id);

-- 2. Trần mỗi ngày của cả sàn, và thao tác mỗi loại việc cần (hai hàm 072 để sẵn cho hàng này).
create or replace function app.messaging_day_limit(p_kind text) returns integer language sql immutable
  set search_path = pg_catalog, pg_temp
as $f$ select case p_kind when 'ask-friend' then 20 else 100 end $f$;

create or replace function app.messaging_task_action(p_kind text) returns text language sql immutable
  set search_path = pg_catalog, pg_temp
as $f$
  select case p_kind when 'send-text' then 'sendMessage' when 'find-user' then 'findOwnerOnZalo'
                     when 'ask-friend' then 'sendFriendInvitation' end
$f$;

-- 3. Đã mấy ngày lịch, theo giờ Việt Nam. Màn hình và cửa hỏi cùng hàm này.
create function app.messaging_days_since(p_at timestamptz) returns integer language sql stable
  set search_path = pg_catalog, pg_temp
as $f$ select (now() at time zone 'Asia/Ho_Chi_Minh')::date - (p_at at time zone 'Asia/Ho_Chi_Minh')::date $f$;

-- 4. Tên người đã tìm hay đã mời, kể cả người đã khoá hay đã gỡ khỏi sàn. Chỉ người của sàn trong phiên, và chỉ cho người tìm được.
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

-- 5. Vì sao không được làm: lời mời đi theo cuộc trò chuyện như tin nhắn, chỉ không đòi người ấy đã nhắn trước.
create or replace function app.messaging_refusal(p_channel public.messaging_channels, p_user uuid, p_kind text, p_contact uuid, p_phone text,
                                      p_conversation uuid) returns text language plpgsql stable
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
    end if;
    -- CHỜ LỜI CHỦ KHO (bảng messaging_relations): 'friend', 'asked', 'look-first' của lời mời đứng ở đây.
  elsif not app.messaging_still_allowed(p_channel.company_id, p_user, p_contact, app.messaging_task_action(p_kind)) then
    return 'not-allowed';
  elsif p_contact is not null and app.messaging_contact_for_phone(p_channel.company_id, p_phone, p_contact) is null then
    return 'number-changed';
  end if;
  return null;
end $f$;

-- 6. Đặt một lời mời. Tham số thêm: greeting. Người và liên hệ lấy từ cuộc trò chuyện, không lấy từ người gọi.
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
  -- CHỜ LỜI CHỦ KHO (bảng messaging_relations): lời mời đang chờ đi ghi dấu ở đây, cùng giao dịch.
  return jsonb_strip_nulls(jsonb_build_object('taskId', v_task.id, 'entryId', v_entry));
end $f$;

-- 7. Hỏi lại lúc cho đi: lời mời tìm cuộc của nó theo người Zalo.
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
                                     end)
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

-- 8. Bỏ một số thì lời mời còn chờ cũng dừng.
create or replace function app.messaging_follow_contact() returns trigger
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_channel uuid;
  r         record;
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
    -- Lời mời còn chờ dịch vụ thì dừng ngay. Lời mời đã được cho đi thì đang ở phía Zalo, để yên.
    for r in select t.id from public.messaging_tasks t
              where t.company_id = new.company_id and t.contact_id = new.id and t.kind = 'ask-friend' and t.state = 'waiting' loop
      perform app.messaging_end_task(r.id, 'not-done', 'number-changed');
    end loop;
  end if;
  return null;
end $f$;

-- 9. Chủ và quyền gọi.
grant create on schema app to quy_hang_messaging, quy_hang_identity;
alter function app.messaging_days_since(timestamptz) owner to quy_hang_messaging;
alter function app.messaging_member_names(uuid[]) owner to quy_hang_identity;
revoke create on schema app from quy_hang_messaging, quy_hang_identity;
revoke all on function app.messaging_days_since(timestamptz), app.messaging_member_names(uuid[]) from public;
grant execute on function app.messaging_days_since(timestamptz), app.messaging_member_names(uuid[]) to quy_hang_app;
do $$
declare
  r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.messaging_days_since(timestamptz), app.messaging_member_names(uuid[]) from %I', r);
    end if;
  end loop;
end $$;
