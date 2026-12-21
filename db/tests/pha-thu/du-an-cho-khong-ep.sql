-- Break test (row DT-5), scratch database only: the table of the projects a company made stops forcing row level security,
-- as if migration 061 had left the line out. The isolation suite must fail with
-- `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: company_pending_subdivisions`.
alter table company_pending_subdivisions no force row level security;
