-- Break test (row ZL-8a), scratch database only: the list of buyers' tasks stops forcing row level security, as if migration 082 had left the
-- line out. The isolation suite must fail with `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: messaging_buyer_tasks`.
alter table messaging_buyer_tasks no force row level security;
