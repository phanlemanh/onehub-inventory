-- 085_the_goi_noi_gio_dau.sql · Thẻ gọi tự nói giờ họ nhắn lần đầu (hồ sơ ket-ban-va-nhan-tin-khach, hàng ZL-8a).
-- app.messaging_call_card() của 076, chép nguyên thân, thêm một nhánh: mọi tin họ nhắn đã xoá sau 30 ngày thì thẻ nói giờ họ nhắn lần đầu,
-- là giờ cuộc còn giữ. ZL-3 đọc giờ ấy thẳng từ bảng; 083 đã đóng cột với vai API, vì ở nơi khác nó nói ra chuyện của phía bên kia.
-- Người nhận không biết thêm điều gì: chỉ Trưởng nhóm mở được thẻ (unlockConversation), và Trưởng nhóm đọc cả hai phía của mọi cuộc trong
-- sàn. Hàng nào cấp quyền mở khoá cho một vai không đọc cả hai phía thì phải xét lại giờ này. Chưa từng nhắn thì trống, và thẻ bị từ
-- chối; app.messaging_callable đã chặn người ấy từ trước, nên điều kiện ở đây là lớp thứ hai.
-- Không thêm hàm, không thêm quyền; chủ hàm và quyền gọi như cũ. Hàng nào thay hàm này về sau thì chép từ đây.
-- Bài đo: tests/db/giao-xac-nhan.db.test.ts («deleted after 30 days», «never wrote»), tests/db/khach-the-goi.db.test.ts.
create or replace function app.messaging_call_card(p_conversation uuid) returns jsonb
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_call    record;
begin
  if v_company is null or v_user is null
     or not app.messaging_still_allowed(v_company, v_user, null, 'unlockConversation', p_conversation) then
    return '{"why": "not-allowed"}';
  elsif not exists (select from public.conversations v where v.id = p_conversation and v.company_id = v_company) then
    return '{"why": "not-found"}';
  end if;
  select * into v_call from app.messaging_callable(p_conversation);
  if v_call.number_id is null then
    return jsonb_build_object('why', v_call.why);
  end if;
  return jsonb_build_object('contact', v_call.contact_id, 'number', v_call.number_id,
                            'tail', (select right(x, 3) from unnest(app.contact_phones(v_call.contact_id)) x
                                      where v_call.number_id in (select app.contact_number_ids(v_company, v_call.contact_id, x)) limit 1),
                            'wroteAt', coalesce((select max(e.wrote_at) from public.conversation_entries e
                                                  where e.conversation_id = p_conversation and e.kind = 'in'),
                                                (select v.started_at from public.conversations v
                                                  where v.id = p_conversation and v.last_in_seq is not null)));
end $f$;
