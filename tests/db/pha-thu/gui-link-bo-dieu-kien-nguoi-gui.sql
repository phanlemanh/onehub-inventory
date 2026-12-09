-- Break file of tests/db/gui-link-quyen-xem.db.test.ts (row 16, E4): the read rule forgets the sender, so the own
-- scope reads every link of the company at the database.
drop policy share_link_read_by_permission on share_link;
create policy share_link_read_by_permission on share_link as restrictive for select
  using (app.allowed('listShareLinks') is not null);
