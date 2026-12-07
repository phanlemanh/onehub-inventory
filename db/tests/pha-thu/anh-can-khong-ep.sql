-- Break file of row 15 (anh-va-san-sang-ban): the photo table without forced row level security, as if migration 026
-- had left the line out. The isolation suite must fail with `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: listing_photos`.
alter table listing_photos no force row level security;
