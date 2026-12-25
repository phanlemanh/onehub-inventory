-- Break file of row ZL-7 (the-can-va-anh-chu-gui): the unit a message carried without forced row level security, as if
-- migration 081 had left the line out. The isolation suite must fail with
-- `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: conversation_cards`.
alter table conversation_cards no force row level security;
