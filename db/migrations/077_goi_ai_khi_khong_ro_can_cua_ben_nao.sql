-- 077_goi_ai_khi_khong_ro_can_cua_ben_nao.sql · Số mời gọi để mở khoá gửi không bao giờ là số người lạ mang tới (hàng ZL-3, hồ sơ
-- hop-thu-giao-va-quyen, AC-12, quyết định 0103). Đứng trên 076.
-- Căn ghi bằng một số gõ sau lần gộp thì không ai biết là của bên nào, và 076 coi mọi bên là đang đứng tên căn. Để đòi chứng minh thì đúng:
-- khoá nhiều hơn. Để chọn số gọi thì sai: người lạ đã gộp vào chủ nhà thành ra «đứng tên căn», và máy mời gọi chính họ.
-- Bài đo: tests/db/giao-xac-nhan.db.test.ts; luật viết tay ở _acceptance/hop-thu-giao-va-quyen/rang/khoa/luat.mjs.

-- 1. app.messaging_sides của 076, chép nguyên thân, thêm một cột: có một căn đang sống mà biết là của đúng bên ấy. Liên hệ chưa từng gộp chỉ có
--    một bên, nên căn nào cũng là của bên ấy. Đổi cột trả về thì phải bỏ hàm rồi tạo lại; chủ và quyền gọi đặt lại y như 076.
drop function app.messaging_sides(uuid, uuid, timestamptz);
create function app.messaging_sides(p_company uuid, p_contact uuid, p_at timestamptz default 'infinity')
  returns table (side uuid, joined_at timestamptz, holds_unit boolean, held_unit boolean, holds_own boolean)
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  with recursive tree as (
    select c.id, null::timestamptz as joined_at from public.contacts c where c.id = p_contact and c.company_id = p_company
    union all
    select c.id, c.removed_at from tree join public.contacts c on c.merged_into = tree.id and c.company_id = p_company
     where c.removed_at <= p_at
  ), units as materialized (
    select o.side, o.removed_at is null and l.removed_at is null as live
      from tree join public.listing_owners o on o.contact_id = tree.id and o.company_id = p_company
      join public.listings l on l.id = o.listing_id and l.company_id = o.company_id
  )
  select t.id, t.joined_at, exists (select from units u where u.live and coalesce(u.side, t.id) = t.id),
         exists (select from units u where coalesce(u.side, t.id) = t.id),
         exists (select from units u where u.live and (u.side = t.id or (select count(*) from tree) = 1))
    from tree t;
$f$;

-- 2. app.messaging_sure_numbers của 076, chép nguyên thân, thêm một vế: bên chỉ đứng tên căn vì không rõ căn của ai thì chỉ gọi được khi người
--    này đã được tìm ra ở một bên khác, và chưa từng ở bên ấy. Không biết gì thì không số nào chắc.
create or replace function app.messaging_sure_numbers(p_conversation uuid) returns setof uuid
  language sql stable rows 3
  set search_path = pg_catalog, pg_temp
as $f$
  select n.id
    from public.conversations v
   cross join lateral app.messaging_judge(v.id) j
   cross join lateral app.messaging_numbers(v.company_id, j.about) n
   cross join lateral (
     select array(select m.covers[1] from app.messaging_numbers(v.company_id, j.about) m
                   where cardinality(m.covers) = 1
                     and exists (select from public.number_lookups f where f.number_id = m.id and f.conversation_id = v.id)) as sides) came
   where v.id = p_conversation and n.stands and n.entered_at < app.messaging_start_of(v.id)
     and exists (select from app.messaging_sides(v.company_id, j.about) s
                  where s.holds_unit and s.side = any (n.covers)
                    and (s.holds_own or (cardinality(came.sides) > 0 and s.side <> all (came.sides)))
                    and (cardinality(n.covers) = 1 or not app.messaging_came_with_another(v, j.about, n.id, s.side)))
   order by n.entered_at, n.id;
$f$;

grant create on schema app to quy_hang_identity;
alter function app.messaging_sides(uuid, uuid, timestamptz) owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.messaging_sides(uuid, uuid, timestamptz) from public;
do $$
declare
  r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.messaging_sides(uuid, uuid, timestamptz) from %I', r);
    end if;
  end loop;
end $$;
grant execute on function app.messaging_sides(uuid, uuid, timestamptz) to quy_hang_messaging;
