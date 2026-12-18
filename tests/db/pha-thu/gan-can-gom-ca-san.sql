-- Break of record gan-can-tra-mot-tin (migration 053): the two unit-link insert rules as migrations 019 and 025 had
-- them, each with its own EXISTS over listings. The planner may then read every listing of the company for each link
-- it adds, asking app.allowed once per listing. tests/db/gan-can-tra-mot-tin.db.test.ts must go red and name both.
drop policy listing_units_insert_by_permission on listing_units;
create policy listing_units_insert_by_permission on listing_units as restrictive for insert
  with check (app.allowed('createListing') = 'company'
              or (app.allowed('createListing') = 'own'
                  and exists (select from listings l
                               where l.id = listing_units.listing_id
                                 and (l.list_agent_user_id)::text = current_setting('app.user_id', true)))
              or (app.allowed('updateListing') = 'company'
                  and exists (select from listing_pending_units p
                               where p.listing_id = listing_units.listing_id and p.moved_at is not null)));
drop policy listing_pending_units_insert_by_permission on listing_pending_units;
create policy listing_pending_units_insert_by_permission on listing_pending_units as restrictive for insert
  with check (app.allowed('createListing') = 'company'
              or (app.allowed('createListing') = 'own'
                  and exists (select from listings l
                               where l.id = listing_pending_units.listing_id
                                 and (l.list_agent_user_id)::text = current_setting('app.user_id', true))));
