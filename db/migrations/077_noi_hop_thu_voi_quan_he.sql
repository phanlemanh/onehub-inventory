-- 077_noi_hop_thu_voi_quan_he.sql · Nối Hộp thư nhiều người với quan hệ kết bạn (hàng ZL-3, hồ sơ hop-thu-giao-va-quyen, quyết định 0103):
-- Trưởng nhóm mời kết bạn được như Đầu chủ; người đọc được cuộc vì được giao thì vẫn không đọc quan hệ; và không mời một người mà lần
-- gộp liên hệ còn để ngỏ là ai. Đứng trên 073 và 076. Mỗi lần bấm vẫn chỉ mời đúng một người (SP-3).
-- Bài đo: tests/db/giao-quyen-tim-moi.db.test.ts.

-- 1. Quyền mời. Tìm chủ nhà ở phạm vi toàn sàn đã thêm ở 074; khách mua bị loại trong app.messaging_still_allowed (076).
insert into app.permissions (action, role, scope) values ('sendFriendInvitation', 'TeamLead', 'company');

-- 2. Ai đọc quan hệ: người tìm được chủ nhà ở phạm vi toàn sàn; hoặc người giữ căn của chính chủ nhà ấy. Vế «own» vẫn hỏi thẳng căn mình
--    giữ, không qua app.my_conversations(): được giao cuộc không cho đọc quan hệ, và Quản trị sàn không có quyền tìm nên không đọc.
drop policy messaging_relations_read_by_permission on messaging_relations;
create policy messaging_relations_read_by_permission on messaging_relations as restrictive for select
  using ((select app.allowed('findOwnerOnZalo')) = 'company'
         or ((select app.allowed('findOwnerOnZalo')) = 'own'
             and (contact_id in (select app.my_owner_contacts())
                  or conversation_id in (select c.id from conversations c where c.contact_id in (select app.my_owner_contacts())))));

-- 3. app.messaging_refusal của 076, chép nguyên thân, thêm một nhánh: cuộc đang khoá vì gộp thì chưa biết người Zalo ấy có phải chủ nhà
--    không, nên cũng chưa mời.
create or replace function app.messaging_refusal(p_channel public.messaging_channels, p_user uuid, p_kind text, p_contact uuid, p_phone text,
                                      p_conversation uuid, p_task uuid default null) returns text language plpgsql stable
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_talk public.conversations;
begin
  if p_kind in ('send-text', 'ask-friend') then
    select * into v_talk from public.conversations v where v.id = p_conversation and v.company_id = p_channel.company_id;
    if v_talk.id is null or (p_kind = 'ask-friend' and v_talk.contact_id is null)
       or not (case when p_task is not null then app.messaging_task_still_stands(p_task)
                    else app.messaging_still_allowed(p_channel.company_id, p_user, v_talk.contact_id, app.messaging_task_action(p_kind),
                                                    case p_kind when 'send-text' then v_talk.id end) end) then
      return 'not-allowed';
    elsif p_kind = 'send-text' and v_talk.last_in_seq is null then
      return 'never-wrote';
    elsif v_talk.phone_changed_at is not null then
      return 'number-changed';
    elsif v_talk.account <> p_channel.account then
      return 'old-account';
    elsif p_kind = 'ask-friend' then
      if app.messaging_lock(v_talk.id) ->> 'why' like 'merged%' then
        return 'locked';
      end if;
      return app.messaging_invite_refusal(v_talk, p_task);
    end if;
    if app.messaging_ground(v_talk.id) is null then
      return 'locked';
    end if;
  elsif not (case when p_task is not null then app.messaging_task_still_stands(p_task)
                  else app.messaging_still_allowed(p_channel.company_id, p_user, p_contact, app.messaging_task_action(p_kind),
                                                  null, p_phone) end) then
    return 'not-allowed';
  elsif p_contact is not null and app.messaging_contact_for_phone(p_channel.company_id, p_phone, p_contact) is null then
    return 'number-changed';
  end if;
  return null;
end $f$;
