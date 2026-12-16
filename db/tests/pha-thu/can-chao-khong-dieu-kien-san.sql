-- Break of row 18b (sua-go-xoa-du-lieu, migration 044 added a read rule to listings): the company read rule of listings
-- without its company condition. The isolation suite must name the table: `HỎNG luat-doc-ghi-theo-san: listings — luật
-- listings_read …`. Run by db/scripts/cach-ly.sh on its own scratch database.
drop policy listings_read on listings;
create policy listings_read on listings for select using (true);
