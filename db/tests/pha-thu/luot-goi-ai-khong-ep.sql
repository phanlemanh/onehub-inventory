-- Break file of row NT-K (nap-tep-ai-gioi-han-goi): the count of AI calls without forced row level security, as if
-- migration 052 had left the line out. The isolation suite must fail with
-- `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: import_ai_call_days`.
alter table import_ai_call_days no force row level security;
