-- 077_ten_nguoi_dang_mo_cuoc.sql · Người vừa mất quyền xem một cuộc không còn được nêu tên là đang mở nó, kể từ lần hỏi kế
-- (hồ sơ hop-thu-giao-va-quyen, AC-8). Trước đó tên còn tới 45 giây sau
-- nhịp báo cuối của họ, vì dấu đang mở chỉ hết theo giờ.

-- 1. Trong những người này, ai còn đọc được cuộc này. Chỉ trả lời trong phiên của một người đang đọc được chính cuộc ấy; sàn lấy từ phiên.
--    Trả mã đã được hỏi, không thêm mã nào.
create function app.messaging_who_may_read(p_conversation uuid, p_users uuid[]) returns setof uuid
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select u.id from unnest(p_users) u (id)
   where exists (select from public.conversations v where v.id = p_conversation and v.company_id = app.current_company_id())
     and app.messaging_right_holds(app.current_company_id(), identity.session_user_id(), null, 'viewConversations', p_conversation)
     and app.messaging_right_holds(app.current_company_id(), u.id, null, 'viewConversations', p_conversation);
$f$;

-- 2. Hàm của 075, chép nguyên thân, chỉ đổi câu trả lời.
create or replace function app.messaging_here(p_conversation uuid, p_leaving boolean default false) returns text[]
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_beside  uuid[];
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
  v_beside := array(select w.user_id from public.conversation_viewers w
                     where w.conversation_id = p_conversation and w.user_id <> v_user and w.seen_at > now() - interval '45 seconds');
  return (select coalesce(array_agg(p.name order by p.name, p.user_id), '{}')
            from app.messaging_who_may_read(p_conversation, v_beside) r (id)
            join app.messaging_people(v_company) p on p.user_id = r.id);
end $f$;

grant create on schema app to quy_hang_identity;
alter function app.messaging_who_may_read(uuid, uuid[]) owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.messaging_who_may_read(uuid, uuid[]) from public;
do $$
declare
  r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.messaging_who_may_read(uuid, uuid[]) from %I', r);
    end if;
  end loop;
end $$;
grant execute on function app.messaging_who_may_read(uuid, uuid[]) to quy_hang_messaging;
