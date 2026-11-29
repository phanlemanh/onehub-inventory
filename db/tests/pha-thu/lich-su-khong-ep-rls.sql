-- Break file of row 3c (lich-su-cua-can): the history table without forced row level security, as if migration 022 had
-- left the line out. The isolation suite must fail with `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: listing_events`.
alter table listing_events no force row level security;
