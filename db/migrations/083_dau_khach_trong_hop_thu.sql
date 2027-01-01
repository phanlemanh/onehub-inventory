-- 083_dau_khach_trong_hop_thu.sql · Ai đọc được dòng nào của một cuộc trò chuyện, theo phía của dòng (hàng ZL-8a, hồ sơ ket-ban-va-nhan-tin-khach,
-- quyết định 0105). Mục 1 sửa 082 trước đã. 082 và 083 phải lên cùng một lượt: 082 một mình có hai lỗi nêu ở mục 1, và chưa thu hẹp
-- việc đọc của ai.
-- Bài đo: tests/db/khach-phia.db.test.ts, tests/db/khach-phu-trach.db.test.ts.

-- 1. Tám hàm của 082 viết lại, tên, chủ và quyền gọi giữ nguyên. Hai lỗi do lượt soát ngày 25/12/2026 thấy:
--    a. messaging_stamp_side và messaging_keep_sides: 072 sửa dòng tin trước rồi mới sửa cuộc (messaging_end_task), nên trigger của 082 giữ
--       phía trước khi giữ cuộc, còn 075 chỉ giữ cuộc rồi chèn dòng giao: hai bên khoá chéo, Postgres huỷ một. Nay cả hai hàm tự giữ cuộc
--       trước khi đụng phía nào. Dọn tin quá 30 ngày cùng lúc có người ghi chú cũng hết khoá chéo.
--    b. messaging_buyer_full: ngoài phiên, hàm trả trống cho khách mua mà trả «không» cho người khác, tức là nói ra ai là khách mua. Nay
--       trống cho mọi liên hệ.
--    c. messaging_first_side và messaging_keep_sides đi theo mã cuộc mà không so sàn. Chưa có đường nào đưa mã của sàn khác vào, nhưng hai
--       hàm này bỏ qua luật cách ly theo dòng, nên tự phải so: với sàn của dòng, hay sàn nơi gọi đưa. Không so với sàn của phiên, vì dịch
--       vụ ghi tin lúc không có phiên nào. Vì thế messaging_first_side nhận thêm mã sàn, và messaging_become_a_side đưa mã ấy.
--    Và một chỗ chậm: messaging_keep_sides đếm lại cả phía cho từng dòng, messaging_person_now bị lập kế hoạch lại ở mỗi dòng; một cuộc
--    1.000 dòng giữ kênh gần một giây. Nay đếm một lần cho cả câu lệnh. Cùng lý do, messaging_buyer_in_charge và
--    messaging_told_why giữ kế hoạch của mình và chỉ hỏi về một người: phụ trách 400 khách từng chờ ba giây để mở Liên hệ.
--    app.my_buyer_contacts hỏi mã người của phiên một lần, không phải một lần cho mỗi liên hệ của sàn.
create or replace function app.messaging_person_now(p_company uuid, p_contact uuid,
                                         out buyer_type boolean, out owns_now boolean, out ever_owned boolean)
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
begin
  buyer_type := coalesce((select c.contact_types && array['Buyer', 'Tenant'] from public.contacts c
                           where c.id = p_contact and c.company_id = p_company), false);
  owns_now := exists (select from public.listing_owners o
                        join public.listings l on l.id = o.listing_id and l.company_id = o.company_id
                       where o.contact_id = p_contact and o.company_id = p_company and o.removed_at is null and l.removed_at is null);
  ever_owned := exists (
    with recursive same (id) as (
      select c.id from public.contacts c where c.id = p_contact and c.company_id = p_company
      union
      select c.id from public.contacts c join same s on c.merged_into = s.id where c.company_id = p_company
    )
    select from public.listing_owners o where o.contact_id in (select s.id from same s) and o.company_id = p_company);
end $f$;
create or replace function app.messaging_buyer_in_charge(p_company uuid, p_user uuid, p_contact uuid) returns boolean
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
begin
  return exists (select from public.contacts c
                   join public.company_members m on m.company_id = c.company_id and m.user_id = c.owner_member
                  where c.id = p_contact and c.company_id = p_company and c.owner_member = p_user
                    and c.removed_at is null and c.erased_at is null and c.contact_types && array['Buyer', 'Tenant']
                    and m.locked_at is null and m.removed_at is null and 'BuyerAgent' = any (m.roles))
     and (not exists (select from public.listing_owners o
                        join public.listings l on l.id = o.listing_id and l.company_id = o.company_id
                       where o.contact_id = p_contact and o.company_id = p_company and o.removed_at is null and l.removed_at is null)
          or app.messaging_keeps_a_unit(p_company, p_user, p_contact));
end $f$;
create or replace function app.my_buyer_contacts() returns setof uuid
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_me      uuid := identity.session_user_id();
begin
  return query select c.id from public.contacts c
                where c.company_id = v_company and c.owner_member = v_me and app.messaging_buyer_in_charge(v_company, v_me, c.id);
end $f$;

--    Chỉ giữ cuộc của chính sàn ghi dòng: luật theo dòng từ chối sau trigger này. Khoá
--    «for no key update» là đúng mức mà messaging_keep_sides cần ngay sau đó, để không phải nâng khoá giữa chừng.
--    Tin tới thì không được mất vì phía của nó: 074 gặp lỗi ở đây là lưu lại thành tin không đọc được, rồi bỏ. Xếp hỏng thì tin là chưa rõ
--    phía, Trưởng nhóm gắn; người lạ thì vẫn chờ nhận ra. Khoá chéo, hết chỗ thì cả báo cáo hỏng và tin được gửi lại. Khoá giữ ở ngoài khối
--    bắt lỗi, vì lùi khối là mất khoá.
create or replace function app.messaging_stamp_side() returns trigger
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_contact uuid;
begin
  perform 1 from public.conversations v where v.id = new.conversation_id and v.company_id = new.company_id for no key update;
  select v.contact_id into v_contact from public.conversations v where v.id = new.conversation_id and v.company_id = new.company_id;
  if new.kind <> 'in' then
    new.transaction_side := app.messaging_side_of(new.kind, new.arrived_at, new.company_id, v_contact, new.author_user_id);
    -- Tin hỏi về một căn là hỏi chủ của nó: không để ai phải gắn phía (chủ kho, 26/12/2026).
    if new.transaction_side = 'unclear' and new.listing_id is not null then
      new.transaction_side := 'list';
    end if;
  else
    begin
      new.transaction_side := app.messaging_side_of(new.kind, new.arrived_at, new.company_id, v_contact, new.author_user_id);
    exception
      when transaction_rollback or lock_not_available or insufficient_resources then
        raise;
      when others then
        raise warning 'messaging_stamp_side: the side of a message was not worked out (%)', sqlstate;
        new.transaction_side := case when v_contact is null then 'none' else 'unclear' end;
    end;
  end if;
  new.side_set_by := null;
  new.side_set_at := null;
  return new;
end $f$;

--    Phía đã xong mở lại khi có tin tới, hay một tin tới được gắn sang, mà mới hơn tin cuối đã chuyển ở phía ấy. Người lạ
--    lần đầu thành một bên thì các dòng của họ mang theo dấu «Xong»: không có tin nào mới tới. Hết dòng thì hàng của phía cũng hết. Cả cuộc bị xoá thì các phía tự đi theo, không đếm gì.
--    Đếm hỏng thì tin tới vẫn được lưu, như ở trên, và phía của nó được ghi thẳng từ chính tin ấy, đang mở: cuộc không có hàng nào ở đây
--    thì không danh sách nào có nó, và không ai thấy tin. Dòng kế tiếp của cuộc đếm lại từ đầu.
drop trigger messaging_keep_sides on conversation_entries;
create or replace function app.messaging_keep_sides() returns trigger
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_touched jsonb;
  v_talk    record;
  v_side    record;
  v_lines   record;
  v_none_done boolean;
  v_was_done  boolean;
begin
  -- Phía nào của cuộc nào bị đụng, và tin tới mới nhất vừa đến phía ấy.
  if tg_op = 'INSERT' then
    select jsonb_agg(t) into v_touched
      from (select n.conversation_id as talk, n.company_id, n.transaction_side as side,
                   max(n.seq) filter (where n.kind = 'in') as arrived
              from new_lines n group by 1, 2, 3) t;
  elsif tg_op = 'DELETE' then
    select jsonb_agg(t) into v_touched
      from (select distinct o.conversation_id as talk, o.company_id, o.transaction_side as side, null::bigint as arrived
              from old_lines o) t;
  else
    select jsonb_agg(t) into v_touched
      from (select x.talk, x.company_id, x.side, max(x.arrived) as arrived, bool_or(x.first) as first
              from (select n.conversation_id as talk, n.company_id, n.transaction_side as side,
                           case when n.kind = 'in' and n.transaction_side <> o.transaction_side then n.seq end as arrived,
                           o.transaction_side = 'none' and n.transaction_side <> 'none' as first
                      from new_lines n join old_lines o on o.id = n.id
                     where (n.transaction_side, n.delivery) is distinct from (o.transaction_side, o.delivery)
                    union all
                    select n.conversation_id, n.company_id, o.transaction_side, null, false
                      from new_lines n join old_lines o on o.id = n.id where n.transaction_side <> o.transaction_side) x
             group by 1, 2, 3) t;
  end if;

  for v_talk in select distinct t.talk, t.company_id from jsonb_to_recordset(v_touched) t (talk uuid, company_id uuid) order by t.talk loop
    perform 1 from public.conversations v where v.id = v_talk.talk and v.company_id = v_talk.company_id for no key update;
    continue when not found;
    -- Đọc trước khi hàng «none» bị xoá ở vòng dưới.
    select coalesce(bool_or(s.status = 'done'), false) into v_none_done
      from public.conversation_sides s
     where s.conversation_id = v_talk.talk and s.company_id = v_talk.company_id and s.transaction_side = 'none';
    for v_side in select t.side, t.arrived, t.first from jsonb_to_recordset(v_touched)
                      t (talk uuid, company_id uuid, side text, arrived bigint, first boolean)
                   where t.talk = v_talk.talk and t.company_id = v_talk.company_id order by t.side loop
      -- Đọc sau khi giữ cuộc, ở một câu riêng: thấy mọi dòng của người vừa xong trước ta.
      select count(*) as n,
             max(e.seq) filter (where e.kind = 'in') as last_in,
             max(e.seq) filter (where e.kind = 'out' and e.delivery = 'delivered') as delivered,
             max(case e.kind when 'in' then e.arrived_at else e.wrote_at end) filter (where e.kind in ('in', 'out')) as last_at
        into v_lines
        from public.conversation_entries e
       where e.conversation_id = v_talk.talk and e.company_id = v_talk.company_id and e.transaction_side = v_side.side;
      if v_lines.n = 0 then
        delete from public.conversation_sides s
         where s.conversation_id = v_talk.talk and s.company_id = v_talk.company_id and s.transaction_side = v_side.side;
        continue;
      end if;
      v_was_done := v_none_done and coalesce(v_side.first, false);
      insert into public.conversation_sides as s
             (company_id, conversation_id, transaction_side, status, last_in_seq, last_delivered_seq, last_entry_at)
        values (v_talk.company_id, v_talk.talk, v_side.side, case when v_was_done then 'done' else 'open' end,
                v_lines.last_in, v_lines.delivered, v_lines.last_at)
        on conflict (conversation_id, transaction_side) do update
          set last_in_seq = excluded.last_in_seq, last_delivered_seq = excluded.last_delivered_seq,
              last_entry_at = excluded.last_entry_at,
              status = case when not v_was_done and v_side.arrived > coalesce(v_lines.delivered, 0) then 'open'
                            else s.status end;
    end loop;
  end loop;
  return null;
exception
  when transaction_rollback or lock_not_available or insufficient_resources then
    raise;
  when others then
    -- Hai câu riêng: lúc xoá thì không có new_lines, và một câu gọi tên nó là hỏng dù vế trước đã sai.
    if tg_op = 'INSERT' then
      if exists (select from new_lines n where n.kind = 'in') then
        raise warning 'messaging_keep_sides: a message was stored and its side not counted (%)', sqlstate;
        begin
          insert into public.conversation_sides as s (company_id, conversation_id, transaction_side, status, last_in_seq, last_entry_at)
            select n.company_id, n.conversation_id, n.transaction_side, 'open', max(n.seq), max(n.arrived_at)
              from new_lines n where n.kind = 'in' group by 1, 2, 3
            on conflict (conversation_id, transaction_side) do update
              set last_in_seq = excluded.last_in_seq, last_entry_at = excluded.last_entry_at, status = 'open';
        exception
          when transaction_rollback or lock_not_available or insufficient_resources then
            raise;
          when others then
            raise warning 'messaging_keep_sides: a message was stored and is in no list (%)', sqlstate;
        end;
        return null;
      end if;
    end if;
    raise;
end $f$;
create trigger messaging_keep_sides_added after insert on conversation_entries
  referencing new table as new_lines for each statement execute function app.messaging_keep_sides();
create trigger messaging_keep_sides_changed after update on conversation_entries
  referencing old table as old_lines new table as new_lines for each statement execute function app.messaging_keep_sides();
create trigger messaging_keep_sides_removed after delete on conversation_entries
  referencing old table as old_lines for each statement execute function app.messaging_keep_sides();

--    Người lạ lần đầu là một bên, như 082, thêm mã sàn: cuộc không thuộc sàn ấy thì không dòng nào đổi.
drop function app.messaging_first_side(uuid);
create function app.messaging_first_side(p_company uuid, p_conversation uuid) returns void
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_contact uuid;
begin
  perform 1 from public.messaging_channels c where c.company_id = p_company for update;
  perform 1 from public.conversations v where v.id = p_conversation and v.company_id = p_company for update;
  select v.contact_id into v_contact from public.conversations v where v.id = p_conversation and v.company_id = p_company;
  if v_contact is null then
    return;
  end if;
  -- Tính phía của từng dòng một lần, xong rồi mới ghép: ghép trước thì cuộc 1.000 dòng tính lại nửa triệu lần.
  with sided as materialized (
    select n.id, app.messaging_side_of(n.kind, n.arrived_at, n.company_id, v_contact, n.author_user_id) as side
      from public.conversation_entries n
     where n.conversation_id = p_conversation and n.company_id = p_company and n.transaction_side = 'none')
  update public.conversation_entries e set transaction_side = x.side
    from sided x
   where x.id = e.id and e.company_id = p_company and x.side <> 'none';
end $f$;
create or replace function app.messaging_become_a_side() returns trigger
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_contact uuid;
  v_talk    uuid;
begin
  if tg_table_name = 'conversations' then
    perform app.messaging_first_side(new.company_id, new.id);
    return null;
  elsif tg_table_name = 'contacts' then
    v_contact := coalesce(new.merged_into, new.id);
  else
    v_contact := new.contact_id;
  end if;
  perform 1 from public.messaging_channels c where c.company_id = new.company_id for update;
  for v_talk in select v.id from public.conversations v
                 where v.company_id = new.company_id and v.contact_id = v_contact order by v.id loop
    perform app.messaging_first_side(new.company_id, v_talk);
  end loop;
  return null;
end $f$;

create or replace function app.messaging_buyer_full(p_company uuid, p_contact uuid, p_kind text) returns boolean
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select case when p_company = app.current_company_id() and identity.session_user_id() is not null then
    (select n.buyer_type and not n.owns_now from app.messaging_person_now(p_company, p_contact) n)
    and not app.messaging_buyer_has_room(p_company, p_kind) end;
$f$;

-- 2. Ai lo một cuộc, viết lại trên thân của 074. Mỗi lẽ một dòng, kể cả khi một người có nhiều lẽ: 'unit' giữ một căn của chủ nhà ấy,
--    'assigned' được giao tay, 'contact' phụ trách khách mua ấy. Hai lẽ đầu chỉ tính cho người mang một vai khác Đầu khách, như 074.
--    Lần giao tay tạm không áp dụng chừng nào liên hệ còn mang loại người mua hay người thuê, kể cả khi người ấy cũng đứng tên một căn (chủ
--    kho, 25/12/2026); người lạ chưa gắn với ai thì chưa phải khách mua, dù số tự khai là của ai. Hàm này không cấp cho ai: hai hàm ở dưới
--    đứng trên nó, để «ai lo cuộc nào» và «đọc phía nào» không bao giờ nói hai điều.
create function app.messaging_stands(p_company uuid, p_user uuid default null, p_conversation uuid default null)
  returns table (conversation_id uuid, user_id uuid, how text)
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
  set plan_cache_mode = force_generic_plan
as $f$
#variable_conflict use_column
begin
  return query
  with working as materialized (
    select m.user_id, coalesce(m.invited_at, '-infinity') as since
      from public.company_members m
     where m.company_id = p_company and (p_user is null or m.user_id = p_user)
       and m.locked_at is null and m.removed_at is null
       and exists (select from app.permissions p where p.action = 'sendMessage' and p.role = any (m.roles) and p.role <> 'BuyerAgent')
  )
  select v.id, w.user_id, 'unit'
    from working w
    join public.listings l on l.company_id = p_company and l.list_agent_user_id = w.user_id and l.removed_at is null
    join public.listing_owners o on o.listing_id = l.id and o.company_id = p_company and o.removed_at is null
    join public.conversations v on v.contact_id = o.contact_id and v.company_id = p_company
   where p_conversation is null or v.id = p_conversation
  union
  select v.id, w.user_id, 'assigned'
    from working w
    join public.conversations v on v.assigned_to = w.user_id and v.company_id = p_company and v.assigned_at >= w.since
   where (p_conversation is null or v.id = p_conversation)
     and not exists (select from public.contacts c
                      where c.id = v.contact_id and c.company_id = p_company and c.contact_types && array['Buyer', 'Tenant'])
  union
  select v.id, c.owner_member, 'contact'
    from public.contacts c
    join public.conversations v on v.contact_id = c.id and v.company_id = c.company_id
   where c.company_id = p_company and c.owner_member is not null and (p_user is null or c.owner_member = p_user)
     and c.contact_types && array['Buyer', 'Tenant'] and (p_conversation is null or v.id = p_conversation)
     and app.messaging_buyer_in_charge(p_company, c.owner_member, c.id);
end $f$;
--    Mỗi người một dòng, mang lẽ lớn nhất: 'assigned' < 'contact' < 'unit', đúng thứ tự chữ cái.
create or replace function app.messaging_in_charge(p_company uuid, p_user uuid default null, p_conversation uuid default null)
  returns table (conversation_id uuid, user_id uuid, how text)
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select s.conversation_id, s.user_id, max(s.how) from app.messaging_stands(p_company, p_user, p_conversation) s
   group by s.conversation_id, s.user_id;
$f$;

-- 3. Người của phiên đọc phía nào của cuộc nào. Giữ căn hay được giao tay: phía chủ nhà, và dòng của người chưa rõ là ai. Phụ trách khách
--    mua: phía khách mua. Cùng bảng với sidesRead ở src/modules/messaging/entry-side.ts. Dòng chưa rõ phía không thuộc lẽ nào ở đây: chỉ người xem được cả sàn, và chính người viết nó.
create function app.my_conversation_sides() returns table (conversation_id uuid, transaction_side text)
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select distinct s.conversation_id, x.side
    from app.messaging_stands(app.current_company_id(), identity.session_user_id()) s
    join (values ('unit', 'list'), ('unit', 'none'), ('assigned', 'list'), ('assigned', 'none'), ('contact', 'buyer')) x (how, side) on x.how = s.how
   where identity.session_user_id() is not null;
$f$;

--    Bảng cuộc giữ nguyên luật của 074: thấy cuộc không có nghĩa là đọc được dòng nào của nó.
drop policy conversation_entries_read_by_permission on conversation_entries;
create policy conversation_entries_read_by_permission on conversation_entries as restrictive for select
  using (conversation_id in (select c.id from conversations c)
         and (arrived_at > now() - interval '30 days'
              or conversation_id in (select c.id from conversations c
                                      where c.contact_id is not null or c.saved_contact is not null))
         and ((select app.allowed('viewConversations')) = 'company'
              or (conversation_id, transaction_side) in (select s.conversation_id, s.transaction_side from app.my_conversation_sides() s)
              or (transaction_side = 'unclear' and author_user_id::text = current_setting('app.user_id', true))));

--    «Chờ trả lời», «Xong» và giờ của tin cuối: chỉ của phía mình đọc được, và chỉ đổi được ở phía ấy.
create policy conversation_sides_read_by_permission on conversation_sides as restrictive for select
  using (conversation_id in (select c.id from conversations c)
         and ((select app.allowed('viewConversations')) = 'company'
              or (conversation_id, transaction_side) in (select s.conversation_id, s.transaction_side from app.my_conversation_sides() s)));
create policy conversation_sides_update on conversation_sides for update
  using (company_id = app.current_company_id()) with check (company_id = app.current_company_id());
create policy conversation_sides_update_by_permission on conversation_sides as restrictive for update
  using (conversation_id in (select c.id from conversations c)
         and ((select app.allowed('changeConversationStatus')) = 'company'
              or ((select app.allowed('changeConversationStatus')) = 'own'
                  and (conversation_id, transaction_side) in (select s.conversation_id, s.transaction_side from app.my_conversation_sides() s))))
  with check (conversation_id in (select c.id from conversations c)
         and ((select app.allowed('changeConversationStatus')) = 'company'
              or ((select app.allowed('changeConversationStatus')) = 'own'
                  and (conversation_id, transaction_side) in (select s.conversation_id, s.transaction_side from app.my_conversation_sides() s))));
grant select, update (status) on conversation_sides to quy_hang_app;

--    Bốn cột của cuộc đếm cả hai phía: chúng nói cho Đầu khách biết chủ nhà nhắn lúc nào, và ngược lại. Vai API thôi đọc chúng; hàm của
--    dịch vụ vẫn dùng. Vai ấy đang có quyền trên cả bảng, nên thu cả bảng rồi cấp lại từng cột; cột thêm sau này phải cấp riêng. Quyền
--    sửa cột trạng thái ở lại dù không cửa nào ghi hay đọc cột ấy nữa: Postgres đòi một quyền sửa mới cho giữ dòng cuộc («for update», ZL-3).
--    Cùng lúc, đóng các cột nói ra khách này đang hay từng là chủ nhà: giao cho ai, liên hệ cũ, giờ cuộc bắt đầu, dấu của lần gộp và lần
--    tách. Lần giao còn cần cho người đọc phía chủ nhà thì hỏi app.conversation_given(). Của dòng tin: ai gắn phía và lúc nào, vì chỉ
--    dòng từng chưa rõ mới có. Ca so đôi của tests/db/khach-so-doi.db.test.ts bắt cả cột thêm sau này.
revoke select, update on conversations from quy_hang_app;
grant select (id, company_id, channel_id, account, zalo_user, contact_id, phone_changed_at, saved_contact, claimed_phone, claimed_result),
  update (status) on conversations to quy_hang_app;
do $$
begin
  execute (select format('revoke select on conversation_entries from quy_hang_app; grant select (%s) on conversation_entries to quy_hang_app',
                         string_agg(quote_ident(a.attname), ', ' order by a.attnum))
             from pg_attribute a
            where a.attrelid = 'conversation_entries'::regclass and a.attnum > 0 and not a.attisdropped
              and a.attname not in ('side_set_by', 'side_set_at'));
end $$;

--    Lần giao của các cuộc mà người của phiên đọc phía chủ nhà, hay đọc cả sàn. Người đọc cả sàn còn biết cuộc nào của khách mua, để màn
--    nói được vì sao không giao tay (AC-6): Quản trị sàn giao được cuộc mà không đọc được loại liên hệ.
grant select (assignment, assignment_seen_at) on conversations to quy_hang_identity;
create function app.conversation_given()
  returns table (conversation_id uuid, assigned_to uuid, assignment uuid, seen_at timestamptz, is_buyer boolean)
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  -- Hai câu hỏi về người bấm, mỗi câu một lần: để trong điều kiện thì mỗi cuộc hỏi lại một lần, hai nghìn cuộc mất hơn một giây.
  with everything as materialized (select app.allowed('viewConversations') = 'company' as mine),
       listed as materialized (select s.conversation_id from app.my_conversation_sides() s where s.transaction_side = 'list')
  select v.id, v.assigned_to, v.assignment, v.assignment_seen_at,
         case when a.mine then coalesce(c.contact_types && array['Buyer', 'Tenant'], false) end
    from everything a
   cross join app.readable_conversations() r (id)
    join public.conversations v on v.id = r.id
    left join public.contacts c on c.id = v.contact_id and c.company_id = v.company_id
   where a.mine and (v.assignment is not null or c.contact_types && array['Buyer', 'Tenant'])
      or v.assignment is not null
         and v.id in (select t.conversation_id from listed t);
$f$;

--    Mã căn của người trong cuộc, viết lại trên thân của 075: được giao tay thì thấy mọi căn, nhưng chỉ khi lần giao ấy còn áp dụng (mục 2).
create or replace function app.conversation_units() returns table (conversation_id uuid, listing_id uuid)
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
      or v.id in (select g.conversation_id from app.messaging_stands(app.current_company_id(), identity.session_user_id()) g
                   where g.how = 'assigned');
$f$;

--    Vì sao một cuộc khoá thì chỉ nói với người đọc phía chủ nhà, hay đọc cả sàn: lý do kể ra rằng người này, hay người được gộp với họ,
--    từng là chủ nhà. Đầu khách được biết ba điều nói về số và Zalo của chính khách mình; còn lại chỉ biết là đang khoá. Vai của dịch vụ
--    gọi được hàm này, nên nó tự hỏi cuộc có thuộc sàn của phiên không: mã của sàn khác, hay mã không có thật, đều là «không».
create function app.messaging_told_why(p_conversation uuid) returns boolean
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_me      uuid := identity.session_user_id();
begin
  if v_me is null or v_company is null then
    return null;
  end if;
  -- Một mã cuộc không có thật: chỉ phạm vi toàn sàn mới trả «được» cho mã ấy.
  return exists (select from public.conversations v where v.id = p_conversation and v.company_id = v_company)
     and (app.messaging_still_allowed(v_company, v_me, null, 'viewConversations', '00000000-0000-0000-0000-000000000000')
          or exists (select from app.messaging_stands(v_company, v_me, p_conversation) s where s.how in ('unit', 'assigned')));
end $f$;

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
  if app.messaging_told_why(p_conversation) is not true then
    return case when v_lock is not null then
      jsonb_build_object('why', case when v_lock ->> 'why' in ('never-wrote', 'number-changed', 'old-account') then v_lock ->> 'why'
                                     else 'locked' end) end;
  end if;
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
                                         when v_call.why = 'no-sure-number' then 'no-sure-number' end);
end $f$;

-- 4. Hai điều màn hình vẫn phải biết mà không đọc được từ các dòng.
--    Người này đã từng nhắn cho sàn chưa: chưa thì chỉ nhắn trước được theo luật của 084. Trống khi người của phiên không đọc được cuộc.
grant select (last_in_seq) on conversations to quy_hang_identity;
create function app.messaging_wrote(p_conversation uuid) returns boolean
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select v.last_in_seq is not null from public.conversations v
   where v.id = p_conversation and v.id in (select app.readable_conversations());
$f$;
--    Cuộc nào đang có tin tới chưa rõ phía, cho người giữ căn: màn ghi «Có tin mới, Trưởng nhóm đang xem.». Người phụ trách khách mua mà
--    không giữ căn thì không được báo, vì câu ấy nói ra khách của họ đang đứng tên một căn. Trưởng nhóm bấm «Xong» mà chưa xếp dòng thì
--    câu vẫn đứng: bỏ nó đi là để người giữ căn tưởng chủ nhà chưa trả lời.
create function app.messaging_unclear() returns setof uuid
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select distinct s.conversation_id
    from app.messaging_stands(app.current_company_id(), identity.session_user_id()) s
    join public.conversation_sides d on d.conversation_id = s.conversation_id and d.transaction_side = 'unclear'
                                    and d.last_in_seq is not null
   where identity.session_user_id() is not null and s.how = 'unit' and app.allowed('viewConversations') is not null
     and s.conversation_id not in (select app.conversations_of_removed_contacts());
$f$;

-- 5. Trưởng nhóm gắn phía cho một dòng chưa rõ, và sửa được khi gắn nhầm. Dòng máy đã biết phía thì không ai đổi. Giữ kênh, rồi cuộc, rồi
--    dòng: dịch vụ cũng giữ kênh trước khi chạm một dòng (messaging_end_task), nên hai bên không khoá chéo.
insert into app.permissions (action, role, scope) values ('setEntrySide', 'TeamLead', 'company');
grant update (side_set_by, side_set_at), select (side_set_by) on conversation_entries to quy_hang_identity;
create function app.messaging_set_entry_side(p_entry uuid, p_side text) returns text
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_talk    uuid;
  v_side    text;
  v_set_by  uuid;
begin
  if v_company is null or v_user is null or p_side is null or p_side not in ('list', 'buyer') then
    raise exception 'messaging_set_entry_side: no person, company or side' using errcode = '22023';
  end if;
  if app.allowed('setEntrySide') is distinct from 'company' then
    return 'not-allowed';
  end if;
  select e.conversation_id into v_talk from public.conversation_entries e where e.id = p_entry and e.company_id = v_company;
  if v_talk is null or v_talk not in (select app.readable_conversations()) then
    return 'not-found';
  end if;
  perform 1 from public.messaging_channels c where c.company_id = v_company for update;
  perform 1 from public.conversations v where v.id = v_talk for no key update;
  select e.transaction_side, e.side_set_by into v_side, v_set_by from public.conversation_entries e where e.id = p_entry for update;
  if v_side is null then
    return 'not-found';
  elsif v_side <> 'unclear' and v_set_by is null then
    return 'not-unclear';
  elsif v_side <> p_side then
    update public.conversation_entries e set transaction_side = p_side, side_set_by = v_user, side_set_at = now() where e.id = p_entry;
  end if;
  return 'set';
end $f$;

-- 6. Đầu khách được đọc, nhắn, ghi chú, bấm Xong, tìm và mời, chỉ với khách mình phụ trách. Trưởng nhóm và Quản trị sàn đã có ở 074.
insert into app.permissions (action, role, scope) values
  ('viewConversations', 'BuyerAgent', 'own'),
  ('sendMessage', 'BuyerAgent', 'own'),
  ('addInternalNote', 'BuyerAgent', 'own'),
  ('changeConversationStatus', 'BuyerAgent', 'own'),
  ('findOwnerOnZalo', 'BuyerAgent', 'own'),
  ('sendFriendInvitation', 'BuyerAgent', 'own');
--    Từ đây có vai xem Hộp thư mà không phải người giữ căn. Hàm của 072, chép nguyên thân, thêm một điều: chỉ trả lời cho người xem Hộp
--    thư qua một vai khác Đầu khách. Ai mất vai Đầu chủ mà căn còn đứng tên thì không đọc lại được gì của chủ nhà.
create or replace function app.my_owner_contacts() returns setof uuid
  language sql stable
  set search_path = pg_catalog, pg_temp
as $$
  select o.contact_id
    from public.listings l
    join public.listing_owners o on o.listing_id = l.id and o.company_id = l.company_id and o.removed_at is null
   where l.company_id = app.current_company_id()
     and l.list_agent_user_id::text = current_setting('app.user_id', true)
     and (select exists (select from app.permissions p
                          where p.action = 'viewConversations' and p.role = any (app.member_roles()) and p.role <> 'BuyerAgent'));
$$;

-- 7. Quyền của sáu việc ấy, ở đúng một luật. app.messaging_right_holds của 074, thêm một vế: phạm vi «own» với một liên hệ thì giữ căn của
--    họ, hoặc phụ trách họ với tư cách khách mua. Từ đây Trưởng nhóm tìm và mời được cả khách mua (AC-6, AC-8), nên hai chỗ chặn khách
--    mua của 074 và 076 thôi, kể cả với số gõ tay.
create or replace function app.messaging_right_holds(p_company uuid, p_user uuid, p_contact uuid, p_action text, p_conversation uuid)
  returns boolean
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
begin
  return (select case
    when s.widest is null then false
    -- Liên hệ đã gỡ: không ai đọc được cuộc của họ (mục 11), nên cũng không ai gửi, giao, hay báo mình đang mở được.
    when exists (select from public.contacts c
                  where c.company_id = p_company and c.removed_at is not null and c.merged_into is null
                    and c.id = coalesce(p_contact, (select coalesce(v.contact_id, v.saved_contact) from public.conversations v
                                                     where v.id = p_conversation and v.company_id = p_company))) then false
    when s.widest = 'company' then true
    when p_conversation is not null then
      exists (select from app.messaging_in_charge(p_company, p_user, p_conversation))
    when p_contact is null then true
    else
      (s.beside_buyers and exists (select from public.listing_owners o
                join public.listings l on l.id = o.listing_id and l.company_id = o.company_id
               where o.contact_id = p_contact and o.company_id = p_company and o.removed_at is null
                 and l.removed_at is null and l.list_agent_user_id = p_user))
      or app.messaging_buyer_in_charge(p_company, p_user, p_contact)
  end
  from (select case when bool_or(p.scope = 'company') then 'company' when count(*) > 0 then 'own' end as widest,
               bool_or(p.role <> 'BuyerAgent') as beside_buyers
          from public.company_members m
          join app.permissions p on p.role = any (m.roles) and p.action = p_action
         where m.company_id = p_company and m.user_id = p_user and m.locked_at is null and m.removed_at is null) s);
end $f$;

--    Lúc bấm: người gõ một số không kèm liên hệ (p_phone có, p_contact trống) thì phải tìm được với một vai khác Đầu khách. Đầu khách chỉ
--    tìm khách mình phụ trách, nên mọi số khác đều bị từ chối như nhau (AC-8). Đọc lại việc của mình thì không kèm số, nên không vướng.
create or replace function app.messaging_still_allowed(p_company uuid, p_user uuid, p_contact uuid, p_action text,
                                            p_conversation uuid default null, p_phone text default null) returns boolean
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
begin
  return (select app.messaging_right_holds(p_company, p_user, p_contact, p_action, p_conversation)
     and coalesce(identity.session_user_id() = p_user, false)
     and (p_contact is null or p_action <> 'assignConversation'
          or not (select n.buyer_type from app.messaging_person_now(p_company, p_contact) n))
     and (p_phone is null or p_contact is not null
          or exists (select from public.company_members m join app.permissions p on p.role = any (m.roles)
                      where m.company_id = p_company and m.user_id = p_user and p.action = p_action and p.role <> 'BuyerAgent')));
end $f$;

--    Lúc dịch vụ nhận việc, hỏi theo mã việc (074). Thêm ba điều. Lượt tìm một số gõ tay cần một vai khác Đầu khách,
--    như lúc bấm. Việc với khách mua mà giữa chừng họ đổi tay thì không đi, dù người bấm nay lại phụ trách họ (AC-7; app.messaging_hand_over, 082). Và tin đầu tiên, khi người ấy chưa nhắn lần nào, cần một lẽ của chính người
--    bấm: giữ căn của họ, phụ trách họ, hay có phạm vi toàn sàn với một khách mua không đứng tên căn nào.
create or replace function app.messaging_task_still_stands(p_task uuid) returns boolean
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select exists (
    select from public.messaging_tasks t
      left join public.conversation_entries e on e.id = t.entry_id
      left join public.conversations v on v.id = e.conversation_id
      left join public.messaging_buyer_tasks b on b.task_id = t.id
     where t.id = p_task and t.state = 'waiting' and t.requested_by is not null
       and b.handed_over is not true
       and app.messaging_right_holds(t.company_id, t.requested_by, t.contact_id, app.messaging_task_action(t.kind), e.conversation_id)
       and (t.kind <> 'find-user' or t.contact_id is not null
            or exists (select from public.company_members m join app.permissions p on p.role = any (m.roles)
                        where m.company_id = t.company_id and m.user_id = t.requested_by
                          and p.action = app.messaging_task_action(t.kind) and p.role <> 'BuyerAgent'))
       and (t.kind <> 'send-text' or v.last_in_seq is not null
            or app.messaging_keeps_a_unit(t.company_id, t.requested_by, v.contact_id)
            or app.messaging_buyer_in_charge(t.company_id, t.requested_by, v.contact_id)
            or (b.task_id is not null
                and exists (select from public.company_members m join app.permissions p on p.role = any (m.roles)
                             where m.company_id = t.company_id and m.user_id = t.requested_by
                               and p.action = 'sendMessage' and p.scope = 'company')
                and (select n.buyer_type and not n.owns_now from app.messaging_person_now(t.company_id, v.contact_id) n))));
$f$;

--    Đọc kết quả của mình (073), đổi đúng câu hỏi «còn được giữ kết quả không».
create or replace function app.messaging_read_task(p_task uuid) returns jsonb
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_task    public.messaging_tasks;
  v_view    jsonb;
  v_mine    boolean;
  v_keeps   boolean;
begin
  if v_company is null or v_user is null then
    return null;
  end if;
  select * into v_task from public.messaging_tasks t where t.id = p_task and t.company_id = v_company;
  v_mine := found and v_task.requested_by is not distinct from v_user;
  -- Người bấm còn vai thì biết việc đã kết thúc ra sao. Người khác thì phải đang giữ một căn của chủ nhà ấy (SP-1, AC-7): xem được số
  -- là chưa đủ, vì Trưởng nhóm và người phụ trách một chủ nhà cũ cũng xem được số.
  if not found or not app.messaging_still_allowed(v_company, v_user, case when not v_mine then v_task.contact_id end,
                                                  app.messaging_task_action(v_task.kind))
     or (not v_mine and v_task.contact_id is null) then
    return null;
  end if;
  if v_task.state in ('waiting', 'granted')
     and coalesce(v_task.granted_at, v_task.placed_at) <= now() - interval '60 seconds' then
    perform 1 from public.messaging_channels c where c.id = v_task.channel_id for update;
    perform app.messaging_tidy(v_company);
    select * into v_task from public.messaging_tasks t where t.id = p_task;
  end if;
  if v_task.kind = 'find-user' and v_task.state = 'done' and v_mine then
    perform app.messaging_note_lookup(p_task);
    -- Lúc chờ kênh, liên hệ có thể vừa bị xoá hay gộp: đọc lại.
    select * into v_task from public.messaging_tasks t where t.id = p_task;
    if not found then
      return null;
    end if;
  end if;
  -- Người bấm đã giao căn cho người khác: chỉ biết việc đã xong hay chưa. Lý do cũng không, vì «không tìm thấy» và «bị từ chối»
  -- là điều Zalo nói về chủ nhà ấy.
  -- Số gõ tay thì hỏi như lúc bấm: người chỉ còn vai Đầu khách biết việc đã xong, không đọc được người tìm thấy. Sau 15 phút số ấy bị xoá
  -- khỏi việc (messaging_tidy), nên lượt tìm nào không có số cũng hỏi như vậy.
  v_keeps := app.messaging_still_allowed(v_company, v_user, v_task.contact_id, app.messaging_task_action(v_task.kind), null,
                                         case v_task.kind when 'find-user' then coalesce(v_task.phone, '') end);
  v_view := jsonb_strip_nulls(jsonb_build_object(
    'state', case when v_task.state in ('waiting', 'granted') then 'going' else v_task.state end,
    -- Số vừa gõ chưa lưu cho ai: không nói người ấy đã gắn với một liên hệ khác.
    'why', case when not v_keeps or (v_task.why = 'attached' and v_task.contact_id is null) then null else v_task.why end,
    'at', v_task.ended_at, 'now', case when v_keeps then v_task.now_state end));
  if not v_mine or not v_keeps or v_task.state <> 'done' then
    return v_view;
  end if;
  return v_view || jsonb_build_object('result', jsonb_strip_nulls(
    jsonb_build_object('taskId', v_task.id, 'outcome', 'done', 'kind', v_task.kind, 'found', v_task.found,
                       'relation', v_task.relation, 'now', v_task.now_state,
                       'messageRef', (select e.message_ref from public.conversation_entries e where e.id = v_task.entry_id))
    || case when v_task.kind = 'find-user' and v_task.ended_at > now() - interval '15 minutes'
            then jsonb_build_object('user', v_task.zalo_user) else '{}' end
    || case when v_task.ended_at > now() - interval '2 minutes'
            then jsonb_build_object('name', v_task.found_name, 'avatarUrl', v_task.found_avatar) else '{}' end));
end $f$;
--    Đổi tay rồi đổi lại trước khi dịch vụ nhận việc thì lúc hỏi mọi thứ lại như cũ, nên phải ghi dấu ngay lúc đổi. Hàm của 082, thêm bốn
--    cách: đổi người phụ trách, khách thôi là người mua, người ấy bị khoá hay gỡ, thôi vai Đầu khách. Ở bốn cách này chỉ việc của chính người mất
--    khách dừng lại, kể cả khi người ấy là Trưởng nhóm tự phụ trách; việc người khác đã bấm vẫn đi. Gộp và ghi chủ nhà thì mọi việc đang
--    chờ của khách ấy dừng, như 082.
create or replace function app.messaging_hand_over() returns trigger
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_contacts uuid[];
  v_who      uuid;
begin
  if tg_table_name = 'company_members' then
    v_who := new.user_id;
  elsif tg_table_name = 'listing_owners' then
    v_contacts := array[new.contact_id];
  elsif new.merged_into is distinct from old.merged_into then
    v_contacts := array[new.id, new.merged_into];
  else
    v_contacts := array[new.id];
    v_who := old.owner_member;
  end if;
  perform 1 from public.messaging_channels c where c.company_id = new.company_id for update;
  update public.messaging_buyer_tasks b set handed_over = true
    from public.messaging_tasks t
   where t.id = b.task_id and t.company_id = new.company_id and t.state = 'waiting'
     and (v_contacts is null or t.contact_id = any (v_contacts)) and (v_who is null or t.requested_by = v_who);
  return null;
end $f$;
create constraint trigger messaging_hand_over_of_buyer after update of owner_member, contact_types on contacts
  deferrable initially deferred for each row
  when (old.contact_types && array['Buyer', 'Tenant'] and new.merged_into is not distinct from old.merged_into
        and (new.owner_member is distinct from old.owner_member or not new.contact_types && array['Buyer', 'Tenant']))
  execute function app.messaging_hand_over();
create constraint trigger messaging_hand_over_of_member after update of locked_at, removed_at, roles on company_members
  deferrable initially deferred for each row
  when ('BuyerAgent' = any (old.roles)
        and ((new.locked_at is not null and old.locked_at is null) or (new.removed_at is not null and old.removed_at is null)
             or not 'BuyerAgent' = any (new.roles)))
  execute function app.messaging_hand_over();
drop function app.messaging_only_buys(uuid, uuid);
drop function app.messaging_number_withheld(uuid, uuid, text, text);

--    Lần giao của chính mình đang tạm không áp dụng vì người ấy là khách mua: cửa nói đúng câu ấy thay vì «không có quyền». Hỏi vai như
--    messaging_stands ở mục 2: người chỉ còn vai Đầu khách thì lần giao cũ đã hết, nên không được nghe người ấy là ai.
create function app.conversation_set_aside(p_conversation uuid) returns boolean
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select exists (select from public.conversations v
                   join public.company_members m on m.company_id = v.company_id and m.user_id = v.assigned_to
                  where v.id = p_conversation and v.company_id = app.current_company_id() and v.assigned_to = identity.session_user_id()
                    and v.assigned_at >= coalesce(m.invited_at, '-infinity') and m.locked_at is null and m.removed_at is null
                    and exists (select from app.permissions p where p.action = 'sendMessage' and p.role = any (m.roles) and p.role <> 'BuyerAgent')
                    and (select n.buyer_type from app.messaging_person_now(v.company_id, v.contact_id) n)
                    and not exists (select from app.messaging_stands(v.company_id, v.assigned_to, v.id)));
$f$;

--    Dấu quan hệ Zalo của khách mình phụ trách, trên luật của 077. Dòng gắn với cuộc thì cũng đọc theo liên hệ của cuộc, không theo việc
--    đọc được cuộc.
drop policy messaging_relations_read_by_permission on messaging_relations;
create policy messaging_relations_read_by_permission on messaging_relations as restrictive for select
  using ((select app.allowed('findOwnerOnZalo')) = 'company'
         or ((select app.allowed('findOwnerOnZalo')) = 'own'
             and (contact_id in (select app.my_owner_contacts() union select app.my_buyer_contacts())
                  or conversation_id in (select c.id from conversations c
                                          where c.contact_id in (select app.my_owner_contacts() union select app.my_buyer_contacts())))));

--    Ai đã mời, ai đã tìm: Đầu chủ chỉ mời và tìm được chủ nhà, nên cái tên nói cho Đầu khách biết khách của mình từng là chủ nhà. Vai API
--    thôi đọc hai cột ấy. Tên người mời chỉ trả cho chính người mời, và cho người được biết chuyện phía chủ nhà của cuộc; ai khác chỉ
--    thấy ngày, dù người mời là ai. Dấu quan hệ thì vẫn theo quyền tìm trên Zalo, nên Quản trị sàn không có dòng nào.
do $$
begin
  execute (select format('revoke select on messaging_relations from quy_hang_app; grant select (%s) on messaging_relations to quy_hang_app',
                         string_agg(quote_ident(a.attname), ', ' order by a.attnum))
             from pg_attribute a
            where a.attrelid = 'messaging_relations'::regclass and a.attnum > 0 and not a.attisdropped
              and a.attname not in ('invited_by', 'looked_by'));
end $$;
--    Người gọi đưa các cuộc mình đang đọc; cuộc nào không được biết thì không có dòng. Người có phạm vi toàn sàn ở cả hai quyền, tìm trên
--    Zalo và xem cuộc, thì hỏi mỗi quyền một lần, bằng một mã không có thật: chỉ phạm vi ấy mới trả «được» cho mã đó. Hỏi lại từng dòng thì
--    hai nghìn khách mất nhiều giây. Cuộc phải thuộc sàn của phiên ở cả hai nhánh.
create function app.messaging_inviters(p_talks uuid[]) returns table (conversation_id uuid, invited_by uuid)
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_me      uuid := identity.session_user_id();
  v_nobody  constant uuid := '00000000-0000-0000-0000-000000000000';
  v_finds_all boolean := app.messaging_still_allowed(v_company, v_me, v_nobody, 'findOwnerOnZalo');
  v_reads_all boolean := app.messaging_still_allowed(v_company, v_me, null, 'viewConversations', v_nobody);
begin
  return query
    select r.conversation_id, r.invited_by
      from public.messaging_relations r
      join public.conversations v on v.id = r.conversation_id and v.company_id = r.company_id
     where r.conversation_id = any (p_talks) and r.company_id = v_company and r.invited_by is not null
       and case when v_finds_all and v_reads_all then not app.messaging_contact_removed(v_company, v.contact_id)
                else (r.invited_by = v_me or v_reads_all or app.messaging_told_why(r.conversation_id))
                     and app.messaging_still_allowed(v_company, v_me, v.contact_id, 'findOwnerOnZalo') end;
end $f$;

-- 8. Dịch vụ thôi đọc phía của dòng tin: vai ấy đang đọc cả bảng, nên thu lại rồi cấp từng cột. Hai hàm của nó đọc cả dòng, viết lại đọc
--    đúng cột cần; giao tay thì thêm một lần từ chối.
create or replace function app.messaging_assign(p_conversation uuid, p_to uuid, p_seen uuid, p_request uuid) returns jsonb
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_talk    public.conversations;
  v_line    record;
  v_new     uuid;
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

  select e.id, e.kind, e.conversation_id, e.author_user_id into v_line
    from public.conversation_entries e where e.company_id = v_company and e.request_id = p_request;
  if found then
    if v_line.kind <> 'assign' or v_line.conversation_id <> v_talk.id or v_line.author_user_id is distinct from v_user then
      return '{"why": "not-allowed"}';
    end if;
    return jsonb_build_object('assignment', v_line.id);
  end if;

  if v_talk.assignment is distinct from p_seen then
    select e.author_name, e.author_user_id, e.about_name into v_line
      from public.conversation_entries e where e.id = v_talk.assignment and e.company_id = v_company;
    -- Lần giao đã tự hết (mục 5) thì không ai bấm, và không còn giao cho ai.
    return jsonb_build_object('why', 'changed', 'by', v_line.author_name,
                              'to', case when v_line.author_user_id is not null then v_line.about_name end);
  end if;
  if p_to is null and v_talk.assigned_to is null then
    return jsonb_build_object('assignment', v_talk.assignment);
  end if;
  if p_to is not null then
    -- Khách mua thì đổi người phụ trách ở Liên hệ, không giao tay. Bỏ một lần giao còn treo thì vẫn được. Vì sao thì cửa hỏi
    -- app.conversation_given(): hàm này chỉ biết là không được.
    if v_talk.contact_id is not null
       and not app.messaging_still_allowed(v_company, v_user, v_talk.contact_id, 'assignConversation', p_conversation) then
      return '{"why": "not-allowed"}';
    end if;
    select p.name into v_name from app.messaging_people(v_company) p where p.user_id = p_to and p.may_be_given;
    if not found then
      return '{"why": "not-a-member"}';
    end if;
  end if;
  select p.name into v_author from app.messaging_people(v_company) p where p.user_id = v_user;

  insert into public.conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, about_user_id, about_name,
                                           request_id)
    values (v_company, v_talk.id, 'assign', v_user, v_author, p_to, v_name, p_request)
    returning id into v_new;
  update public.conversations v
     set assigned_to = p_to, assigned_by = v_user, assigned_at = now(), assignment = v_new, assignment_seen_at = null
   where v.id = v_talk.id;
  return jsonb_build_object('assignment', v_new);
end $f$;

create or replace function app.messaging_confirm(p_conversation uuid, p_number uuid, p_request uuid) returns jsonb
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_talk    public.conversations;
  v_line    record;
  v_call    record;
begin
  if v_company is null or v_user is null or p_request is null then
    raise exception 'messaging_confirm: no person, company or request' using errcode = '42501';
  end if;
  perform 1 from public.messaging_channels c where c.company_id = v_company for update;
  select * into v_talk from public.conversations v where v.id = p_conversation and v.company_id = v_company for update;
  if not app.messaging_still_allowed(v_company, v_user, null, 'unlockConversation', p_conversation) then
    return '{"why": "not-allowed"}';
  elsif v_talk.id is null then
    return '{"why": "not-found"}';
  end if;
  select e.kind, e.conversation_id, e.author_user_id into v_line
    from public.conversation_entries e where e.company_id = v_company and e.request_id = p_request;
  if found then
    return case when v_line.kind = 'confirm' and v_line.conversation_id = v_talk.id and v_line.author_user_id = v_user
                then '{"confirmed": true}'::jsonb else '{"why": "not-allowed"}'::jsonb end;
  end if;
  select * into v_call from app.messaging_callable(p_conversation);
  if v_call.number_id is null then
    return jsonb_build_object('why', v_call.why);
  elsif v_call.number_id is distinct from p_number then
    return '{"why": "changed"}';
  end if;
  -- Như app.messaging_attach: dòng quá 30 ngày của người lạ không trở lại.
  if v_talk.contact_id is null and v_talk.saved_contact is null then
    delete from public.conversation_entries e
     where e.conversation_id = v_talk.id and e.arrived_at <= now() - interval '30 days';
  end if;
  insert into public.conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, number_id, owner_contact_id,
                                           told_apart, request_id)
    select v_company, v_talk.id, 'confirm', v_user, p.name, v_call.number_id, v_call.contact_id,
           exists (select from public.conversations j
                    where j.company_id = v_company and j.contact_id = v_call.contact_id and j.account = v_talk.account and j.id <> v_talk.id),
           p_request
      from app.messaging_people(v_company) p where p.user_id = v_user;
  update public.conversations v set contact_id = v_call.contact_id, claimed_phone = null, claimed_result = null where v.id = v_talk.id;
  update public.messaging_tasks t set contact_id = v_call.contact_id
    from public.messaging_relations m
   where m.conversation_id = v_talk.id and t.id = m.invite_task and t.contact_id is distinct from v_call.contact_id;
  return '{"confirmed": true}';
end $f$;

do $$
begin
  execute (select format('revoke select on conversation_entries from quy_hang_messaging; grant select (%s) on conversation_entries to quy_hang_messaging',
                         string_agg(quote_ident(a.attname), ', ' order by a.attnum))
             from pg_attribute a
            where a.attrelid = 'conversation_entries'::regclass and a.attnum > 0 and not a.attisdropped
              and a.attname not in ('transaction_side', 'side_set_by', 'side_set_at'));
end $$;

-- 9. Chủ và quyền gọi, như 082. Vai của dịch vụ gọi được đúng một hàm, app.messaging_told_why: có hay không, và chỉ khi có người đang hỏi.
grant create on schema app to quy_hang_identity;
do $$
declare
  f text;
  r text;
begin
  foreach f in array array[
    'app.messaging_first_side(uuid, uuid)', 'app.messaging_stands(uuid, uuid, uuid)', 'app.my_conversation_sides()', 'app.messaging_wrote(uuid)', 'app.messaging_unclear()',
    'app.messaging_set_entry_side(uuid, text)', 'app.conversation_given()', 'app.messaging_told_why(uuid)', 'app.conversation_set_aside(uuid)'] loop
    execute format('alter function %s owner to quy_hang_identity', f);
    execute format('revoke all on function %s from public', f);
    foreach r in array array['anon', 'authenticated', 'service_role'] loop
      if exists (select from pg_roles where rolname = r) then
        execute format('revoke all on function %s from %I', f, r);
      end if;
    end loop;
  end loop;
end $$;
revoke create on schema app from quy_hang_identity;
grant create on schema app to quy_hang_messaging;
alter function app.messaging_inviters(uuid[]) owner to quy_hang_messaging;
revoke create on schema app from quy_hang_messaging;
revoke all on function app.messaging_inviters(uuid[]) from public;
do $$
declare
  r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.messaging_inviters(uuid[]) from %I', r);
    end if;
  end loop;
end $$;
grant execute on function app.messaging_inviters(uuid[]) to quy_hang_app;
grant execute on function app.my_conversation_sides(), app.messaging_wrote(uuid), app.messaging_unclear(),
  app.messaging_set_entry_side(uuid, text), app.conversation_given(), app.conversation_set_aside(uuid) to quy_hang_app;
grant execute on function app.messaging_told_why(uuid) to quy_hang_messaging;
-- 082 cấp thừa: không hàm nào xoá ở bảng này, dòng của nó đi theo việc.
revoke delete on messaging_buyer_tasks from quy_hang_identity;
