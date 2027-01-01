-- Break test (row ZL-6), scratch database only: who set a suggestion aside stops forcing row level security, as if migration 085 had left the
-- line out. The isolation suite must fail with `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: owner_reply_dismissals`.
alter table owner_reply_dismissals no force row level security;
