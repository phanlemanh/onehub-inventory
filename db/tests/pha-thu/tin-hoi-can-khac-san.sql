-- Break test (row ZL-5), scratch database only: the unit a message asks about is no longer looked for in the brokerage of the message,
-- so whoever keeps a unit at A asks about it from B. The isolation suite must fail with `HỎNG tin-hoi-can-theo-san: unit of another
-- company`. The body is the one of the migrations with that one condition taken out.
do $$
declare
  v_body text := pg_get_functiondef('app.messaging_ask_refusal(uuid, uuid, uuid, uuid)'::regprocedure);
  v_rule text := 'l.id = p_listing and l.company_id = p_company';
begin
  if position(v_rule in v_body) = 0 then
    raise exception 'tin-hoi-can-khac-san: the condition to take out is not there';
  end if;
  execute replace(v_body, v_rule, 'l.id = p_listing');
end $$;
