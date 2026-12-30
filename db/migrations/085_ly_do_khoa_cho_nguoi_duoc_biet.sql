-- 085_ly_do_khoa_cho_nguoi_duoc_biet.sql · Gộp app.conversation_lock của ba hàng (hồ sơ ket-ban-va-nhan-tin-khach, hàng ZL-8a).
-- 083_dau_khach_trong_hop_thu.sql viết trên thân cũ nên làm mất hai dấu: "aside" của ZL-3 (không được mời người này) và "unsure" của ZL-5
-- (vì sao chưa chắc lời ở đây là của chủ nhà). Đây là thân của 079_xet_nguoi_chua_chac.sql, thêm nhánh của 083: ai không được biết vì sao,
-- như Đầu khách chỉ phụ trách người mua, thì chỉ nhận lý do chung và không nhận dấu nào, vì hai dấu ấy nói ra chuyện của bên chủ nhà.
-- Hàng nào thay hàm này về sau thì chép từ đây.
-- Bài đo: tests/ham-thay-khong-mat-dong.test.ts, tests/db/giao-quyen-tim-moi.db.test.ts ("aside"), tests/db/nhan-chu-nha-gat-ra.db.test.ts
-- ("unsure"), tests/db/khach-gat-ra.db.test.ts và tests/db/khach-quyen.db.test.ts (Đầu khách).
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
  v_lock := app.messaging_lock(p_conversation);
  if app.messaging_told_why(p_conversation) is not true then
    return case when v_lock is not null then
      jsonb_build_object('why', case when v_lock ->> 'why' in ('never-wrote', 'number-changed', 'old-account') then v_lock ->> 'why'
                                     else 'locked' end) end;
  end if;
  select case when app.messaging_not_surely_owner(v) then '{"aside": true}'::jsonb else '{}'::jsonb end into v_aside
    from public.conversations v where v.id = p_conversation;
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

-- 2. app.conversation_given() của 083, chép nguyên thân, thêm một câu trả lời: cuộc còn mang dấu tách ra sau một lần gộp hay không. Hồ sơ
--    chủ nhà hỏi app.conversation_lock từng cuộc chỉ khi có thể có người chưa chắc (ZL-5); dấu ấy là một lý do phải hỏi, mà 083 đã đóng cột
--    với vai API. Chỉ người vốn được biết vì sao cuộc khoá mới có câu trả lời: người đọc phía chủ nhà, hay đọc cả sàn. Đầu khách không có dòng.
--    Kiểu trả về đổi nên bỏ hàm rồi tạo lại; không thêm hàm, và chủ hàm, quyền gọi như cũ. Bài đo: tests/db/nhan-chu-nha-gat-ra.db.test.ts
--    («in doubt since a merge was undone»), tests/db/khach-quyen.db.test.ts.
grant select (left_merge_at) on conversations to quy_hang_identity;
drop function app.conversation_given();
create function app.conversation_given()
  returns table (conversation_id uuid, assigned_to uuid, assignment uuid, seen_at timestamptz, is_buyer boolean, left_merge boolean)
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  -- Hai câu hỏi về người bấm, mỗi câu một lần: để trong điều kiện thì mỗi cuộc hỏi lại một lần, hai nghìn cuộc mất hơn một giây.
  with everything as materialized (select app.allowed('viewConversations') = 'company' as mine),
       listed as materialized (select s.conversation_id from app.my_conversation_sides() s where s.transaction_side = 'list')
  select v.id, v.assigned_to, v.assignment, v.assignment_seen_at,
         case when a.mine then coalesce(c.contact_types && array['Buyer', 'Tenant'], false) end,
         v.left_merge_at is not null
    from everything a
   cross join app.readable_conversations() r (id)
    join public.conversations v on v.id = r.id
    left join public.contacts c on c.id = v.contact_id and c.company_id = v.company_id
   where a.mine and (v.assignment is not null or v.left_merge_at is not null or c.contact_types && array['Buyer', 'Tenant'])
      or (v.assignment is not null or v.left_merge_at is not null)
         and v.id in (select t.conversation_id from listed t);
$f$;
grant create on schema app to quy_hang_identity;
alter function app.conversation_given() owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.conversation_given() from public;
do $$
declare
  r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.conversation_given() from %I', r);
    end if;
  end loop;
end $$;
grant execute on function app.conversation_given() to quy_hang_app;
