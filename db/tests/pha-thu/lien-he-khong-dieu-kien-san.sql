-- Break of row 13 (so-chu-nha, migration 022): the company read rule of contacts without its company condition. The
-- isolation suite must name the table: `HỎNG luat-doc-ghi-theo-san: contacts — luật contacts_read …`. Run by
-- db/scripts/cach-ly.sh on its own scratch database.
drop policy contacts_read on contacts;
create policy contacts_read on contacts for select using (true);
