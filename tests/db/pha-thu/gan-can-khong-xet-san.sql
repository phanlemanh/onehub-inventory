-- Break of record gan-can-tra-mot-tin: the company rule of both unit-link tables lets any company's row in.
-- tests/db/gan-can-tra-mot-tin.db.test.ts (E1, part 3) must go red and name the link written into another company.
alter policy listing_units_insert on listing_units with check (true);
alter policy listing_pending_units_insert on listing_pending_units with check (true);
