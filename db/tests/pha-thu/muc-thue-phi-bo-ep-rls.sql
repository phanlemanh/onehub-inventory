-- Break test (row 19b), scratch database only: the table of applied fee schedules stops using row level security, as if
-- migration 023 had left the two lines out. The isolation suite must fail with
-- `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: company_fee_schedule_versions` and `HỎNG muc-thue-phi`.
alter table company_fee_schedule_versions no force row level security;
alter table company_fee_schedule_versions disable row level security;
