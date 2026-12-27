-- 075_giao_cuoc.sql · Trưởng nhóm hay Quản trị sàn giao một cuộc trò chuyện cho một người, và ai đang cùng mở cuộc ấy (hàng ZL-3,
-- hồ sơ hop-thu-giao-va-quyen, quyết định 0103). Cột và bảng đã có ở 074; tệp này chỉ thêm hàm và hai dòng quyền. Giao là một dòng
-- trong cuộc cộng năm cột của cuộc, ghi cùng lúc: mã của dòng là số phiên bản, nên hai người cùng giao thì một lần thắng.
-- Không thay hàm nào của 072 hay 073. Bài đo: tests/db/giao-cho-ai.db.test.ts.

-- 1. Ai được giao: Trưởng nhóm và Quản trị sàn (Hỏi-4, chủ kho duyệt ở Cổng Phạm vi).
insert into app.permissions (action, role, scope) values
  ('assignConversation', 'TeamLead', 'company'),
  ('assignConversation', 'CompanyAdmin', 'company');

-- 2. Hàm của vai danh tính: vai ấy đọc được thành viên, liên hệ và căn. Nó vượt luật theo dòng (001), nên hàm nào cũng tự so sàn.
--    Thêm đúng một cột: tên của liên hệ, để gọi người nhắn bằng tên.
grant select (full_name) on contacts to quy_hang_identity;

--    Người đang làm ở sàn của phiên; người nào nhận được một cuộc. Chỉ vai của dịch vụ gọi, và chỉ có câu trả lời trong phiên của
--    một người: hai hàm của dịch vụ từ chối phiên ấy, nên dịch vụ không biết tên thành viên nào.
create function app.messaging_people(p_company uuid) returns table (user_id uuid, name text, may_be_given boolean)
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select m.user_id, m.name, m.roles && array['ListAgent', 'TeamLead']
    from public.company_members m
   where m.company_id = p_company and m.locked_at is null and m.removed_at is null
     and p_company = app.current_company_id() and identity.session_user_id() is not null;
$f$;

--    Danh sách để chọn người nhận, cho người được giao cuộc.
create function app.conversation_assignees() returns table (user_id uuid, name text)
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
begin
  if app.current_company_id() is null or app.allowed('assignConversation') is null then
    raise exception 'conversation_assignees: assignConversation does not allow this' using errcode = '42501';
  end if;
  return query
    select p.user_id, p.name from app.messaging_people(app.current_company_id()) p where p.may_be_given order by p.name, p.user_id;
end $f$;

--    Các cuộc người của phiên đọc được, đúng luật đọc của bảng cuộc (074), cho hai hàm dưới.
create function app.readable_conversations() returns setof uuid
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select r.id
    from (select v.id from public.conversations v
           where v.company_id = app.current_company_id() and app.allowed('viewConversations') = 'company'
          union all
          select m.id from app.my_conversations() m (id) where app.allowed('viewConversations') = 'own') r
   where r.id not in (select app.conversations_of_removed_contacts());
$f$;

--    Tên của người nhắn và những người đang phụ trách. Quản trị sàn trả lời mọi cuộc mà theo bảng quyền không xem được liên hệ nào,
--    và vẫn phải biết mình đang nói với ai: hàm này cho đúng cái tên. Tên trống: người lạ chưa ai lưu,
--    hay người lạ được lưu thành một liên hệ nay đã gỡ. Cuộc của liên hệ đã gỡ thì không có ở đây. `known`: đã gắn với một liên hệ.
create function app.conversation_people()
  returns table (conversation_id uuid, name text, known boolean, in_charge jsonb)
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  with charge as materialized (
    select g.conversation_id, jsonb_agg(jsonb_build_object('userId', g.user_id, 'name', m.name, 'how', g.how)
                                        order by g.how desc, m.name, g.user_id) as people
      from app.messaging_in_charge(app.current_company_id()) g
      join public.company_members m on m.user_id = g.user_id and m.company_id = app.current_company_id()
     group by g.conversation_id
  )
  select v.id, c.full_name, v.contact_id is not null, coalesce(g.people, '[]')
    from app.readable_conversations() r (id)
    join public.conversations v on v.id = r.id
    left join public.contacts c on c.id = coalesce(v.contact_id, v.saved_contact) and c.company_id = v.company_id
                                 and c.removed_at is null
    left join charge g on g.conversation_id = v.id;
$f$;

--    Căn đứng cạnh cuộc: người giữ căn thấy căn của mình, người được giao và người xem cả sàn thấy mọi căn còn sống của chủ nhà ấy.
--    Chỉ mã căn; giá và trạng thái đọc ở bảng căn. Vừa giữ căn vừa được giao thì thấy như người được giao; mời lại sau khi bị gỡ thì
--    lần giao cũ không tính, cùng luật với messaging_in_charge.
create function app.conversation_units() returns table (conversation_id uuid, listing_id uuid)
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select distinct v.id, l.id
    from app.readable_conversations() r (id)
    join public.conversations v on v.id = r.id
    join public.listing_owners o on o.contact_id = v.contact_id and o.company_id = v.company_id and o.removed_at is null
    join public.listings l on l.id = o.listing_id and l.company_id = o.company_id and l.removed_at is null
    join public.company_members m on m.company_id = v.company_id and m.user_id = identity.session_user_id()
   where app.allowed('viewConversations') = 'company' or l.list_agent_user_id = m.user_id
      or (v.assigned_to = m.user_id and v.assigned_at >= coalesce(m.invited_at, '-infinity'));
$f$;

-- 3. Giao một cuộc, hay bỏ giao (p_to trống). p_seen: lần giao người bấm đang nhìn thấy; đã có lần khác thì trả người giao và người
--    được giao của lần ấy, không ghi gì. «Hoàn tác» cũng là một lần giao, mang mã của lần nó hoàn tác. Quyền hỏi lại ở đây, sau khi
--    giữ dòng cuộc: ai vừa bị khoá thì không ghi được. Chỉ giữ dòng cuộc, đứng sau kênh và trước việc trong thứ tự khoá chung.
create function app.messaging_assign(p_conversation uuid, p_to uuid, p_seen uuid, p_request uuid) returns jsonb
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_talk    public.conversations;
  v_line    public.conversation_entries;
  v_author  text;
  v_name    text;
begin
  if v_company is null or v_user is null or p_request is null then
    raise exception 'messaging_assign: no person, company or request' using errcode = '42501';
  end if;
  select * into v_talk from public.conversations v where v.id = p_conversation and v.company_id = v_company for update;
  if not app.messaging_still_allowed(v_company, v_user, null, 'assignConversation', p_conversation) then
    return '{"why": "not-allowed"}';
  elsif v_talk.id is null then
    return '{"why": "not-found"}';
  end if;

  select * into v_line from public.conversation_entries e where e.company_id = v_company and e.request_id = p_request;
  if found then
    if v_line.kind <> 'assign' or v_line.conversation_id <> v_talk.id or v_line.author_user_id is distinct from v_user then
      return '{"why": "not-allowed"}';
    end if;
    return jsonb_build_object('assignment', v_line.id);
  end if;

  if v_talk.assignment is distinct from p_seen then
    select * into v_line from public.conversation_entries e where e.id = v_talk.assignment and e.company_id = v_company;
    -- Lần giao đã tự hết (mục 5) thì không ai bấm, và không còn giao cho ai.
    return jsonb_build_object('why', 'changed', 'by', v_line.author_name,
                              'to', case when v_line.author_user_id is not null then v_line.about_name end);
  end if;
  if p_to is null and v_talk.assigned_to is null then
    return jsonb_build_object('assignment', v_talk.assignment);
  end if;
  if p_to is not null then
    select p.name into v_name from app.messaging_people(v_company) p where p.user_id = p_to and p.may_be_given;
    if not found then
      return '{"why": "not-a-member"}';
    end if;
  end if;
  select p.name into v_author from app.messaging_people(v_company) p where p.user_id = v_user;

  insert into public.conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, about_user_id, about_name,
                                           request_id)
    values (v_company, v_talk.id, 'assign', v_user, v_author, p_to, v_name, p_request)
    returning * into v_line;
  update public.conversations v
     set assigned_to = p_to, assigned_by = v_user, assigned_at = now(), assignment = v_line.id, assignment_seen_at = null
   where v.id = v_talk.id;
  return jsonb_build_object('assignment', v_line.id);
end $f$;

-- 4. Ai khác đang mở cuộc này. Mỗi người một dòng, ghi đè, không giữ lịch sử; quá 45 giây không báo thì coi là đã rời. Người không
--    đọc được cuộc thì nhận null và không để lại dòng nào. Lần báo đầu của người được giao cũng là lúc họ mở lần giao ấy.
create function app.messaging_here(p_conversation uuid, p_leaving boolean default false) returns text[]
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
begin
  if v_company is null or v_user is null
     or not app.messaging_still_allowed(v_company, v_user, null, 'viewConversations', p_conversation)
     or not exists (select from public.conversations v where v.id = p_conversation and v.company_id = v_company) then
    return null;
  end if;
  if p_leaving then
    delete from public.conversation_viewers w where w.conversation_id = p_conversation and w.user_id = v_user;
    return '{}';
  end if;
  update public.conversations v set assignment_seen_at = now()
   where v.id = p_conversation and v.assigned_to = v_user and v.assignment_seen_at is null;
  insert into public.conversation_viewers (company_id, conversation_id, user_id) values (v_company, p_conversation, v_user)
    on conflict (conversation_id, user_id) do update set seen_at = now();
  delete from public.conversation_viewers w
   where (w.conversation_id, w.user_id) in (
     select s.conversation_id, s.user_id from public.conversation_viewers s
      where s.company_id = v_company and s.seen_at <= now() - interval '45 seconds' for update skip locked);
  return (select coalesce(array_agg(p.name order by p.name, p.user_id), '{}')
            from public.conversation_viewers w
            join app.messaging_people(v_company) p on p.user_id = w.user_id
           where w.conversation_id = p_conversation and w.user_id <> v_user and w.seen_at > now() - interval '45 seconds');
end $f$;

-- 5. Cuộc sang liên hệ khác thì lần giao hết: giao là giao chủ nhà ấy, không phải chủ nhà kế. Gộp hai liên hệ thì vẫn là một người
--    nên lần giao còn (AC-10). Đặt ở chính dòng cuộc, nên lối chuyển nào cũng qua, kể cả lối viết sau tệp này. Hai bước, vì vai của
--    dịch vụ không được biết liên hệ nào gộp vào đâu: vai danh tính quyết, vai của dịch vụ viết dòng trong cuộc, lấy tên từ dòng
--    giao cũ. Số phiên bản đổi theo, nên «Hoàn tác» của lần giao cũ không còn tác dụng.
create function app.end_assignment_on_move() returns trigger
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
begin
  if not exists (select from public.contacts c
                  where c.id = old.contact_id and c.company_id = old.company_id and c.merged_into = new.contact_id) then
    new.assigned_to := null;
    new.assigned_at := now();
    new.assignment := gen_random_uuid();
    new.assignment_seen_at := null;
  end if;
  return new;
end $f$;
create trigger end_assignment_on_move before update of contact_id on conversations
  for each row when (old.contact_id is not null and new.contact_id is distinct from old.contact_id and old.assigned_to is not null)
  execute function app.end_assignment_on_move();

create function app.write_assignment_ended() returns trigger
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
begin
  insert into public.conversation_entries (id, company_id, conversation_id, kind, about_user_id, about_name, request_id)
    select new.assignment, new.company_id, new.id, 'assign', e.about_user_id, e.about_name, gen_random_uuid()
      from public.conversation_entries e where e.id = old.assignment and e.company_id = old.company_id;
  return null;
end $f$;
create trigger write_assignment_ended after update of contact_id on conversations
  for each row when (new.contact_id is distinct from old.contact_id and old.assigned_to is not null and new.assigned_to is null)
  execute function app.write_assignment_ended();

-- 6. Chủ và quyền gọi, như 072 và 074.
grant create on schema app to quy_hang_identity, quy_hang_messaging;
do $$
declare
  f text;
  r text;
begin
  foreach f in array array[
    'app.messaging_people(uuid)', 'app.conversation_assignees()', 'app.readable_conversations()', 'app.conversation_people()',
    'app.conversation_units()', 'app.end_assignment_on_move()'] loop
    execute format('alter function %s owner to quy_hang_identity', f);
  end loop;
  foreach f in array array['app.messaging_assign(uuid, uuid, uuid, uuid)', 'app.messaging_here(uuid, boolean)', 'app.write_assignment_ended()'] loop
    execute format('alter function %s owner to quy_hang_messaging', f);
  end loop;
  foreach f in array array[
    'app.messaging_people(uuid)', 'app.conversation_assignees()', 'app.readable_conversations()', 'app.conversation_people()',
    'app.conversation_units()', 'app.end_assignment_on_move()', 'app.messaging_assign(uuid, uuid, uuid, uuid)',
    'app.messaging_here(uuid, boolean)', 'app.write_assignment_ended()'] loop
    execute format('revoke all on function %s from public', f);
    foreach r in array array['anon', 'authenticated', 'service_role'] loop
      if exists (select from pg_roles where rolname = r) then
        execute format('revoke all on function %s from %I', f, r);
      end if;
    end loop;
  end loop;
end $$;
revoke create on schema app from quy_hang_identity, quy_hang_messaging;
grant execute on function app.messaging_people(uuid) to quy_hang_messaging;
grant execute on function
  app.conversation_assignees(), app.conversation_people(), app.conversation_units(),
  app.messaging_assign(uuid, uuid, uuid, uuid), app.messaging_here(uuid, boolean) to quy_hang_app;
