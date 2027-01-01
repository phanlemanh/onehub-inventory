-- 093_bo_chu_goc_cua_lan_nap.sql · Chữ của ô không vào căn thôi nằm mãi trong lần nạp tệp (hồ sơ nap-tep-xoa-chu-goc, quyết định
-- 0116; chủ kho duyệt ngày 31/12/2026). Lần nạp giữ nguyên văn ô không có chỗ trên căn, và chữ ấy có thể mang tên hay số máy của chủ
-- nhà. Từ tệp này chữ mất trong ba lúc: hoàn tác lần nạp; một người được xoá dữ liệu cá nhân thì mọi chữ gốc của sàn ấy; và quá 30 ngày.
-- Chỉ bỏ chữ: số ô, dòng, tên cột và lý do ở lại, nên màn vẫn đếm đúng.
-- Tệp này không dựa vào 090, 091, 092 và không chạm nhật ký quản trị: hai thứ tự áp cho ra cùng một lược đồ.
-- Bài đo: tests/db/nap-tep-xoa-chu-goc.db.test.ts; ca nhap-excel-theo-san ở db/tests/cach-ly.sql.

-- 1. Dấu: lúc chữ của lần nạp này được bỏ; trống là còn chữ. Vai danh tính chỉ ghi dấu này. Nó không đọc và không sửa được cột nào có
--    chữ: chữ được cắt bởi trigger ở mục 2, ngay trên dòng đang ghi.
alter table import_runs add column text_dropped_at timestamptz;

-- 2. Bỏ chữ: lúc ghi dấu, và mọi lần ghi sau đó, nên không lần ghi nào đưa chữ trở lại được. Lần hoàn tác tự ghi dấu, trong chính giao
--    dịch của người hoàn tác, nên hoàn tác hỏng thì chữ còn nguyên. Không cần đặc quyền: hàm không đọc dòng nào của sàn, chỉ sửa dòng
--    đang ghi.
--    Vai API sửa được cả bảng lần nạp (015), nên hàm tự chặn. Vai danh tính và chủ bảng ghi được dấu. Người của sàn chỉ ghi được dấu
--    khi đủ ba điều: có quyền hoàn tác ở mức cả sàn (undoImport), lần nạp đã quá hạn, và chữ của nó đã được đọc lại (021). Đó là lối của
--    `make don-chu-goc` cho sàn thôi nạp tệp; tường ngăn giữa các sàn (015) giữ người ấy trong sàn của mình. Không ai gỡ được dấu.
--    30 ngày ở đây phải bằng app.import_text_keep(): vai API không gọi được hàm ấy; bài đo giữ hai số bằng nhau.
--    Mỗi cột chỉ GIỮ những khoá kê ở đây; khoá mới mà chưa ai kê thì mất, không phải còn.
--    · kept: số phần tử và thứ tự giữ nguyên, vì màn đếm ô bằng jsonb_array_length(kept) và lượt ghi cuối đọc lại row, why.
--    · columns: lượt cuối gửi lại còn đọc các dữ kiện này để trả lời y như trước. Lần chưa ghi xong thì bỏ trọn cột: lượt ghi sau thấy
--      cột trống sẽ từ chối và mời mở lại tệp, lối đã có từ 036; để nó ghi tiếp thì dòng mất dự án của nó mà không ai hay.
--    · contexts: ghi xong thì không ai đọc lại, nên bỏ trọn.
create function app.import_runs_drop_text() returns trigger
  language plpgsql
  set search_path = pg_catalog, pg_temp
as $f$
begin
  if (tg_op = 'INSERT' or new.text_dropped_at is distinct from old.text_dropped_at)
     and current_user <> 'quy_hang_identity'
     and current_user <> (select pg_get_userbyid(c.relowner) from pg_class c where c.oid = tg_relid) then
    if tg_op = 'INSERT' or old.text_dropped_at is not null
       or app.allowed('undoImport') is distinct from 'company'
       or old.created_at >= now() - interval '30 days' or old.file_values_read_at is null then
      raise exception 'forbidden' using errcode = '42501';
    end if;
    new.text_dropped_at := now();
  end if;
  new.text_dropped_at := coalesce(new.text_dropped_at, now());
  new.kept := coalesce((
    select jsonb_agg(jsonb_build_object('row', e -> 'row', 'header', e -> 'header', 'why', e -> 'why') order by i)
      from jsonb_array_elements(new.kept) with ordinality as x (e, i)), '[]'::jsonb);
  new.columns := case when new.status = 'done' then (
    select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
             'index', e -> 'index', 'header', e -> 'header', 'mark', e -> 'mark', 'why', e -> 'why', 'composed', e -> 'composed',
             'target', case when e -> 'target' ? 'newField'
                            then jsonb_build_object('newField', jsonb_build_object('name', e #> '{target,newField,name}',
                                   'kind', e #> '{target,newField,kind}', 'options', '[]'::jsonb))
                            else e -> 'target' end,
             'facts', (select jsonb_object_agg(f.key, f.value)
                         from jsonb_each(case when jsonb_typeof(e -> 'facts') = 'object' then e -> 'facts' end) f
                        where f.key in ('priceUnit', 'priceAs', 'priceGuessed', 'priceDoubt', 'priceMedian', 'readOn', 'leftRows',
                                        'textRows', 'splitAs', 'wholeRows')))) order by i)
      from jsonb_array_elements(new.columns) with ordinality as x (e, i)) end;
  new.contexts := '[]'::jsonb;
  -- Lệnh đọc lại dừng hẳn khi gặp ô không còn chữ, nên lần đã bỏ chữ thì không còn gì để đọc.
  new.file_values_read_at := coalesce(new.file_values_read_at, now());
  return new;
end $f$;
create trigger import_runs_opens_with_text before insert on import_runs
  for each row when (new.text_dropped_at is not null) execute function app.import_runs_drop_text();
create trigger import_runs_drops_text before update on import_runs
  for each row when (old.text_dropped_at is not null or new.text_dropped_at is not null or new.status = 'undone')
  execute function app.import_runs_drop_text();

-- 3. Hạn giữ, bằng hạn giữ ảnh đã gỡ.
create function app.import_text_keep() returns interval
  language sql immutable parallel safe
  set search_path = pg_catalog, pg_temp
as $f$ select interval '30 days' $f$;

-- 4. Những lần nạp của một sàn chưa bỏ chữ. p_before trống: mọi lần. Có p_before: lần mở từ trước lúc ấy, trừ lần cũ mà
--    `make tin-rao-doc-lai` chưa đọc (021): lệnh ấy còn cần chữ để điền giá trị cho căn, đọc xong thì lượt dọn sau lấy nốt.
--    Hàm này và các hàm ở mục 3, 5 là đồ trong nhà: vai API không gọi được.
create function app.import_text_due(p_company uuid, p_before timestamptz) returns setof uuid
  language sql stable
  set search_path = pg_catalog, pg_temp
as $f$
  select r.id
    from public.import_runs r
   where r.company_id = p_company
     and r.text_dropped_at is null
     and (p_before is null or (r.created_at < p_before and r.file_values_read_at is not null))
$f$;

-- 5. Ghi dấu cho những lần ấy, trả số lần đã ghi. Mọi lần (p_before trống) thì chờ lượt đang ghi xong rồi mới bỏ. Theo hạn thì bỏ qua
--    dòng ai đó đang giữ, lần sau lấy: người mở một lần nạp mới không phải chờ người đang hoàn tác một lần cũ, và hai bên không chờ
--    vòng nhau.
create function app.forget_import_text(p_company uuid, p_before timestamptz) returns integer
  language plpgsql volatile
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_ids uuid[];
  v_n   integer;
begin
  if p_before is null then
    select coalesce(array_agg(x.id), '{}') into v_ids
      from (select r.id from public.import_runs r where r.company_id = p_company order by r.id for update) x;
  else
    select coalesce(array_agg(x.id), '{}') into v_ids
      from (select r.id from public.import_runs r
             where r.id in (select d.id from app.import_text_due(p_company, p_before) d (id))
             order by r.id for update skip locked) x;
  end if;
  update public.import_runs r
     set text_dropped_at = now()
   where r.id = any (v_ids)
     and r.id in (select d.id from app.import_text_due(p_company, p_before) d (id));
  get diagnostics v_n = row_count;
  return v_n;
end $f$;

-- 6. Xoá dữ liệu một người: mọi chữ gốc của sàn ấy, trong cùng giao dịch. Sàn lấy từ chính dòng liên hệ. Không cần đặc quyền: 049
--    chỉ cho vai danh tính đổi erased_at (app.erase_contact), nên hàm này luôn chạy bằng vai ấy; vai khác thì bị từ chối và lần xoá hỏng.
create function app.import_text_follows_erase() returns trigger
  language plpgsql
  set search_path = pg_catalog, pg_temp
as $f$
begin
  perform app.forget_import_text(new.company_id, null);
  return null;
end $f$;
create trigger import_text_follows_erase after update of erased_at on contacts
  for each row when (old.erased_at is null and new.erased_at is not null)
  execute function app.import_text_follows_erase();

-- 7. Hạn giữ: kho không có lịch tự chạy, nên lần quá hạn được dọn khi chính sàn ấy mở lần nạp kế tiếp. Sàn thôi nạp thì dùng
--    `make don-chu-goc` (mục 2). Hàm duy nhất đặc quyền (security definer), thuộc vai danh tính và khoá search_path, vì: người mở có thể
--    là Đầu chủ, chỉ sửa được lần nạp của mình, còn lần quá hạn là của mọi người. Vai danh tính đọc được năm cột không có chữ của lần nạp
--    và sửa được đúng một cột, là dấu ở mục 1.
create function app.import_text_expires() returns trigger
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
begin
  perform app.forget_import_text(new.company_id, now() - app.import_text_keep());
  return null;
end $f$;
create trigger import_text_expires after insert on import_runs
  for each row execute function app.import_text_expires();

-- 8. Chủ và quyền gọi.
grant select (id, company_id, created_at, file_values_read_at, text_dropped_at) on import_runs to quy_hang_identity;
grant update (text_dropped_at) on import_runs to quy_hang_identity;
grant create on schema app to quy_hang_identity;
do $$
declare
  f text;
  r text;
begin
  alter function app.import_text_expires() owner to quy_hang_identity;
  foreach f in array array[
    'app.import_runs_drop_text()', 'app.import_text_keep()', 'app.import_text_due(uuid, timestamptz)',
    'app.forget_import_text(uuid, timestamptz)', 'app.import_text_follows_erase()', 'app.import_text_expires()'] loop
    execute format('revoke all on function %s from public', f);
    foreach r in array array['anon', 'authenticated', 'service_role'] loop
      if exists (select from pg_roles where rolname = r) then
        execute format('revoke all on function %s from %I', f, r);
      end if;
    end loop;
  end loop;
end $$;
revoke create on schema app from quy_hang_identity;
grant execute on function app.import_text_keep(), app.import_text_due(uuid, timestamptz), app.forget_import_text(uuid, timestamptz)
  to quy_hang_identity;

-- 9. Các lần nạp có từ trước, theo đúng luật mới. Lần cũ không có ô nào để đọc lại thì coi như đã đọc, vì hàm ở mục 4 không nhìn vào chữ.
--    Rồi tới lần đã hoàn tác, và lần quá hạn của từng sàn.
update import_runs set file_values_read_at = now()
 where file_values_read_at is null and not kept @> '[{"why": "unit-attribute"}]'::jsonb;
update import_runs set text_dropped_at = now() where status = 'undone';
select app.forget_import_text(c.id, now() - app.import_text_keep()) from companies c;
