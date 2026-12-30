-- Break test (row ZL-6), scratch database only: what was understood of a reply stops forcing row level security, as if migration 085 had left the
-- line out. The isolation suite must fail with `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: owner_reply_suggestions`.
alter table owner_reply_suggestions no force row level security;
