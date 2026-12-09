-- Break file of row 19a (bang-quyen-va-nhat-ky): the admin log's read rule without the company condition, as if
-- migration 032 had read every company's log. The isolation suite must fail with
-- `HỎNG luat-doc-ghi-theo-san: admin_events`.
drop policy admin_events_read on admin_events;
create policy admin_events_read on admin_events for select using (true);
