-- Break test (row ZL-3), scratch database only: where each number comes from stops forcing row level security, as if migration 074 had
-- left the line out. The isolation suite must fail with `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: contact_numbers`.
alter table contact_numbers no force row level security;
