-- Break of record gan-can-tra-mot-tin (migration 053): both unit-link insert rules stop asking who keeps the listing.
-- tests/db/gan-can-tra-mot-tin.db.test.ts (E1) must go red and name every link a list agent then adds to a listing
-- that is not theirs.
drop policy listing_units_insert_by_permission on listing_units;
create policy listing_units_insert_by_permission on listing_units as restrictive for insert
  with check (app.allowed('createListing') is not null
              or (app.allowed('updateListing') = 'company'
                  and exists (select from listing_pending_units p
                               where p.listing_id = listing_units.listing_id and p.moved_at is not null)));
drop policy listing_pending_units_insert_by_permission on listing_pending_units;
create policy listing_pending_units_insert_by_permission on listing_pending_units as restrictive for insert
  with check (app.allowed('createListing') is not null);
