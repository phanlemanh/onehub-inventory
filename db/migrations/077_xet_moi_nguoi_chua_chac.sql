-- 077_xet_moi_nguoi_chua_chac.sql · Lời mời kết bạn hỏi đủ lẽ để nghi người ấy không phải chủ nhà (hàng ZL-3, hồ sơ
-- hop-thu-giao-va-quyen, AC-7, quyết định 0103). Đứng trên 076 và 077_thoi_moi_nguoi_da_gat_ra.sql.
-- Tệp trước còn hai chỗ hở, cả hai ở người chưa từng nhắn hay ở tài khoản Zalo mới của sàn:
--   · lần gộp còn để ngỏ thì chỉ nhận ra qua câu «merged…» của cái khoá, mà cái khoá nói «chưa từng nhắn» trước, nên vẫn mời;
--   · sàn đổi tài khoản Zalo thì lời mời quên lần gọi đã phân biệt hai người, trong khi tin nhắn vẫn nhớ.
-- Một hàm nội bộ mới, thường (không security definer), không cấp cho vai nào: vai chủ của nó đã đọc được mọi thứ nó hỏi.
-- Bài đo: tests/db/giao-quyen-tim-moi.db.test.ts, «gop» và «da bi gat ra».

-- 1. Người này chưa chắc là chủ nhà mà cuộc đang đứng tên, nên không mời: bị một lần gọi gạt ra; hoặc không có lẽ nào mở được cuộc
--    (app.messaging_ground, không hỏi họ đã nhắn chưa) trong khi chủ nhà ấy đã gộp từ hai liên hệ, hay một lần gọi ở tài khoản khác đã
--    phân biệt hai người. Ngoài các ca ấy thì mời như hàng ZL-4.
create function app.messaging_not_surely_owner(p_talk public.conversations) returns boolean
  language sql stable
  set search_path = pg_catalog, pg_temp
as $f$
  select app.messaging_set_aside(p_talk, (p_talk).contact_id)
      or (app.messaging_ground((p_talk).id) is null
          and ((p_talk).left_merge_at is not null
               or (select count(*) > 1 from app.messaging_sides((p_talk).company_id, (p_talk).contact_id))
               or exists (select from app.messaging_calls((p_talk).company_id, (p_talk).contact_id) k
                           where k.told_apart and k.account <> (p_talk).account)));
$f$;
grant create on schema app to quy_hang_messaging;
alter function app.messaging_not_surely_owner(public.conversations) owner to quy_hang_messaging;
revoke create on schema app from quy_hang_messaging;
do $$
declare
  r text;
begin
  revoke all on function app.messaging_not_surely_owner(public.conversations) from public;
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.messaging_not_surely_owner(public.conversations) from %I', r);
    end if;
  end loop;
end $$;

-- 2. app.messaging_refusal của 077_thoi_moi_nguoi_da_gat_ra.sql, chép nguyên thân, đổi nhánh lời mời: lý do của chính lời mời («đã mời»,
--    «đã là bạn», «tìm lại trước») nói trước, rồi tới câu hỏi ở mục 1.
create or replace function app.messaging_refusal(p_channel public.messaging_channels, p_user uuid, p_kind text, p_contact uuid, p_phone text,
                                      p_conversation uuid, p_task uuid default null) returns text language plpgsql stable
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_talk public.conversations;
begin
  if p_kind in ('send-text', 'ask-friend') then
    select * into v_talk from public.conversations v where v.id = p_conversation and v.company_id = p_channel.company_id;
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
      return coalesce(app.messaging_invite_refusal(v_talk, p_task),
                      case when app.messaging_not_surely_owner(v_talk) then 'locked' end);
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

-- 3. app.conversation_lock của cùng tệp, chép nguyên thân: dấu "aside" nay theo mục 1, để người đứng ở nút «Kết bạn» và cửa mời cùng một luật.
create or replace function app.conversation_lock(p_conversation uuid) returns jsonb
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_lock    jsonb;
  v_call    record;
  v_find    record;
  v_aside   jsonb;
begin
  if v_company is null or v_user is null
     or not app.messaging_still_allowed(v_company, v_user, null, 'viewConversations', p_conversation)
     or not exists (select from public.conversations v where v.id = p_conversation and v.company_id = v_company) then
    return null;
  end if;
  select case when app.messaging_not_surely_owner(v) then '{"aside": true}'::jsonb else '{}'::jsonb end into v_aside
    from public.conversations v where v.id = p_conversation;
  v_lock := app.messaging_lock(p_conversation);
  if v_lock is null then
    if app.messaging_reminder(p_conversation) then
      return '{"reminder": "late-number"}'::jsonb || v_aside;
    end if;
    -- Người lạ còn một số tự khai chưa ai tìm, và chính người đọc được tìm: nút «Tìm trên Zalo» có việc để làm.
    select * into v_find from app.messaging_to_find(p_conversation);
    return nullif(v_aside || case when v_find.number_id is not null
                     and app.messaging_still_allowed(v_company, v_user, v_find.contact_id, 'findOwnerOnZalo') then '{"find": true}'::jsonb
                                  else '{}'::jsonb end, '{}'::jsonb);
  end if;
  select * into v_call from app.messaging_callable(p_conversation);
  return jsonb_build_object('why', v_lock -> 'why', 'find', v_lock ->> 'number' is not null,
                            'call', case when v_call.number_id is not null then 'sure'
                                         when v_call.why = 'no-sure-number' then 'no-sure-number' end) || v_aside;
end $f$;
