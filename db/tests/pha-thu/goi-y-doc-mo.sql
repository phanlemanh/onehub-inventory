-- Break file of row ZL-6 (tra-loi-thanh-ket-qua-goi): the company read rule of what was understood of a reply without its company
-- condition. The rule by permission still ends at the company, so nobody reads more yet; the isolation suite must name the
-- rule itself: `HỎNG luat-doc-ghi-theo-san: owner_reply_suggestions`.
drop policy owner_reply_suggestions_read on owner_reply_suggestions;
create policy owner_reply_suggestions_read on owner_reply_suggestions for select using (true);
