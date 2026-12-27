-- Break test (row ZL-2), scratch database only: the tasks for the service stop forcing row level security, as if migration 072 had left
-- the line out. The isolation suite must fail with `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: messaging_tasks`.
alter table messaging_tasks no force row level security;
