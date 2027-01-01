-- 086_hoi_khach_mot_lan.sql · Luật ghi thẻ của 086_gui_can_qua_zalo, danh sách khách của mình hỏi một lần cho cả câu, như
-- 077_tinh_mot_lan_luat_doc (hàng ZL-8, quyết định 0108), và căn được hỏi qua hàm như mọi luật ghi khác: luật tự tra bảng căn thì cứ
-- mỗi thẻ có thể đọc hết căn của sàn. Điều kiện giữ nguyên, không ai ghi thêm hay bớt thẻ nào.

-- Căn này người của phiên có đọc được không. Chạy bằng quyền người gọi: luật đọc của bảng căn vẫn áp, nên căn của sàn khác và căn đã
-- xoá đều là «không».
create function app.listing_read_by_me(listing uuid) returns boolean
  language sql stable
  set search_path = pg_catalog, pg_temp
as $$
  select exists (select from public.listings l where l.id = listing);
$$;
revoke all on function app.listing_read_by_me(uuid) from public;
do $$
declare
  r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.listing_read_by_me(uuid) from %I', r);
    end if;
  end loop;
end $$;
grant execute on function app.listing_read_by_me(uuid) to quy_hang_app;

alter policy conversation_cards_insert_by_permission on conversation_cards
  with check (
    exists (select from conversation_entries e
             where e.id = entry_id and e.kind = 'out' and e.wrote_at = now()
               and e.author_user_id::text = current_setting('app.user_id', true))
    and case when for_buyer then
          exists (select from conversation_entries e
                    join conversations v on v.id = e.conversation_id
                    join contacts c on c.id = v.contact_id
                   where e.id = entry_id and c.contact_types && '{Buyer,Tenant}'
                     and ((select app.allowed('sendListings')) = 'company'
                          or ((select app.allowed('sendListings')) = 'own' and c.id = any (array(select app.my_buyer_contacts())))))
          and app.listing_read_by_me(listing_id)
        else
          (select app.allowed('attachUnitCard')) = 'own'
          and app.listing_kept_by_me(listing_id)
        end);
