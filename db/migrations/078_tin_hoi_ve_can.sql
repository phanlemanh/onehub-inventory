-- 078_tin_hoi_ve_can.sql · Một tin nhớ nó hỏi về căn nào (hàng ZL-5, hồ sơ nhan-chu-nha-tu-hom-nay, quyết định 0104).
-- Chỉ tin đi mới có căn. Người hỏi phải đang giữ căn ấy và người nhận phải đang là chủ của nó: hỏi lúc bấm, và hỏi lại lúc cho đi.
-- Bài đo: tests/db/nhan-chu-nha.db.test.ts.

-- 1. Cột. Ai đọc được tin thì đọc được căn, không có luật riêng; vai API không ghi được cột này.
alter table conversation_entries add column listing_id uuid;
alter table conversation_entries
  add constraint conversation_entries_listing foreign key (listing_id, company_id) references listings (id, company_id),
  add constraint conversation_entries_listing_out check (listing_id is null or kind = 'out');
create index conversation_entries_of_listing on conversation_entries (company_id, listing_id, seq) where listing_id is not null;

-- 2. Người này còn giữ căn này, và liên hệ này còn là chủ của nó. Không nói quyền chung: cái đó hỏi sau.
create function app.messaging_ask_refusal(p_company uuid, p_user uuid, p_contact uuid, p_listing uuid) returns text
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select case when not exists (
    select from public.listings l join public.listing_owners o on o.listing_id = l.id and o.company_id = l.company_id
     where l.id = p_listing and l.company_id = p_company and l.removed_at is null and l.list_agent_user_id = p_user
       and o.contact_id = p_contact and o.removed_at is null) then 'unit-moved' end;
$f$;

-- 3. Hai hàm của 077 và 076, chép nguyên thân. Lúc cho đi, căn được hỏi trước quyền chung: mất căn duy nhất thì mất luôn quyền,
--    mà lý do đúng để nói vẫn là căn.
create or replace function app.messaging_refusal(p_channel public.messaging_channels, p_user uuid, p_kind text, p_contact uuid, p_phone text,
                                      p_conversation uuid, p_task uuid default null) returns text language plpgsql stable
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_talk    public.conversations;
  v_listing uuid;
begin
  if p_kind in ('send-text', 'ask-friend') then
    select * into v_talk from public.conversations v where v.id = p_conversation and v.company_id = p_channel.company_id;
    if p_kind = 'send-text' and p_task is not null then
      select e.listing_id into v_listing from public.messaging_tasks t join public.conversation_entries e on e.id = t.entry_id
       where t.id = p_task;
      if v_listing is not null and app.messaging_ask_refusal(p_channel.company_id, p_user, v_talk.contact_id, v_listing) is not null then
        return 'unit-moved';
      end if;
    end if;
    if v_talk.id is null or (p_kind = 'ask-friend' and v_talk.contact_id is null)
       or not (case when p_task is not null then app.messaging_task_still_stands(p_task)
                    else app.messaging_still_allowed(p_channel.company_id, p_user, v_talk.contact_id, app.messaging_task_action(p_kind),
                                                    case p_kind when 'send-text' then v_talk.id end) end) then
      return 'not-allowed';
    elsif p_kind = 'send-text' and v_talk.last_in_seq is null then
      return 'never-wrote';
    elsif v_talk.phone_changed_at is not null then
      return 'number-changed';
    elsif v_talk.account <> p_channel.account then
      return 'old-account';
    elsif p_kind = 'ask-friend' then
      if app.messaging_lock(v_talk.id) ->> 'why' like 'merged%' then
        return 'locked';
      end if;
      return app.messaging_invite_refusal(v_talk, p_task);
    end if;
    if app.messaging_ground(v_talk.id) is null then
      return 'locked';
    end if;
  elsif not (case when p_task is not null then app.messaging_task_still_stands(p_task)
                  else app.messaging_still_allowed(p_channel.company_id, p_user, p_contact, app.messaging_task_action(p_kind),
                                                  null, p_phone) end) then
    return 'not-allowed';
  elsif p_contact is not null and app.messaging_contact_for_phone(p_channel.company_id, p_phone, p_contact) is null then
    return 'number-changed';
  end if;
  return null;
end $f$;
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
  v_number  uuid;
  v_listing uuid := (p ->> 'listingId')::uuid;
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

  -- Tìm từ một cuộc: liên hệ và số lấy từ cái khoá hay từ điều họ khai, không lấy từ người gọi. Chữ số chỉ ai đọc được số của
  -- liên hệ ấy mới có.
  if v_kind = 'find-user' and p ->> 'conversationId' is not null then
    if not app.messaging_still_allowed(v_company, v_user, null, 'viewConversations', (p ->> 'conversationId')::uuid) then
      return '{"why": "not-allowed"}';
    end if;
    select f.contact_id, f.number_id into v_contact, v_number
      from public.conversations v cross join lateral app.messaging_to_find(v.id) f
     where v.id = (p ->> 'conversationId')::uuid and v.company_id = v_company;
    if v_number is null then
      return '{"why": "nothing-to-look-up"}';
    end if;
    p := p || jsonb_build_object('phone', (select x from unnest(app.contact_phones(v_contact)) x
                                            where v_number in (select app.contact_number_ids(v_company, v_contact, x)) limit 1));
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
  if v_kind = 'send-text' and p ->> 'again' is not null then
    -- Gửi lại một tin: hỏi về đúng căn của tin ấy, đọc ở đây chứ không nhận từ người gọi.
    select e.listing_id into v_listing from public.conversation_entries e
     where e.id = (p ->> 'again')::uuid and e.company_id = v_company and e.conversation_id = v_talk.id and e.kind = 'out';
    if not found then
      return '{"why": "not-allowed"}';
    end if;
  end if;
  -- Căn được hỏi trước quyền chung, như lúc cho đi (mục 3): mất căn thì nói là mất căn.
  if v_kind = 'send-text' and v_listing is not null then
    v_why := coalesce(app.messaging_ask_refusal(v_company, v_user, v_talk.contact_id, v_listing), v_why);
  end if;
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
                                             request_id, listing_id)
      values (v_company, v_talk.id, 'out', v_user, p ->> 'author', p ->> 'text',
              case v_task.state when 'waiting' then 'sending' else 'not-sent' end, v_task.why, v_request, v_listing)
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

-- 4. Điều một lần bấm sẽ trả lời ngay bây giờ, để màn không hứa khác cửa. Kết nối đứng trước, như ở Hộp thư.
create function app.messaging_may_send(p_conversation uuid, p_listing uuid default null) returns text
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_channel public.messaging_channels;
  v_talk    public.conversations;
begin
  if v_company is null or v_user is null then
    raise exception 'messaging_may_send: no person and company' using errcode = '42501';
  end if;
  select * into v_channel from public.messaging_channels c where c.company_id = v_company;
  if v_channel.id is null or not app.messaging_ready(v_channel) then
    return 'offline';
  end if;
  select * into v_talk from public.conversations v where v.id = p_conversation and v.company_id = v_company;
  return coalesce(case when p_listing is not null then app.messaging_ask_refusal(v_company, v_user, v_talk.contact_id, p_listing) end,
                  app.messaging_refusal(v_channel, v_user, 'send-text', v_talk.contact_id, null, p_conversation));
end $f$;

-- 5. Chủ và quyền gọi, như 076.
grant create on schema app to quy_hang_identity, quy_hang_messaging;
alter function app.messaging_ask_refusal(uuid, uuid, uuid, uuid) owner to quy_hang_identity;
alter function app.messaging_may_send(uuid, uuid) owner to quy_hang_messaging;
revoke create on schema app from quy_hang_identity, quy_hang_messaging;
do $$
declare
  f text;
  r text;
begin
  foreach f in array array['app.messaging_ask_refusal(uuid, uuid, uuid, uuid)', 'app.messaging_may_send(uuid, uuid)'] loop
    execute format('revoke all on function %s from public', f);
    foreach r in array array['anon', 'authenticated', 'service_role'] loop
      if exists (select from pg_roles where rolname = r) then
        execute format('revoke all on function %s from %I', f, r);
      end if;
    end loop;
  end loop;
end $$;
grant execute on function app.messaging_ask_refusal(uuid, uuid, uuid, uuid) to quy_hang_messaging;
grant execute on function app.messaging_may_send(uuid, uuid) to quy_hang_app;
