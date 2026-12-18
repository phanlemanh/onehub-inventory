-- Break file of row NT-K (nap-tep-ai-gioi-han-goi): the company read rule of the count of AI calls without its company
-- condition, row level security still forced. The isolation suite must name the table in the rule case and in the case
-- that reads across companies: `HỎNG luat-doc-ghi-theo-san: import_ai_call_days` and `HỎNG luot-goi-ai-theo-san`.
drop policy import_ai_call_days_read on import_ai_call_days;
create policy import_ai_call_days_read on import_ai_call_days for select using (true);
