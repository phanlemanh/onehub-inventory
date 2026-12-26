-- 085_tra_loi_thanh_ket_qua_goi.sql · Câu trả lời của chủ nhà thành kết quả cuộc gọi (hàng ZL-6, hồ sơ tra-loi-thanh-ket-qua-goi,
-- quyết định 0107): điều máy hiểu từ một câu trả lời, căn nào đã ghi từ đó, ai đã bỏ qua, số lần hỏi máy trong ngày, và công tắc
-- của sàn (mặc định tắt). Không cột nào giữ chữ của tin. Gợi ý, dòng đã ghi và dấu bỏ qua mất cùng cuộc trò chuyện; cuộc gọi đã ghi
-- ở lại căn và không dẫn về ai. Cuộc gọi có thêm nguồn, và kết quả «Tăng giá» chỉ nhận từ Zalo.
-- Bài đo: tests/db/goi-y-tra-loi-bang.db.test.ts.

-- 1. Cuộc gọi: nghe ở đâu. Dòng cũ đều là gọi điện.
alter table owner_calls add column source text not null default 'Call' check (source in ('Call', 'ZaloMessage'));
alter table owner_calls drop constraint owner_calls_outcome_check;
alter table owner_calls add constraint owner_calls_outcome_check
  check (outcome in ('PriceLowered', 'PriceKept', 'Deposited', 'SoldHere', 'SoldElsewhere', 'NoAnswer',
                     'Talked', 'OwnerPaused', 'DetailsCompleted', 'DepositFell', 'OwnerResumed', 'StillPaused',
                     'OwnerChangedMind', 'WantsToRelist', 'PriceRaised'));
alter table owner_calls add constraint owner_calls_raised_from_zalo check (outcome <> 'PriceRaised' or source = 'ZaloMessage');

-- 2. Mỗi câu trả lời một dòng: from_seq đến to_seq là các tin của nó. Gợi ý cho căn nào thì tính lại mỗi lần có người mở, không lưu ở đây.
create table owner_reply_suggestions (
  id              uuid primary key default gen_random_uuid(),
  company_id      uuid not null references companies (id),
  conversation_id uuid not null,
  from_seq        bigint not null,
  to_seq          bigint not null,
  state           text not null default 'reading' check (state in ('reading', 'none', 'failed', 'suggested')),
  -- Đọc hỏng thì đọc lại một lần, không hơn.
  reads           smallint not null default 1 check (reads between 1 and 2),
  started_at      timestamptz not null default now(),
  -- PriceNew: chủ nhà nói một giá mới mà không nói tăng hay giảm; giá của từng căn cho biết.
  outcome         text check (outcome in ('PriceNew', 'PriceLowered', 'PriceKept', 'PriceRaised', 'Deposited', 'SoldElsewhere',
                                          'OwnerPaused', 'OwnerChangedMind', 'DepositFell', 'OwnerResumed', 'StillPaused')),
  price           bigint check (price > 0),
  -- Giá viết không có đơn vị, như «4.1».
  price_bare      numeric check (price_bare > 0),
  -- Tin cuối lúc có người ghi một căn từ gợi ý này: tin tới sau là một câu trả lời mới. Không nói là căn nào.
  recorded_to_seq bigint,
  constraint owner_reply_suggestions_one_reply unique (conversation_id, to_seq),
  constraint owner_reply_suggestions_of_conversation unique (company_id, conversation_id, id),
  constraint owner_reply_suggestions_conversation foreign key (company_id, conversation_id)
    references conversations (company_id, id) on delete cascade,
  constraint owner_reply_suggestions_order check (from_seq <= to_seq and recorded_to_seq >= to_seq),
  constraint owner_reply_suggestions_read check (
    (state = 'suggested') = (outcome is not null)
    and (coalesce(outcome, '') in ('PriceNew', 'PriceLowered', 'PriceRaised')) = (num_nonnulls(price, price_bare) = 1)
    and num_nonnulls(price, price_bare) <= 1)
);

-- 3. Mỗi căn đã ghi từ một gợi ý một dòng, nhiều nhất một. Lần bấm thứ hai đọc lại dòng này.
--    THỨ TỰ BA KHOÁ NGOÀI LÀ LUẬT, đừng đổi: thêm một dòng thì cơ sở dữ liệu khoá cuộc trước, rồi gợi ý, rồi căn, đúng thứ tự một lần
--    xoá dữ liệu cá nhân đi xuống. Hai việc gặp nhau thì một bên chờ, không bên nào kẹt.
create table owner_reply_records (
  company_id      uuid not null references companies (id),
  conversation_id uuid not null,
  suggestion_id   uuid not null,
  listing_id      uuid not null,
  -- Chỗ của tin cuối câu trả lời: người không đọc được gợi ý vẫn thấy dòng «Đã ghi» dưới đúng tin.
  to_seq          bigint not null,
  -- Mã của lần bấm: mất mạng rồi gửi lại thì cùng mã, nên máy chủ nói đúng «Đã ghi» chứ không «Đã ghi trước đó».
  request_id      uuid not null,
  -- Cuộc gọi nó đã thành, điền trong cùng giao dịch. Không khoá ngoài: sổ cuộc gọi không xoá dòng nào.
  call_id         uuid,
  outcome         text not null check (outcome in ('PriceLowered', 'PriceKept', 'Deposited', 'SoldHere', 'SoldElsewhere', 'NoAnswer',
                                                   'Talked', 'OwnerPaused', 'DetailsCompleted', 'DepositFell', 'OwnerResumed',
                                                   'StillPaused', 'OwnerChangedMind', 'WantsToRelist', 'PriceRaised')),
  -- Giá chào của căn sau khi ghi.
  price           bigint check (price > 0),
  edited          boolean not null,
  recorded_by     uuid not null,
  recorded_name   text not null check (char_length(recorded_name) between 1 and 200),
  recorded_at     timestamptz not null default now(),
  primary key (suggestion_id, listing_id),
  constraint owner_reply_records_1_conversation foreign key (company_id, conversation_id)
    references conversations (company_id, id) on delete cascade,
  constraint owner_reply_records_2_suggestion foreign key (company_id, conversation_id, suggestion_id)
    references owner_reply_suggestions (company_id, conversation_id, id) on delete cascade,
  constraint owner_reply_records_3_listing foreign key (listing_id, company_id)
    references listings (id, company_id) on delete cascade
);
create index owner_reply_records_conversation_idx on owner_reply_records (company_id, conversation_id);
create index owner_reply_records_listing_idx on owner_reply_records (listing_id);

-- 4. Ai đã bỏ qua gợi ý nào, mỗi người cho riêng mình.
create table owner_reply_dismissals (
  company_id      uuid not null references companies (id),
  conversation_id uuid not null,
  suggestion_id   uuid not null,
  user_id         uuid not null,
  at              timestamptz not null default now(),
  primary key (suggestion_id, user_id),
  constraint owner_reply_dismissals_suggestion foreign key (company_id, conversation_id, suggestion_id)
    references owner_reply_suggestions (company_id, conversation_id, id) on delete cascade
);

-- 5. Số lần hỏi máy của một sàn trong một ngày, theo giờ Việt Nam, như import_ai_call_days (052). Chỉ con số.
create table owner_reply_call_days (
  company_id uuid not null references companies (id),
  day        date not null,
  calls      integer not null check (calls > 0),
  primary key (company_id, day)
);

-- 6. Công tắc của sàn. Không có dòng nghĩa là tắt.
create table owner_reply_switches (
  company_id   uuid primary key references companies (id),
  reading      boolean not null default false,
  changed_by   uuid not null,
  changed_name text not null check (char_length(changed_name) between 1 and 200),
  changed_at   timestamptz not null default now()
);

-- 7. Bảng quyền, chép từ ontology/actions.yaml.
insert into app.permissions (action, role, scope) values
  ('readOwnerReply', 'ListAgent', 'own'),
  ('recordOwnerReply', 'ListAgent', 'own'),
  ('setReplyReading', 'CompanyAdmin', 'company');

-- 8. Luật theo dòng.
do $$
declare
  t text;
begin
  foreach t in array array['owner_reply_suggestions', 'owner_reply_records', 'owner_reply_dismissals', 'owner_reply_call_days',
                           'owner_reply_switches'] loop
    execute format('alter table %I enable row level security', t);
    execute format('alter table %I force row level security', t);
    execute format('create policy %I on %I for select using (company_id = app.current_company_id())', t || '_read', t);
    execute format('create policy %I on %I for insert with check (company_id = app.current_company_id())', t || '_insert', t);
    if t <> 'owner_reply_dismissals' then
      execute format('create policy %I on %I for update using (company_id = app.current_company_id()) '
                     'with check (company_id = app.current_company_id())', t || '_update', t);
    end if;
  end loop;
end $$;

-- Gợi ý và dấu bỏ qua: người giữ một căn của chủ nhà ấy. Hỏi thẳng chủ nhà của căn mình giữ, không dựa vào «đọc được cuộc»: người
-- được giao cuộc mà không giữ căn thì không thấy và không làm máy đọc.
create policy owner_reply_suggestions_read_by_permission on owner_reply_suggestions as restrictive for select
  using ((select app.allowed('readOwnerReply')) = 'own'
         and conversation_id in (select c.id from conversations c where c.contact_id in (select app.my_owner_contacts())));
create policy owner_reply_suggestions_insert_by_permission on owner_reply_suggestions as restrictive for insert
  with check ((select app.allowed('readOwnerReply')) = 'own'
              and conversation_id in (select c.id from conversations c where c.contact_id in (select app.my_owner_contacts())));
create policy owner_reply_suggestions_update_by_permission on owner_reply_suggestions as restrictive for update
  using ((select app.allowed('readOwnerReply')) = 'own'
         and conversation_id in (select c.id from conversations c where c.contact_id in (select app.my_owner_contacts())))
  with check ((select app.allowed('readOwnerReply')) = 'own'
              and conversation_id in (select c.id from conversations c where c.contact_id in (select app.my_owner_contacts())));
create policy owner_reply_dismissals_read_by_permission on owner_reply_dismissals as restrictive for select
  using (user_id::text = current_setting('app.user_id', true));
create policy owner_reply_dismissals_insert_by_permission on owner_reply_dismissals as restrictive for insert
  with check ((select app.allowed('readOwnerReply')) = 'own' and user_id::text = current_setting('app.user_id', true)
              and conversation_id in (select c.id from conversations c where c.contact_id in (select app.my_owner_contacts())));

-- Dòng đã ghi: người giữ đúng căn ấy, người đã ghi, người được giao cuộc, và người đọc được mọi cuộc của sàn. Đầu chủ chỉ giữ căn
-- khác của cùng chủ nhà thì không. Người được giao đọc đúng những căn mà hàng ZL-3 cho thấy cạnh cuộc (app.conversation_units, 075): thôi
-- được giao là thôi đọc; và chỉ đọc, luật thêm và luật sửa ở dưới vẫn đòi giữ căn hay chính người ghi. Người ghi đọc lại được để lần bấm lại sau khi mất mạng nói đúng «Đã ghi», kể cả khi căn đã sang tay người khác. Ba
-- người đầu phải đang là Đầu chủ: thôi vai ấy thì thôi đọc, dù còn đứng tên căn hay từng ghi.
create policy owner_reply_records_read_by_permission on owner_reply_records as restrictive for select
  using (((select app.allowed('recordOwnerReply')) = 'own'
          and (app.listing_kept_by_me(listing_id) or recorded_by::text = current_setting('app.user_id', true)
               or (conversation_id, listing_id) in (select u.conversation_id, u.listing_id from app.conversation_units() u (conversation_id, listing_id))))
         or (select app.allowed('viewConversations')) = 'company');
create policy owner_reply_records_insert_by_permission on owner_reply_records as restrictive for insert
  with check ((select app.allowed('recordOwnerReply')) = 'own' and recorded_by::text = current_setting('app.user_id', true)
              and app.listing_kept_by_me(listing_id));
-- Chỉ điền cuộc gọi, giá sau khi ghi và «đã sửa», một lần, ở dòng của chính mình.
create policy owner_reply_records_update_by_permission on owner_reply_records as restrictive for update
  using ((select app.allowed('recordOwnerReply')) = 'own' and recorded_by::text = current_setting('app.user_id', true)
         and call_id is null)
  with check ((select app.allowed('recordOwnerReply')) = 'own' and recorded_by::text = current_setting('app.user_id', true)
              and call_id is not null);

-- Số lượt: người làm máy đọc thì đếm; Quản trị sàn đọc được để biết hôm nay đã hết lượt.
create policy owner_reply_call_days_read_by_permission on owner_reply_call_days as restrictive for select
  using ((select app.allowed('readOwnerReply')) is not null or (select app.allowed('setReplyReading')) is not null);
create policy owner_reply_call_days_insert_by_permission on owner_reply_call_days as restrictive for insert
  with check ((select app.allowed('readOwnerReply')) is not null);
create policy owner_reply_call_days_update_by_permission on owner_reply_call_days as restrictive for update
  using ((select app.allowed('readOwnerReply')) is not null)
  with check ((select app.allowed('readOwnerReply')) is not null);

-- Công tắc: ai đọc được cuộc trò chuyện hay kết nối thì đọc; chỉ Quản trị sàn đổi, đứng tên mình.
create policy owner_reply_switches_read_by_permission on owner_reply_switches as restrictive for select
  using ((select app.allowed('viewConversations')) is not null or (select app.allowed('viewMessagingChannel')) is not null);
create policy owner_reply_switches_insert_by_permission on owner_reply_switches as restrictive for insert
  with check ((select app.allowed('setReplyReading')) = 'company' and changed_by::text = current_setting('app.user_id', true));
create policy owner_reply_switches_update_by_permission on owner_reply_switches as restrictive for update
  using ((select app.allowed('setReplyReading')) = 'company')
  with check ((select app.allowed('setReplyReading')) = 'company' and changed_by::text = current_setting('app.user_id', true));

-- 9. Quyền của vai API: chỉ cột đổi được; không xoá gì. Dịch vụ giữ kết nối Zalo (quy_hang_messaging) không có quyền nào ở đây.
revoke all on owner_reply_suggestions, owner_reply_records, owner_reply_dismissals, owner_reply_call_days, owner_reply_switches
  from public;
grant select, insert on owner_reply_suggestions, owner_reply_records, owner_reply_dismissals, owner_reply_call_days,
  owner_reply_switches to quy_hang_app;
grant update (state, reads, started_at, outcome, price, price_bare, recorded_to_seq) on owner_reply_suggestions to quy_hang_app;
grant update (call_id, price, edited) on owner_reply_records to quy_hang_app;
grant update (calls) on owner_reply_call_days to quy_hang_app;
grant update (reading, changed_by, changed_name, changed_at) on owner_reply_switches to quy_hang_app;

-- 10. «Chủ nhà này còn căn khác mà tôi không giữ không?» Có thì một lần bấm không đủ chắc là căn nào. Chủ kho cho hàm này ở Cổng
--     Kế hoạch (sổ quyết định d-20261224T230822Z-42). Chỉ trả có hay không: không căn nào, không mã, không tên, không số đếm; và chỉ cho
--     người đang giữ một căn của chính chủ nhà ấy. Căn chưa gỡ đều tính, dù ở trạng thái nào.
create function app.owner_has_unit_elsewhere(p_contact uuid) returns boolean
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    text := current_setting('app.user_id', true);
begin
  if v_company is null or app.allowed('readOwnerReply') is distinct from 'own'
     or not exists (select from public.listing_owners o
                      join public.listings l on l.id = o.listing_id and l.company_id = o.company_id
                     where o.contact_id = p_contact and o.company_id = v_company and o.removed_at is null
                       and l.removed_at is null and l.list_agent_user_id::text = v_user) then
    raise exception 'owner_has_unit_elsewhere: only for an owner of a unit you keep' using errcode = '42501';
  end if;
  return exists (select from public.listing_owners o
                   join public.listings l on l.id = o.listing_id and l.company_id = o.company_id
                  where o.contact_id = p_contact and o.company_id = v_company and o.removed_at is null
                    and l.removed_at is null and l.list_agent_user_id::text is distinct from v_user);
end $f$;

grant create on schema app to quy_hang_identity;
alter function app.owner_has_unit_elsewhere(uuid) owner to quy_hang_identity;
revoke all on function app.owner_has_unit_elsewhere(uuid) from public;
revoke create on schema app from quy_hang_identity;
do $$
declare
  r text;
begin
  -- Ba vai của Supabase không chạm được gì mới ở đây.
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on owner_reply_suggestions, owner_reply_records, owner_reply_dismissals, owner_reply_call_days, '
                     'owner_reply_switches from %I', r);
      execute format('revoke all on function app.owner_has_unit_elsewhere(uuid) from %I', r);
    end if;
  end loop;
end $$;
grant execute on function app.owner_has_unit_elsewhere(uuid) to quy_hang_app;
