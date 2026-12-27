-- 077_gop_giu_lan_giao_con_hieu_luc.sql · Gộp hai liên hệ đang giao cho hai người: lần giao còn hiệu lực thắng lần giao đã hết, dù lần đã
-- hết mới hơn (hàng ZL-3, hồ sơ hop-thu-giao-va-quyen, AC-5 và AC-10). Trước đó 076 chỉ so giờ, nên cuộc của người đang làm có thể
-- sang tay một người đã bị gỡ khỏi sàn, và cả hai cùng mất.
-- Bài đo: tests/db/giao-mat-nguoi.db.test.ts, «gop hai lien he».

-- Hàm của 076, chép nguyên thân, chỉ đổi thứ tự chọn. «Còn hiệu lực» hỏi app.messaging_who_may_read: người được giao có đang đọc được chính
-- cuộc ấy không. Không ai còn đọc được thì vẫn là lần mới hơn.
create or replace function app.messaging_one_assignment(p_company uuid, p_contact uuid) returns void language plpgsql
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_last public.conversations;
  v_by   text;
  v_to   text;
  r      record;
begin
  select * into v_last from public.conversations v
   where v.company_id = p_company and v.contact_id = p_contact and v.assigned_to is not null
   order by exists (select from app.messaging_who_may_read(v.id, array[v.assigned_to])) desc, v.assigned_at desc, v.id limit 1;
  if v_last.id is null then
    return;
  end if;
  select e.author_name, e.about_name into v_by, v_to
    from public.conversation_entries e where e.id = v_last.assignment and e.company_id = p_company;
  if not found then
    select p.name into v_by from app.messaging_people(p_company) p where p.user_id = v_last.assigned_by;
    select p.name into v_to from app.messaging_people(p_company) p where p.user_id = v_last.assigned_to;
  end if;
  for r in select v.id, gen_random_uuid() as line from public.conversations v
            where v.company_id = p_company and v.contact_id = p_contact and v.assigned_to <> v_last.assigned_to order by v.id for update loop
    insert into public.conversation_entries (id, company_id, conversation_id, kind, author_user_id, author_name, about_user_id,
                                             about_name, request_id)
      select r.line, p_company, r.id, 'assign', case when v_by is not null then v_last.assigned_by end, v_by, v_last.assigned_to, v_to,
             gen_random_uuid()
       where v_to is not null;
    update public.conversations v
       set assigned_to = v_last.assigned_to, assigned_by = v_last.assigned_by, assigned_at = v_last.assigned_at, assignment = r.line,
           assignment_seen_at = null
     where v.id = r.id;
  end loop;
end $f$;
