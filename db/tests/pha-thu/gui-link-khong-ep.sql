-- Break file of row 16 (gui-link): the share link table without forced row level security, as if migration 029 had left
-- the line out. The isolation suite must fail with `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: share_link`.
alter table share_link no force row level security;
