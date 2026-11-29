-- Break test (row 15), scratch database only: the unit photo table stops forcing row level security, as if migration
-- 024 had left the line out. The isolation suite must fail with
-- `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: unit_photos`.
alter table unit_photos no force row level security;
