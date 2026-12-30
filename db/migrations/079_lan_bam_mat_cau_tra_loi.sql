-- 079_lan_bam_mat_cau_tra_loi.sql · Đọc lại lần bấm gửi đã mất câu trả lời (hàng ZL-5, hồ sơ nhan-chu-nha-tu-hom-nay, quyết định 0104, AC-7).
-- Đứng riêng: không sửa hàm nào của các tệp 079 khác.
-- Mạng đứt sau khi tin đã lưu thì màn chỉ còn mã của lần bấm. Trước đây chỉ có bấm lại mới hỏi được mã ấy. Tin đã lưu mà Zalo từ chối thì
-- «Gửi lại» mang mã cũ và không gửi gì; căn sang người khác thì không ai báo tin chưa đi. Hàm này chỉ đọc: không đặt việc, không giữ kênh.
-- Bài đo: tests/db/nhan-chu-nha-cua.db.test.ts.

-- Chỉ lần bấm gửi tin của chính người trong phiên, ở sàn của phiên. Mã của người khác, của sàn khác hay chưa lưu thì không có dòng nào, và ba
-- trường hợp ấy trông như nhau. Kết cục đọc qua app.messaging_read_task, tin đọc theo luật dòng của conversation_entries, như trước.
create function app.messaging_stored(p_requests uuid[])
  returns table (request_id uuid, task_id uuid, entry_id uuid)
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select t.request_id, t.id, t.entry_id
    from public.messaging_tasks t
   where t.company_id = app.current_company_id()
     and t.requested_by = identity.session_user_id()
     and t.kind = 'send-text'
     and t.request_id = any (p_requests)
$f$;

-- Chủ và quyền gọi, như 078_tin_hoi_ve_can.sql.
grant create on schema app to quy_hang_messaging;
alter function app.messaging_stored(uuid[]) owner to quy_hang_messaging;
revoke create on schema app from quy_hang_messaging;
revoke all on function app.messaging_stored(uuid[]) from public;
do $$
declare
  r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.messaging_stored(uuid[]) from %I', r);
    end if;
  end loop;
end $$;
grant execute on function app.messaging_stored(uuid[]) to quy_hang_app;
