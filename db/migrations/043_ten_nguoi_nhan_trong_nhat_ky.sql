-- Hàng 18a (khoa-nguoi-ban-giao), lượt chấm 5, AC-9: dòng bàn giao của nhật ký quản trị gọi tên người nhận căn và
-- người nhận khách. app.admin_log_people (032) chỉ trả tên người có mặt trong nhật ký với tư cách người làm hoặc
-- người bị tác động; người nhận chỉ đứng ở cột listings_to, contacts_to (038), nên người nhận chưa từng làm hay bị tác
-- động việc gì trong nhật ký (vd thành viên vào sàn trước 032) hiện thành «người không rõ». Hàm nay nhận cả hai cột
-- ấy; mọi phần khác giữ như 032: chỉ người đọc được nhật ký, chỉ người của nhật ký sàn này, tên theo danh sách thành
-- viên rồi tới hồ sơ riêng. «create or replace» giữ chủ hàm (quy_hang_identity) và quyền chạy của 032.

create or replace function app.admin_log_people(p_ids uuid[])
  returns table (user_id uuid, name text)
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
begin
  if v_company is null or app.allowed('viewAdminLog') is null then
    return;
  end if;
  return query
    select u.id, coalesce(m.name, u.name)
      from identity.users u
      left join public.company_members m on m.company_id = v_company and m.user_id = u.id
     where u.id = any (p_ids)
       and exists (select from public.admin_events e
                    where e.company_id = v_company
                      and (e.actor = u.id or e.subject_user = u.id
                           or e.listings_to = u.id or e.contacts_to = u.id));
end $f$;
