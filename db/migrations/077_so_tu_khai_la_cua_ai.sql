-- 077_so_tu_khai_la_cua_ai.sql · Số người lạ khai là của chủ nhà, của khách mua, hay nằm ở hai liên hệ (hồ sơ hop-thu-giao-va-quyen, AC-7).
-- Trước đó màn suy ra điều này từ lý do khoá của cuộc. Lý do ấy nói về cuộc, không nói về số vừa gõ: cuộc ở tài khoản Zalo trước, hay
-- khoá vì một người khác, làm số của khách mua bị gọi là của chủ nhà.

-- Chỉ nhận mã cuộc: số đọc ở chính dòng của cuộc, nên không ai hỏi được một số chưa ghi ở đó. Chỉ trả lời người được lưu người lạ ở đúng
-- cuộc ấy. Trả 'owner', 'buyer' hay 'two', không mã, không tên, không căn; trống khi số không của ai trong sổ, hay khi không được hỏi.
-- Chủ nhà là người từng đứng tên một căn, kể cả ở liên hệ đã gộp vào, hoặc có loại Bên bán hay Bên cho thuê.
create function app.messaging_claimed_is(p_conversation uuid) returns text
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select case when count(*) > 1 then 'two'
              when bool_or(p.is_owner or c.contact_types && array['Seller', 'Landlord']) then 'owner'
              when count(*) = 1 then 'buyer' end
    from public.conversations v
   cross join lateral app.messaging_pointed(v.id) p
    join public.contacts c on c.id = p.contact_id
   where v.id = p_conversation and v.company_id = app.current_company_id()
     and cardinality(p.claimed) > 0
     and app.messaging_still_allowed(app.current_company_id(), identity.session_user_id(), null, 'saveSenderAsContact', p_conversation);
$f$;

grant create on schema app to quy_hang_identity;
alter function app.messaging_claimed_is(uuid) owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.messaging_claimed_is(uuid) from public;
do $$
declare
  r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.messaging_claimed_is(uuid) from %I', r);
    end if;
  end loop;
end $$;
grant execute on function app.messaging_claimed_is(uuid) to quy_hang_app;
