-- Break file of row ZL-4 (so-co-zalo-va-ket-ban, E7): the company read rule of what is known of an owner on Zalo without its
-- company condition. The rule by permission still stands and also ends at the company, so nobody reads more yet; the isolation
-- suite must name the rule itself: `HỎNG luat-doc-ghi-theo-san: messaging_relations`.
drop policy messaging_relations_read on messaging_relations;
create policy messaging_relations_read on messaging_relations for select using (true);
