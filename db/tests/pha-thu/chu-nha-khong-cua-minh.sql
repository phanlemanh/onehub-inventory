-- Break of row 13 (so-chu-nha, migration 022): the read rule of listing_owners without «own» — any role that may see an
-- owner's number at all reads the owners of every listing of the company. The isolation suite must go red on case 29
-- ("chu-nha-theo-san"): listing agent Q then reads the owner of the listing P keeps. Run by db/scripts/cach-ly.sh on its
-- own scratch database.
drop policy listing_owners_read_by_permission on listing_owners;
create policy listing_owners_read_by_permission on listing_owners as restrictive for select
  using (app.allowed('viewOwnerPhone') is not null);
