-- Tìm, mời và nhận ra khách mua; câu nhắc sau khi gộp (hàng ZL-8a, hồ sơ ket-ban-va-nhan-tin-khach, kế hoạch Task 6). Chạy sau 083.
-- Ba hàm ở mục 1 và 2 là thân của 072, 074 và 078, mỗi hàm thêm đúng một điều. Mục 4 thay thân của một hàm ở 079.

-- 0. Phải có hàm ấy rồi. Chưa có thì câu ở mục 4 tạo ra một hàm mới: chủ là người chạy tệp này, và mọi vai đều gọi được. Dừng ở đây.
do $$
begin
  if to_regprocedure('app.messaging_may_go_first(uuid, uuid)') is null then
    raise exception '084 replaces app.messaging_may_go_first: apply migration 079 first';
  end if;
end $$;

-- 1. Số này là của ai: đúng một liên hệ đang dùng mang số ấy, là hay từng là chủ nhà như trước, hoặc mang loại khách mua. Ai gõ số ấy
--    cũng được trả lời như với một số không ai biết (app.messaging_read_task), nên hàm không nói thêm gì cho người gõ.
create or replace function app.messaging_contact_for_phone(p_company uuid, p_phone text, p_chosen uuid default null) returns uuid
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
     and (exists (select from public.listing_owners o where o.contact_id = v_ids[1] and o.company_id = p_company)
          or exists (select from public.contacts c where c.id = v_ids[1] and c.contact_types && array['Buyer', 'Tenant'])) then
    return v_ids[1];
  end if;
  return null;
end $f$;

-- 2. Phần của khách mua trong ngày. Hết phần của cả sàn thì nói câu của cả sàn trước. Hỏi theo liên hệ của việc, không bao giờ theo số:
--    Đầu chủ gõ một số mà nghe «hết lượt của khách mua» thì biết số ấy là của khách mua.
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
                               'ask-friend', app.messaging_day_has_room(v_company, 'ask-friend')),
    'buyerRoom', jsonb_build_object('find-user', app.messaging_buyer_has_room(v_company, 'find-user'),
                                    'ask-friend', app.messaging_buyer_has_room(v_company, 'ask-friend'))));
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
     or (v_kind = 'ask-friend' and p ->> 'greeting' is null)
     or (v_kind = 'find-user' and coalesce(p ->> 'conversationId', p ->> 'contactId', nullif(p ->> 'phone', '')) is null) then
    raise exception 'messaging_place_task: not a task' using errcode = '22023';
  end if;
  select * into v_channel from public.messaging_channels c where c.company_id = v_company for update;

  select * into v_task from public.messaging_tasks t where t.company_id = v_company and t.request_id = v_request;
  if found then
    if v_task.requested_by <> v_user or v_task.kind <> v_kind then
      return '{"why": "not-allowed"}';
    end if;
    return jsonb_strip_nulls(jsonb_build_object('taskId', v_task.id, 'entryId', v_task.entry_id,
      'tail', case when v_task.phone = any (app.contact_phones(v_task.contact_id)) then right(v_task.phone, 3) end));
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
  elsif v_kind <> 'send-text' and app.messaging_buyer_full(v_company, v_contact, v_kind) then
    return '{"why": "buyer-day-full"}';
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
  -- Ba số cuối của số vừa đem đi tìm, để màn nói đang tìm số nào. Chỉ khi tìm theo một liên hệ: tới đây người bấm đã được xét là
  -- mở được số của họ. Tìm bằng số gõ tay thì không trả gì, để không lộ số ấy là của ai.
  return jsonb_strip_nulls(jsonb_build_object('taskId', v_task.id, 'entryId', v_entry,
    'tail', case when v_kind = 'find-user' and v_contact is not null then right(p ->> 'phone', 3) end));
end $f$;

-- 3. Câu nhắc sau khi gộp: ngày gộp, ai gộp, ba số cuối đã tìm ra người này. Của cuộc có từ trước lần gộp gần nhất vào liên hệ, cho người
--    đọc phía khách mua hoặc đọc cả sàn, tới khi một tin gửi sau lần gộp đã tới. Người đọc một phía chỉ biết tin của phía mình: câu nhắc
--    tắt vì một tin họ không đọc được là nói cho họ có tin ấy. Ba số chỉ có khi người đọc vốn mở được số, và số ấy còn là của liên hệ.
create function app.messaging_merge_notice(p_conversation uuid) returns jsonb
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select jsonb_strip_nulls(jsonb_build_object('at', g.removed_at, 'by', m.name, 'tail', (
           select right(n.phone, 3) from public.number_lookups l
             join public.contact_numbers n on n.id = l.number_id
            where l.conversation_id = v.id and n.phone = any (app.contact_phones(v.contact_id))
            order by l.last_at desc, l.number_id limit 1)))
    from public.conversations v
    join lateral (select c.removed_at, c.removed_by from public.contacts c
                   where c.merged_into = v.contact_id and c.company_id = v.company_id
                   order by c.removed_at desc, c.id limit 1) g on true
    join public.company_members m on m.company_id = v.company_id and m.user_id = g.removed_by
   where v.id = p_conversation and v.company_id = app.current_company_id() and v.started_at < g.removed_at
     and v.id in (select app.readable_conversations())
     and (select n.buyer_type from app.messaging_person_now(v.company_id, v.contact_id) n)
     and (app.allowed('viewConversations') = 'company'
          or exists (select from app.my_conversation_sides() s where s.conversation_id = v.id and s.transaction_side = 'buyer'))
     and not exists (select from public.conversation_entries e
                      where e.conversation_id = v.id and e.kind = 'out' and e.delivery = 'delivered' and e.wrote_at > g.removed_at
                        and (app.allowed('viewConversations') = 'company'
                             or e.transaction_side in (select s.transaction_side from app.my_conversation_sides() s where s.conversation_id = v.id)));
$f$;

-- 4. Ai được nhắn trước một người đã là bạn mà chưa từng nhắn sàn (079), thêm khách mua. Lúc bấm hỏi app.messaging_may_reach (082): giữ
--    căn của họ, phụ trách họ, hay có phạm vi toàn sàn với một khách mua không đứng tên căn nào. Lúc dịch vụ nhận việc, ngoài phiên, hỏi
--    app.messaging_task_still_stands (083) về chính tin đang chờ ấy, nên khách đổi tay giữa chừng thì tin không đi. Vẫn trả có hay không,
--    vẫn chỉ vai của dịch vụ gọi được; messaging_may_reach vì thế không phải cấp cho vai nào.
create or replace function app.messaging_may_go_first(p_conversation uuid, p_user uuid) returns boolean
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select exists (
    select from public.conversations v
     where v.id = p_conversation
       and case when identity.session_user_id() is not null
                then v.company_id = app.current_company_id() and app.messaging_may_reach(v.company_id, p_user, v.contact_id)
                else exists (select from public.messaging_tasks t
                               join public.conversation_entries e on e.id = t.entry_id
                              where t.company_id = v.company_id and t.kind = 'send-text' and t.state = 'waiting'
                                and t.requested_by = p_user and e.conversation_id = v.id
                                and app.messaging_task_still_stands(t.id)) end);
$f$;

-- 5. Chủ và quyền gọi, như 083. Vai của dịch vụ hỏi thêm hai câu, có hay không, và chỉ trong phiên của một người (082, 083).
grant create on schema app to quy_hang_identity;
alter function app.messaging_merge_notice(uuid) owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.messaging_merge_notice(uuid) from public;
do $$
declare
  r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.messaging_merge_notice(uuid) from %I', r);
    end if;
  end loop;
end $$;
grant select (started_at) on conversations to quy_hang_identity;
grant select (conversation_id, number_id, last_at) on number_lookups to quy_hang_identity;
grant execute on function app.messaging_merge_notice(uuid) to quy_hang_app;
grant execute on function app.messaging_buyer_has_room(uuid, text), app.messaging_buyer_full(uuid, uuid, text) to quy_hang_messaging;
