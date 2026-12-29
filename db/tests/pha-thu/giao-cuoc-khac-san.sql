-- Break test (row ZL-3), scratch database only: who is in charge stops asking the company of a conversation that was given to
-- somebody, so a person of B is in charge of a conversation of A. The isolation suite must fail with `HỎNG giao-cuoc-theo-san:
-- assignee of another company`. The body is the one of the migrations with that one condition taken out. The condition stands in
-- app.messaging_in_charge (074), and since row ZL-8a (083) in app.messaging_stands, which the first one asks.
do $$
declare
  v_body text := pg_get_functiondef(coalesce(to_regprocedure('app.messaging_stands(uuid, uuid, uuid)'),
                                             'app.messaging_in_charge(uuid, uuid, uuid)'::regprocedure));
  v_rule text := 'v.assigned_to = w.user_id and v.company_id = p_company';
begin
  if position(v_rule in v_body) = 0 then
    raise exception 'giao-cuoc-khac-san: the condition to take out is not there';
  end if;
  execute replace(v_body, v_rule, 'v.assigned_to = w.user_id');
end $$;
