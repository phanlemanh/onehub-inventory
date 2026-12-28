-- 079_xet_nguoi_chua_chac.sql · Trả lại luật của hàng ZL-3 mà 078 và 079 của hàng ZL-5 làm mất (hồ sơ nhan-chu-nha-tu-hom-nay, quyết định
-- 0103 và 0104). Đứng trên 077_xet_moi_nguoi_chua_chac.sql và 079_xet_nguoi_bi_gat_ra_truoc.sql.
-- Hai hàng viết song song và cùng thay hai hàm dưới đây. Thay một hàm là thay cả thân, nên tệp chạy sau xoá phần thêm của tệp chạy trước:
-- lại mời được người chưa chắc là chủ nhà, và ứng dụng thôi biết ai không được mời. Tệp này gộp cả hai thân.
-- Không thêm hàm, bảng hay quyền nào; chủ hàm, quyền gọi và phần hỏi quyền giữ nguyên. Hàng nào thay hai hàm này về sau thì chép từ đây.
-- Bài đo: tests/ham-thay-khong-mat-dong.test.ts (không dòng nào mất), tests/db/giao-quyen-tim-moi.db.test.ts (lời mời, "aside"),
-- tests/db/nhan-chu-nha-gat-ra.db.test.ts ("unsure").

-- 1. app.messaging_refusal của 079_xet_nguoi_bi_gat_ra_truoc.sql, chép nguyên thân: căn đã chuyển thì tin không đi, người đã là bạn thì được
--    nhắn trước. Đổi riêng nhánh lời mời về đúng câu của 077_xet_moi_nguoi_chua_chac.sql: lý do của chính lời mời nói trước, rồi hỏi người
--    này có chưa chắc là chủ nhà không. Câu ấy bao cả hai điều nhánh cũ hỏi, và hỏi cả ở người chưa từng nhắn.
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
    elsif p_kind = 'send-text' and v_talk.last_in_seq is null and not app.messaging_may_open(v_talk.id, p_user) then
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

-- 2. app.conversation_lock của 077_xet_moi_nguoi_chua_chac.sql, chép nguyên thân, thêm "unsure" của 079_xet_nguoi_bi_gat_ra_truoc.sql ở câu
--    trả lời của một cuộc đang khoá. Hai dấu hỏi hai câu: "aside" là không được mời người này; "unsure" là vì sao chưa chắc lời ở đây là
--    của chủ nhà. Có dấu này mà không có dấu kia là chuyện thường. Cuộc đang mở không mang dấu nào: điều mở nó cũng là điều cho biết đây
--    là chủ nhà; ca cuối của nhan-chu-nha-che-khoa.db.test.ts canh điều đó.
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
                                         when v_call.why = 'no-sure-number' then 'no-sure-number' end)
         || v_aside
         || jsonb_strip_nulls(jsonb_build_object('unsure', app.messaging_unsure(p_conversation)));
end $f$;
