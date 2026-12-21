-- 051_so_do_toc_do.sql · Số đo tốc độ của người dùng thật (WebVitalSample, hàng 20a, hồ sơ cwv-nguoi-dung-that, quyết
-- định 0086). Trình duyệt của người làm việc gửi LCP, INP, CLS của mỗi lần tải trang về cửa POST /api/v1/web-vitals; mỗi
-- số là một dòng của sàn trong phiên, kèm mã màn và khổ máy, không người, không đường dẫn, không chữ của màn. Bảng của sàn
-- như mọi bảng (SP-1): company_id, luật theo dòng ép buộc. Vai API chỉ được thêm dòng, cho sàn của phiên, khi bảng quyền
-- cho recordWebVitals; không được đọc, sửa, xoá. Lệnh số đo của đợt (tools/so-do, hàng 20) đọc tổng bằng quyền chủ trong
-- giao dịch chỉ đọc (chủ kho chọn ở Cổng Phạm vi 17/12, Hỏi-3). Số 051 do giám sát đợt giữ cho hàng này.

-- 1. Bảng của sàn. Mã màn và khổ máy thuộc danh sách đóng; LCP, INP trong 0–60 000 ms, CLS trong 0–10.
create table if not exists web_vital_samples (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references companies (id),
  metric      text not null constraint web_vital_samples_metric_check check (metric in ('LCP', 'INP', 'CLS')),
  value       double precision not null,
  screen      text not null constraint web_vital_samples_screen_check
                check (screen in ('today', 'inventory', 'contacts', 'sent', 'settings', 'nhap-tep', 'khac')),
  form_factor text not null constraint web_vital_samples_form_factor_check
                check (form_factor in ('phone', 'tablet', 'desktop')),
  recorded_at timestamptz not null default now(),
  constraint web_vital_samples_value_check check (
    value >= 0 and value <> 'NaN'::double precision
    and value <= case metric when 'CLS' then 10 else 60000 end)
);
-- Lệnh số đo đọc theo sàn, chỉ số và kỳ.
create index if not exists web_vital_samples_company_metric_at
  on web_vital_samples (company_id, metric, recorded_at);

alter table web_vital_samples enable row level security;
alter table web_vital_samples force row level security;

do $$
begin
  -- Luật đọc theo sàn có để bộ kiểm cách ly thấy đủ dạng (mọi bảng của sàn có luật đọc); vai API không có quyền select
  -- nên không đọc được dòng nào, kể cả dòng của chính sàn.
  if not exists (select from pg_policies where tablename = 'web_vital_samples' and policyname = 'web_vital_samples_read') then
    create policy web_vital_samples_read on web_vital_samples for select
      using (company_id = app.current_company_id());
  end if;
  if not exists (select from pg_policies where tablename = 'web_vital_samples' and policyname = 'web_vital_samples_insert') then
    create policy web_vital_samples_insert on web_vital_samples for insert
      with check (company_id = app.current_company_id());
  end if;
  -- Luật thu hẹp: chỉ khi bảng quyền cho recordWebVitals. Postgres AND với luật theo sàn ở trên.
  if not exists (select from pg_policies
                 where tablename = 'web_vital_samples' and policyname = 'web_vital_samples_insert_by_permission') then
    create policy web_vital_samples_insert_by_permission on web_vital_samples as restrictive for insert
      with check (app.allowed('recordWebVitals') is not null);
  end if;
end $$;

revoke all on web_vital_samples from public;
grant insert on web_vital_samples to quy_hang_app;

-- 2. Bảng quyền (hàng 9a): thao tác của hàng này, chép từ ontology/actions.yaml — bốn vai, phạm vi sàn.
insert into app.permissions (action, role, scope) values
  ('recordWebVitals', 'ListAgent', 'company'),
  ('recordWebVitals', 'BuyerAgent', 'company'),
  ('recordWebVitals', 'TeamLead', 'company'),
  ('recordWebVitals', 'CompanyAdmin', 'company')
on conflict do nothing;
