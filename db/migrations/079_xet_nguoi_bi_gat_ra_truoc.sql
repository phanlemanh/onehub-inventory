-- 079_xet_nguoi_bi_gat_ra_truoc.sql · Có chắc người đang nhắn là chủ nhà không, cả khi lý do khoá đang nêu là chuyện khác (hàng ZL-5, hồ
-- sơ nhan-chu-nha-tu-hom-nay, quyết định 0104). Đứng trên 079_nhan_chu_nha_gat_ra.sql, và thay dấu "aside" của tệp ấy.
-- app.messaging_judge chỉ nêu một lý do, và «chưa từng nhắn», «số đã đổi», «tài khoản cũ của sàn» đứng trước mọi lý do nói về con người. Vì
-- vậy khi số của chủ nhà được sửa, hay sàn đổi số Zalo, ứng dụng thôi biết ai còn ngờ và ai đã bị gạt ra. Tệp trước chỉ giữ lại người bị
-- gạt ra; người còn ngờ vì lý do khác, như vừa gộp liên hệ, vẫn lọt.
-- Bài đo: tests/db/nhan-chu-nha-gat-ra.db.test.ts (từng cảnh) và tests/db/nhan-chu-nha-che-khoa.db.test.ts (mọi lý do × mọi kiểu đổi).

-- 1. Lý do chưa chắc người của cuộc này là chủ nhà nơi họ đứng; trống: chắc. Đây là chỗ duy nhất trả lời câu ấy; ai cần thì hỏi ở đây.
--    Bị gạt ra thì luôn là «other-confirmed», dù cái khoá nêu gì. Lý do của cái khoá nói về con người thì trả đúng nó. Ba lý do kia không nói
--    về con người, nên xét lại như thể chúng không có: tên lý do lúc này chỉ cần đúng nhóm, vì không màn nào hiện nó. «number-changed» ở
--    đây có nghĩa hẹp hơn ở cái khoá: họ từng được nhận ra là chủ nhà, bằng một số mà nay đã bị sửa hay bỏ. Hàm thường, chạy bằng quyền
--    của vai Hộp thư; không người nào gọi thẳng.
create function app.messaging_unsure(p_conversation uuid) returns text
  language plpgsql stable
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_judge record;
  v_talk  public.conversations;
  v_here  uuid;
  v_last  record;
  v_taken boolean;
begin
  select * into v_judge from app.messaging_judge(p_conversation);
  if v_judge.ground is not null then
    return null;
  end if;
  select * into v_talk from public.conversations v where v.id = p_conversation;
  v_here := v_talk.contact_id;
  if v_here is not null and app.messaging_set_aside(v_talk, v_here) then
    return 'other-confirmed';
  elsif v_judge.why not in ('never-wrote', 'number-changed', 'old-account') or v_here is null then
    return v_judge.why;
  end if;

  if cardinality(app.messaging_asked_sides(v_talk.company_id, v_here)) = 0
     and exists (select from app.messaging_pointed(v_talk.id, array(select f.number_id from public.number_lookups f where f.conversation_id = v_talk.id)) p
                  where p.is_owner and p.contact_id <> v_here) then
    return 'claimed-owner';
  end if;
  select k.*, app.messaging_start_of(k.conversation_id) as start_at, n.entered_at into v_last
    from app.messaging_calls(v_talk.company_id, v_here) k left join app.messaging_numbers(v_talk.company_id, v_here) n on n.id = k.number_id
   where k.account = v_talk.account order by k.called_at desc, k.seq desc limit 1;
  if v_last.conversation_id = v_talk.id then
    if app.messaging_call_counts(v_last.id) then
      return null;
    elsif coalesce(v_last.entered_at >= v_last.start_at, true) then
      return 'late-message';
    end if;
  end if;
  if app.messaging_is_proven(v_talk) then
    return null;
  end if;
  v_taken := exists (select from public.conversations j where j.company_id = v_talk.company_id and j.contact_id = v_here
                        and j.account = v_talk.account and j.id <> v_talk.id);
  -- Có người khác cùng đứng đây mà một số nhận ra họ đã bị bỏ từ trước lần sửa cuối thì không tính: lúc ấy họ đã còn ngờ rồi.
  if v_talk.phone_changed_at is not null and not coalesce(v_last.told_apart, false)
     and (v_last.conversation_id = v_talk.id
          or (app.messaging_is_proven(v_talk, true)
              and (not v_taken or not exists (select from public.number_lookups f join app.messaging_numbers(v_talk.company_id, v_here) n on n.id = f.number_id
                                           where f.conversation_id = v_talk.id and n.gone_at < v_talk.phone_changed_at)))) then
    return 'number-changed';
  end if;
  return case when v_last.conversation_id = v_talk.id and v_last.told_apart then 'claimed-other-person'
              when exists (select from app.messaging_calls(v_talk.company_id, v_here) k where k.told_apart and k.account <> v_talk.account)
                then 'once-set-aside'
              when v_talk.left_merge_at is not null or (select count(*) > 1 from app.messaging_sides(v_talk.company_id, v_here)) then 'merged'
              when v_taken then 'claimed-other-person'
              else 'claimed-owner' end;
end $f$;

-- 2. app.conversation_lock của tệp trước, chép nguyên thân, đổi đúng một dấu ở câu trả lời của một cuộc đang khoá: "unsure" khi chưa chắc,
--    thay cho "aside". Một cuộc đang mở thì chắc. Chủ hàm, quyền gọi và phần hỏi quyền xem giữ nguyên; dịch vụ Zalo không gọi hàm này.
create or replace function app.conversation_lock(p_conversation uuid) returns jsonb
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_lock    jsonb;
  v_call    record;
  v_find    record;
begin
  if v_company is null or v_user is null
     or not app.messaging_still_allowed(v_company, v_user, null, 'viewConversations', p_conversation)
     or not exists (select from public.conversations v where v.id = p_conversation and v.company_id = v_company) then
    return null;
  end if;
  v_lock := app.messaging_lock(p_conversation);
  if v_lock is null then
    if app.messaging_reminder(p_conversation) then
      return '{"reminder": "late-number"}';
    end if;
    -- Người lạ còn một số tự khai chưa ai tìm, và chính người đọc được tìm: nút «Tìm trên Zalo» có việc để làm.
    select * into v_find from app.messaging_to_find(p_conversation);
    return case when v_find.number_id is not null
                     and app.messaging_still_allowed(v_company, v_user, v_find.contact_id, 'findOwnerOnZalo') then '{"find": true}'::jsonb end;
  end if;
  select * into v_call from app.messaging_callable(p_conversation);
  return jsonb_build_object('why', v_lock -> 'why', 'find', v_lock ->> 'number' is not null,
                            'call', case when v_call.number_id is not null then 'sure'
                                         when v_call.why = 'no-sure-number' then 'no-sure-number' end)
         || jsonb_strip_nulls(jsonb_build_object('unsure', app.messaging_unsure(p_conversation)));
end $f$;

-- 3. app.messaging_refusal của 079_nhan_chu_nha_dau_tien.sql, chép nguyên thân, đổi đúng một điều kiện: lời mời kết bạn tới người đã bị
--    gạt ra cũng bị chặn, như lời nhắn. Trước tệp này chỉ người vừa gộp mới bị chặn mời.
create or replace function app.messaging_refusal(p_channel public.messaging_channels, p_user uuid, p_kind text, p_contact uuid, p_phone text,
                                      p_conversation uuid, p_task uuid default null) returns text language plpgsql stable
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_talk    public.conversations;
  v_listing uuid;
begin
  if p_kind in ('send-text', 'ask-friend') then
    select * into v_talk from public.conversations v where v.id = p_conversation and v.company_id = p_channel.company_id;
    if p_kind = 'send-text' and p_task is not null then
      select e.listing_id into v_listing from public.messaging_tasks t join public.conversation_entries e on e.id = t.entry_id
       where t.id = p_task;
      if v_listing is not null and app.messaging_ask_refusal(p_channel.company_id, p_user, v_talk.contact_id, v_listing) is not null then
        return 'unit-moved';
      end if;
    end if;
    if v_talk.id is null or (p_kind = 'ask-friend' and v_talk.contact_id is null)
       or not (case when p_task is not null then app.messaging_task_still_stands(p_task)
                    else app.messaging_still_allowed(p_channel.company_id, p_user, v_talk.contact_id, app.messaging_task_action(p_kind),
                                                    case p_kind when 'send-text' then v_talk.id end) end) then
      return 'not-allowed';
    elsif p_kind = 'send-text' and v_talk.last_in_seq is null and not app.messaging_may_open(v_talk.id, p_user) then
      return 'never-wrote';
    elsif v_talk.phone_changed_at is not null then
      return 'number-changed';
    elsif v_talk.account <> p_channel.account then
      return 'old-account';
    elsif p_kind = 'ask-friend' then
      if app.messaging_set_aside(v_talk, v_talk.contact_id) or app.messaging_lock(v_talk.id) ->> 'why' like 'merged%' then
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

-- 4. Chủ và quyền gọi, như 079_nhan_chu_nha_dau_tien.sql.
grant create on schema app to quy_hang_messaging;
alter function app.messaging_unsure(uuid) owner to quy_hang_messaging;
revoke create on schema app from quy_hang_messaging;
revoke all on function app.messaging_unsure(uuid) from public;
do $$
declare
  r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.messaging_unsure(uuid) from %I', r);
    end if;
  end loop;
end $$;
