-- Break test (row ZL-4), scratch database only: what is known of an owner on Zalo stops forcing row level security, as if
-- migration 073 had left the line out. The isolation suite must fail with
-- `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: messaging_relations`.
alter table messaging_relations no force row level security;
