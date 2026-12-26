-- 079_nhan_chu_nha_dau_tien.sql · Tin đầu tiên cho một chủ nhà đã là bạn trên Zalo (hàng ZL-5, hồ sơ nhan-chu-nha-tu-hom-nay, quyết định
-- 0104). 072 khoá việc nhắn người chưa từng nhắn tới sàn; tệp này mở khoá ấy ở đúng một chỗ, app.messaging_refusal, hỏi lúc bấm và hỏi
-- lại lúc dịch vụ nhận việc. Đứng trên 073 và 078. Mỗi lần bấm vẫn chỉ gửi một tin cho một người (SP-3).
-- Bài đo: tests/db/nhan-chu-nha-dau-tien.db.test.ts.

-- 1. Người này có được là người nhắn trước không: có, khi đang giữ một căn còn hiệu lực của chủ nhà ở cuộc ấy, bằng một vai khác Đầu khách.
--    Phạm vi toàn sàn hay được giao cuộc thì không đủ. Chỉ trả có hay không, chỉ vai của dịch vụ gọi được, và chỉ trả lời trong hai ca:
--    trong phiên, về chính người của phiên, ở đúng sàn của phiên; ngoài phiên, lúc dịch vụ nhận việc, về người đã bấm một tin đang chờ
--    trong chính cuộc ấy. Hàng ZL-8a (084) thêm khách mua vào hàm này.
create function app.messaging_may_go_first(p_conversation uuid, p_user uuid) returns boolean
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select exists (
    select from public.conversations v
      join public.listing_owners o on o.contact_id = v.contact_id and o.company_id = v.company_id and o.removed_at is null
      join public.listings l on l.id = o.listing_id and l.company_id = o.company_id and l.removed_at is null
                            and l.list_agent_user_id = p_user
      join public.company_members m on m.company_id = v.company_id and m.user_id = p_user
                                   and m.locked_at is null and m.removed_at is null
     where v.id = p_conversation
       and exists (select from app.permissions p where p.action = 'sendMessage' and p.role = any (m.roles) and p.role <> 'BuyerAgent')
       and case when identity.session_user_id() is not null
                then identity.session_user_id() = p_user and v.company_id = app.current_company_id()
                else exists (select from public.messaging_tasks t
                               join public.conversation_entries e on e.id = t.entry_id
                              where t.company_id = v.company_id and t.kind = 'send-text' and t.state = 'waiting'
                                and t.requested_by = p_user and e.conversation_id = v.id) end);
$f$;

-- 2. Tin đầu tiên của cuộc này đi được không: chính lần tìm gần nhất nói «là bạn», và người bấm được nhắn trước. Lần tìm sau không thấy ai chỉ
--    đổi looked_at (073), nên lời «là bạn» cũ hơn nó thì thôi tính. Trả lời một lời mời bằng «đã là bạn» không ghi vào dòng này, nên cũng
--    chưa đủ: tìm lại một lần thì mở. Hàm thường, chạy bằng quyền của vai dịch vụ, vốn đã đọc bảng này.
create function app.messaging_is_friend(p_conversation uuid) returns boolean
  language sql stable
  set search_path = pg_catalog, pg_temp
as $f$
  select exists (select from public.messaging_relations r
                  where r.conversation_id = p_conversation and r.relation = 'friend' and r.found_at >= r.looked_at);
$f$;
create function app.messaging_may_open(p_conversation uuid, p_user uuid) returns boolean
  language sql stable
  set search_path = pg_catalog, pg_temp
as $f$
  select app.messaging_is_friend(p_conversation)
     and app.messaging_may_go_first(p_conversation, p_user);
$f$;

-- 3. app.messaging_refusal của 078, chép nguyên thân, đổi đúng một điều kiện. Mọi câu sau nó hỏi như cũ: số đã đổi, tài khoản cũ của sàn, và
--    cuộc đang khoá sau khi gộp, nên một người bạn mà liên hệ vừa gộp vẫn khoá.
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

-- 4. Hai thân của 076, mỗi thân đổi đúng một chỗ. Người đã là bạn mà chưa nhắn nay gửi được, nên khi liên hệ của họ vừa gộp thì cái khoá cũng
--    phải nói lý do như với người đã nhắn. Nhưng không gọi để mở: hộp gọi hỏi chủ nhà về một tin họ chưa từng nhắn.
create or replace function app.messaging_judge(p_conversation uuid, out ground text, out why text, out about uuid)
  language plpgsql stable
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_talk     public.conversations;
  v_account  text;
  v_at       uuid[];
  v_owners   uuid[];
  v_shared   boolean;
  v_claiming boolean;
  v_here     uuid;
  v_last     record;
  v_late     boolean := false;
  v_sides    uuid[];
  v_showed   uuid[];
  v_taken    boolean;
begin
  select * into v_talk from public.conversations v where v.id = p_conversation;
  if not found then
    return;
  end if;
  select c.account into v_account from public.messaging_channels c where c.id = v_talk.channel_id;
  v_here := v_talk.contact_id;
  select coalesce(array_agg(p.contact_id), '{}'),
         coalesce(array_agg(p.contact_id) filter (where p.is_owner and p.contact_id is distinct from v_here), '{}'),
         coalesce(bool_or(p.is_shared), false)
    into v_at, v_owners, v_shared
    from app.messaging_pointed(v_talk.id, array(select f.number_id from public.number_lookups f where f.conversation_id = v_talk.id)) p;
  -- Đứng ở một liên hệ chưa từng có căn thì chưa nói gì về chủ nhà mà họ khai, hay mà Zalo đã cho ra.
  v_claiming := v_here is null
                or (cardinality(v_owners) > 0 and cardinality(app.messaging_asked_sides(v_talk.company_id, v_here)) = 0);
  about := case when v_claiming then v_owners[1] else v_here end;
  select k.*, app.messaging_start_of(k.conversation_id) as start_at, n.entered_at into v_last
    from app.messaging_calls(v_talk.company_id, v_here) k left join app.messaging_numbers(v_talk.company_id, v_here) n on n.id = k.number_id
   where k.account = v_talk.account order by k.called_at desc, k.seq desc limit 1;
  -- Tin cũ về làm số đã gọi không còn cũ hơn lúc cuộc bắt đầu: chỉ một lần gọi khác mở được.
  v_late := coalesce(v_last.conversation_id = v_talk.id and coalesce(v_last.entered_at >= v_last.start_at, true), false);

  if v_talk.account is distinct from v_account then
    ground := null;
  elsif v_here is null then
    ground := case when cardinality(v_at) <= 1 and cardinality(v_owners) = 0 then 'stranger' end;
  elsif v_last.conversation_id = v_talk.id and app.messaging_call_counts(v_last.id) then
    ground := 'call';
  elsif not v_late and not v_claiming and v_talk.phone_changed_at is null and app.messaging_is_proven(v_talk) then
    ground := 'lookup';
  end if;
  if ground is not null then
    return;
  end if;

  if v_talk.last_in_seq is null and not app.messaging_is_friend(v_talk.id) then
    why := 'never-wrote';
  elsif v_here is not null and v_talk.phone_changed_at is not null then
    why := 'number-changed';
  elsif v_talk.account is distinct from v_account then
    why := 'old-account';
  end if;
  if why is not null then
    return;
  end if;
  v_taken := exists (select from public.conversations j where j.company_id = v_talk.company_id and j.contact_id = about
                        and j.account = v_talk.account and j.id <> v_talk.id);
  if v_claiming then
    why := case when v_shared or cardinality(v_owners) > 1 or (cardinality(v_owners) = 0 and cardinality(v_at) > 1) then 'claimed-two'
                when v_taken then 'claimed-other-person' else 'claimed-owner' end;
  elsif v_late then
    why := 'late-message';
  elsif app.messaging_set_aside(v_talk, v_here) then
    why := 'other-confirmed';
  elsif v_last.conversation_id = v_talk.id and v_last.told_apart then
    why := 'claimed-other-person';
  elsif exists (select from app.messaging_calls(v_talk.company_id, v_here) k where k.told_apart and k.account <> v_talk.account) then
    why := 'once-set-aside';
  elsif v_talk.left_merge_at is not null or (select count(*) > 1 from app.messaging_sides(v_talk.company_id, v_here)) then
    v_sides := app.messaging_asked_sides(v_talk.company_id, v_here);
    if cardinality(v_sides) = 0 then
      v_sides := array(select s.side from app.messaging_sides(v_talk.company_id, v_here) s);
    end if;
    v_showed := array(select l.conversation_id from app.messaging_numbers(v_talk.company_id, v_here) n
                        left join lateral app.messaging_last_lookup(n.id, v_talk.account) l on true
                       where n.stands and n.covers && v_sides);
    why := case when exists (select from app.messaging_numbers_to_find(v_talk, v_here)) then 'merged'
                when cardinality(v_showed) = 0 then 'merged-no-number'
                when exists (select from unnest(v_showed) x (id) where x.id <> v_talk.id) then 'merged-other'
                when v_talk.id = any (v_showed) then 'merged-late' else 'merged-nobody' end;
  else
    -- Không ca nào khác khớp thì vẫn khoá, với câu nhẹ nhất: gọi để kiểm.
    why := case when v_taken then 'claimed-other-person' else 'claimed-owner' end;
  end if;
end $f$;
create or replace function app.messaging_callable(p_conversation uuid, out contact_id uuid, out number_id uuid, out why text)
  language plpgsql stable
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_talk   public.conversations;
  v_judge  record;
  v_sure   uuid[];
  v_showed uuid[];
begin
  select * into v_judge from app.messaging_judge(p_conversation);
  if v_judge.why is null or v_judge.why in ('never-wrote', 'number-changed', 'old-account', 'claimed-two') then
    why := 'changed';
    return;
  end if;
  select * into v_talk from public.conversations v where v.id = p_conversation;
  if v_talk.last_in_seq is null then
    why := 'changed';
    return;
  end if;
  if exists (select from app.messaging_numbers_to_find(v_talk, v_judge.about)) then
    why := 'look-first';
    return;
  end if;
  v_sure := array(select app.messaging_sure_numbers(p_conversation));
  v_showed := array(select (select l.conversation_id from app.messaging_last_lookup(x.id, v_talk.account) l)
                      from unnest(v_sure) with ordinality x (id, n) order by x.n);
  -- Một số chắc ra người khác thì không gọi. Người bị gạt ra chỉ trở lại khi một số chắc nay ra chính họ.
  if exists (select from unnest(v_showed) x (id) where x.id <> v_talk.id)
     or (v_judge.why = 'other-confirmed' and array_position(v_showed, v_talk.id) is null) then
    why := 'another-person';
    return;
  end if;
  number_id := v_sure[coalesce(array_position(v_showed, v_talk.id), 1)];
  contact_id := case when number_id is not null then v_judge.about end;
  why := case when number_id is null then 'no-sure-number' end;
end $f$;

-- 5. Chủ và quyền gọi, như 072 và 074.
grant create on schema app to quy_hang_identity, quy_hang_messaging;
alter function app.messaging_may_go_first(uuid, uuid) owner to quy_hang_identity;
alter function app.messaging_may_open(uuid, uuid) owner to quy_hang_messaging;
alter function app.messaging_is_friend(uuid) owner to quy_hang_messaging;
revoke create on schema app from quy_hang_identity, quy_hang_messaging;
do $$
declare
  f text;
  r text;
begin
  foreach f in array array['app.messaging_may_go_first(uuid, uuid)', 'app.messaging_may_open(uuid, uuid)',
                           'app.messaging_is_friend(uuid)'] loop
    execute format('revoke all on function %s from public', f);
    foreach r in array array['anon', 'authenticated', 'service_role'] loop
      if exists (select from pg_roles where rolname = r) then
        execute format('revoke all on function %s from %I', f, r);
      end if;
    end loop;
  end loop;
end $$;
grant execute on function app.messaging_may_go_first(uuid, uuid) to quy_hang_messaging;
