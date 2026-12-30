-- Break test (row ZL-8a), scratch database only: the sides of a conversation stop forcing row level security, as if migration 082 had left the
-- line out. The isolation suite must fail with `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: conversation_sides`.
alter table conversation_sides no force row level security;
