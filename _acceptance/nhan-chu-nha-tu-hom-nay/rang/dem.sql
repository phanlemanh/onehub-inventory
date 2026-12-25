-- Đường đo của hàng ZL-5 (hợp đồng, mục «Đường đo»): trong hai tuần từ ngày :tu, bao nhiêu câu hỏi gắn căn đã tới chủ nhà, và bao nhiêu câu
-- được trả lời trong 24 giờ. Chỉ đếm: không đọc chữ của tin, không tên, không số. Chỉ đọc, chạy bằng vai chủ của cơ sở dữ liệu:
--   psql "$DATABASE_URL" -v tu=2027-01-01 -f _acceptance/nhan-chu-nha-tu-hom-nay/rang/dem.sql
begin transaction read only;
with asked as (
  select e.seq, e.wrote_at, v.company_id, v.contact_id
    from conversation_entries e join conversations v on v.id = e.conversation_id
   where e.kind = 'out' and e.listing_id is not null and e.delivery = 'delivered'
     and e.wrote_at >= :'tu'::timestamptz and e.wrote_at < :'tu'::timestamptz + interval '14 days'
)
select count(*) as cau_hoi_da_toi,
       count(*) filter (where exists (
         select from conversation_entries i join conversations o on o.id = i.conversation_id
          where o.company_id = a.company_id and o.contact_id = a.contact_id and i.kind = 'in' and i.seq > a.seq
            and i.wrote_at > a.wrote_at and i.wrote_at <= a.wrote_at + interval '24 hours')) as tra_loi_trong_24_gio
  from asked a;
rollback;
