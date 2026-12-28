-- Break test (row ZL-3), scratch database only: what Zalo said about a number stops forcing row level security, as if migration 074 had
-- left the line out. The isolation suite must fail with `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: number_lookups`.
alter table number_lookups no force row level security;
