-- Break of row 13a (lien-he-tren-luoi, migration 028): the company read rule of contact_phone_reveals without its
-- company condition. The isolation suite must name the table: `HỎNG luat-doc-ghi-theo-san: contact_phone_reveals — luật
-- contact_phone_reveals_read …`. Run by db/scripts/cach-ly.sh on its own scratch database.
drop policy contact_phone_reveals_read on contact_phone_reveals;
create policy contact_phone_reveals_read on contact_phone_reveals for select using (true);
