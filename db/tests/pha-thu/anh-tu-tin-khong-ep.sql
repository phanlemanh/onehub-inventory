-- Break test (row ZL-7), scratch database only: where a photo came from stops forcing row level security, as if migration 081
-- had left the line out. The isolation suite must fail with
-- `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: conversation_photos`.
alter table conversation_photos no force row level security;
