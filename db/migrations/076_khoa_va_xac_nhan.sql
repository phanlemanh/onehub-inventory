-- 076_khoa_va_xac_nhan.sql · Vì sao một cuộc đang khoá gửi, và ai gửi được (hàng ZL-3, hồ sơ hop-thu-giao-va-quyen, quyết định
-- 0103). Mặc định là khoá. Một cuộc chỉ mở vì một trong ba lẽ, và app.messaging_judge là chỗ duy nhất nói ra lẽ ấy: người lạ không trỏ
-- vào chủ nhà nào, lần gọi xác nhận còn tính, hay lần tìm trên Zalo đã ra đúng người ở mọi bên đang đứng tên căn. Luật chép từ
-- _acceptance/hop-thu-giao-va-quyen/rang/khoa/luat.mjs. Các hàm của 073 chép nguyên thân, chỉ thêm chỗ hỏi luật và chỗ ghi điều đã
-- xảy ra. Bài đo: tests/db/giao-su-kien.db.test.ts, tests/db/giao-khoa.db.test.ts, tests/ham-thay-khong-mat-dong.test.ts.

-- 1. Cuộc rời một liên hệ lúc lần gộp còn khoá nó thì nhớ giờ của lần gộp đầu, để tạo liên hệ mới rồi tìm lại không tránh được khoá.
alter table conversations add column left_merge_at timestamptz;
create index conversation_entries_confirm_idx on conversation_entries (company_id, owner_contact_id) where kind = 'confirm';
--    Cuộc nhớ mọi liên hệ nó từng đứng hay từng được lưu thành, ở cột earlier_contact_ids của 073, để lúc một người ấy xin xoá dữ liệu thì
--    Trưởng nhóm được nhắc xoá cả liên hệ đang giữ cuộc. Luật đứng ở chính dòng cuộc, nên lối chuyển nào cũng qua: tìm trên Zalo, gộp,
--    gọi xác nhận. Người lạ chưa đứng ở ai thì tính theo liên hệ họ được lưu thành: lưu lần đầu là chưa rời đi đâu, gộp thì có.
create function app.remember_earlier_contact() returns trigger
  language plpgsql
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_id uuid;
  v_to uuid := coalesce(new.contact_id, new.saved_contact);
begin
  if v_to is null then
    return new;
  end if;
  foreach v_id in array array_remove(array[old.contact_id, old.saved_contact], null) loop
    if v_id <> v_to and not v_id = any (new.earlier_contact_ids) then
      new.earlier_contact_ids := array_append(new.earlier_contact_ids, v_id);
    end if;
  end loop;
  return new;
end $f$;
create trigger remember_earlier_contact before update of contact_id, saved_contact on conversations
  for each row when (new.contact_id is distinct from old.contact_id or new.saved_contact is distinct from old.saved_contact)
  execute function app.remember_earlier_contact();

-- 2. Năm câu hỏi hẹp vào sổ liên hệ. Chủ là vai danh tính. Câu trả lời chỉ có mã, giờ và có hay không: không số, không tên, không loại
--    liên hệ. Hỏi được cả ngoài phiên của người, vì khoá phải xét lại đúng lúc cho tin đi, mà lúc ấy là dịch vụ gọi. Vì vậy sàn
--    đi theo lời gọi: bốn hàm nhận mã sàn ở p_company và lọc theo nó ở mọi bước, hàm thứ năm lấy sàn từ dòng của cuộc. Hỏi về liên hệ của
--    sàn khác thì ra trống. Không so với sàn của phiên: lúc dịch vụ ghi tin thì không có phiên, và cái khoá sẽ tính sai.
--    Liên hệ được giữ, nay hay ở một giờ đã qua. Giờ của một lần gộp là removed_at của dòng có merged_into, như ở 074.
create function app.messaging_kept(p_company uuid, p_contact uuid, p_at timestamptz default 'infinity') returns uuid
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  with recursive up as (
    select c.id, c.merged_into, c.removed_at, 0 as depth from public.contacts c where c.id = p_contact and c.company_id = p_company
    union all
    select c.id, c.merged_into, c.removed_at, up.depth + 1 from up
      join public.contacts c on c.id = up.merged_into and c.company_id = p_company
     where up.removed_at <= p_at
  )
  select up.id from up order by up.depth desc limit 1;
$f$;

--    Các bên của một liên hệ: chính nó, và mọi liên hệ đã gộp vào nó tới giờ ấy; mỗi bên đang hay từng đứng tên căn không. Căn không rõ
--    của bên nào thì tính cho mọi bên.
create function app.messaging_sides(p_company uuid, p_contact uuid, p_at timestamptz default 'infinity')
  returns table (side uuid, joined_at timestamptz, holds_unit boolean, held_unit boolean)
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  with recursive tree as (
    select c.id, null::timestamptz as joined_at from public.contacts c where c.id = p_contact and c.company_id = p_company
    union all
    select c.id, c.removed_at from tree join public.contacts c on c.merged_into = tree.id and c.company_id = p_company
     where c.removed_at <= p_at
  ), units as materialized (
    select o.side, o.removed_at is null and l.removed_at is null as live
      from tree join public.listing_owners o on o.contact_id = tree.id and o.company_id = p_company
      join public.listings l on l.id = o.listing_id and l.company_id = o.company_id
  )
  select t.id, t.joined_at, exists (select from units u where u.live and coalesce(u.side, t.id) = t.id),
         exists (select from units u where coalesce(u.side, t.id) = t.id)
    from tree t;
$f$;

--    Các dòng số của một liên hệ đang được giữ, kể cả số đã bỏ: ghi cho ai, nói thay những bên nào, lúc nào vào sổ và lúc nào ra.
create function app.messaging_numbers(p_company uuid, p_contact uuid)
  returns table (id uuid, typed_for uuid, covers uuid[], entered_at timestamptz, gone_at timestamptz, stands boolean)
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select n.id, n.side,
         case when n.side is null then '{}'::uuid[]
              else array(select s.side from app.messaging_sides(p_company, n.side, n.entered_at) s) end,
         n.entered_at, n.gone_at, n.gone_at is null and c.removed_at is null
    from public.contact_numbers n join public.contacts c on c.id = n.contact_id
   where n.contact_id = p_contact and n.company_id = p_company;
$f$;

--    Người của cuộc này trỏ vào những liên hệ nào của sàn: bằng số đang ghi là họ khai, bằng các dòng số mà Zalo đã cho ra họ, và liên
--    hệ họ được lưu thành. Hàm tự đọc số ở dòng của cuộc, không nhận số nào từ ngoài. claimed: các dòng mang đúng số họ khai.
grant select (claimed_phone) on conversations to quy_hang_identity;
create function app.messaging_pointed(p_conversation uuid, p_numbers uuid[] default '{}')
  returns table (contact_id uuid, is_owner boolean, is_shared boolean, claimed uuid[])
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  with talk as (
    select v.company_id, v.claimed_phone, v.saved_contact from public.conversations v where v.id = p_conversation
  ), said as (
    select t.claimed_phone as phone from talk t where t.claimed_phone is not null
    union
    select n.phone from talk t join public.contact_numbers n on n.company_id = t.company_id
     where n.id = any (p_numbers) and n.phone is not null
  ), standing as materialized (
    select distinct n.phone, n.contact_id
      from talk t cross join said join public.contact_numbers n on n.phone = said.phone and n.company_id = t.company_id
      join public.contacts c on c.id = n.contact_id and c.removed_at is null
  ), pointed as (
    select s.contact_id from standing s
    union
    select c.id from talk t join public.contacts c on c.id = app.messaging_kept(t.company_id, t.saved_contact) and c.company_id = t.company_id
     where c.removed_at is null
  )
  select p.contact_id, exists (select from app.messaging_sides(o.company_id, p.contact_id) s where s.held_unit),
         exists (select from standing s group by s.phone having count(*) > 1),
         array(select n.id from talk t join public.contact_numbers n on n.phone = t.claimed_phone where n.contact_id = p.contact_id)
    from pointed p cross join talk o;
$f$;

--    Các dòng của đúng số này ở đúng liên hệ này.
create function app.contact_number_ids(p_company uuid, p_contact uuid, p_phone text) returns setof uuid
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select n.id from public.contact_numbers n where n.company_id = p_company and n.contact_id = p_contact and n.phone = p_phone;
$f$;

-- 3. Luật khoá, của vai Hộp thư. p_talk là người đang xét, p_contact là liên hệ đang được giữ mà họ được xét với.
--    Cuộc tính là bắt đầu từ lúc nào. Sau một lần sàn đổi số Zalo thì người ấy có thể đã nhắn từ trước mà ở đây không thấy.
create function app.messaging_start_of(p_conversation uuid) returns timestamptz
  language sql stable
  set search_path = pg_catalog, pg_temp
as $f$
  select case when v.last_in_seq is null then null
              when v.started_at > coalesce(c.account_changed_at, '-infinity') then coalesce(c.first_connected_at, '-infinity')
              else v.started_at end
    from public.conversations v join public.messaging_channels c on c.id = v.channel_id
   where v.id = p_conversation;
$f$;

--    Các lần gọi xác nhận ở chủ nhà này, ở mọi tài khoản.
create function app.messaging_calls(p_company uuid, p_contact uuid)
  returns table (id uuid, seq bigint, conversation_id uuid, account text, contact_id uuid, number_id uuid, called_at timestamptz,
                 told_apart boolean)
  language sql stable
  set search_path = pg_catalog, pg_temp
as $f$
  select e.id, e.seq, e.conversation_id, v.account, e.owner_contact_id, e.number_id, e.arrived_at, e.told_apart
    from public.conversation_entries e join public.conversations v on v.id = e.conversation_id
   where e.company_id = p_company and e.kind = 'confirm'
     and e.owner_contact_id in (select s.side from app.messaging_sides(p_company, p_contact) s);
$f$;

--    Trước giờ ấy người này đã đứng ở liên hệ p_there chưa: một số ở đó ra họ, một lần gọi nêu họ, hay họ đứng đó từ trước 074.
create function app.messaging_stood_there(p_talk public.conversations, p_contact uuid, p_there uuid, p_at timestamptz) returns boolean
  language sql stable
  set search_path = pg_catalog, pg_temp
as $f$
  select coalesce(app.messaging_kept((p_talk).company_id, (p_talk).stood_before, p_at) = p_there, false)
      or exists (select from public.number_lookups f join app.messaging_numbers((p_talk).company_id, p_contact) n on n.id = f.number_id
                  where f.conversation_id = (p_talk).id and greatest(f.first_at, n.entered_at) < p_at
                    -- Số không rõ của bên nào thì coi là đã ở đó: khoá nhiều hơn, không bao giờ ít hơn.
                    and coalesce(app.messaging_kept((p_talk).company_id, n.typed_for, p_at), p_there) = p_there)
      or exists (select from app.messaging_calls((p_talk).company_id, p_contact) k
                  where k.conversation_id = (p_talk).id and k.called_at < p_at
                    and app.messaging_kept((p_talk).company_id, k.contact_id, p_at) = p_there);
$f$;

--    Một lần gọi còn tính tới khi có lần gọi khác ở chủ nhà ấy, một số bị bỏ, một lần gộp thêm, hay số đã gọi không còn cũ hơn lúc cuộc
--    bắt đầu. p_leaving: liên hệ vừa bị xoá khỏi sàn, và câu hỏi là về ngay trước lúc ấy.
create function app.messaging_call_counts(p_call uuid, p_leaving boolean default false) returns boolean
  language sql stable
  set search_path = pg_catalog, pg_temp
as $f$
  select coalesce((
    select k.id = (select x.id from app.messaging_calls(v.company_id, v.contact_id) x
                    where x.account = v.account order by x.called_at desc, x.seq desc limit 1)
       and n.entered_at < app.messaging_start_of(v.id) and (n.stands or p_leaving)
       and not exists (select from app.messaging_numbers(v.company_id, v.contact_id) m where m.gone_at > k.called_at)
       and (select count(*) from app.messaging_sides(v.company_id, v.contact_id)) = (select count(*) from app.messaging_sides(v.company_id, v.contact_id, k.called_at))
      from public.conversation_entries e
      join public.conversations v on v.id = e.conversation_id
      join app.messaging_calls(v.company_id, v.contact_id) k on k.id = e.id
      join app.messaging_numbers(v.company_id, v.contact_id) n on n.id = k.number_id
     where e.id = p_call), false);
$f$;

--    Người này tới cùng một bên khác của lần gộp, hoặc có thể đã tới như thế: một số của bên ấy ra họ, hay một số đã bị bỏ trước khi số
--    này được gõ mà không ai biết là của ai. Sổ không giữ số đã bỏ (chủ kho: «Không giữ dấu»), nên chỉ nghi được chứ không nhận ra.
create function app.messaging_came_with_another(p_talk public.conversations, p_contact uuid, p_number uuid, p_side uuid) returns boolean
  language sql stable
  set search_path = pg_catalog, pg_temp
as $f$
  select (coalesce(app.messaging_kept((p_talk).company_id, (p_talk).stood_before) = p_contact, false)
          and not exists (select from public.number_lookups f
                           where f.conversation_id = (p_talk).id and f.first_at = '-infinity'))
      or exists (
        select from app.messaging_numbers((p_talk).company_id, p_contact) n join app.messaging_numbers((p_talk).company_id, p_contact) m
                      on cardinality(m.covers) < 2 and p_side <> all (m.covers)
         where n.id = p_number
           and (exists (select from public.number_lookups f where f.number_id = m.id and f.conversation_id = (p_talk).id)
                or (m.gone_at <= n.entered_at
                    and not exists (select from public.number_lookups f where f.number_id = m.id and f.conversation_id is not null))));
$f$;

--    Bị gạt ra: lần gọi gần nhất có liên quan tới người này ở chủ nhà ấy lại nêu một người khác. Đi theo người ấy, tới khi một lần gọi
--    sau nêu chính họ.
create function app.messaging_set_aside(p_talk public.conversations, p_contact uuid) returns boolean
  language sql stable
  set search_path = pg_catalog, pg_temp
as $f$
  select coalesce((
    select k.conversation_id <> (p_talk).id from app.messaging_calls((p_talk).company_id, p_contact) k
     where k.account = (p_talk).account
       and (k.conversation_id = (p_talk).id
            or (k.told_apart and app.messaging_stood_there(p_talk, p_contact, app.messaging_kept((p_talk).company_id, k.contact_id, k.called_at), k.called_at)))
     order by k.called_at desc, k.seq desc limit 1), false);
$f$;

--    Những bên mà một lần tìm đã chứng minh được người này là của bên ấy. Mỗi dòng trong «where» là một lẽ để không tính.
create function app.messaging_proven_sides(p_talk public.conversations, p_leaving boolean default false,
                                           p_typed_before timestamptz default 'infinity') returns setof uuid
  language plpgsql stable
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_here      uuid := (p_talk).contact_id;
  v_changed   timestamptz;
  v_elsewhere record;
begin
  if app.messaging_set_aside(p_talk, v_here) then
    return;
  end if;
  select coalesce(c.account_changed_at, '-infinity') into v_changed from public.messaging_channels c where c.id = (p_talk).channel_id;
  -- Một lần gọi ở tài khoản khác đã phân biệt hai người: không ai của hôm nay nhận ra được, trừ đúng số đã gọi khi lần ấy còn tính.
  select k.number_id, app.messaging_call_counts(k.id, p_leaving) as counts into v_elsewhere
    from app.messaging_calls((p_talk).company_id, v_here) k
   where k.told_apart and k.account <> (p_talk).account
   order by k.called_at desc, k.seq desc limit 1;
  return query
    select distinct x.side
      from public.number_lookups f
      join app.messaging_numbers((p_talk).company_id, v_here) n on n.id = f.number_id and (n.stands or p_leaving)
     cross join lateral (select greatest(f.first_at, n.entered_at) as at) w
     cross join lateral (select (p_talk).last_in_seq is not null and (p_talk).started_at < w.at as before) wrote
     cross join lateral unnest(n.covers) x (side)
     where f.conversation_id = (p_talk).id and n.entered_at < p_typed_before
       -- Số ghi khi liên hệ đã nhận một lần gộp nói thay cho mọi bên, nên chỉ tính cho người không thể là của bên kia.
       and (cardinality(n.covers) = 1
            or not (wrote.before or w.at > v_changed or app.messaging_came_with_another(p_talk, v_here, n.id, x.side)))
       and ((p_talk).left_merge_at is null or n.entered_at < (p_talk).left_merge_at)
       -- Đã nhắn từ trước, mà lúc ấy một người khác đã đứng ở chủ nhà này.
       and not (wrote.before and exists (
             select from public.conversations j
              where j.company_id = (p_talk).company_id and j.contact_id = v_here and j.account = (p_talk).account and j.id <> (p_talk).id
                and app.messaging_stood_there(j, v_here, app.messaging_kept((p_talk).company_id, n.typed_for, w.at), w.at)))
       and (v_elsewhere.number_id is null or (v_elsewhere.number_id = n.id and v_elsewhere.counts));
end $f$;

--    Mọi bên phải chứng minh đều đã có: bên đang đứng tên căn; không bên nào đang đứng thì những bên từng đứng; chưa bên nào từng
--    đứng thì một bên là đủ.
create function app.messaging_asked_sides(p_company uuid, p_contact uuid) returns uuid[]
  language sql stable
  set search_path = pg_catalog, pg_temp
as $f$
  select coalesce(array_agg(s.side) filter (where s.holds_unit), array_agg(s.side) filter (where s.held_unit), '{}')
    from app.messaging_sides(p_company, p_contact) s;
$f$;
create function app.messaging_is_proven(p_talk public.conversations, p_leaving boolean default false,
                                        p_typed_before timestamptz default 'infinity') returns boolean
  language sql stable
  set search_path = pg_catalog, pg_temp
as $f$
  select case when cardinality(a.sides) > 0 then a.sides <@ p.sides else cardinality(p.sides) > 0 end
    from (select app.messaging_asked_sides((p_talk).company_id, (p_talk).contact_id) as sides) a,
         (select array(select app.messaging_proven_sides(p_talk, p_leaving, p_typed_before)) as sides) p;
$f$;

--    Lần gần nhất tìm số này trên tài khoản của cuộc: ra cuộc nào (trống: không ai), lúc nào.
create function app.messaging_last_lookup(p_number uuid, p_account text) returns table (conversation_id uuid, last_at timestamptz)
  language sql stable
  set search_path = pg_catalog, pg_temp
as $f$
  select f.conversation_id, f.last_at from public.number_lookups f
   where f.number_id = p_number and f.account = p_account order by f.last_at desc limit 1;
$f$;

--    Những số còn phải tìm. Số mang từ một bên không đứng tên căn sang chỉ được mời tìm khi người lạ khai chính nó.
create function app.messaging_numbers_to_find(p_talk public.conversations, p_contact uuid)
  returns table (number_id uuid, entered_at timestamptz)
  language sql stable
  set search_path = pg_catalog, pg_temp
as $f$
  select n.id, n.entered_at
    from app.messaging_numbers((p_talk).company_id, p_contact) n
   cross join lateral (select app.messaging_asked_sides((p_talk).company_id, p_contact) as sides) asked
    left join lateral app.messaging_last_lookup(n.id, (p_talk).account) l on true
   where n.stands
     and (cardinality(asked.sides) = 0 or n.covers && asked.sides
          or ((p_talk).contact_id is distinct from p_contact and n.id in (select app.contact_number_ids((p_talk).company_id, p_contact, (p_talk).claimed_phone))))
     and (l.last_at is null or l.last_at < (p_talk).phone_changed_at);
$f$;

--    Luật. ground: lẽ để mở, trống là khoá. why: câu đứng ở chỗ nút gửi, dòng khớp đầu tiên, không quyết điều gì. about: chủ nhà mà cái
--    khoá nói về. ground không hỏi người ấy đã nhắn chưa: messaging_refusal hỏi trước, và hàng ZL-5 hỏi câu này cho tin đầu tiên.
create function app.messaging_judge(p_conversation uuid, out ground text, out why text, out about uuid)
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

  if v_talk.last_in_seq is null then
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
create function app.messaging_ground(p_conversation uuid) returns text
  language sql stable
  set search_path = pg_catalog, pg_temp
as $f$ select j.ground from app.messaging_judge(p_conversation) j $f$;

--    Số chắc là của chủ nhà ấy chứ không phải của người đang nhắn: đang đứng trong sổ, của một bên đang đứng tên căn, và vào sổ từ trước
--    lúc cuộc bắt đầu.
create function app.messaging_sure_numbers(p_conversation uuid) returns setof uuid
  language sql stable rows 3
  set search_path = pg_catalog, pg_temp
as $f$
  select n.id
    from public.conversations v
   cross join lateral app.messaging_judge(v.id) j
   cross join lateral app.messaging_numbers(v.company_id, j.about) n
   where v.id = p_conversation and n.stands and n.entered_at < app.messaging_start_of(v.id)
     and exists (select from app.messaging_sides(v.company_id, j.about) s
                  where s.holds_unit and s.side = any (n.covers)
                    and (cardinality(n.covers) = 1 or not app.messaging_came_with_another(v, j.about, n.id, s.side)))
   order by n.entered_at, n.id;
$f$;

--    Số mà Trưởng nhóm gọi được để mở cuộc này; không dòng nào là không gọi được. Nút, hộp và lần bấm cùng hỏi hàm này.
create function app.messaging_callable(p_conversation uuid, out contact_id uuid, out number_id uuid, out why text)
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

--    Cái khoá, cho màn và cho lần bấm: câu nào, số nào phải tìm trước, gọi thì mở được không. Trống đúng khi cuộc đang mở.
create function app.messaging_lock(p_conversation uuid) returns jsonb
  language sql stable
  set search_path = pg_catalog, pg_temp
as $f$
  select jsonb_build_object(
           'why', j.why,
           'number', case when j.why not in ('never-wrote', 'old-account', 'claimed-two')
                          then (select n.number_id from app.messaging_numbers_to_find(v, j.about) n order by n.entered_at, n.number_id limit 1) end,
           'call', (select c.number_id is not null from app.messaging_callable(v.id) c))
    from public.conversations v cross join lateral app.messaging_judge(v.id) j
   where v.id = p_conversation and j.ground is null;
$f$;

--    Cuộc này đang khoá vì một lần gộp không: ghi lên cuộc lúc liên hệ của nó bị xoá khỏi sàn.
create function app.messaging_merge_locked(p_talk public.conversations) returns boolean
  language sql stable
  set search_path = pg_catalog, pg_temp
as $f$
  select (p_talk).last_in_seq is not null and (select count(*) > 1 from app.messaging_sides((p_talk).company_id, (p_talk).contact_id))
     and not exists (select from app.messaging_calls((p_talk).company_id, (p_talk).contact_id) k
                      where k.conversation_id = (p_talk).id and app.messaging_call_counts(k.id, true))
     and not app.messaging_is_proven(p_talk, true);
$f$;
--    Đang mở nhờ một số được ghi sau khi người này có thể đã nhắn: nhắc người đọc một lần, tới tin đầu tiên gửi đi sau lần tìm ấy.
create function app.messaging_reminder(p_conversation uuid) returns boolean
  language sql stable
  set search_path = pg_catalog, pg_temp
as $f$
  select coalesce((
    select app.messaging_ground(v.id) = 'lookup' and not app.messaging_is_proven(v, false, app.messaging_start_of(v.id))
       and not exists (select from public.conversation_entries e
                        where e.conversation_id = v.id and e.kind = 'out' and e.delivery <> 'not-sent'
                          and e.arrived_at > (select max(f.last_at) from public.number_lookups f where f.conversation_id = v.id))
      from public.conversations v where v.id = p_conversation and v.last_in_seq is not null), false);
$f$;

-- 4. Ghi điều một lần tìm cho biết, hỏi sau khi đã thử gắn: một dòng cho mỗi dòng số mang số ấy, dù ra ai và dù người ấy đang đứng ở
--    liên hệ khác. p_user trống: không ai dùng số này. p_contact trống: số vừa gõ, hay Zalo tự cho ra, không thuộc đúng một chủ nhà;
--    khi ấy ghi ở mọi liên hệ đang có số ấy, để số nằm ở hai liên hệ thì cuộc của người ấy khoá. Muốn biết những liên hệ nào thì coi số
--    ấy như người này khai rồi hỏi theo mã cuộc; không thuộc chủ nhà nào thì trả lại như cũ, số không được giữ. Không ra ai mà cũng không
--    rõ của ai thì không ghi: số ấy vẫn còn phải tìm từ đúng liên hệ. Đọc muộn thì không đổi giờ nào sai.
create function app.messaging_note_lookup_of(p_channel uuid, p_account text, p_contact uuid, p_phone text, p_user text,
                                             p_looked_at timestamptz) returns void language plpgsql
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := (select c.company_id from public.messaging_channels c where c.id = p_channel);
  v_talk    public.conversations;
  v_lines   uuid[] := '{}';
  v_owns    boolean := false;
begin
  update public.conversations v
     set claimed_result = case when p_user is null then 'nobody' when v.zalo_user = p_user then 'found' else 'someone-else' end
   where v.channel_id = p_channel and v.account = p_account and v.claimed_phone = p_phone;
  if p_user is not null then
    select * into v_talk from public.conversations v
     where v.channel_id = p_channel and v.account = p_account and v.zalo_user = p_user;
    if not found then
      return;
    end if;
  end if;
  if p_contact is not null then
    v_lines := array(select app.contact_number_ids(v_company, p_contact, p_phone));
    v_owns := true;
  elsif v_talk.id is not null then
    update public.conversations v set claimed_phone = p_phone where v.id = v_talk.id;
    select coalesce(array_agg(x.id), '{}'), coalesce(bool_or(p.is_owner), false) into v_lines, v_owns
      from app.messaging_pointed(v_talk.id) p cross join lateral unnest(p.claimed) x (id);
    update public.conversations v set claimed_phone = v_talk.claimed_phone where v.id = v_talk.id;
  end if;
  insert into public.number_lookups as f (company_id, number_id, account, conversation_id, first_at, last_at)
    select v_company, x.id, p_account, v_talk.id, p_looked_at, p_looked_at from unnest(v_lines) x (id)
  on conflict on constraint number_lookups_one_answer do update
    set first_at = least(f.first_at, excluded.first_at), last_at = greatest(f.last_at, excluded.last_at);
  -- Chưa gắn được vào ai mà số là của một chủ nhà: giữ như điều họ tự khai, tới khi có người gọi hỏi.
  if cardinality(v_lines) > 0 and v_owns and v_talk.id is not null and v_talk.contact_id is null and v_talk.claimed_phone is null then
    update public.conversations v set claimed_phone = p_phone, claimed_result = 'found' where v.id = v_talk.id;
  end if;
end $f$;

--    Số phải tìm từ một cuộc: số mà cái khoá đòi; cuộc của người lạ đang mở thì đúng số họ khai, nếu nó đã có trong sổ mà chưa ai tìm.
create function app.messaging_to_find(p_conversation uuid, out contact_id uuid, out number_id uuid)
  language plpgsql stable
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_talk  public.conversations;
  v_judge record;
begin
  select * into v_talk from public.conversations v where v.id = p_conversation;
  select * into v_judge from app.messaging_judge(p_conversation);
  if v_judge.ground is null then
    contact_id := v_judge.about;
    number_id := (app.messaging_lock(p_conversation) ->> 'number')::uuid;
  elsif v_judge.ground = 'stranger' and v_talk.claimed_phone is not null then
    select p.contact_id, n.number_id into contact_id, number_id
      from app.messaging_pointed(v_talk.id) p cross join lateral app.messaging_numbers_to_find(v_talk, p.contact_id) n
     where n.number_id = any (p.claimed) limit 1;
  end if;
end $f$;

-- 5. Quyền. Số vừa gõ mà trong sổ chỉ là của khách mua thì từ chối lúc bấm, với người chỉ tìm được nhờ quyền trên cả sàn. Chuyên viên
--    nguồn thì vẫn tìm được và chỉ biết điều Zalo trả lời (ZL-4, AC-7); người có cả hai vai không bao giờ có ít hơn một vai. Hàm này
--    không cấp cho ai: câu hỏi đi qua app.messaging_still_allowed.
create function app.messaging_number_withheld(p_company uuid, p_user uuid, p_action text, p_phone text) returns boolean
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select p_action = 'findOwnerOnZalo' and p_phone is not null
     and coalesce((select bool_or(app.messaging_only_buys(p_company, n.contact_id))
                          and not bool_or(exists (select from public.listing_owners o
                                                   where o.contact_id = n.contact_id and o.company_id = p_company))
                     from public.contact_numbers n
                     join public.contacts c on c.id = n.contact_id and c.removed_at is null
                    where n.company_id = p_company and n.phone = p_phone), false)
     and not exists (select from public.company_members m
                       join app.permissions p on p.role = any (m.roles) and p.action = p_action and p.scope = 'own'
                      where m.company_id = p_company and m.user_id = p_user and m.locked_at is null and m.removed_at is null);
$f$;
--    Câu hỏi về một người chỉ còn được trả lời trong phiên của chính người ấy. Lúc cho việc đi, phần nối Zalo hỏi theo mã của việc.
drop function app.messaging_still_allowed(uuid, uuid, uuid, text, uuid);
create function app.messaging_still_allowed(p_company uuid, p_user uuid, p_contact uuid, p_action text,
                                            p_conversation uuid default null, p_phone text default null) returns boolean
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
  select app.messaging_right_holds(p_company, p_user, p_contact, p_action, p_conversation)
     and coalesce(identity.session_user_id() = p_user, false)
     and (p_contact is null or p_action not in ('findOwnerOnZalo', 'sendFriendInvitation')
          or not app.messaging_only_buys(p_company, p_contact))
     and (p_contact is not null or not app.messaging_number_withheld(p_company, p_user, p_action, p_phone));
$f$;
insert into app.permissions (action, role, scope) values
  ('saveSenderAsContact', 'ListAgent', 'own'),
  ('saveSenderAsContact', 'TeamLead', 'company'),
  ('unlockConversation', 'TeamLead', 'company');

-- 6. Các hàm của 073, chép nguyên thân, chỉ thêm dòng.
--    Lúc bấm hỏi về người bấm; lúc cho đi hỏi theo mã việc. Người lạ gửi được khi cuộc đang mở. Sau cùng là cái khoá.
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

create or replace function app.messaging_attach(p_channel uuid, p_account text, p_user text, p_contact uuid,
                                     p_moves boolean default false) returns boolean
  language plpgsql
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_stranger uuid;
begin
  -- Đã nhắn mà chưa đứng ở liên hệ này, còn liên hệ này đã có người Zalo khác trên cùng tài khoản: không gắn, chờ có người gọi hỏi.
  if exists (select from public.conversations v
              where v.channel_id = p_channel and v.account = p_account and v.zalo_user = p_user
                and v.last_in_seq is not null and v.contact_id is distinct from p_contact)
     and exists (select from public.conversations j
                  where j.channel_id = p_channel and j.account = p_account and j.contact_id = p_contact and j.zalo_user <> p_user) then
    return false;
  end if;
  -- Dòng quá 30 ngày của người lạ không ai đọc được nữa: gắn họ không đem nó trở lại, kể cả khi lượt dọn chưa tới.
  select v.id into v_stranger from public.conversations v
   where v.channel_id = p_channel and v.account = p_account and v.zalo_user = p_user
     and v.contact_id is null and v.saved_contact is null for update;
  delete from public.conversation_entries e
   where e.conversation_id = v_stranger and e.arrived_at <= now() - interval '30 days';
  insert into public.conversations as v (company_id, channel_id, account, zalo_user, contact_id)
    select c.company_id, c.id, p_account, p_user, p_contact from public.messaging_channels c where c.id = p_channel
  on conflict (channel_id, account, zalo_user) do update set contact_id = p_contact, phone_changed_at = null,
      earlier_contact_ids = case when v.contact_id is null or v.contact_id = p_contact then v.earlier_contact_ids
                                 else array_append(array_remove(v.earlier_contact_ids, v.contact_id), v.contact_id) end
    where v.contact_id is null or v.contact_id = p_contact
       or (p_moves and app.messaging_contact_removed(v.company_id, v.contact_id))
  ;
  if not found then
    return false;
  end if;
  -- Lời mời gần nhất đi cùng cuộc, để người giữ căn mới đọc được kết cục của nó.
  update public.messaging_tasks t set contact_id = p_contact
    from public.messaging_relations r join public.conversations v on v.id = r.conversation_id
   where v.channel_id = p_channel and v.account = p_account and v.zalo_user = p_user
     and t.id = r.invite_task and t.contact_id is distinct from p_contact;
  perform app.messaging_count_held(p_channel);
  return true;
end $f$;

create or replace function app.messaging_take_result(p_run uuid, p_result jsonb) returns void language plpgsql
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_task    public.messaging_tasks;
  v_outcome text := p_result ->> 'outcome';
  v_contact uuid;
begin
  select * into v_task from public.messaging_tasks t
   where t.id = (p_result ->> 'taskId')::uuid and t.run = p_run and t.state in ('granted', 'unclear') for update;
  if not found or (v_outcome = 'done' and v_task.kind is distinct from p_result ->> 'kind') then
    return;
  end if;
  if v_outcome <> 'done' then
    perform app.messaging_end_task(v_task.id, v_outcome, p_result ->> 'why', now(), (p_result ->> 'code')::integer);
    return;
  end if;
  perform app.messaging_end_task(v_task.id, 'done', null, now(), null, p_result ->> 'messageRef');

  if v_task.kind = 'ask-friend' then
    update public.messaging_tasks t set now_state = p_result ->> 'now' where t.id = v_task.id;
  elsif v_task.kind = 'read-profile' then
    -- Số đọc được chỉ dùng để hỏi, không ghi ở đâu. Người đã gắn thì thôi.
    v_contact := app.messaging_contact_for_phone(v_task.company_id, p_result ->> 'phone');
    if v_contact is not null and exists (
         select from public.conversations v
          where v.channel_id = v_task.channel_id and v.account = v_task.account and v.zalo_user = v_task.zalo_user
            and v.contact_id is null) then
      perform app.messaging_attach(v_task.channel_id, v_task.account, v_task.zalo_user, v_contact);
    end if;
    if p_result ->> 'phone' is not null then
      perform app.messaging_note_lookup_of(v_task.channel_id, v_task.account, v_contact, p_result ->> 'phone', v_task.zalo_user, now());
    end if;
  elsif v_task.kind = 'find-user' then
    update public.messaging_tasks t
       set found = (p_result ->> 'found')::boolean, zalo_user = p_result ->> 'user', relation = p_result ->> 'relation',
           why = case when not (p_result ->> 'found')::boolean then 'not-found' end,
           found_name = case when t.card then nullif(left(p_result ->> 'name', 200), '') end,
           found_avatar = case when t.card then p_result ->> 'avatarUrl' end
     where t.id = v_task.id;
    if (p_result ->> 'found')::boolean then
      v_contact := app.messaging_contact_for_phone(v_task.company_id, v_task.phone, v_task.contact_id);
      if v_contact is not null then
        if not app.messaging_attach(v_task.channel_id, v_task.account, p_result ->> 'user', v_contact, true) then
          -- Người ấy không đứng ở, cũng không được lưu thành, một liên hệ khác còn dùng: không gắn được chỉ vì chủ nhà đã có người Zalo
          -- khác, nên màn nói phải gọi, không khuyên gộp (AC-7). Lưu thành liên hệ vừa gộp vào chính chủ nhà này cũng vậy. Số vừa gõ
          -- chưa lưu cho ai thì giữ như 073: không nói gì về người ấy.
          update public.messaging_tasks t
             set why = case when v_task.contact_id is not null and not exists (
                                   select from public.conversations v, unnest(array[v.contact_id, v.saved_contact]) as other
                                    where v.channel_id = v_task.channel_id and v.account = v_task.account
                                      and v.zalo_user = p_result ->> 'user' and other <> v_contact
                                      and not app.messaging_contact_removed(v.company_id, other))
                            then 'held' else 'attached' end
           where t.id = v_task.id;
        end if;
      elsif v_task.contact_id is not null then
        -- Số thôi là của liên hệ ấy trong lúc tìm: không gắn vào ai, và không nói là đã thấy.
        update public.messaging_tasks t set state = 'unclear', found = null, zalo_user = null where t.id = v_task.id;
      end if;
    end if;
    perform app.messaging_note_lookup_of(
      v_task.channel_id, v_task.account, coalesce(v_task.contact_id, app.messaging_contact_for_phone(v_task.company_id, v_task.phone)),
      v_task.phone, case when (p_result ->> 'found')::boolean then p_result ->> 'user' end, now());
  end if;
end $f$;

create or replace function app.messaging_link_found(p_task uuid, p_contact uuid) returns text
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_task    public.messaging_tasks;
begin
  if v_company is null or v_user is null
     or not app.messaging_still_allowed(v_company, v_user, p_contact, app.messaging_task_action('find-user')) then
    return 'not-found';
  end if;
  perform 1 from public.messaging_channels c where c.company_id = v_company for update;
  select * into v_task from public.messaging_tasks t
   where t.id = p_task and t.company_id = v_company and t.requested_by = v_user and t.kind = 'find-user'
     and t.state = 'done' and t.found is not null and t.ended_at > now() - interval '15 minutes';
  if not found or not coalesce(v_task.phone = any (app.contact_phones(p_contact)), false) then
    return 'not-found';
  end if;
  if not v_task.found then
    update public.messaging_tasks t set contact_id = p_contact where t.id = v_task.id;
    perform app.messaging_note_lookup(v_task.id);
    perform app.messaging_note_lookup_of(v_task.channel_id, v_task.account, p_contact, v_task.phone, null, v_task.ended_at);
    return 'missed';
  elsif not app.messaging_attach(v_task.channel_id, v_task.account, v_task.zalo_user, p_contact, true) then
    update public.messaging_tasks t
       set contact_id = p_contact,
           why = case when not exists (
                             select from public.conversations v, unnest(array[v.contact_id, v.saved_contact]) as other
                              where v.channel_id = v_task.channel_id and v.account = v_task.account
                                and v.zalo_user = v_task.zalo_user and other <> p_contact
                                and not app.messaging_contact_removed(v.company_id, other))
                      then 'held' else 'attached' end
     where t.id = v_task.id;
    perform app.messaging_note_lookup(v_task.id);
    perform app.messaging_note_lookup_of(v_task.channel_id, v_task.account, p_contact, v_task.phone, v_task.zalo_user, v_task.ended_at);
    return 'attached';
  end if;
  update public.messaging_tasks t set contact_id = p_contact, why = null where t.id = v_task.id;
  perform app.messaging_note_lookup(v_task.id);
  perform app.messaging_note_lookup_of(v_task.channel_id, v_task.account, p_contact, v_task.phone, v_task.zalo_user, v_task.ended_at);
  return 'linked';
end $f$;

create or replace function app.messaging_place_task(p jsonb) returns jsonb
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_kind    text := p ->> 'kind';
  v_request uuid := (p ->> 'requestId')::uuid;
  v_contact uuid := (p ->> 'contactId')::uuid;
  v_channel public.messaging_channels;
  v_talk    public.conversations;
  v_task    public.messaging_tasks;
  v_entry   uuid;
  v_why     text;
  v_number  uuid;
begin
  if v_company is null or v_user is null then
    raise exception 'messaging_place_task: no person and company' using errcode = '42501';
  end if;
  if v_request is null or v_kind is null or v_kind not in ('send-text', 'find-user', 'ask-friend')
     or (v_kind = 'ask-friend' and p ->> 'greeting' is null) then
    raise exception 'messaging_place_task: not a task' using errcode = '22023';
  end if;
  select * into v_channel from public.messaging_channels c where c.company_id = v_company for update;

  select * into v_task from public.messaging_tasks t where t.company_id = v_company and t.request_id = v_request;
  if found then
    if v_task.requested_by <> v_user or v_task.kind <> v_kind then
      return '{"why": "not-allowed"}';
    end if;
    return jsonb_strip_nulls(jsonb_build_object('taskId', v_task.id, 'entryId', v_task.entry_id));
  end if;
  if v_channel.id is not null then
    perform app.messaging_tidy(v_company);
    update public.messaging_channels c set asked_at = now() where c.id = v_channel.id;
  end if;

  -- Tìm từ một cuộc: liên hệ và số lấy từ cái khoá hay từ điều họ khai, không lấy từ người gọi. Chữ số chỉ ai đọc được số của
  -- liên hệ ấy mới có.
  if v_kind = 'find-user' and p ->> 'conversationId' is not null then
    if not app.messaging_still_allowed(v_company, v_user, null, 'viewConversations', (p ->> 'conversationId')::uuid) then
      return '{"why": "not-allowed"}';
    end if;
    select f.contact_id, f.number_id into v_contact, v_number
      from public.conversations v cross join lateral app.messaging_to_find(v.id) f
     where v.id = (p ->> 'conversationId')::uuid and v.company_id = v_company;
    if v_number is null then
      return '{"why": "nothing-to-look-up"}';
    end if;
    p := p || jsonb_build_object('phone', (select x from unnest(app.contact_phones(v_contact)) x
                                            where v_number in (select app.contact_number_ids(v_company, v_contact, x)) limit 1));
  end if;
  if v_kind in ('send-text', 'ask-friend') then
    select * into v_talk from public.conversations v
     where v.id = (p ->> 'conversationId')::uuid and v.company_id = v_company for update;
    v_contact := v_talk.contact_id;
  elsif v_contact is not null and not coalesce((p ->> 'phone') = any (app.contact_phones(v_contact)), false) then
    return '{"why": "not-allowed"}';
  end if;
  v_channel.company_id := v_company;
  v_why := app.messaging_refusal(v_channel, v_user, v_kind, v_contact, p ->> 'phone', v_talk.id);
  if v_why is not null then
    return jsonb_build_object('why', v_why);
  end if;

  v_task.state := 'waiting';
  if v_channel.id is null or not app.messaging_ready(v_channel) or not v_kind = any (v_channel.can) then
    v_task.state := 'not-done';
    -- Nối vẫn tốt mà bản dịch vụ đang chạy chưa biết làm loại việc này: khác với mất kết nối.
    v_task.why := case when app.messaging_ready(v_channel) then 'unsupported' else 'offline' end;
    v_task.ended_at := now();
  elsif v_kind <> 'send-text' and not app.messaging_day_has_room(v_company, v_kind) then
    return '{"why": "day-full"}';
  end if;

  if v_kind = 'send-text' then
    insert into public.conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, delivery, why,
                                             request_id)
      values (v_company, v_talk.id, 'out', v_user, p ->> 'author', p ->> 'text',
              case v_task.state when 'waiting' then 'sending' else 'not-sent' end, v_task.why, v_request)
      returning id into v_entry;
    update public.conversations v set last_entry_at = now() where v.id = v_talk.id;
  end if;
  insert into public.messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, contact_id, phone,
                                      zalo_user, card, greeting, entry_id, state, why, ended_at)
    values (v_company, v_channel.id, v_channel.account, v_kind, v_user, v_request, v_contact,
            case v_kind when 'find-user' then p ->> 'phone' end, v_talk.zalo_user,
            v_kind = 'find-user' and coalesce((p ->> 'card')::boolean, false),
            case v_kind when 'ask-friend' then p ->> 'greeting' end, v_entry,
            v_task.state, v_task.why, v_task.ended_at)
    returning id into v_task.id;
  if v_kind = 'ask-friend' and v_task.state = 'waiting' then
    -- Dấu ghi ngay lúc bấm, cùng giao dịch với việc. «Đang chờ» Zalo báo từ trước mà nay thôi tính thì ghi lại là «không rõ», để
    -- lúc cho đi không bị chính nó chặn.
    insert into public.messaging_relations as r (company_id, conversation_id, invited_at, invited_by, invite_task)
      values (v_company, v_talk.id, now(), v_user, v_task.id)
    on conflict (conversation_id) do update
      set invited_at = excluded.invited_at, invited_by = excluded.invited_by, invite_task = excluded.invite_task,
          confirmed_at = null, relation = case when r.relation = 'asked' then 'unknown' else r.relation end;
  end if;
  return jsonb_strip_nulls(jsonb_build_object('taskId', v_task.id, 'entryId', v_entry));
end $f$;

--     Gộp hai liên hệ đang giao cho hai người: lần giao mới hơn áp cho mọi cuộc đang giao của liên hệ được giữ, mỗi cuộc một dòng của
--     chính nó, chép người giao và người được giao. Dòng giao của người lạ có thể đã bị dọn sau 30 ngày: khi ấy lấy tên từ danh sách thành
--     viên; người đã bị khoá hay gỡ thì không có tên ở đó, lần giao vẫn chuyển, chỉ không ghi dòng.
create function app.messaging_one_assignment(p_company uuid, p_contact uuid) returns void language plpgsql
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
   order by v.assigned_at desc, v.id limit 1;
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
create or replace function app.messaging_follow_contact() returns trigger
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_channel uuid;
  v_removed boolean := new.removed_at is not null and old.removed_at is null;
  r         record;
begin
  -- Đọc trước khi giữ khoá: thêm số hay thêm một liên hệ thì không ai phải chờ kênh.
  if new.erased_at is not distinct from old.erased_at and new.merged_into is not distinct from old.merged_into
     and not v_removed and string_to_array(old.phones, ', ') <@ string_to_array(new.phones, ', ') then
    return null;
  end if;
  select c.id into v_channel from public.messaging_channels c where c.company_id = new.company_id for update;
  if v_channel is null then
    return null;
  end if;
  -- Dòng ghi theo liên hệ mất ở cả ba ca. Dòng của một người thì theo cuộc trò chuyện của họ.
  delete from public.messaging_relations m where m.company_id = new.company_id and m.contact_id = new.id;
  if new.erased_at is distinct from old.erased_at then
    delete from public.messaging_tasks t
     where t.company_id = new.company_id
       and (t.contact_id = new.id or t.phone = any (string_to_array(old.phones, ', '))
            or t.zalo_user in (select v.zalo_user from public.conversations v
                                where v.company_id = new.company_id and v.contact_id = new.id));
    -- Dòng «đang gắn với một liên hệ khác» không ghi là gắn với ai, mà giữ điều Zalo báo về người ấy. Người vừa xoá có thể là
    -- người ấy, nên mọi dòng như vậy của sàn mất theo: chủ nhà ấy về «chưa tìm», ai cần thì tìm lại. Người chưa từng có trên
    -- Zalo thì không đụng tới.
    delete from public.messaging_relations m
     where m.company_id = new.company_id and m.result = 'attached'
       and exists (select from public.conversations v where v.company_id = new.company_id and v.contact_id = new.id);
    -- Người lạ đã lưu thành liên hệ này cũng vậy: họ có thể chính là người ấy.
    delete from public.messaging_relations m
     where m.company_id = new.company_id and m.result = 'attached'
       and exists (select from public.conversations v
                    where v.company_id = new.company_id and v.contact_id is null and v.saved_contact = new.id);
    delete from public.conversations v where v.company_id = new.company_id and v.contact_id = new.id;
    -- Người lạ đã lưu thành liên hệ này mà chưa đứng ở ai: đi cùng. Đã đứng ở liên hệ khác thì ở lại, chỉ quên lần lưu. Số họ khai
    -- cũng quên, trừ khi một liên hệ khác còn số ấy: khi đó nó là số của người kia, và vẫn khoá.
    delete from public.messaging_tasks t
     where t.company_id = new.company_id
       and t.zalo_user in (select v.zalo_user from public.conversations v
                            where v.company_id = new.company_id and v.contact_id is null and v.saved_contact = new.id);
    delete from public.conversations v
     where v.company_id = new.company_id and v.contact_id is null and v.saved_contact = new.id;
    update public.conversations v set saved_contact = null where v.company_id = new.company_id and v.saved_contact = new.id;
    update public.conversations v set claimed_phone = null, claimed_result = null
     where v.company_id = new.company_id and v.claimed_phone = any (string_to_array(old.phones, ', '))
       and not exists (select from app.messaging_pointed(v.id) p where cardinality(p.claimed) > 0);
    -- Tin cũ bù về sau giờ này không tạo lại cuộc của người vừa xoá.
    update public.messaging_channels c set erased_at = clock_timestamp() where c.id = v_channel;
  elsif new.merged_into is distinct from old.merged_into then
    -- Nhớ mọi liên hệ đã gộp đi, có dấu chờ xoá hay chưa: dấu ấy có thể tới ngay sau lần gộp, khi hai việc chạy cùng lúc.
    update public.conversations v set contact_id = new.merged_into,
           earlier_contact_ids = array_append(array_remove(v.earlier_contact_ids, new.id), new.id)
     where v.company_id = new.company_id and v.contact_id = new.id;
    update public.messaging_tasks t set contact_id = new.merged_into
     where t.company_id = new.company_id and t.contact_id = new.id;
    update public.conversations v set saved_contact = new.merged_into
     where v.company_id = new.company_id and v.saved_contact = new.id;
    perform app.messaging_one_assignment(new.company_id, new.merged_into);
  else
    if v_removed then
      update public.conversations v
         set left_merge_at = (select min(s.joined_at) from app.messaging_sides(new.company_id, new.id) s)
       where v.company_id = new.company_id and v.contact_id = new.id and v.left_merge_at is null and app.messaging_merge_locked(v);
    end if;
    update public.conversations v set phone_changed_at = now()
     where v.company_id = new.company_id and v.contact_id = new.id;
    -- Lời mời còn chờ dịch vụ thì dừng ngay. Lời mời đã được cho đi thì đang ở phía Zalo, để yên.
    for r in select t.id from public.messaging_tasks t
              where t.company_id = new.company_id and t.contact_id = new.id and t.kind = 'ask-friend' and t.state = 'waiting' loop
      perform app.messaging_end_task(r.id, 'not-done', 'number-changed');
    end loop;
  end if;
  return null;
end $f$;

--    Xoá dữ liệu của một liên hệ mà cuộc của người lạ đã lưu từng thuộc về: 073 chỉ tìm người đang giữ cuộc theo contact_id. Lưu người lạ
--    thành một liên hệ, gộp liên hệ ấy vào người khác rồi xoá nó thì tin còn ở người kia mà không ai được nhắc. Chỉ đổi một chỗ ấy.
--    Lần nhìn lại của 073 (app.messaging_nobody_left_behind) không phải đổi: hàm này giữ dòng của người đang cầm tin tới hết lần xoá, nên
--    không ai gộp họ đi trong lúc ấy.
create or replace function app.mark_same_number_for_erase(contact uuid, phone text, requested_on date)
  returns setof uuid
  language plpgsql volatile security definer
  set search_path = pg_catalog, pg_temp
as $$
declare
  v_company uuid := app.current_company_id();
  v_numbers text[];
  v_chain   uuid[];
  v_marked  uuid[];
begin
  if v_company is null or app.allowed('eraseContactPersonalData') is distinct from 'company' then
    raise exception 'mark_same_number_for_erase: eraseContactPersonalData does not allow this' using errcode = '42501';
  end if;
  if requested_on is null or requested_on > (now() at time zone 'Asia/Ho_Chi_Minh')::date then
    return;
  end if;
  -- Liên hệ sắp xoá và mọi dòng đã gộp vào nó (mọi tầng), cùng sàn.
  with recursive chain (id) as (
    select c.id from public.contacts c where c.id = contact and c.company_id = v_company
    union
    select m.id
      from public.contacts m
      join chain on m.merged_into = chain.id
     where m.company_id = v_company
  )
  select array_agg(chain.id) into v_chain from chain;
  v_chain := coalesce(v_chain, '{}');
  select coalesce(array_agg(distinct n), '{}') into v_numbers
    from (
      select unnest(string_to_array(c.phones, ', ')) as n
        from public.contacts c
       where c.id = any (v_chain) and c.company_id = v_company and c.phones is not null
      union all
      select phone where phone ~ '^[0-9]{10}$'
    ) s
   where n ~ '^[0-9]{10}$';
  -- Người đã gỡ khớp số: chính nó hay một dòng trong chuỗi gộp vào nó mang một số trong tập.
  with recursive chain (head, id) as (
    select c.id, c.id
      from public.contacts c
     where c.company_id = v_company and c.removed_at is not null and c.erased_at is null and c.merged_into is null
       and not (c.id = any (v_chain))
    union
    select chain.head, m.id
      from public.contacts m
      join chain on m.merged_into = chain.id
     where m.company_id = v_company
  )
  select coalesce(array_agg(distinct chain.head), '{}') into v_marked
    from chain
    join public.contacts c on c.id = chain.id and c.company_id = v_company
   where c.phones is not null and string_to_array(c.phones, ', ') && v_numbers;
  -- Người đang giữ một cuộc trò chuyện từng thuộc liên hệ sắp xoá: đang dùng hay đã gỡ, cùng số hay không.
  select v_marked || coalesce(array_agg(distinct c.id), '{}') into v_marked
    from public.conversations v
    join public.contacts c on c.id = coalesce(v.contact_id, v.saved_contact) and c.company_id = v.company_id
   where v.company_id = v_company and v.earlier_contact_ids && v_chain
     and c.erased_at is null and not (c.id = any (v_chain)) and not (c.id = any (v_marked));
  update public.contacts x
     set erase_due_on = least(coalesce(x.erase_due_on, requested_on), requested_on)
   where x.id = any (v_marked) and x.company_id = v_company
     and x.erase_due_on is distinct from least(coalesce(x.erase_due_on, requested_on), requested_on);
  return query select unnest(v_marked);
end $$;

--    Dọn: chép nguyên thân ở 074, chỉ đổi hai câu xoá của người lạ. Giữ cuộc một lần rồi mới xoá dòng của nó, cùng thứ tự với app.messaging_claim
--    ở mục 7; cuộc ai đang giữ thì để lượt sau. Xoá dòng trước thì lúc có người đang lưu đúng cuộc ấy, hai bên chờ nhau.
create or replace function app.messaging_tidy(p_company uuid) returns void language plpgsql
  set search_path = pg_catalog, pg_temp
as $f$
declare
  r record;
  v_held uuid[];
begin
  for r in
    select t.id, t.state, t.kind, t.placed_at, t.granted_at, c.service_seen_at,
           c.state in ('new', 'expired', 'disconnected') as closed,
           c.account_generation = c.generation and c.account <> t.account as other_account
      from public.messaging_tasks t join public.messaging_channels c on c.id = t.channel_id
     where t.state in ('waiting', 'granted') and (p_company is null or t.company_id = p_company)
     order by t.placed_at
  loop
    if r.state = 'granted' then
      if r.granted_at <= now() - interval '60 seconds' then
        perform app.messaging_end_task(r.id, 'unclear', null, r.granted_at + interval '60 seconds');
      end if;
    elsif r.closed then
      perform app.messaging_end_task(r.id, 'not-done', 'offline');
    elsif r.other_account then
      perform app.messaging_end_task(r.id, 'not-done', 'wrong-account');
    elsif r.kind = 'read-profile' then
      if r.placed_at <= now() - interval '1 day' then
        perform app.messaging_end_task(r.id, 'not-done', 'waited');
      end if;
    elsif r.placed_at <= now() - interval '60 seconds' then
      -- Dịch vụ còn nói trong nửa sau của phút ấy thì nó bận, không phải im.
      perform app.messaging_end_task(
        r.id, 'not-done', case when r.service_seen_at >= r.placed_at + interval '30 seconds' then 'waited' else 'offline' end,
        r.placed_at + interval '60 seconds');
    end if;
  end loop;

  update public.messaging_tasks t set found_name = null, found_avatar = null, greeting = null
   where t.ended_at <= now() - interval '2 minutes' and (p_company is null or t.company_id = p_company)
     and (t.found_name is not null or t.found_avatar is not null or t.greeting is not null);
  update public.messaging_tasks t set phone = null, zalo_user = null
   where t.ended_at <= now() - interval '15 minutes' and (p_company is null or t.company_id = p_company)
     and (t.phone is not null or t.zalo_user is not null);

  v_held := array(
    select v.id from public.conversations v
     where v.contact_id is null and v.saved_contact is null and (p_company is null or v.company_id = p_company)
       and (not exists (select from public.conversation_entries e where e.conversation_id = v.id)
            or exists (select from public.conversation_entries e
                        where e.conversation_id = v.id and e.arrived_at <= now() - interval '30 days'))
       for update skip locked);
  delete from public.conversation_entries e
   where e.conversation_id = any (v_held) and e.arrived_at <= now() - interval '30 days';
  -- Nhìn lại sau khi đã giữ: ghi chú vừa lưu xong trước lúc giữ thì cuộc không còn trống.
  delete from public.conversations v
   where v.id = any (v_held) and not exists (select from public.conversation_entries e where e.conversation_id = v.id);
  -- Số của liên hệ đã xoá dữ liệu thì điều Zalo trả lời về nó cũng hết nghĩa.
  delete from public.number_lookups l
   where (p_company is null or l.company_id = p_company)
     and not exists (select from public.contact_numbers n where n.id = l.number_id);
  -- Chỉ giữ ai đang mở lúc này, không giữ ai đã xem. Dòng ai đang ghi thì để lần sau.
  delete from public.conversation_viewers w
   where (w.conversation_id, w.user_id) in (
     select s.conversation_id, s.user_id from public.conversation_viewers s
      where s.seen_at <= now() - interval '45 seconds' and (p_company is null or s.company_id = p_company)
        for update skip locked);
end $f$;

-- 7. Ba cửa mới của người. Số họ khai và liên hệ họ được lưu thành: chỉ giữ dòng cuộc, không giữ kênh, vì cửa gọi hàm này vừa tạo một
--    liên hệ, mà một lần gộp giữ liên hệ rồi mới xin kênh. Trả 'saved', 'corrected', hay vì sao không.
create function app.messaging_claim(p_conversation uuid, p_phone text, p_saved uuid default null) returns text
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_talk    public.conversations;
  v_judge   record;
begin
  if v_company is null or v_user is null or p_phone is null then
    raise exception 'messaging_claim: no person, company or number' using errcode = '42501';
  end if;
  select * into v_talk from public.conversations v where v.id = p_conversation and v.company_id = v_company for update;
  if not app.messaging_still_allowed(v_company, v_user, null, 'saveSenderAsContact', p_conversation) then
    return 'not-allowed';
  elsif v_talk.id is null then
    return 'not-found';
  elsif p_saved is not null and app.messaging_contact_for_phone(v_company, p_phone, p_saved) is null then
    raise exception 'messaging_claim: the contact does not have this number' using errcode = '22023';
  elsif v_talk.last_in_seq is null then
    return 'changed';
  end if;

  -- Lưu được cả khi đúng số ấy đã ghi là họ khai: vừa sửa sang một số chưa có trong sổ.
  if v_talk.contact_id is null and v_talk.saved_contact is null
     and (v_talk.claimed_phone is null or (p_saved is not null and v_talk.claimed_phone = p_phone)) then
    if p_saved is not null then
      -- Dòng quá 30 ngày không ai đọc được nữa: lưu người ấy không đem nó trở lại.
      delete from public.conversation_entries e
       where e.conversation_id = v_talk.id and e.arrived_at <= now() - interval '30 days';
    end if;
    update public.conversations v
       set claimed_phone = p_phone, claimed_result = case when v.claimed_phone = p_phone then v.claimed_result end, saved_contact = p_saved
     where v.id = v_talk.id;
    return 'saved';
  end if;
  select * into v_judge from app.messaging_judge(p_conversation);
  -- Sửa số tự khai chỉ ở nơi nó còn được đọc: chưa đứng ở ai, hay đứng ở một liên hệ chưa từng có căn mà vẫn trỏ vào một chủ nhà.
  if p_saved is not null or v_talk.claimed_phone is null
     or (v_talk.contact_id is not null and v_judge.about is not distinct from v_talk.contact_id) then
    return 'changed';
  end if;
  update public.conversations v set claimed_phone = p_phone, claimed_result = null
   where v.id = v_talk.id and v.claimed_phone <> p_phone;
  return 'corrected';
end $f$;

--    Thẻ gọi: xét lúc mở hộp, và lần bấm xét lại từ đầu. Không lưu gì. Không trả tên hay căn: máy chủ đọc hai thứ ấy bằng quyền của chính
--    người bấm. Ba số cuối lấy từ app.contact_phones, chỉ trả số trong phiên của người được xem số.
create function app.messaging_call_card(p_conversation uuid) returns jsonb
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_call    record;
begin
  if v_company is null or v_user is null
     or not app.messaging_still_allowed(v_company, v_user, null, 'unlockConversation', p_conversation) then
    return '{"why": "not-allowed"}';
  elsif not exists (select from public.conversations v where v.id = p_conversation and v.company_id = v_company) then
    return '{"why": "not-found"}';
  end if;
  select * into v_call from app.messaging_callable(p_conversation);
  if v_call.number_id is null then
    return jsonb_build_object('why', v_call.why);
  end if;
  return jsonb_build_object('contact', v_call.contact_id, 'number', v_call.number_id,
                            'tail', (select right(x, 3) from unnest(app.contact_phones(v_call.contact_id)) x
                                      where v_call.number_id in (select app.contact_number_ids(v_company, v_call.contact_id, x)) limit 1),
                            'wroteAt', (select max(e.wrote_at) from public.conversation_entries e
                                         where e.conversation_id = p_conversation and e.kind = 'in'));
end $f$;
--    «Đúng là họ nhắn». Giữ kênh, rồi cuộc. p_number: số mà người bấm vừa gọi; nay phải gọi số khác thì từ chối. Không gửi tin nào.
create function app.messaging_confirm(p_conversation uuid, p_number uuid, p_request uuid) returns jsonb
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_talk    public.conversations;
  v_line    public.conversation_entries;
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
  select * into v_line from public.conversation_entries e where e.company_id = v_company and e.request_id = p_request;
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
--    Cái khoá cho người đọc cuộc: câu nào, còn số phải tìm không, có số chắc để gọi không (trống: gọi cũng không gỡ được, như khi một số
--    của chủ nhà ra người khác); hay lời nhắc, hay còn số để tìm, của một cuộc đang mở. Không trả mã số nào. Người không đọc được cuộc thì nhận null, như cuộc đang mở mà không có gì để nhắc.
create function app.conversation_lock(p_conversation uuid) returns jsonb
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
                                         when v_call.why = 'no-sure-number' then 'no-sure-number' end);
end $f$;

-- 8. Chủ và quyền gọi, như 074. Vai của dịch vụ gọi được năm câu hỏi hẹp ở mục 2, và câu hỏi theo mã việc; không gọi được
--    app.messaging_number_withheld. Hàm chép lại bằng «create or replace» giữ nguyên chủ và quyền cũ.
grant create on schema app to quy_hang_identity, quy_hang_messaging;
do $$
declare
  f record;
  r text;
begin
  for f in
    select p.oid::regprocedure::text as sig,
           p.proname in ('messaging_kept', 'messaging_sides', 'messaging_numbers', 'messaging_pointed', 'contact_number_ids',
                         'messaging_number_withheld', 'messaging_still_allowed') as of_identity
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'app' and p.proname = any (array[
       'messaging_kept', 'messaging_sides', 'messaging_numbers', 'messaging_pointed', 'contact_number_ids', 'messaging_number_withheld',
       'messaging_still_allowed',
       'messaging_start_of', 'messaging_calls', 'messaging_stood_there', 'messaging_call_counts', 'messaging_came_with_another',
       'messaging_set_aside', 'messaging_proven_sides', 'messaging_asked_sides', 'messaging_is_proven', 'messaging_last_lookup',
       'messaging_numbers_to_find', 'messaging_judge', 'messaging_ground', 'messaging_sure_numbers', 'messaging_callable',
       'messaging_lock', 'messaging_merge_locked', 'messaging_reminder', 'messaging_note_lookup_of', 'messaging_to_find',
       'messaging_one_assignment', 'remember_earlier_contact', 'messaging_claim', 'messaging_call_card', 'messaging_confirm', 'conversation_lock'])
  loop
    execute format('alter function %s owner to %I', f.sig, case when f.of_identity then 'quy_hang_identity' else 'quy_hang_messaging' end);
    execute format('revoke all on function %s from public', f.sig);
    foreach r in array array['anon', 'authenticated', 'service_role'] loop
      if exists (select from pg_roles where rolname = r) then
        execute format('revoke all on function %s from %I', f.sig, r);
      end if;
    end loop;
  end loop;
end $$;
revoke create on schema app from quy_hang_identity, quy_hang_messaging;
grant execute on function app.messaging_kept(uuid, uuid, timestamptz), app.messaging_sides(uuid, uuid, timestamptz), app.messaging_numbers(uuid, uuid),
  app.messaging_pointed(uuid, uuid[]), app.contact_number_ids(uuid, uuid, text),
  app.messaging_still_allowed(uuid, uuid, uuid, text, uuid, text), app.messaging_task_still_stands(uuid) to quy_hang_messaging;
grant execute on function app.messaging_claim(uuid, text, uuid), app.messaging_call_card(uuid),
  app.messaging_confirm(uuid, uuid, uuid), app.conversation_lock(uuid) to quy_hang_app;
