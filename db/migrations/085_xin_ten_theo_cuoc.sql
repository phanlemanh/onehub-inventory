-- 085_xin_ten_theo_cuoc.sql · Tên người của sàn để che nay hỏi theo cuộc trò chuyện, không theo chủ nhà (hàng ZL-6, hồ sơ
-- tra-loi-thanh-ket-qua-goi, AC-7, quyết định 0107). Đứng trên 085_xin_ten_nguoi_cu_de_che.sql và thay hàm ở đó.
-- Hỏi bằng mã một chủ nhà thì không gì buộc người ấy là người đang nhắn. Nay chủ nhà lấy từ chính cuộc, nên hỏi bằng mã khác thì rỗng.
-- Còn lại như trước, mỗi điều kiện một dòng: chỉ cột tên; chỉ của sàn đang chọn, kể cả người đã khoá hay đã gỡ; chỉ cho người được đọc
-- câu trả lời (readOwnerReply) và đang giữ một căn còn trong sổ của chủ nhà ấy. Người khác gọi thì rỗng, và rỗng thì không gửi gì.
-- Căn và chủ nhà thuộc đúng sàn của cuộc nhờ khoá ngoại hai cột (company_id, contact_id) và (company_id, listing_id).
-- Bài đo: tests/db/goi-y-tra-loi-bang.db.test.ts.
drop function app.reply_names_to_hide(uuid);
create function app.reply_names_to_hide(p_conversation uuid) returns table (name text)
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    text := current_setting('app.user_id', true);
begin
  if v_company is null or app.allowed('readOwnerReply') is distinct from 'own' then
    return;
  end if;
  return query
    select distinct m.name from public.company_members m
     where m.company_id = v_company
       and exists (select from public.conversations c
                     join public.listing_owners o on o.contact_id = c.contact_id
                     join public.listings l on l.id = o.listing_id
                    where c.id = p_conversation
                      and c.company_id = v_company
                      and o.removed_at is null
                      and l.removed_at is null
                      and l.list_agent_user_id::text = v_user);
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
