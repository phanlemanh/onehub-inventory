-- 082_phia_cua_dong.sql · Mỗi dòng của một cuộc trò chuyện thuộc một phía: chủ nhà, khách mua, chưa rõ, hay chưa có phía; và ai đang phụ
-- trách một khách mua (hàng ZL-8a, hồ sơ ket-ban-va-nhan-tin-khach, quyết định 0105). Phía được ghi cùng dòng và không bao giờ tính lại:
-- căn đổi chủ, liên hệ bị gộp hay người viết đổi vai thì dòng cũ vẫn ở phía cũ. Chủ kho duyệt phạm vi ngày 24/12/2026 và kế hoạch ngày
-- 25/12/2026.
-- Tệp này đi sau 074 và 075 (dòng giao, dòng gọi xác nhận, quyền đọc cuộc của vai danh tính). Nó không thay hàm nào của hàng khác, và
-- chưa đổi việc ai đọc được dòng nào: luật đọc theo phía ở 083. Hai tệp phải lên cùng một lượt.
-- Bài đo: tests/db/khach-phia.db.test.ts, tests/db/khach-phu-trach.db.test.ts. Cùng luật, bằng mã: src/modules/messaging/entry-side.ts.

-- 1. Phía của một dòng. Hai cột sau chỉ có khi Trưởng nhóm gắn phía cho một dòng chưa rõ.
alter table conversation_entries
  add column transaction_side text not null default 'none'
    constraint conversation_entries_side check (transaction_side in ('none', 'list', 'buyer', 'unclear')),
  add column side_set_by uuid,
  add column side_set_at timestamptz,
  add constraint conversation_entries_side_set check ((side_set_by is null) = (side_set_at is null));

-- 2. Mỗi phía của một cuộc có trạng thái và tin cuối riêng, đếm từ chính các dòng của phía ấy. Không khoá ngoài tới liên hệ, như 072:
--    ai đang giữ kênh không phải chờ một liên hệ.
create table conversation_sides (
  company_id          uuid not null references companies (id),
  conversation_id     uuid not null,
  transaction_side    text not null check (transaction_side in ('none', 'list', 'buyer', 'unclear')),
  status              text not null default 'open' check (status in ('open', 'done')),
  last_in_seq         bigint,
  last_delivered_seq  bigint,
  -- Giờ của tin cuối: tin tới tính giờ tới, tin đi tính giờ viết. Không tính ghi chú, dòng giao, dòng gọi xác nhận.
  last_entry_at       timestamptz,
  constraint conversation_sides_one primary key (conversation_id, transaction_side),
  constraint conversation_sides_conversation foreign key (company_id, conversation_id)
    references conversations (company_id, id) on delete cascade
);
create index conversation_sides_company_idx on conversation_sides (company_id);

--    Việc nào tính vào phần của khách mua trong ngày. Đứng ở bảng riêng vì vai của dịch vụ đọc trọn dòng việc: ở đó không được có gì nói
--    ra ai là khách mua. handed_over: khách đã đổi tay sau khi việc được bấm, nên việc không đi nữa (AC-7).
create table messaging_buyer_tasks (
  task_id      uuid primary key references messaging_tasks (id) on delete cascade,
  company_id   uuid not null references companies (id),
  handed_over  boolean not null default false
);
create index messaging_buyer_tasks_company_idx on messaging_buyer_tasks (company_id);

alter table conversation_sides enable row level security;
alter table conversation_sides force row level security;
create policy conversation_sides_read on conversation_sides for select using (company_id = app.current_company_id());
alter table messaging_buyer_tasks enable row level security;
alter table messaging_buyer_tasks force row level security;
create policy messaging_buyer_tasks_read on messaging_buyer_tasks for select using (company_id = app.current_company_id());

-- 3. Quyền. Chưa vai nào ngoài vai danh tính chạm được hai bảng. Vai ấy đọc thêm đúng các cột mà hàm ở dưới gọi tên: không chữ nào của
--    tin, không số, không mã Zalo. «update» một cột mã chỉ để giữ khoá dòng (Postgres đòi nó cho «for update»); không hàm nào ghi cột ấy.
revoke all on conversation_sides, messaging_buyer_tasks from public;
grant select, insert, update, delete on conversation_sides, messaging_buyer_tasks to quy_hang_identity;
grant select (company_id, kind, seq, author_user_id, delivery, wrote_at, arrived_at, transaction_side), update (transaction_side)
  on conversation_entries to quy_hang_identity;
grant select (why, placed_at) on messaging_tasks to quy_hang_identity;
grant select (id, company_id), update (id) on messaging_channels to quy_hang_identity;
grant update (id) on conversations to quy_hang_identity;

-- 4. Người này, lúc này, là ai. «Đang là chủ nhà» giữ nghĩa của hàng 13a: còn đứng tên một căn chưa bị xoá khỏi sàn, kể cả căn đã bán.
--    «Từng là chủ nhà» tính cả các liên hệ đã gộp vào người này.
create function app.messaging_person_now(p_company uuid, p_contact uuid,
                                         out buyer_type boolean, out owns_now boolean, out ever_owned boolean)
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  with recursive same (id) as (
    select c.id from public.contacts c where c.id = p_contact and c.company_id = p_company
    union
    select c.id from public.contacts c join same s on c.merged_into = s.id where c.company_id = p_company
  )
  select coalesce((select c.contact_types && array['Buyer', 'Tenant'] from public.contacts c
                    where c.id = p_contact and c.company_id = p_company), false),
         exists (select from public.listing_owners o
                   join public.listings l on l.id = o.listing_id and l.company_id = o.company_id
                  where o.contact_id = p_contact and o.company_id = p_company and o.removed_at is null and l.removed_at is null),
         exists (select from public.listing_owners o where o.contact_id in (select s.id from same s) and o.company_id = p_company);
$f$;

--    Bảng phía của hợp đồng, ở một chỗ. Giao cuộc và gọi xác nhận là việc với chủ nhà, dù người ấy là ai. Người vừa mua vừa đứng tên căn
--    thì tin tới là chưa rõ, còn dòng của sàn theo vai của người viết.
--    p_arrived chưa quyết gì: chủ kho đang được hỏi có coi tin tới trước lúc người ấy được ghi làm chủ nhà là chưa rõ không. Trả lời có
--    thì thêm điều kiện ở đây.
create function app.messaging_side_of(p_kind text, p_arrived timestamptz, p_company uuid, p_contact uuid, p_author uuid) returns text
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_who   record;
  v_roles text[];
begin
  if p_kind in ('assign', 'confirm') then
    return 'list';
  elsif p_contact is null then
    return 'none';
  end if;
  select * into v_who from app.messaging_person_now(p_company, p_contact);
  if not v_who.buyer_type then
    return case when v_who.ever_owned then 'list' else 'none' end;
  elsif not v_who.owns_now then
    return 'buyer';
  elsif p_kind = 'in' then
    return 'unclear';
  end if;
  select m.roles into v_roles from public.company_members m where m.company_id = p_company and m.user_id = p_author;
  return case when v_roles <@ array['ListAgent'] and v_roles <> '{}' then 'list'
              when v_roles <@ array['BuyerAgent'] and v_roles <> '{}' then 'buyer'
              else 'unclear' end;
end $f$;

-- 5. Dòng có từ trước tệp này: xếp theo người ấy hôm nay, bằng bảng riêng của hợp đồng. Khác bảng ở trên ở một chỗ: người mua từng là chủ
--    nhà thì không ai biết dòng cũ nói về việc nào, nên chưa rõ. Dòng không ghi người viết lúc ấy mang vai gì, nên «Đầu chủ» là ai mang
--    đúng vai ấy hôm nay. Mỗi phía bắt đầu bằng trạng thái của cuộc.
update conversation_entries e
   set transaction_side = x.side
  from (select n.id,
               case when n.kind in ('assign', 'confirm') then 'list'
                    when v.contact_id is null then 'none'
                    when not p.buyer_type then case when p.ever_owned then 'list' else 'none' end
                    when not p.ever_owned then 'buyer'
                    when n.kind <> 'in' and m.roles <@ array['ListAgent'] and m.roles <> '{}' then 'list'
                    else 'unclear' end as side
          from conversation_entries n
          join conversations v on v.id = n.conversation_id
          left join lateral app.messaging_person_now(v.company_id, v.contact_id) p on true
          left join company_members m on m.company_id = n.company_id and m.user_id = n.author_user_id) x
 where x.id = e.id and x.side <> 'none';
insert into conversation_sides (company_id, conversation_id, transaction_side, status, last_in_seq, last_delivered_seq, last_entry_at)
  select e.company_id, e.conversation_id, e.transaction_side, v.status,
         max(e.seq) filter (where e.kind = 'in'),
         max(e.seq) filter (where e.kind = 'out' and e.delivery = 'delivered'),
         max(case e.kind when 'in' then e.arrived_at else e.wrote_at end) filter (where e.kind in ('in', 'out'))
    from conversation_entries e join conversations v on v.id = e.conversation_id
   group by e.company_id, e.conversation_id, e.transaction_side, v.status;

-- 6. Thứ tự khoá chung: kênh, rồi cuộc, rồi các phía theo tên. Ai cần khoá sau thì không bao giờ quay lại xin khoá trước.
--    Dòng mới: phía do máy ghi, người gọi nói gì cũng bỏ. Ghi chú không giữ kênh, và khoá ngoài chỉ được hỏi sau trigger này, nên ở đây
--    giữ cuộc trước, rồi mới đọc liên hệ ở một câu riêng: người vừa thành khách mua thì hoặc ta thấy, hoặc messaging_first_side thấy ta.
create function app.messaging_stamp_side() returns trigger
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_contact uuid;
begin
  perform 1 from public.conversations v where v.id = new.conversation_id for key share;
  select v.contact_id into v_contact from public.conversations v where v.id = new.conversation_id and v.company_id = new.company_id;
  new.transaction_side := app.messaging_side_of(new.kind, new.arrived_at, new.company_id, v_contact, new.author_user_id);
  new.side_set_by := null;
  new.side_set_at := null;
  return new;
end $f$;
create trigger messaging_stamp_side before insert on conversation_entries
  for each row execute function app.messaging_stamp_side();

--    Hàng của mỗi phía được đếm lại từ chính các dòng của nó. Phía đã xong mở lại khi có tin tới, hay một tin tới được gắn sang, mà mới
--    hơn tin cuối đã chuyển ở phía ấy. Hết dòng thì hàng của phía cũng hết. Cả cuộc bị xoá thì các phía tự đi theo, không đếm gì.
create function app.messaging_keep_sides() returns trigger
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_talk    uuid := case when tg_op = 'DELETE' then old.conversation_id else new.conversation_id end;
  v_company uuid := case when tg_op = 'DELETE' then old.company_id else new.company_id end;
  v_to      text := case when tg_op <> 'DELETE' then new.transaction_side end;
  v_from    text := case when tg_op <> 'INSERT' then old.transaction_side end;
  v_side    text;
  v_lines   record;
begin
  if tg_op = 'DELETE' and not exists (select from public.conversations v where v.id = v_talk) then
    return null;
  end if;
  for v_side in select distinct s from unnest(array[v_to, v_from]) s where s is not null order by s loop
    if v_side = v_to then
      insert into public.conversation_sides (company_id, conversation_id, transaction_side) values (v_company, v_talk, v_side)
        on conflict do nothing;
    end if;
    perform 1 from public.conversation_sides s where s.conversation_id = v_talk and s.transaction_side = v_side for update;
    -- Đọc sau khi giữ hàng của phía, ở một câu riêng: thấy mọi dòng của người vừa xong trước ta.
    select count(*) as n,
           max(e.seq) filter (where e.kind = 'in') as last_in,
           max(e.seq) filter (where e.kind = 'out' and e.delivery = 'delivered') as delivered,
           max(case e.kind when 'in' then e.arrived_at else e.wrote_at end) filter (where e.kind in ('in', 'out')) as last_at
      into v_lines
      from public.conversation_entries e where e.conversation_id = v_talk and e.transaction_side = v_side;
    if v_lines.n = 0 then
      delete from public.conversation_sides s where s.conversation_id = v_talk and s.transaction_side = v_side;
      continue;
    end if;
    update public.conversation_sides s
       set last_in_seq = v_lines.last_in, last_delivered_seq = v_lines.delivered, last_entry_at = v_lines.last_at
     where s.conversation_id = v_talk and s.transaction_side = v_side;
    if v_side = v_to and v_to is distinct from v_from and new.kind = 'in' and new.seq > coalesce(v_lines.delivered, 0) then
      update public.conversation_sides s set status = 'open' where s.conversation_id = v_talk and s.transaction_side = v_side;
    end if;
  end loop;
  return null;
end $f$;
create trigger messaging_keep_sides after insert or delete or update of delivery, transaction_side on conversation_entries
  for each row execute function app.messaging_keep_sides();

-- 7. Dòng chưa có phía được gắn đúng một lần, khi người ấy lần đầu là chủ nhà hay khách mua. Chạy cuối giao dịch, giữ kênh rồi mới giữ
--    cuộc, và chỉ đọc dòng sau khi đã giữ cả hai.
create function app.messaging_first_side(p_conversation uuid) returns void
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid;
  v_contact uuid;
begin
  select v.company_id into v_company from public.conversations v where v.id = p_conversation;
  perform 1 from public.messaging_channels c where c.company_id = v_company for update;
  perform 1 from public.conversations v where v.id = p_conversation for update;
  select v.contact_id into v_contact from public.conversations v where v.id = p_conversation;
  if v_contact is null then
    return;
  end if;
  update public.conversation_entries e set transaction_side = x.side
    from (select n.id, app.messaging_side_of(n.kind, n.arrived_at, n.company_id, v_contact, n.author_user_id) as side
            from public.conversation_entries n
           where n.conversation_id = p_conversation and n.transaction_side = 'none') x
   where x.id = e.id and x.side <> 'none';
end $f$;

--    Ba lúc một người có thể thành một bên: cuộc được gắn với một liên hệ; liên hệ đổi loại, hay nhận một liên hệ khác gộp vào; và được ghi
--    làm chủ một căn. Tạo liên hệ thì chưa có cuộc nào, và ZL-3 tạo nó trong lúc giữ cuộc của người lạ, nên không hỏi kênh ở đó. Giữ kênh
--    trước khi xem có cuộc nào không: xem trước thì một tin đang ghi dở lọt lại không có phía.
create function app.messaging_become_a_side() returns trigger
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_contact uuid;
  v_talk    uuid;
begin
  if tg_table_name = 'conversations' then
    perform app.messaging_first_side(new.id);
    return null;
  elsif tg_table_name = 'contacts' then
    v_contact := coalesce(new.merged_into, new.id);
  else
    v_contact := new.contact_id;
  end if;
  perform 1 from public.messaging_channels c where c.company_id = new.company_id for update;
  for v_talk in select v.id from public.conversations v
                 where v.company_id = new.company_id and v.contact_id = v_contact order by v.id loop
    perform app.messaging_first_side(v_talk);
  end loop;
  return null;
end $f$;
create constraint trigger messaging_first_side after update of contact_id on conversations
  deferrable initially deferred for each row when (new.contact_id is distinct from old.contact_id)
  execute function app.messaging_become_a_side();
create constraint trigger messaging_first_side after update of contact_types, merged_into on contacts
  deferrable initially deferred for each row
  when (new.contact_types is distinct from old.contact_types or new.merged_into is distinct from old.merged_into)
  execute function app.messaging_become_a_side();
create constraint trigger messaging_first_side after insert on listing_owners
  deferrable initially deferred for each row execute function app.messaging_become_a_side();

-- 8. Ai phụ trách một khách mua: câu hỏi hẹp mới chủ kho cho phép ở Hỏi-5. Người này còn làm ở sàn, mang vai Đầu khách, và là người phụ
--    trách của một liên hệ đang dùng có loại người mua hay người thuê. Khách đang đứng tên một căn thì thôi, trừ khi chính người này giữ căn
--    ấy qua một vai khác.
create function app.messaging_keeps_a_unit(p_company uuid, p_user uuid, p_contact uuid) returns boolean
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select exists (select from public.company_members m
                   join public.listings l on l.company_id = m.company_id and l.list_agent_user_id = m.user_id and l.removed_at is null
                   join public.listing_owners o on o.listing_id = l.id and o.company_id = l.company_id and o.removed_at is null
                  where m.company_id = p_company and m.user_id = p_user and m.locked_at is null and m.removed_at is null
                    and exists (select from unnest(m.roles) r where r <> 'BuyerAgent')
                    and o.contact_id = p_contact);
$f$;
create function app.messaging_buyer_in_charge(p_company uuid, p_user uuid, p_contact uuid) returns boolean
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select exists (select from public.contacts c
                   join public.company_members m on m.company_id = c.company_id and m.user_id = c.owner_member
                  where c.id = p_contact and c.company_id = p_company and c.owner_member = p_user
                    and c.removed_at is null and c.erased_at is null and c.contact_types && array['Buyer', 'Tenant']
                    and m.locked_at is null and m.removed_at is null and 'BuyerAgent' = any (m.roles))
     and (not (select n.owns_now from app.messaging_person_now(p_company, p_contact) n)
          or app.messaging_keeps_a_unit(p_company, p_user, p_contact));
$f$;
--    Các khách mua người của phiên phụ trách, cho luật theo dòng ở 083.
create function app.my_buyer_contacts() returns setof uuid
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select c.id from public.contacts c
   where c.company_id = app.current_company_id() and c.owner_member = identity.session_user_id()
     and app.messaging_buyer_in_charge(c.company_id, c.owner_member, c.id);
$f$;

-- 9. Ba câu hỏi lúc bấm. Chỉ trả lời trong phiên của một người của đúng sàn ấy: hai hàm của dịch vụ từ chối phiên ấy, nên dịch vụ không
--    dò được ai là khách mua. Ngoài phiên thì trống.
--    Phần của khách mua trong ngày: 40 lần tìm, 8 lời mời, nằm trong trần chung của sàn; lượt nào tính thì theo luật của 072.
create function app.messaging_buyer_limit(p_kind text) returns integer language sql immutable
  set search_path = pg_catalog, pg_temp
as $f$ select case p_kind when 'ask-friend' then 8 else 40 end $f$;
create function app.messaging_buyer_has_room(p_company uuid, p_kind text) returns boolean
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select case when p_company = app.current_company_id() and identity.session_user_id() is not null then
    (select count(*) < app.messaging_buyer_limit(p_kind)
       from public.messaging_tasks t join public.messaging_buyer_tasks b on b.task_id = t.id
      where t.company_id = p_company and t.kind = p_kind
        and t.placed_at >= date_trunc('day', now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh'
        and (t.state <> 'not-done' or t.why = 'refused')) end;
$f$;
--    Hỏi về liên hệ của việc, không bao giờ về liên hệ tìm ra từ một số gõ tay: câu «hết phần của khách mua» nói ra số ấy là của ai.
create function app.messaging_buyer_full(p_company uuid, p_contact uuid, p_kind text) returns boolean
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select (select n.buyer_type and not n.owns_now from app.messaging_person_now(p_company, p_contact) n)
     and not app.messaging_buyer_has_room(p_company, p_kind);
$f$;
--    Ai được nhắn trước: người giữ căn; người phụ trách khách mua; và ai tìm được trên Zalo cho cả sàn, với khách mua không đứng tên căn
--    nào. Quản trị sàn nhắn trước được không thì 083 quyết.
create function app.messaging_may_reach(p_company uuid, p_user uuid, p_contact uuid) returns boolean
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select case when p_company = app.current_company_id() and p_user = identity.session_user_id() then
    app.messaging_keeps_a_unit(p_company, p_user, p_contact)
    or app.messaging_buyer_in_charge(p_company, p_user, p_contact)
    or (exists (select from public.company_members m
                  join app.permissions p on p.role = any (m.roles) and p.action = 'findOwnerOnZalo' and p.scope = 'company'
                 where m.company_id = p_company and m.user_id = p_user and m.locked_at is null and m.removed_at is null)
        and exists (select from public.contacts c
                     where c.id = p_contact and c.company_id = p_company and c.removed_at is null and c.erased_at is null)
        and (select n.buyer_type and not n.owns_now from app.messaging_person_now(p_company, p_contact) n)) end;
$f$;

-- 10. Việc của khách mua. Ghi khi đặt việc, hay khi việc của một số gõ tay về sau được gắn với một khách mua. Đã có dòng thì để nguyên, nên
--     dấu đổi tay không bao giờ bị ghi ngược lại.
create function app.messaging_mark_buyer_task() returns trigger
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
begin
  if new.contact_id is not null
     and (select n.buyer_type and not n.owns_now from app.messaging_person_now(new.company_id, new.contact_id) n) then
    insert into public.messaging_buyer_tasks (task_id, company_id) values (new.id, new.company_id) on conflict do nothing;
  end if;
  return null;
end $f$;
create trigger messaging_mark_buyer_task after insert or update of contact_id on messaging_tasks
  for each row execute function app.messaging_mark_buyer_task();

--     Khách đổi tay bằng một lần gộp, hay vì được ghi làm chủ nhà, thì việc đang chờ của khách ấy không đi nữa, kể cả khi sau đó người bấm
--     vẫn phụ trách họ (AC-7). Các cách đổi tay khác thì hỏi lại lúc giao việc. Cả hai mã của lần gộp: hàm này có thể chạy trước
--     messaging_follow_contact, lúc việc còn mang liên hệ cũ. Giữ kênh trước khi tìm việc: đặt việc và giao việc cũng giữ kênh trước.
create function app.messaging_hand_over() returns trigger
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_contacts uuid[];
begin
  if tg_table_name = 'contacts' then
    v_contacts := array[new.id, new.merged_into];
  else
    v_contacts := array[new.contact_id];
  end if;
  perform 1 from public.messaging_channels c where c.company_id = new.company_id for update;
  update public.messaging_buyer_tasks b set handed_over = true
    from public.messaging_tasks t
   where t.id = b.task_id and t.company_id = new.company_id and t.state = 'waiting' and t.contact_id = any (v_contacts);
  return null;
end $f$;
create constraint trigger messaging_hand_over after update of merged_into on contacts
  deferrable initially deferred for each row when (new.merged_into is distinct from old.merged_into)
  execute function app.messaging_hand_over();
create constraint trigger messaging_hand_over after insert on listing_owners
  deferrable initially deferred for each row execute function app.messaging_hand_over();

-- 11. Chủ và quyền gọi, như 072 và 074. Vai API gọi được đúng một hàm: các khách mua của chính người của phiên. Vai của dịch vụ chưa gọi được
--     hàm nào ở đây; 084 cấp ba câu hỏi lúc bấm.
grant create on schema app to quy_hang_identity;
do $$
declare
  f text;
  r text;
begin
  foreach f in array array[
    'app.messaging_person_now(uuid, uuid)', 'app.messaging_side_of(text, timestamptz, uuid, uuid, uuid)', 'app.messaging_stamp_side()',
    'app.messaging_keep_sides()', 'app.messaging_first_side(uuid)', 'app.messaging_become_a_side()',
    'app.messaging_keeps_a_unit(uuid, uuid, uuid)', 'app.messaging_buyer_in_charge(uuid, uuid, uuid)', 'app.my_buyer_contacts()',
    'app.messaging_buyer_limit(text)', 'app.messaging_buyer_has_room(uuid, text)', 'app.messaging_buyer_full(uuid, uuid, text)',
    'app.messaging_may_reach(uuid, uuid, uuid)', 'app.messaging_mark_buyer_task()', 'app.messaging_hand_over()'] loop
    execute format('alter function %s owner to quy_hang_identity', f);
    execute format('revoke all on function %s from public', f);
    foreach r in array array['anon', 'authenticated', 'service_role'] loop
      if exists (select from pg_roles where rolname = r) then
        execute format('revoke all on function %s from %I', f, r);
      end if;
    end loop;
  end loop;
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on conversation_sides, messaging_buyer_tasks from %I', r);
    end if;
  end loop;
end $$;
revoke create on schema app from quy_hang_identity;
grant execute on function app.my_buyer_contacts() to quy_hang_app;
