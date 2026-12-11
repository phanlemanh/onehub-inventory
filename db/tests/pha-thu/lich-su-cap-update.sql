-- Break file of row 3c (lich-su-cua-can), scratch database only: the API role may change an event and the append-only
-- trigger is gone, as if migration 030 had granted update and left the trigger out. The isolation suite must fail with
-- `HỎNG lich-su-theo-san: câu chạy được`.
drop trigger listing_events_append_only on listing_events;
grant update on listing_events to quy_hang_app;
create policy listing_events_update on listing_events for update
  using (company_id = app.current_company_id()) with check (company_id = app.current_company_id());
