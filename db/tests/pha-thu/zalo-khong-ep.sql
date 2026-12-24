-- Break test (row ZL-1), scratch database only: the table of the messaging channels stops forcing row level security, as if
-- migration 064 had left the line out. The isolation suite must fail with
-- `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: messaging_channels`.
alter table messaging_channels no force row level security;
