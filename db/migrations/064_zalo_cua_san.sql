-- 064_zalo_cua_san.sql · Zalo của sàn (hàng ZL-1, hồ sơ noi-zalo-cua-san, quyết định 0093): kênh tin nhắn của một sàn và lần
-- quét mã đang mở của kênh ấy. Hai bảng của sàn, luật theo dòng ép buộc (SP-1); ba ô mới của bảng quyền, chỉ Quản trị sàn.
-- Không cột nào giữ chìa phiên: chìa chỉ nằm trong tệp mã hoá ở máy đặt dịch vụ. Dịch vụ không thuộc sàn nào và không phải
-- người nào, nên nó chỉ đi qua hai hàm đặc quyền dưới đây, chạy bằng một vai mới chỉ có quyền trên đúng hai bảng này (chủ kho
-- duyệt ở Gate 1.5, 22/12/2026). Thời gian giữa hai máy đi bằng tuổi (mili giây), không bằng giờ đồng hồ. Các con số 90, 10 và
-- 100 giây là của TIMES ở src/modules/messaging/service-protocol.ts; bài đo: tests/db/zalo-cua-san.db.test.ts.

-- 1. Kênh: mỗi sàn một dòng. Người nối và người ngắt không khoá ngoài: dòng còn lại khi người ấy rời sàn.
create table messaging_channels (
  id               uuid primary key default gen_random_uuid(),
  company_id       uuid not null unique references companies (id),
  kind             text not null default 'zalo' check (kind = 'zalo'),
  state            text not null default 'new'
                     check (state in ('new', 'connected', 'dropped', 'expired', 'disconnected')),
  expired_reason   text check (expired_reason in ('refused', 'kicked', 'opened-elsewhere', 'key-missing')),
  account_name     text check (char_length(account_name) between 1 and 200),
  connected_by     uuid,
  connected_at     timestamptz,
  disconnected_by  uuid,
  disconnected_at  timestamptz,
  state_at         timestamptz not null default now(),
  last_message_at  timestamptz,
  -- Lúc dịch vụ báo về kênh này gần nhất; một lượt hỏi việc mà không báo gì thì không đổi giờ này.
  service_seen_at  timestamptz,
  -- Tăng một mỗi lần đăng nhập được nhận. Báo cáo và tệp chìa mang số cũ thì không còn giá trị.
  generation       integer not null default 0 check (generation >= 0),
  -- Bản dịch vụ đã đăng nhập lần này, và bản đang được giữ kết nối tới một lúc.
  owner_instance   uuid,
  lease_instance   uuid,
  lease_until      timestamptz,
  constraint messaging_channels_company_id_id unique (company_id, id),
  constraint messaging_channels_expired check ((state = 'expired') = (expired_reason is not null)),
  constraint messaging_channels_disconnected check (
    (state = 'disconnected') = (disconnected_at is not null) and (state = 'disconnected') = (disconnected_by is not null)),
  constraint messaging_channels_connected check (
    state in ('new', 'disconnected') or (connected_at is not null and connected_by is not null)),
  constraint messaging_channels_forgets_name check (state not in ('new', 'disconnected') or account_name is null),
  constraint messaging_channels_lease check ((lease_instance is null) = (lease_until is null))
);

-- 2. Lần quét mã: mỗi kênh một dòng, lần sau thay lần trước. Ảnh mã chỉ có trong lúc còn quét được, tên người quét chỉ có
--    giữa lúc quét và lúc đăng nhập xong: ràng buộc giữ điều ấy, không chỉ mã.
create table messaging_channel_codes (
  id            uuid primary key default gen_random_uuid(),
  company_id    uuid not null,
  channel_id    uuid not null unique,
  step          text not null default 'asking'
                  check (step in ('asking', 'waiting', 'scanned', 'expired', 'declined', 'failed', 'cancelled', 'connected')),
  image         text check (char_length(image) <= 204800),
  name          text check (char_length(name) between 1 and 200),
  expires_at    timestamptz,
  requested_by  uuid not null,
  requested_at  timestamptz not null default now(),
  watched_at    timestamptz not null default now(),
  constraint messaging_channel_codes_channel foreign key (company_id, channel_id)
    references messaging_channels (company_id, id),
  constraint messaging_channel_codes_image check (image is null or step = 'waiting'),
  constraint messaging_channel_codes_name check (name is null or step = 'scanned'),
  constraint messaging_channel_codes_expiry check (step not in ('waiting', 'scanned') or expires_at is not null)
);

-- 3. Bảng quyền: chỉ Quản trị sàn, trên kênh của sàn mình (Cổng Phạm vi, 22/12/2026).
insert into app.permissions (action, role, scope) values
  ('viewMessagingChannel', 'CompanyAdmin', 'company'),
  ('connectMessagingChannel', 'CompanyAdmin', 'company'),
  ('disconnectMessagingChannel', 'CompanyAdmin', 'company');

-- 4. Luật theo dòng. Luật thu hẹp hỏi quyền một lần cho cả câu (khuôn của 062, 063). Người chỉ đổi được kênh sang «đã ngắt»,
--    đứng tên mình; mọi trạng thái khác do dịch vụ báo. Đổi được dòng cũng là giữ được khoá dòng, nên lần quét hỏi cả hai quyền.
alter table messaging_channels enable row level security;
alter table messaging_channels force row level security;
create policy messaging_channels_read on messaging_channels for select
  using (company_id = app.current_company_id());
create policy messaging_channels_insert on messaging_channels for insert
  with check (company_id = app.current_company_id());
create policy messaging_channels_update on messaging_channels for update
  using (company_id = app.current_company_id()) with check (company_id = app.current_company_id());
create policy messaging_channels_read_by_permission on messaging_channels as restrictive for select
  using ((select app.allowed('viewMessagingChannel')) = 'company');
create policy messaging_channels_insert_by_permission on messaging_channels as restrictive for insert
  with check ((select app.allowed('connectMessagingChannel')) = 'company');
create policy messaging_channels_update_by_permission on messaging_channels as restrictive for update
  using ((select app.allowed('connectMessagingChannel')) = 'company'
         or (select app.allowed('disconnectMessagingChannel')) = 'company')
  with check ((select app.allowed('disconnectMessagingChannel')) = 'company'
              and state = 'disconnected' and disconnected_by::text = current_setting('app.user_id', true));

alter table messaging_channel_codes enable row level security;
alter table messaging_channel_codes force row level security;
create policy messaging_channel_codes_read on messaging_channel_codes for select
  using (company_id = app.current_company_id());
create policy messaging_channel_codes_insert on messaging_channel_codes for insert
  with check (company_id = app.current_company_id());
create policy messaging_channel_codes_update on messaging_channel_codes for update
  using (company_id = app.current_company_id()) with check (company_id = app.current_company_id());
create policy messaging_channel_codes_read_by_permission on messaging_channel_codes as restrictive for select
  using ((select app.allowed('viewMessagingChannel')) = 'company');
create policy messaging_channel_codes_insert_by_permission on messaging_channel_codes as restrictive for insert
  with check ((select app.allowed('connectMessagingChannel')) = 'company'
              and requested_by::text = current_setting('app.user_id', true));
create policy messaging_channel_codes_update_by_permission on messaging_channel_codes as restrictive for update
  using ((select app.allowed('connectMessagingChannel')) = 'company'
         or (select app.allowed('disconnectMessagingChannel')) = 'company')
  with check ((select app.allowed('connectMessagingChannel')) = 'company'
              or (select app.allowed('disconnectMessagingChannel')) = 'company');

-- Vai API: thêm một kênh chưa nối gì, ngắt nó, mở và theo dõi lần quét. Không xoá; không chạm số lần nối, bản giữ kết nối hay
-- giờ dịch vụ báo.
revoke all on messaging_channels, messaging_channel_codes from public;
grant select, insert (company_id),
      update (state, state_at, expired_reason, account_name, disconnected_by, disconnected_at)
  on messaging_channels to quy_hang_app;
grant select, insert (company_id, channel_id, requested_by), update on messaging_channel_codes to quy_hang_app;

-- 5. Dọn lần quét: bỏ lần không ai xem đã 10 giây, và kết thúc lần có mã quá hạn. Trả số lần vừa kết thúc. Chạy bằng quyền
--    người gọi: cửa của người dọn sàn mình dưới luật theo dòng, hai hàm của dịch vụ dọn mọi sàn; nhờ vậy ảnh mã mất cả khi
--    dịch vụ đã chết. Mọi nơi giữ khoá theo một thứ tự: dòng kênh trước, dòng lần quét sau.
create function app.messaging_clean_codes() returns integer language plpgsql
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_stale uuid[];
  v_ended integer;
begin
  select array_agg(k.id) into v_stale from public.messaging_channel_codes k
   where k.step in ('asking', 'waiting', 'scanned')
     and (k.watched_at < now() - interval '10 seconds'
          or (k.step = 'waiting' and k.expires_at <= now())
          -- Đã quét mà mãi không đăng nhập xong: dịch vụ tự bỏ sau 20 giây, đây là khi chính nó đã chết.
          or (k.step = 'scanned' and k.expires_at <= now() - interval '30 seconds'));
  if v_stale is null then
    return 0;
  end if;
  perform 1 from public.messaging_channels c
   where c.id in (select k.channel_id from public.messaging_channel_codes k where k.id = any (v_stale))
   order by c.id for update;
  -- Hỏi lại sau khi giữ khoá: trong lúc chờ, người có thể vừa xem lại hoặc đã xin mã khác.
  update public.messaging_channel_codes k
     set step = case when k.watched_at < now() - interval '10 seconds' then 'cancelled'
                     when k.step = 'waiting' then 'expired'
                     else 'failed' end,
         image = null, name = null
   where k.id = any (v_stale) and k.step in ('asking', 'waiting', 'scanned')
     and (k.watched_at < now() - interval '10 seconds'
          or (k.step = 'waiting' and k.expires_at <= now())
          or (k.step = 'scanned' and k.expires_at <= now() - interval '30 seconds'));
  get diagnostics v_ended = row_count;
  return v_ended;
end $f$;

-- 6. Báo cáo của dịch vụ. Sàn lấy từ dòng của kênh, không từ báo cáo. Chỉ bản đang giữ kênh, nói về đúng lần nối hiện tại và
--    khi kênh còn nối, mới đổi được gì: báo cáo tới sau lúc ngắt, của lần nối cũ hay của bản khác đều bị bỏ qua. Trả các lần
--    đăng nhập được nhận; báo lại một lần đã nhận thì nhận lại đúng số ấy.
create function app.messaging_service_report(p_instance text, p_report jsonb) returns jsonb
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_instance uuid := p_instance::uuid;
  v_channel  public.messaging_channels;
  v_code     public.messaging_channel_codes;
  v_accepted jsonb := '[]';
  v_at       timestamptz;
  -- Tuổi dài nhất còn tính, để một con số vô lý không làm hỏng cả báo cáo.
  c_oldest   constant bigint := 31536000000;
  r          record;
begin
  if coalesce(current_setting('app.user_id', true), '') <> '' or coalesce(current_setting('app.company_id', true), '') <> '' then
    raise exception 'messaging_service_report: not for a person' using errcode = '42501';
  end if;
  perform 1 from public.messaging_channels c order by c.id for update;
  perform app.messaging_clean_codes();

  for r in
    select * from jsonb_to_recordset(p_report -> 'channels')
      as x("channelId" uuid, "generation" bigint, "state" text, "sinceMs" bigint, "reason" text, "lastMessageAgoMs" bigint)
  loop
    select * into v_channel from public.messaging_channels c
     where c.id = r."channelId" and c.generation = r."generation" and c.lease_instance = v_instance
       and c.state in ('connected', 'dropped');
    continue when not found;
    -- Một bản không có tệp chìa không được kết thúc phiên của bản khác.
    continue when r."reason" = 'key-missing' and v_channel.owner_instance is distinct from v_instance;
    v_at := greatest(v_channel.connected_at, now() - least(r."sinceMs", c_oldest) * interval '1 millisecond');
    -- Dịch vụ đã im quá 90 giây thì lúc mất không muộn hơn lần báo cuối của nó.
    if r."state" = 'dropped' and v_channel.service_seen_at < now() - interval '90 seconds' then
      v_at := least(v_at, v_channel.service_seen_at);
    end if;
    update public.messaging_channels c
       set state = case r."state" when 'open' then 'connected' else r."state" end,
           expired_reason = case when r."state" = 'expired' then coalesce(r."reason", 'refused') end,
           state_at = case when c.state = (case r."state" when 'open' then 'connected' else r."state" end)
                           then c.state_at else v_at end,
           last_message_at = greatest(c.last_message_at,
             case when r."lastMessageAgoMs" is not null then
               greatest(c.connected_at, now() - least(r."lastMessageAgoMs", c_oldest) * interval '1 millisecond') end),
           service_seen_at = now()
     where c.id = v_channel.id;
  end loop;

  for r in
    select * from jsonb_to_recordset(p_report -> 'attempts') as x("attemptId" uuid, "step" text, "image" text, "name" text)
  loop
    select * into v_code from public.messaging_channel_codes k where k.id = r."attemptId";
    continue when not found;
    select * into v_channel from public.messaging_channels c where c.id = v_code.channel_id;
    continue when v_channel.lease_instance is distinct from v_instance;

    if r."step" = 'connected' and v_code.step = 'connected' then
      -- Đã nhận rồi mà lời đáp không tới nơi. Nếu sàn đã ngắt từ lúc ấy thì không nhận lại.
      if v_channel.state in ('connected', 'dropped') and v_channel.owner_instance = v_instance then
        v_accepted := v_accepted
          || jsonb_build_object('attemptId', v_code.id, 'generation', v_channel.generation);
      end if;
    elsif v_code.step not in ('asking', 'waiting', 'scanned') then
      continue;
    elsif r."step" = 'connected' then
      update public.messaging_channels c
         set state = 'connected', state_at = now(), expired_reason = null,
             account_name = nullif(left(r."name", 200), ''),
             connected_by = v_code.requested_by, connected_at = now(),
             disconnected_by = null, disconnected_at = null,
             last_message_at = null, service_seen_at = now(),
             generation = c.generation + 1, owner_instance = v_instance
       where c.id = v_channel.id
      returning c.generation into v_channel.generation;
      update public.messaging_channel_codes k set step = 'connected', image = null, name = null where k.id = v_code.id;
      v_accepted := v_accepted || jsonb_build_object('attemptId', v_code.id, 'generation', v_channel.generation);
    elsif r."step" <> v_code.step and not (r."step" = 'waiting' and v_code.step = 'scanned') then
      update public.messaging_channel_codes k
         set step = r."step",
             image = case when r."step" = 'waiting' then r."image" end,
             name = case when r."step" = 'scanned' then nullif(left(r."name", 200), '') end,
             expires_at = coalesce(k.expires_at, now() + interval '100 seconds')
       where k.id = v_code.id;
    end if;
  end loop;

  return jsonb_build_object('accepted', v_accepted);
end $f$;

-- 7. Việc của một bản dịch vụ, và lần thuê 90 giây đi cùng. Kênh đang nối giao cho một bản: lần thuê còn trống, đã hết hay là
--    của chính nó, và nó giữ tệp chìa của lần nối này hoặc chính nó đã đăng nhập; bản khác chỉ đứng chờ. Bản nào còn giữ tệp
--    chìa của kênh không còn nối, hay của lần nối cũ, thì được bảo xoá. Lần quét đang mở giao theo cùng lần thuê, nên bản vừa
--    giữ kết nối cũ là bản làm lần quét mới, hoặc bản khác sau khi nó đã im 90 giây.
create function app.messaging_service_work(p_instance text, p_holds jsonb) returns jsonb
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_instance uuid := p_instance::uuid;
  v_channel  public.messaging_channels;
  v_holds    bigint;
  v_free     boolean;
  v_want     text;
  v_attempt  uuid;
  v_channels jsonb := '[]';
  v_attempts jsonb := '[]';
begin
  if coalesce(current_setting('app.user_id', true), '') <> '' or coalesce(current_setting('app.company_id', true), '') <> '' then
    raise exception 'messaging_service_work: not for a person' using errcode = '42501';
  end if;
  perform 1 from public.messaging_channels c order by c.id for update;
  perform app.messaging_clean_codes();

  for v_channel in select * from public.messaging_channels c order by c.id loop
    select max(h."generation") into v_holds
      from jsonb_to_recordset(p_holds) as h("companyId" uuid, "generation" bigint)
     where h."companyId" = v_channel.company_id;
    v_free := v_channel.lease_instance is null or v_channel.lease_instance = v_instance or v_channel.lease_until <= now();
    v_want := null;
    v_attempt := null;
    if v_channel.state in ('connected', 'dropped') then
      if v_free and (v_holds = v_channel.generation or v_channel.owner_instance = v_instance) then
        v_want := 'open';
      elsif v_holds <> v_channel.generation then
        v_want := 'closed';
      end if;
    else
      if v_holds is not null then
        v_want := 'closed';
      end if;
      if v_free then
        select k.id into v_attempt from public.messaging_channel_codes k
         where k.channel_id = v_channel.id and k.step in ('asking', 'waiting', 'scanned');
      end if;
    end if;

    if v_want is not null then
      v_channels := v_channels || jsonb_build_object('channelId', v_channel.id, 'companyId', v_channel.company_id,
                                                     'generation', v_channel.generation, 'want', v_want);
    end if;
    if v_attempt is not null then
      v_attempts := v_attempts || jsonb_build_object('attemptId', v_attempt, 'channelId', v_channel.id,
                                                     'companyId', v_channel.company_id);
    end if;
    if v_want = 'open' or v_attempt is not null then
      update public.messaging_channels c
         set lease_instance = v_instance, lease_until = now() + interval '90 seconds'
       where c.id = v_channel.id;
    end if;
  end loop;

  return jsonb_build_object('channels', v_channels, 'attempts', v_attempts);
end $f$;

-- 8. Vai chạy hai hàm. Vượt luật theo dòng như quy_hang_identity, vì dịch vụ không thuộc sàn nào; giữ nó lại là quyền: đọc và
--    sửa đúng hai bảng này, không thêm, không xoá, không bảng nào khác. Không ai đăng nhập được bằng nó, và vai đăng nhập của
--    ứng dụng không phải thành viên của nó.
do $$
begin
  if not exists (select from pg_roles where rolname = 'quy_hang_messaging') then
    create role quy_hang_messaging nologin nosuperuser nocreatedb nocreaterole bypassrls;
  end if;
  -- Như 001_vai_chu_khong_sieu_cap: vai chủ không siêu cấp phải SET được sang vai mới thì mới đổi chủ hàm được.
  if not (select rolsuper from pg_roles where rolname = current_user) then
    execute format('grant quy_hang_messaging to %I with set true, inherit true', current_user);
  end if;
end $$;
grant usage on schema public, app to quy_hang_messaging;
grant select, update on messaging_channels, messaging_channel_codes to quy_hang_messaging;

revoke all on function app.messaging_clean_codes() from public;
grant execute on function app.messaging_clean_codes() to quy_hang_app, quy_hang_messaging;

-- Đổi chủ cần quyền CREATE trên schema, chỉ trong lúc đổi (như 032).
grant create on schema app to quy_hang_messaging;
alter function app.messaging_service_report(text, jsonb) owner to quy_hang_messaging;
alter function app.messaging_service_work(text, jsonb) owner to quy_hang_messaging;
revoke create on schema app from quy_hang_messaging;
revoke all on function app.messaging_service_report(text, jsonb) from public;
revoke all on function app.messaging_service_work(text, jsonb) from public;
grant execute on function app.messaging_service_report(text, jsonb) to quy_hang_app;
grant execute on function app.messaging_service_work(text, jsonb) to quy_hang_app;
