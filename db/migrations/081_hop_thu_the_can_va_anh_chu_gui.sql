-- 081_hop_thu_the_can_va_anh_chu_gui.sql · Thẻ căn đi cùng tin nhắn, và ảnh chủ nhà gửi vào ảnh của căn (hàng ZL-7, hồ sơ
-- the-can-va-anh-chu-gui, quyết định 0106).

-- 1. Căn mà một tin đã mang theo: đúng chữ của thẻ đã đi và dấu của căn lúc bấm. Hàng này mỗi tin một căn; ZL-8 nới ràng buộc
--    conversation_cards_one. Khoá ngoại mang cả sàn và loại tin, nên thẻ chỉ gắn được vào tin đi của đúng sàn ấy.
create table conversation_cards (
  company_id  uuid not null references companies (id),
  entry_id    uuid not null,
  entry_kind  text not null default 'out',
  position    smallint not null default 1,
  listing_id  uuid not null,
  text        text not null check (char_length(text) between 1 and 2000),
  mark        text not null check (mark ~ '^[0-9a-f]{64}$'),
  primary key (entry_id, position),
  constraint conversation_cards_one check (position = 1),
  constraint conversation_cards_out check (entry_kind = 'out'),
  constraint conversation_cards_entry foreign key (company_id, entry_id, entry_kind)
    references conversation_entries (company_id, id, kind) on delete cascade,
  constraint conversation_cards_listing foreign key (listing_id, company_id) references listings (id, company_id)
);
create index conversation_cards_listing_idx on conversation_cards (listing_id);

-- 2. «Kèm căn» là một quyền riêng: Trưởng nhóm và Quản trị sàn nhắn được chủ nhà mà không kèm được căn. Đọc được thẻ khi đọc được tin. Ghi được khi tin là tin đi chính người của phiên vừa ghi trong cùng giao dịch (giờ của tin
--    là giờ bắt đầu giao dịch), căn đứng tên họ và họ đang là Đầu chủ. Không ai sửa hay xoá: thẻ mất cùng tin của nó.
insert into app.permissions (action, role, scope) values ('attachUnitCard', 'ListAgent', 'own');
alter table conversation_cards enable row level security;
alter table conversation_cards force row level security;
create policy conversation_cards_read on conversation_cards for select using (company_id = app.current_company_id());
create policy conversation_cards_insert on conversation_cards for insert
  with check (company_id = app.current_company_id());
create policy conversation_cards_read_by_permission on conversation_cards as restrictive for select
  using (exists (select from conversation_entries e where e.id = entry_id));
create policy conversation_cards_insert_by_permission on conversation_cards as restrictive for insert
  with check (
    exists (select from conversation_entries e
             where e.id = entry_id and e.kind = 'out' and e.wrote_at = now()
               and e.author_user_id::text = current_setting('app.user_id', true))
    and (select app.allowed('attachUnitCard')) = 'own'
    and exists (select from listings l
                 where l.id = listing_id and l.list_agent_user_id::text = current_setting('app.user_id', true)));
revoke all on conversation_cards from public;
grant select, insert (company_id, entry_id, position, listing_id, text, mark) on conversation_cards to quy_hang_app;

-- 3. Dấu của một căn: đổi khi chữ của thẻ, hay điều kiện để gửi, có thể đã đổi. Liệt đúng các cột mà thẻ
--    (src/modules/sharing/public-unit.ts) và điều kiện rao (src/modules/listings/ready.ts) đọc, nên xác nhận lại giá hay sửa ghi
--    chú không làm thẻ thành cũ. Bài the-can-anh-tin đổi từng cột của bảng căn để giữ hai bên khớp. Ngoài dấu: loại của căn chờ
--    đoán từ các căn quanh nó. Dấu là hai nửa đứng cạnh nhau: nửa đầu của riêng dòng căn, nửa sau của danh mục, căn chờ và dự
--    án. Lúc bấm so cả hai; lúc dịch vụ nhận việc chỉ so nửa đầu, để không vai nào phải được đọc thêm danh mục.
-- Hàm dấu nhận từng cột, không nhận cả dòng: vai danh tính chỉ đọc được các cột được cấp ở mục 4.
create function app.unit_card_listing_mark(p_standard_status text, p_list_price bigint, p_furnished text, p_occupant_type text,
                                p_legal_status text, p_living_area numeric, p_floor text, p_bedrooms_total integer,
                                p_direction_faces text, p_property_sub_type text, p_property_sub_type_source text) returns text
  language sql stable
  set search_path = pg_catalog, pg_temp
as $$
  select md5(jsonb_build_array(
           p_standard_status, p_list_price, p_furnished,
           coalesce(p_occupant_type, '') ~ '\S', coalesce(p_legal_status, '') ~ '\S',
           trim_scale(p_living_area), p_floor, p_bedrooms_total, p_direction_faces,
           p_property_sub_type, p_property_sub_type_source)::text);
$$;
-- Bằng quyền người gọi; căn không thấy được thì trống.
create function app.unit_card_mark(p_company uuid, p_listing uuid) returns text
  language sql stable
  set search_path = pg_catalog, pg_temp
as $$
  select app.unit_card_listing_mark(
           l.standard_status, l.list_price, l.furnished, l.occupant_type, l.legal_status, l.living_area,
           l.floor, l.bedrooms_total, l.direction_faces, l.property_sub_type, l.property_sub_type_source)
         || md5(jsonb_build_array(
           (select jsonb_build_array(u.unit_key, u.unit_number, u.building_name, u.floor, trim_scale(u.living_area),
                                     u.bedrooms_total, u.direction_faces, u.property_sub_type,
                                     (select n.name from public.catalog_nodes n where n.slug = u.subdivision_key))
              from public.catalog_units u
             where u.upi = lu.upi or u.unit_key = cpu.unit_key),
           cpu.id, cpu.raw_code, cpu.building_text,
           (select n.name from public.catalog_nodes n where n.slug = cpu.subdivision_key),
           (select jsonb_build_array(s.name, s.unlinked_at is null,
                                     (select n.name from public.catalog_nodes n where n.slug = s.subdivision_key))
              from public.company_pending_subdivisions s where s.id = cpu.pending_subdivision_id)
         )::text)
    from public.listings l
    left join public.listing_units lu on lu.listing_id = l.id
    left join public.listing_pending_units lp on lp.listing_id = l.id and lp.moved_at is null
    left join public.company_pending_units cpu on cpu.id = lp.pending_unit_id
   where l.id = p_listing and l.company_id = p_company and l.removed_at is null;
$$;

-- 4. Vì sao thẻ của căn này không đi được, hay trống khi đi được. Một luật cho cả lúc bấm và lúc dịch vụ nhận việc: phần đứng
--    trên dòng căn, chủ nhà và thành viên nằm ở hàm đầu; lúc bấm hỏi thêm mã căn và nửa sau của dấu. Người khác giữ, sàn khác hay
--    không có căn nào: cùng một câu trả lời. Chạy bằng quyền người gọi.
create function app.unit_card_listing_refusal(p_company uuid, p_user uuid, p_contact uuid, p_listing uuid, p_mark text) returns text
  language plpgsql stable
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_unit record;
begin
  select l.standard_status, l.list_price, l.furnished, l.occupant_type, l.legal_status, l.living_area,
         l.floor, l.bedrooms_total, l.direction_faces, l.property_sub_type, l.property_sub_type_source
    into v_unit from public.listings l
   where l.id = p_listing and l.company_id = p_company and l.removed_at is null and l.list_agent_user_id = p_user
     and exists (select from public.company_members m
                  where m.company_id = p_company and m.user_id = p_user and 'ListAgent' = any (m.roles)
                    and m.locked_at is null and m.removed_at is null);
  if not found then
    return 'unit-not-kept';
  elsif not exists (select from public.listing_owners o
                     where o.company_id = p_company and o.listing_id = p_listing and o.contact_id = p_contact
                       and o.removed_at is null) then
    return 'unit-not-theirs';
  elsif v_unit.standard_status <> 'Active' then
    return 'unit-not-active';
  elsif v_unit.list_price is null or coalesce(v_unit.legal_status, '') !~ '\S' or coalesce(v_unit.occupant_type, '') !~ '\S' then
    return 'unit-not-ready';
  elsif app.unit_card_listing_mark(
          v_unit.standard_status, v_unit.list_price, v_unit.furnished, v_unit.occupant_type, v_unit.legal_status, v_unit.living_area,
          v_unit.floor, v_unit.bedrooms_total, v_unit.direction_faces, v_unit.property_sub_type, v_unit.property_sub_type_source)
        is distinct from left(p_mark, 32) then
    return 'unit-changed';
  end if;
  return null;
end $f$;
create function app.unit_card_refusal(p_company uuid, p_user uuid, p_contact uuid, p_listing uuid, p_mark text) returns text
  language plpgsql stable
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_why text := app.unit_card_listing_refusal(p_company, p_user, p_contact, p_listing, p_mark);
begin
  -- Thứ tự năm lý do giữ nguyên: thiếu mã căn đứng trước «đã đổi».
  if v_why is not null and v_why <> 'unit-changed' then
    return v_why;
  elsif not exists (select from public.listing_units lu where lu.listing_id = p_listing
                    union all
                    select from public.listing_pending_units lp
                      join public.company_pending_units cpu on cpu.id = lp.pending_unit_id
                     where lp.listing_id = p_listing and lp.moved_at is null and cpu.raw_code ~ '\S') then
    return 'unit-not-ready';
  elsif app.unit_card_mark(p_company, p_listing) is distinct from p_mark then
    return 'unit-changed';
  end if;
  return null;
end $f$;

-- Câu hỏi hẹp của dịch vụ, chủ kho duyệt 25/12 (thẻ Cổng Phạm vi của ZL-8, câu 5): các căn trong tin này còn như lúc người ta bấm
-- không. Trả trống, hoặc một trong năm lý do. Vai dịch vụ không đọc được căn, giá, chủ nhà, danh mục hay chính bảng thẻ. Hàm
-- chạy dưới vai danh tính. Vai ấy đã đọc được thành viên, chủ nhà của căn, và người giữ cùng trạng thái của căn (002, 028, 044).
-- Quyền mới: năm cột của bảng thẻ, không có chữ của thẻ; và MƯỜI cột của căn mà dấu và điều kiện rao đọc. Mười cột ấy là quyền
-- đọc mới, chủ kho đồng ý 26/12 (sổ quyết định của hàng, dòng 75). Hàm chỉ trả một lý do, không trả giá trị nào.
create function app.unit_card_refusal_at_grant(p_company uuid, p_user uuid, p_contact uuid, p_entry uuid) returns text
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
  select r.why
    from public.conversation_cards c
    cross join lateral app.unit_card_listing_refusal(p_company, p_user, p_contact, c.listing_id, c.mark) as r (why)
   where c.company_id = p_company and c.entry_id = p_entry and r.why is not null
   order by c.position limit 1;
$$;
grant select (company_id, entry_id, position, listing_id, mark) on conversation_cards to quy_hang_identity;
grant select (list_price, legal_status, occupant_type, furnished, living_area, floor, bedrooms_total, direction_faces,
              property_sub_type, property_sub_type_source) on listings to quy_hang_identity;

-- app.messaging_refusal của 079, chép nguyên thân, thêm đúng câu hỏi ấy.
create or replace function app.messaging_refusal(p_channel public.messaging_channels, p_user uuid, p_kind text, p_contact uuid, p_phone text,
                                      p_conversation uuid, p_task uuid default null) returns text language plpgsql stable
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_talk    public.conversations;
  v_unit    text;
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
    -- Hàng ZL-7: chỉ lúc dịch vụ nhận việc, vì lúc bấm cửa đã hỏi trọn luật. Đứng trước «not-allowed» để người gửi biết vì sao.
    if v_talk.id is not null and p_kind = 'send-text' and p_task is not null then
      select app.unit_card_refusal_at_grant(p_channel.company_id, p_user, v_talk.contact_id, t.entry_id) into v_unit
        from public.messaging_tasks t where t.id = p_task;
      if v_unit is not null then
        return v_unit;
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

revoke all on function app.unit_card_listing_mark(text, bigint, text, text, text, numeric, text, integer, text, text, text), app.unit_card_mark(uuid, uuid),
  app.unit_card_listing_refusal(uuid, uuid, uuid, uuid, text), app.unit_card_refusal(uuid, uuid, uuid, uuid, text) from public;
grant execute on function app.unit_card_listing_mark(text, bigint, text, text, text, numeric, text, integer, text, text, text), app.unit_card_mark(uuid, uuid),
  app.unit_card_listing_refusal(uuid, uuid, uuid, uuid, text), app.unit_card_refusal(uuid, uuid, uuid, uuid, text) to quy_hang_app;
grant execute on function app.unit_card_listing_mark(text, bigint, text, text, text, numeric, text, integer, text, text, text), app.unit_card_listing_refusal(uuid, uuid, uuid, uuid, text)
  to quy_hang_identity;
do $$
declare
  r text;
begin
  -- Ba vai của Supabase không chạm được gì mới ở đây.
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on conversation_cards from %I', r);
      execute format('revoke all on function app.unit_card_listing_mark(text, bigint, text, text, text, numeric, text, integer, text, text, text), app.unit_card_mark(uuid, uuid), '
        'app.unit_card_listing_refusal(uuid, uuid, uuid, uuid, text), app.unit_card_refusal(uuid, uuid, uuid, uuid, text), '
        'app.unit_card_refusal_at_grant(uuid, uuid, uuid, uuid) from %I', r);
    end if;
  end loop;
end $$;

-- 5. Ảnh «Gửi được» ở lại sau khi người gửi đã xin xoá dữ liệu thì mất hẳn khi căn của nó bị xoá (G-2512-792). Ảnh ấy mang
--    `sender_erased`: chỉ có hay không, không tên, không mã nào; ràng buộc dưới giữ cho nó không bao giờ còn mã nguồn bên cạnh.
alter table listing_photos
  add column sender_erased boolean not null default false,
  add constraint listing_photos_sender_erased check (not sender_erased or source_key is null);
create index listing_photos_goes_with_listing_idx on listing_photos (listing_id) where source_key is not null or sender_erased;

-- Thân của 080, thêm đúng một cột: ảnh ở lại thì mang dấu. Chủ hàm và quyền gọi giữ như 080.
create or replace function app.erase_photos_by_source(p_company uuid, p_keys uuid[], p_by uuid) returns void
  language plpgsql volatile security definer
  set search_path = pg_catalog, pg_temp
as $$
begin
  perform 1 from public.listing_photos p
    where p.company_id = p_company and p.source_key = any (p_keys)
    order by p.id for update;
  update public.listing_photos p
     set source_key = null,
         sender_erased = (p.permission = 'Public' and p.removed_at is null and l.removed_at is null),
         removed_at = case when p.permission = 'Public' and p.removed_at is null and l.removed_at is null then null
                           else coalesce(p.removed_at, now()) end,
         removed_by = case when p.permission = 'Public' and p.removed_at is null and l.removed_at is null then null
                           else coalesce(p.removed_by, p_by, p.added_by) end,
         erased_at  = case when p.permission = 'Public' and p.removed_at is null and l.removed_at is null then null
                           else coalesce(p.erased_at, now()) end
    from public.listings l
   where p.company_id = p_company and p.source_key = any (p_keys)
     and l.id = p.listing_id and l.company_id = p.company_id;
end $$;

-- Hàm 1a của 080, siết lại: mã căn chỉ có khi người gọi giữ căn ấy VÀ vai lúc này còn là vai của người giữ căn. Người đã thôi
-- vai mà còn đứng tên căn, và còn đọc được cuộc bằng vai khác, thì chỉ biết là có. Hỏi đúng quyền thêm ảnh từ tin (mục 7),
-- chỉ Đầu chủ có; quyền thêm ảnh thường của Trưởng nhóm rộng cả sàn, nên người giữ hai vai sẽ mất mã căn của chính mình.
-- Chữ ký, kiểu trả, chủ hàm và quyền gọi giữ như 080.
create or replace function app.photos_by_source(p_keys uuid[]) returns table (source_key uuid, listing_id uuid)
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
  select p.source_key,
         case when l.list_agent_user_id::text = current_setting('app.user_id', true)
               and (select app.allowed('addPhotoFromConversation')) = 'own' then p.listing_id end
    from public.listing_photos p
    join public.listings l on l.id = p.listing_id and l.company_id = p.company_id and l.removed_at is null
   where p.company_id = app.current_company_id() and p.source_key = any (p_keys) and p.removed_at is null
$$;

-- Chạy bằng quyền của người chạy câu lệnh: chỉ app.remove_listing (044) đặt được dấu xoá của căn, và nó chạy dưới vai danh
-- tính, vai đã ghi được các cột này. Vì vậy đây không phải hàm quyền cao mới. Khoá cả ảnh còn mã nguồn rồi mới đọc dấu ở câu
-- sau: xoá người và xoá căn chạy cùng lúc thì chờ nhau ở dòng ảnh, và bên đến sau luôn thấy việc của bên trước. Không khoá
-- thêm dòng căn từ phía xoá người, vì bàn giao khoá căn rồi mới tới liên hệ. Khoá theo mã ảnh, cùng thứ tự với 080.
create function app.listing_photos_go_with_listing() returns trigger
  language plpgsql
  set search_path = pg_catalog, pg_temp
as $$
begin
  perform 1 from public.listing_photos p
    where p.listing_id = new.id and (p.source_key is not null or p.sender_erased)
    order by p.id for update;
  update public.listing_photos p
     set removed_at = coalesce(p.removed_at, new.removed_at),
         removed_by = coalesce(p.removed_by, new.removed_by),
         erased_at  = coalesce(p.erased_at, new.removed_at)
   where p.listing_id = new.id and p.company_id = new.company_id and p.sender_erased;
  return null;
end $$;
revoke all on function app.listing_photos_go_with_listing() from public;
grant select (sender_erased), update (sender_erased) on listing_photos to quy_hang_identity;
create trigger listing_photos_go_with_listing after update of removed_at on listings
  for each row when (old.removed_at is null and new.removed_at is not null)
  execute function app.listing_photos_go_with_listing();
do $$
declare
  r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.listing_photos_go_with_listing() from %I', r);
    end if;
  end loop;
end $$;

-- 6. Tin ảnh của chủ nhà mang hai địa chỉ ở kho ảnh của Zalo và lời kèm; kho không giữ bản ảnh nào ở đây. `photo_key` là mã nguồn mà
--    ảnh của căn mang theo (080), rút ngay lúc lưu tin. Địa chỉ và mã không bao giờ ra tới màn hình.
alter table conversation_entries
  add column picture_small   text check (char_length(picture_small) between 1 and 2048),
  add column picture_large   text check (char_length(picture_large) between 1 and 2048),
  add column caption         text check (char_length(caption) between 1 and 2000),
  add column photo_key       uuid,
  add column picture_gone_at timestamptz,
  add column photo_set       text check (char_length(photo_set) between 1 and 100), -- ảnh gửi cùng một lần: mã nhóm và thứ tự trong nhóm
  add column photo_index     smallint check (photo_index >= 0),
  add constraint conversation_entries_picture check (
    (picture_small is null) = (picture_large is null) and (picture_small is null) = (photo_key is null)
    and (photo_key is null or (kind = 'in' and body = 'photo'))
    and (photo_set is null) = (photo_index is null)
    and (photo_key is not null or (caption is null and picture_gone_at is null and photo_set is null)));
create unique index conversation_entries_photo_key_idx on conversation_entries (photo_key) where photo_key is not null;

-- «Zalo không còn ảnh này»: người đọc được tin ghi đúng một cột, một lần, từ trống.
grant update (picture_gone_at) on conversation_entries to quy_hang_app;
create policy conversation_entries_update on conversation_entries for update
  using (company_id = app.current_company_id()) with check (company_id = app.current_company_id());
create policy conversation_entries_update_by_permission on conversation_entries as restrictive for update
  using (photo_key is not null and picture_gone_at is null and conversation_id in (select c.id from conversations c))
  with check (picture_gone_at is not null and conversation_id in (select c.id from conversations c));

-- app.messaging_store_message của 074, chép nguyên thân, thêm bốn cột trên.
create or replace function app.messaging_store_message(p_instance uuid, p_message jsonb) returns boolean language plpgsql
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_channel public.messaging_channels;
  v_id      uuid;
  v_contact uuid;
  v_seq     bigint;
  v_from    text := p_message ->> 'from';
  v_ref     text := p_message ->> 'messageRef';
  v_body    text := p_message -> 'body' ->> 'kind';
  -- Hàng ZL-7: địa chỉ hai cỡ của ảnh và lời kèm, khi dịch vụ đọc được.
  v_picture jsonb := case when p_message -> 'body' ->> 'kind' = 'photo' then nullif(p_message -> 'body' -> 'picture', 'null') end;
  v_wrote   timestamptz := now() - least((p_message ->> 'agoMs')::bigint, 31536000000) * interval '1 millisecond';
begin
  select * into v_channel from public.messaging_channels c
   where c.id = (p_message ->> 'channelId')::uuid and c.lease_instance = p_instance
     and c.state in ('connected', 'dropped', 'expired');
  if not found then
    return true;
  end if;
  if v_channel.account_generation is distinct from v_channel.generation then
    return false;
  end if;
  if v_channel.account <> p_message ->> 'account' or v_wrote < v_channel.account_since then
    return true;
  end if;
  select v.id, coalesce(v.contact_id, v.saved_contact) into v_id, v_contact from public.conversations v
   where v.channel_id = v_channel.id and v.account = v_channel.account and v.zalo_user = v_from for update;
  -- Tin của người chưa nhận ra chỉ giữ 30 ngày: lần nối lại sau không đưa tin đã hết hạn về lần nữa.
  if v_contact is null and v_wrote <= now() - interval '30 days' then
    return true;
  end if;
  if v_id is null then
    if v_body = 'unreadable' or v_wrote < v_channel.erased_at then
      return true;
    end if;
    insert into public.conversations (company_id, channel_id, account, zalo_user)
      values (v_channel.company_id, v_channel.id, v_channel.account, v_from) returning id into v_id;
    if 'read-profile' = any (v_channel.can) then
      insert into public.messaging_tasks (company_id, channel_id, account, kind, zalo_user)
        values (v_channel.company_id, v_channel.id, v_channel.account, 'read-profile', v_from);
    end if;
  elsif exists (select from public.conversation_entries e where e.conversation_id = v_id and e.message_ref = v_ref) then
    return true;
  end if;
  insert into public.conversation_entries (company_id, conversation_id, kind, body, text, cut, message_ref, wrote_at,
                                           picture_small, picture_large, caption, photo_set, photo_index, photo_key)
    values (v_channel.company_id, v_id, 'in', v_body, p_message -> 'body' ->> 'text',
            coalesce((p_message -> 'body' ->> 'cut')::boolean, false), v_ref, v_wrote,
            v_picture ->> 'small', v_picture ->> 'large', v_picture ->> 'caption',
            v_picture -> 'set' ->> 'id', (v_picture -> 'set' ->> 'index')::smallint,
            case when v_picture is not null then gen_random_uuid() end)
    returning seq into v_seq;
  update public.conversations v
     set status = 'open', last_in_seq = v_seq, last_entry_at = now(),
         -- Tìm thấy họ từ trước mà nay họ mới nhắn: cuộc bắt đầu từ tin này, không từ lúc tìm.
         started_at = case when v.last_in_seq is null then v_wrote else least(v.started_at, v_wrote) end
   where v.id = v_id;
  update public.messaging_channels c set asked_at = now() where c.id = v_channel.id;
  if v_contact is null then
    perform app.messaging_count_held(v_channel.id);
  end if;
  return true;
end $f$;

-- 7. Ảnh nào của căn đến từ tin nào, ai bấm. Mất cùng tin của nó. Không ai sửa hay xoá.
insert into app.permissions (action, role, scope) values ('addPhotoFromConversation', 'ListAgent', 'own');
create table conversation_photos (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references companies (id),
  entry_id    uuid not null,
  entry_kind  text not null generated always as ('in') stored,
  photo_id    uuid not null,
  added_by    uuid not null,
  added_at    timestamptz not null default now(),
  constraint conversation_photos_one unique (photo_id),
  constraint conversation_photos_entry foreign key (company_id, entry_id, entry_kind)
    references conversation_entries (company_id, id, kind) on delete cascade,
  constraint conversation_photos_photo foreign key (photo_id, company_id) references listing_photos (id, company_id)
);
create index conversation_photos_entry_idx on conversation_photos (entry_id);
alter table conversation_photos enable row level security;
alter table conversation_photos force row level security;
create policy conversation_photos_read on conversation_photos for select using (company_id = app.current_company_id());
create policy conversation_photos_insert on conversation_photos for insert with check (company_id = app.current_company_id());
create policy conversation_photos_read_by_permission on conversation_photos as restrictive for select
  using (exists (select from conversation_entries e where e.id = entry_id));
create policy conversation_photos_insert_by_permission on conversation_photos as restrictive for insert
  with check (
    (select app.allowed('addPhotoFromConversation')) = 'own'
    and added_by::text = current_setting('app.user_id', true)
    and exists (select from conversation_entries e join listing_photos p on p.source_key = e.photo_key
                 where e.id = entry_id and p.id = photo_id and p.removed_at is null and app.listing_kept_by_me(p.listing_id)));
revoke all on conversation_photos from public;
grant select, insert (company_id, entry_id, photo_id, added_by) on conversation_photos to quy_hang_app;

-- 8. Xoá dữ liệu của một người thì ảnh họ gửi mất theo (quyết định 0106). Bám vào đúng lúc cuộc trò chuyện bị xoá, không vào lúc dấu
--    xoá của liên hệ được ghi: 076 xoá cuộc ở cuối giao dịch, và một lần tìm chen vào giữa có thể chuyển thêm một cuộc vào người ấy.
--    Bám ở đây thì cuộc nào mất, ảnh của cuộc ấy mất, không thừa không thiếu, cùng một giao dịch. Cuộc của người lạ hết hạn 30 ngày
--    không đứng ở liên hệ nào nên không vào đây. Khoá dòng tin trước rồi mới đọc mã ở câu sau: lần thêm ảnh đang dở giữ dòng tin bằng
--    khoá ngoại, nên hai việc chờ nhau và việc sau thấy ảnh của việc trước.
create function app.contact_photos_erased() returns trigger
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $$
declare
  v_keys uuid[];
begin
  if not exists (select from public.contacts c
                  where c.company_id = old.company_id and c.id = coalesce(old.contact_id, old.saved_contact)
                    and c.erased_at is not null) then
    return old;
  end if;
  perform 1 from public.conversation_entries e
    where e.company_id = old.company_id and e.conversation_id = old.id and e.photo_key is not null
    order by e.id for update;
  select array_agg(e.photo_key) into v_keys from public.conversation_entries e
   where e.company_id = old.company_id and e.conversation_id = old.id and e.photo_key is not null;
  if v_keys is not null then
    perform app.erase_photos_by_source(old.company_id, v_keys, nullif(current_setting('app.user_id', true), '')::uuid);
  end if;
  return old;
end $$;
grant select (company_id, photo_key), update (photo_key) on conversation_entries to quy_hang_identity;
create trigger contact_photos_erased before delete on conversations
  for each row when (old.contact_id is not null or old.saved_contact is not null)
  execute function app.contact_photos_erased();

-- 9. Chủ và quyền gọi. Hàm chép lại bằng «create or replace» giữ nguyên chủ và quyền cũ.
grant create on schema app to quy_hang_identity;
do $$
declare
  f text;
  r text;
begin
  foreach f in array array['app.unit_card_refusal_at_grant(uuid, uuid, uuid, uuid)', 'app.contact_photos_erased()'] loop
    execute format('alter function %s owner to quy_hang_identity', f);
    execute format('revoke all on function %s from public', f);
  end loop;
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on conversation_photos from %I', r);
      execute format('revoke all on function app.unit_card_refusal_at_grant(uuid, uuid, uuid, uuid), app.contact_photos_erased() from %I', r);
    end if;
  end loop;
end $$;
revoke create on schema app from quy_hang_identity;
grant execute on function app.unit_card_refusal_at_grant(uuid, uuid, uuid, uuid) to quy_hang_messaging;

-- 10. Chủ kho đồng ý 26/12 (sổ quyết định của hàng, dòng 77). Trước khi Trưởng nhóm xoá dữ liệu của một liên hệ ĐÃ GỠ, hộp xoá phải nêu ảnh nào mất, ảnh nào ở lại (AC-8). Cuộc
--     trò chuyện của người đã gỡ thì không ai đọc được (074), nên cần đúng một câu hỏi hẹp. Hàm tự lấy sàn từ phiên, không nhận mã sàn.
--     Chỉ trả lời khi liên hệ thuộc sàn ấy, đã gỡ, chưa xoá, chưa gộp vào ai, và người hỏi được xoá dữ liệu của cả sàn. Thiếu một điều
--     là 0 dòng. Chỉ trả mã nguồn của ảnh cho máy chủ: không chữ, không tên, không số, không giờ, không mã căn. Không ghi gì. Tính cả
--     mọi dòng đã gộp vào liên hệ ấy, vì lần xoá (049) xoá cả chuỗi.
create function app.photo_keys_of_removed_contact(p_contact uuid) returns setof uuid
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
  with recursive chain (id) as (
    select c.id from public.contacts c
     where c.id = p_contact and c.company_id = app.current_company_id()
       and c.removed_at is not null and c.erased_at is null and c.merged_into is null
       and (select app.allowed('eraseContactPersonalData')) = 'company'
    union
    select m.id from public.contacts m join chain on m.merged_into = chain.id
     where m.company_id = app.current_company_id()
  )
  select e.photo_key
    from chain
    join public.conversations v on v.company_id = app.current_company_id() and coalesce(v.contact_id, v.saved_contact) = chain.id
    join public.conversation_entries e on e.company_id = v.company_id and e.conversation_id = v.id
   where e.photo_key is not null
$$;
grant create on schema app to quy_hang_identity;
alter function app.photo_keys_of_removed_contact(uuid) owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.photo_keys_of_removed_contact(uuid) from public;
do $$
declare
  r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.photo_keys_of_removed_contact(uuid) from %I', r);
    end if;
  end loop;
end $$;
grant execute on function app.photo_keys_of_removed_contact(uuid) to quy_hang_app;
