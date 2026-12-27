-- Break test (row ZL-3), scratch database only: who has a conversation open stops forcing row level security, as if migration 074 had
-- left the line out. The isolation suite must fail with `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: conversation_viewers`.
alter table conversation_viewers no force row level security;
