-- 079_nhan_chu_nha_gat_ra.sql · Cái khoá nói thêm người này đã bị gạt ra chưa (hàng ZL-5, hồ sơ nhan-chu-nha-tu-hom-nay, quyết định 0104).
-- Đứng trên 079_nhan_chu_nha_dau_tien.sql.
-- app.messaging_judge chỉ nêu một lý do, và «số đã đổi», «tài khoản cũ của sàn» đứng trước «đã xác nhận người khác». Vì vậy khi số của chủ
-- nhà được sửa, hay sàn đổi tài khoản Zalo, ứng dụng thôi biết ai đã bị gạt ra, và lời của người ấy thành lời chủ nhà ở Hôm nay.
-- app.messaging_set_aside (076) trả lời đúng điều cần hỏi và không theo số hay tài khoản hiện tại.
-- Bài đo: tests/db/nhan-chu-nha-gat-ra.db.test.ts.

-- app.conversation_lock của 076, chép nguyên thân, thêm đúng một dấu: "aside": true khi cuộc đang khoá là của người bị gạt ra. Không bị gạt ra
-- thì câu trả lời như cũ từng chữ. Một cuộc đang mở không bao giờ là của người bị gạt ra: cả lần gọi lẫn lần tìm đều loại họ. Chủ hàm, quyền
-- gọi và phần hỏi quyền xem giữ nguyên; dịch vụ Zalo không gọi hàm này.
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
begin
  if v_company is null or v_user is null
     or not app.messaging_still_allowed(v_company, v_user, null, 'viewConversations', p_conversation)
     or not exists (select from public.conversations v where v.id = p_conversation and v.company_id = v_company) then
    return null;
  end if;
  v_lock := app.messaging_lock(p_conversation);
  if v_lock is null then
    if app.messaging_reminder(p_conversation) then
      return '{"reminder": "late-number"}';
    end if;
    -- Người lạ còn một số tự khai chưa ai tìm, và chính người đọc được tìm: nút «Tìm trên Zalo» có việc để làm.
    select * into v_find from app.messaging_to_find(p_conversation);
    return case when v_find.number_id is not null
                     and app.messaging_still_allowed(v_company, v_user, v_find.contact_id, 'findOwnerOnZalo') then '{"find": true}'::jsonb end;
  end if;
  select * into v_call from app.messaging_callable(p_conversation);
  return jsonb_build_object('why', v_lock -> 'why', 'find', v_lock ->> 'number' is not null,
                            'call', case when v_call.number_id is not null then 'sure'
                                         when v_call.why = 'no-sure-number' then 'no-sure-number' end)
         || case when (select app.messaging_set_aside(v, v.contact_id) from public.conversations v where v.id = p_conversation)
                 then '{"aside": true}'::jsonb else '{}'::jsonb end;
end $f$;
