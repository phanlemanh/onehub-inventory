-- 085_xin_ten_nguoi_cu_de_che.sql · Tên mọi người từng ở sàn, chỉ để che trước khi gửi máy đọc (hàng ZL-6, hồ sơ
-- tra-loi-thanh-ket-qua-goi, AC-7, quyết định 0107). Đứng trên 085_tra_loi_thanh_ket_qua_goi.sql.
-- Chủ nhà có thể nhắc tên người đã rời sàn. Ai chưa từng đụng căn nào, hay chỉ từng đứng tên một căn đã xoá, thì phần dữ liệu người
-- bấm đọc được không còn dấu nào của họ, nên tên họ đi ra cùng câu trả lời. Chủ kho chọn «Che nốt» ngày 26/12/2026.
-- Hàm đặc quyền, chủ là vai danh tính: chỉ tên, kể cả người đã khoá hay đã gỡ; chỉ của sàn đang chọn; chỉ cho người được đọc câu trả
-- lời (readOwnerReply) và đang giữ một căn của đúng chủ nhà ấy. Người khác gọi thì rỗng, và rỗng thì không gửi gì. Không màn nào hiện
-- các tên này. Bài đo: tests/db/goi-y-tra-loi-bang.db.test.ts, tests/db/goi-y-tra-loi-doc.db.test.ts.
create function app.reply_names_to_hide(p_contact uuid) returns table (name text)
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    text := current_setting('app.user_id', true);
begin
  if v_company is null or app.allowed('readOwnerReply') is distinct from 'own'
     or not exists (select from public.listing_owners o
                      join public.listings l on l.id = o.listing_id and l.company_id = o.company_id
                     where o.contact_id = p_contact and o.company_id = v_company and o.removed_at is null
                       and l.removed_at is null and l.list_agent_user_id::text = v_user) then
    return;
  end if;
  return query select distinct m.name from public.company_members m where m.company_id = v_company;
end $f$;

grant create on schema app to quy_hang_identity;
alter function app.reply_names_to_hide(uuid) owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.reply_names_to_hide(uuid) from public;
do $$
declare
  r text;
begin
  -- Ba vai của Supabase không chạm được gì mới ở đây.
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.reply_names_to_hide(uuid) from %I', r);
    end if;
  end loop;
end $$;
grant execute on function app.reply_names_to_hide(uuid) to quy_hang_app;
