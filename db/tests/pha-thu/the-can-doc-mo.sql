-- Break file of row ZL-7 (the-can-va-anh-chu-gui): the company read rule of conversation_cards without its company
-- condition. The isolation suite must name it: `HỎNG luat-doc-ghi-theo-san: conversation_cards — luật
-- conversation_cards_read …`.
drop policy conversation_cards_read on conversation_cards;
create policy conversation_cards_read on conversation_cards for select using (true);
