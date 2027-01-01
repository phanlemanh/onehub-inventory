-- 086_gui_can_qua_zalo.sql · Một tin gửi khách qua Zalo của sàn mang tới mười căn (hàng ZL-8, hồ sơ gui-can-qua-zalo-cua-san,
-- quyết định 0108). Bảng thẻ là của 081; luật ai đọc được thẻ không đổi: đọc được tin thì đọc được các căn của tin.

-- 1. Thẻ của tin gửi khách: tới mười căn, mỗi căn một lần, đánh số liền từ 1. «moved» là vì sao căn ấy làm tin không đi, máy ghi.
alter table conversation_cards
  add column for_buyer boolean not null default false,
  add column moved text,
  drop constraint conversation_cards_one,
  add constraint conversation_cards_one check (position = 1 or (for_buyer and position between 1 and 10)),
  add constraint conversation_cards_moved check (moved in ('unit-not-active', 'unit-not-ready', 'unit-changed')),
  add constraint conversation_cards_once unique (entry_id, listing_id);
grant insert (for_buyer) on conversation_cards to quy_hang_app;

-- 2. Hai thao tác mới, chép từ ontology/actions.yaml. «sendMessage» không đủ: Đầu chủ và Quản trị sàn cũng có quyền ấy.
insert into app.permissions (action, role, scope) values
  ('sendListings', 'BuyerAgent', 'own'),
  ('sendListings', 'TeamLead', 'company'),
  ('listSentListings', 'BuyerAgent', 'own'),
  ('listSentListings', 'TeamLead', 'company');

-- 3. Ai ghi được thẻ. Tin phải là tin đi mà chính người này vừa ghi trong giao dịch này, như 081. Thẻ gửi chủ nhà giữ nguyên luật của
--    081. Thẻ gửi khách: người ở đầu kia là khách mua hay thuê, do chính họ phụ trách, hay của sàn với người có quyền cả sàn; căn thì
--    họ đọc được.
drop policy conversation_cards_insert_by_permission on conversation_cards;
create policy conversation_cards_insert_by_permission on conversation_cards as restrictive for insert
  with check (
    exists (select from conversation_entries e
             where e.id = entry_id and e.kind = 'out' and e.wrote_at = now()
               and e.author_user_id::text = current_setting('app.user_id', true))
    and case when for_buyer then
          exists (select from conversation_entries e
                    join conversations v on v.id = e.conversation_id
                    join contacts c on c.id = v.contact_id
                   where e.id = entry_id and c.contact_types && '{Buyer,Tenant}'
                     and ((select app.allowed('sendListings')) = 'company'
                          or ((select app.allowed('sendListings')) = 'own' and c.id in (select app.my_buyer_contacts()))))
          and exists (select from listings l where l.id = listing_id)
        else
          (select app.allowed('attachUnitCard')) = 'own'
          and exists (select from listings l
                       where l.id = listing_id and l.list_agent_user_id::text = current_setting('app.user_id', true))
        end);

-- 4. Luật của cả tin, xét sau khi mọi thẻ của câu lệnh đã ghi: số thứ tự liền từ 1, và căn nào cũng còn đó. Khoá ngoại giữ căn từ lúc
--    ghi thẻ, nên một lệnh xoá căn đang chạy thì hoặc xong trước, và tin bị từ chối ở đây, hoặc chờ, và lệnh xoá thấy tin (mục 5).
--    Chạy bằng quyền người gọi: căn đã xoá thì họ không đọc được, nên cũng là «không còn».
create function app.buyer_cards_stand() returns trigger
  language plpgsql
  set search_path = pg_catalog, pg_temp
as $f$
begin
  if exists (select from public.conversation_cards c
              where c.entry_id in (select n.entry_id from new_cards n where n.for_buyer)
              group by c.entry_id having max(c.position) <> count(*) or not bool_and(c.for_buyer)) then
    raise exception 'the units of a message are not numbered from 1 without a gap'
      using errcode = '23514', constraint = 'conversation_cards_in_order';
  elsif exists (select from new_cards n
                 where n.for_buyer and not exists (select from public.listings l
                                                    where l.id = n.listing_id and l.company_id = n.company_id and l.removed_at is null)) then
    raise exception 'a unit of this message has been removed' using errcode = '23514', constraint = 'conversation_cards_unit_here';
  end if;
  return null;
end $f$;
revoke all on function app.buyer_cards_stand() from public;
do $$
declare
  r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.buyer_cards_stand() from %I', r);
    end if;
  end loop;
end $$;
create trigger buyer_cards_stand after insert on conversation_cards
  referencing new table as new_cards for each statement execute function app.buyer_cards_stand();

-- 5. app.remove_listing của 044, chép nguyên thân, thêm đúng lý do «sent»: căn nằm trong một tin gửi khách đang đi, đã chuyển hay
--    chưa rõ. Tin không đi thì không giữ căn. Chủ kho duyệt ngày 25/12 (câu 1c). Vai danh tính đọc thêm một cột,
--    for_buyer; cột delivery thì 082 đã cho.
create or replace function app.remove_listing(p_id uuid, p_version integer)
  returns table (code text, reason text)
  language plpgsql volatile security definer
  set search_path = pg_catalog, pg_temp
as $$
#variable_conflict use_column
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_scope   text := app.allowed('removeListing');
  v_version integer;
  v_status  text;
  v_keeper  uuid;
begin
  if v_company is null or v_user is null or v_scope is null then
    return query select 'forbidden'::text, null::text;
    return;
  end if;
  select l.version, l.standard_status, l.list_agent_user_id into v_version, v_status, v_keeper
    from public.listings l
   where l.id = p_id and l.company_id = v_company and l.removed_at is null
     for update;
  if not found then
    return query select 'not-found'::text, null::text;
    return;
  end if;
  if not (v_scope = 'company' or (v_scope = 'own' and v_keeper is not distinct from v_user)) then
    return query select 'forbidden'::text, null::text;
    return;
  end if;
  if v_version <> p_version then
    return query select 'conflict'::text, null::text;
    return;
  end if;
  if v_status = 'Closed' then
    return query select 'blocked'::text, 'closed'::text;
    return;
  end if;
  if exists (select from public.share_link_listing s where s.listing_id = p_id and s.company_id = v_company) then
    return query select 'blocked'::text, 'shared'::text;
    return;
  end if;
  if exists (select from public.conversation_cards c
              join public.conversation_entries e on e.id = c.entry_id and e.company_id = c.company_id
              where c.listing_id = p_id and c.company_id = v_company and c.for_buyer
                and e.delivery in ('sending', 'delivered', 'unclear')) then
    return query select 'blocked'::text, 'sent'::text;
    return;
  end if;
  update public.listings l
     set removed_at = now(), removed_by = v_user, version = l.version + 1, updated_at = now()
   where l.id = p_id and l.company_id = v_company;
  update public.listing_units u set open = false where u.listing_id = p_id and u.company_id = v_company and u.open;
  update public.listing_pending_units u set open = false
   where u.listing_id = p_id and u.company_id = v_company and u.open;
  return query select 'ok'::text, null::text;
end $$;
grant select (for_buyer) on conversation_cards to quy_hang_identity;

-- 6. Căn trong tin gửi khách còn như lúc người gửi xem không, hỏi khi dịch vụ sắp nhận việc (câu 1a, chủ kho duyệt ngày 25/12). Khác
--    luật của thẻ gửi chủ nhà ở 081: ai giữ căn và chủ căn là ai thì không tính, vì khách không liên quan. Mười cột của căn mà dấu và
--    điều kiện đọc thì 081 đã cấp cho vai danh tính; chủ kho cho hàng này dùng lại ngày 26/12. Chỉ so nửa đầu của dấu: phần lấy từ
--    danh mục đổi trong lúc tin chờ thì tin đi với chữ người gửi đã xem (chủ kho, 26/12). Căn không còn ở sàn cũng là thôi chào.
create function app.unit_buyer_refusal(p_company uuid, p_listing uuid, p_mark text) returns text
  language sql stable
  set search_path = pg_catalog, pg_temp
as $$
  select case
           when l.id is null or l.standard_status <> 'Active' then 'unit-not-active'
           when l.list_price is null or coalesce(l.legal_status, '') !~ '\S' or coalesce(l.occupant_type, '') !~ '\S' then 'unit-not-ready'
           when app.unit_card_listing_mark(
                  l.standard_status, l.list_price, l.furnished, l.occupant_type, l.legal_status, l.living_area,
                  l.floor, l.bedrooms_total, l.direction_faces, l.property_sub_type, l.property_sub_type_source)
                is distinct from left(p_mark, 32) then 'unit-changed'
         end
    from (select) as asked
    left join public.listings l on l.id = p_listing and l.company_id = p_company and l.removed_at is null;
$$;
--    Trả một lý do, của căn đứng trước nhất; không trả căn nào, có mấy căn hay giá trị nào.
create or replace function app.unit_card_refusal_at_grant(p_company uuid, p_user uuid, p_contact uuid, p_entry uuid) returns text
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
  select r.why
    from public.conversation_cards c
    cross join lateral (
      select case when c.for_buyer then app.unit_buyer_refusal(p_company, c.listing_id, c.mark)
                  else app.unit_card_listing_refusal(p_company, p_user, p_contact, c.listing_id, c.mark) end) as r (why)
   where c.company_id = p_company and c.entry_id = p_entry and r.why is not null
   order by c.position limit 1;
$$;

-- 7. Tin không đi vì căn thì ghi cạnh từng căn vì sao, để người của sàn đọc được căn nào (câu 1b, chủ kho duyệt ngày 25/12). Dịch vụ
--    không được biết, nên một trigger dưới vai danh tính ghi, trong chính giao dịch vừa từ chối.
create function app.note_moved_units() returns trigger
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
begin
  update public.conversation_cards c set moved = app.unit_buyer_refusal(c.company_id, c.listing_id, c.mark)
   where c.entry_id = new.id and c.company_id = new.company_id and c.for_buyer;
  return null;
end $f$;
create trigger note_moved_units after update of delivery on conversation_entries
  for each row when (new.kind = 'out' and new.delivery = 'not-sent' and new.why in ('unit-not-active', 'unit-not-ready', 'unit-changed'))
  execute function app.note_moved_units();

-- 8. Chủ và quyền gọi. Chỉ vai danh tính gọi được hàm so; trigger thì không vai nào chạy được bằng tay.
grant update (moved) on conversation_cards to quy_hang_identity;
revoke all on function app.unit_buyer_refusal(uuid, uuid, text) from public;
grant execute on function app.unit_buyer_refusal(uuid, uuid, text) to quy_hang_identity;
grant create on schema app to quy_hang_identity;
alter function app.note_moved_units() owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.note_moved_units() from public;
do $$
declare
  r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.unit_buyer_refusal(uuid, uuid, text), app.note_moved_units() from %I', r);
    end if;
  end loop;
end $$;
