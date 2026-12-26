-- 077_goi_ben_con_lai.sql · Số mời gọi khi không rõ căn của bên nào: gọi đúng bên còn lại, và nhớ căn cả hai bên từng đứng tên (hàng ZL-3,
-- hồ sơ hop-thu-giao-va-quyen, AC-12, quyết định 0103). Đứng trên 077_goi_ai_khi_khong_ro_can_cua_ben_nao.sql.
-- Tệp trước gọi mọi bên mà người ấy chưa từng tới. Gộp ba liên hệ thì còn hai bên như vậy, và một bên có thể cũng là của người lạ.
-- Tệp trước cũng coi căn cả hai liên hệ cùng đứng tên là không rõ của ai, vì lần gộp xoá bên ở dòng còn lại. Chủ nhà có hai liên hệ gộp lại
-- thì mất số gọi được mà AC-12 hứa. Điều ấy vẫn đọc được ở dòng mà chính lần gộp đóng.
-- Bài đo: tests/db/giao-xac-nhan.db.test.ts; luật viết tay ở _acceptance/hop-thu-giao-va-quyen/rang/khoa/luat.mjs.

-- 1. app.messaging_sides: chỉ đổi cách tính holds_own. Cột trả về, chủ hàm, quyền gọi và quyền đọc bảng giữ nguyên. Đúng hai liên hệ gộp lại mà
--    cả hai cùng đứng tên một căn thì căn ấy là của cả hai: dòng của bên bị gộp do chính lần gộp đóng, và chưa ai gỡ dòng còn lại từ đó.
--    «Do chính lần gộp đóng» đọc ở giờ: dòng chủ nhà và liên hệ đóng trong một giao dịch nên cùng một giờ; người gỡ thì đóng ở giao dịch khác.
--    Điều này đúng khi không cửa nào vừa gỡ chủ nhà khỏi căn vừa gộp liên hệ trong cùng một giao dịch. Ai thêm một cửa như vậy phải xét lại đây.
--    Ai được sổ ghi là chủ căn thì trước lần gộp, tìm ra họ là cuộc đã mở thẳng, nên nhớ lại điều ấy không mở thêm cho ai.
create or replace function app.messaging_sides(p_company uuid, p_contact uuid, p_at timestamptz default 'infinity')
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
    select o.contact_id, o.listing_id, o.side, o.removed_at, o.removed_at is null and l.removed_at is null as live
      from tree join public.listing_owners o on o.contact_id = tree.id and o.company_id = p_company
      join public.listings l on l.id = o.listing_id and l.company_id = o.company_id
  ), size as (
    select count(*) as n from tree
  )
  select t.id, t.joined_at, exists (select from units u where u.live and coalesce(u.side, t.id) = t.id),
         exists (select from units u where coalesce(u.side, t.id) = t.id),
         exists (select from units u, size
                  where u.live and (u.side = t.id or size.n = 1 or (size.n = 2 and u.side is null and exists (
                    select from tree m join units b on b.contact_id = m.id and b.removed_at = m.joined_at and b.side = m.id
                     where b.listing_id = u.listing_id
                       and not exists (select from units x where x.contact_id = p_contact and x.listing_id = u.listing_id
                                                             and x.removed_at >= m.joined_at)))))
    from tree t;
$f$;

-- 2. app.messaging_sure_numbers: bên không rõ có đứng tên căn hay không chỉ gọi được khi đó là bên DUY NHẤT người này chưa từng tới.
--    Sổ được hỏi một lần cho mỗi cuộc: hỏi lại «còn bên nào khác không» ở từng dòng thì chậm gấp chín (đo 26/12).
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
   cross join lateral (
     select array_agg(s.side) filter (where s.holds_unit) as may_hold, array_agg(s.side) filter (where s.holds_unit and s.holds_own) as hold,
            array_agg(s.side) filter (where s.side <> all (came.sides)) as others
       from app.messaging_sides(v.company_id, j.about) s) book
   where v.id = p_conversation and n.stands and n.entered_at < app.messaging_start_of(v.id)
     and exists (select from unnest(book.may_hold) s (side)
                  where s.side = any (n.covers)
                    and (s.side = any (book.hold) or (cardinality(came.sides) > 0 and book.others = array[s.side]))
                    and (cardinality(n.covers) = 1 or not app.messaging_came_with_another(v, j.about, n.id, s.side)))
   order by n.entered_at, n.id;
$f$;
