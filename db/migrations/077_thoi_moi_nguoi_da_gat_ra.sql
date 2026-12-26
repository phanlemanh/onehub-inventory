-- 077_thoi_moi_nguoi_da_gat_ra.sql · Không mời kết bạn người mà một lần gọi cho chủ nhà đã gạt ra (hàng ZL-3, hồ sơ hop-thu-giao-va-quyen,
-- AC-7, quyết định 0103). Đứng trên 076 và 077_noi_hop_thu_voi_quan_he.sql.
-- Tệp trước chỉ chặn lời mời khi cuộc khoá vì gộp. Người bị gạt ra khoá vì lý do khác, hay chưa từng nhắn nên không có lý do nào, và lời mời
-- vẫn tới họ. app.messaging_set_aside (076) trả lời đúng điều cần hỏi, dù lý do khoá đang nêu là gì.
-- Không thêm hàm, bảng hay quyền nào: hai hàm dưới đây giữ nguyên chủ hàm, quyền gọi và phần hỏi quyền.
-- Bài đo: tests/db/giao-quyen-tim-moi.db.test.ts, «da bi gat ra».

-- 1. app.messaging_refusal của 077_noi_hop_thu_voi_quan_he.sql, chép nguyên thân, thêm một nhánh ở lời mời. Lúc bấm và lúc máy chủ Zalo tới lấy
--    việc cùng hỏi hàm này, nên lời mời đang chờ khi người ấy bị gạt ra cũng không đi.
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
      if app.messaging_lock(v_talk.id) ->> 'why' like 'merged%' then
        return 'locked';
      end if;
      if app.messaging_set_aside(v_talk, v_talk.contact_id) then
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

-- 2. app.conversation_lock của 076, chép nguyên thân, thêm đúng một dấu: "aside": true khi cuộc là của người bị gạt ra, dù cuộc đang khoá hay
--    đang mở. Ứng dụng dùng dấu ấy để chọn người đứng ở nút «Kết bạn». Không bị gạt ra thì câu trả lời như cũ từng chữ.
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
  select case when app.messaging_set_aside(v, v.contact_id) then '{"aside": true}'::jsonb else '{}'::jsonb end into v_aside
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
