-- Break test (row ZL-6), scratch database only: the switch for reading replies stops forcing row level security, as if migration 085 had left the
-- line out. The isolation suite must fail with `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: owner_reply_switches`.
alter table owner_reply_switches no force row level security;
