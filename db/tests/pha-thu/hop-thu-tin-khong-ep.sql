-- Break test (row ZL-2), scratch database only: the messages and notes stop forcing row level security, as if migration 072 had left
-- the line out. The isolation suite must fail with `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: conversation_entries`.
alter table conversation_entries no force row level security;
