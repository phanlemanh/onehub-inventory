-- Break of record gan-can-tra-mot-tin (migration 053), one rule only: listing_units gets back the insert rule of migration 025.
-- Rights stay the same, so only the pinned text can catch it: luat-doc-ghi-theo-san must name this rule. The case stops at
-- the first wrong rule, so the two link rules are broken one per file.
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
