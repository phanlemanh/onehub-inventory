---
schema_version: 1
feature: Lệnh đưa bản lên production chạy bộ kiểm cách ly chỉ đọc trên chính cơ sở dữ liệu của production, sau vai-dang-nhap và trước dung, bằng hai chuỗi kết nối job đã có — không ai cầm khoá
slug: kiem-cach-ly-khi-len-production
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [cli, docs]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-18
design_doc: docs/superpowers/specs/2026-12-18-kiem-cach-ly-khi-len-production-design.md
---

# Acceptance Contract: kiem-cach-ly-khi-len-production

## Context

`make deploy ENV=staging` chạy bước `cach-ly` (bộ kiểm chỉ đọc `db/scripts/cach-ly-dich.sh`, bốn ca của SP-1) trên cơ sở
dữ liệu của bản thử. `make deploy ENV=production` không có bước ấy: hàng 22 (`_acceptance/moi-truong-thu-va-ban-that`,
AC-3) đặt `ban-thu-truoc` vào chỗ của nó. Vậy cơ sở dữ liệu thật chưa từng được kiểm cách ly, dù hai dự án Supabase có
quyền và cấu hình riêng. Chạy tay `make cach-ly-dich` cũng không được: nó cần mật khẩu vai đăng nhập trên máy, mà mật khẩu
ấy chỉ nằm ở GitHub (`docs/van-hanh/README.md`, «Mật khẩu vai đăng nhập ở máy chủ kho»).

Job production trên GitHub đã có `MIGRATE_DATABASE_URL` và `LOGIN_DB_PASSWORD`, và bước `vai-dang-nhap` đã dựng
`LOGIN_DATABASE_URL`. Vòng này thêm `cach-ly` vào thứ tự bước của production, đúng chỗ của bản thử: sau `vai-dang-nhap`,
trước `dung`. Không ai phải cầm khoá. Mã đã có trên nhánh ở commit `83c7468e6` (bài kiểm viết trước: 4 bài đỏ, rồi xanh).

Kiểm trước 18/12 bằng SQL chỉ đọc trên dự án production: ba ca đọc danh mục (luật dòng ép, vai Supabase không quyền, vai
đăng nhập không chủ) đều đạt — 30 bảng công ty (`evidence/kiem-truoc-production.md`). Ca thứ tư (phiên vai đăng nhập) chỉ
đo được trong job.

Source input: giám sát đợt chọn lối (a) ngày 18/12 sau chẩn đoán production; nhánh cắt từ `origin/main` ở `680629966`.

## Criteria

- AC-1: Given repo ở nhánh này; When đọc `STEPS` xuất từ `tools/deploy/len-ban.mjs`; Then `STEPS.production` là
  `cau-hinh, ban-thu-truoc, migration, danh-muc, bien, vai-dang-nhap, cach-ly, dung, kiem-nhanh, gan-ten-mien,
  kiem-nhanh-ten-mien` và `STEPS.staging` không đổi.
- AC-2: Given máy giả của tệp kiểm (vercel, psql, sức khoẻ, bộ kiểm cách ly giả ghi lần gọi); When chạy `make deploy` đường
  xanh ở từng môi trường; Then mỗi môi trường in đủ dòng đạt theo `STEPS` của nó, có dòng `deploy <ENV>: cach-ly đạt`, bộ
  kiểm cách ly chạy đúng một lần và thấy cả hai chuỗi kết nối (`cach-ly 2 bien`), sau lần đặt mật khẩu vai đăng nhập
  (`psql vai`) và trước lệnh `vercel` đầu tiên.
- AC-3: Given bộ kiểm cách ly giả đỏ (`bang khong ep luat dong: listing`); When chạy `make deploy ENV=production`; Then lệnh
  dừng ở `cach-ly` với dòng `deploy production: cach-ly ĐỎ — bộ kiểm cách ly đỏ: bang khong ep luat dong: listing`, rồi
  `deploy production: DỪNG ở cach-ly — tên miền không đổi`; không bước nào sau nó chạy, không lệnh `vercel` nào chạy.
- AC-4: Given ma trận bước đỏ và nhóm «lùi sau gắn tên miền» của tệp kiểm; When chạy ở cả hai môi trường; Then mọi ca xanh
  với vị trí bước đọc từ `STEPS` của chính môi trường (production nay dài hơn staging một bước), không ca nào bị bỏ.
- AC-5: Given sổ tay `docs/van-hanh/dua-ban-len.md`; When đọc dòng «Đạt khi» của bước 5 (bản thật); Then nó kể mười một
  dòng đạt theo đúng `STEPS.production` (ca E4 đọc thứ tự từ chính lệnh); và hàng `cach-ly` «vai anon/authenticated co
  quyen» của bảng «Đỏ thì làm gì» chỉ SQL Editor của dự án môi trường đang đỏ, không còn ghi «dự án bản thử».
- AC-6: Given giá trị mốc cho mọi biến bí mật; When chạy đường xanh, và chạy đường bộ kiểm cách ly đỏ mà bộ kiểm in lại
  `MIGRATE_DATABASE_URL` và `LOGIN_DATABASE_URL` (như psql in lỗi kết nối); Then không dòng nào của lượt chứa một giá trị
  mốc, lệnh vẫn dừng ở `cach-ly` với tên miền không đổi.
- AC-8: Given Postgres của làn đã áp migration; When chạy chính `db/scripts/cach-ly-dich.sh` (bộ thật mà bước mới gọi) với
  địa chỉ vai chủ và vai đăng nhập; Then mọi ca in `ok <ca>`, dòng cuối `cach-ly-dich: <n> ca đạt`, số cơ sở dữ liệu và số
  dòng mọi bảng trước bằng sau (bộ chỉ đọc); bản phá đỏ với thông điệp ghim.
- AC-7: Given nhánh ở HEAD; When chạy các bộ kiểm chung của kho (`make check`, build, e2e); Then đều thoát 0.

## Coverage

Không quét không gian tiêu chí: dòng sổ `descope` «bỏ coverage-scan». Không gian nhỏ, liệt kê trọn:

| Trục | Tiêu chí |
| --- | --- |
| Môi trường: staging · production | AC-1, AC-2, AC-4 |
| Kết cục bước mới: xanh · đỏ | AC-2 · AC-3 |
| Vị trí: sau `vai-dang-nhap` · trước `dung`/vercel | AC-1, AC-2 |
| Bước khác không lệch vì thứ tự đổi | AC-4 |
| Người vận hành đọc: sổ tay | AC-5 |
| Bí mật không rò: xanh · đỏ in chuỗi kết nối | AC-6 |
| Bộ thật chỉ đọc trên đích | AC-8 |
| Kho còn xanh | AC-7 |

## Out of scope

- Sửa `.github/workflows/` hay `governance/`; job production đã có đủ biến.
- Chạy bộ cách ly đầy đủ `db/scripts/cach-ly.sh` (tạo và xoá cơ sở nháp) trên Supabase thật — vẫn chỉ chạy trên Postgres
  của làn và CI.
- Đổi mục tiêu `make cach-ly-dich` hay cách giữ mật khẩu vai đăng nhập trên máy chủ kho.
- Đổi thứ tự bước của staging.

## Notes

- Known limits (khai trước): (1) bài kiểm dùng bộ kiểm cách ly giả; lần đầu bước thật chạy trên production là lượt Deploy
  kế tiếp sau khi gộp — kết quả đọc ở nhật ký job (`deploy production: cach-ly đạt`). (2) Đường nền hạ tầng chưa đo lúc
  mở vòng: khoá `s4` của Studio do dãy khác giữ, không chạy bộ nặng. (3) Lượt đầu trên production đỏ ở `cach-ly` (ca phiên
  vai đăng nhập chưa từng đo ở đó) thì bản đang chạy giữ nguyên; làm theo hàng `cach-ly` của bảng «Đỏ thì làm gì» (AC-5).
- Known limits — chọn ở Cổng Bằng chứng 2026-12-18:
  - Ngoài-1: Bài kiểm xác nhận bước kiểm cách ly nhận đủ hai chuỗi kết nối, chưa so chúng đúng là của môi trường đang lên bản.
  - Ngoài-2: Bài kiểm chống lộ mật khẩu chưa ghim dấu che trong đầu ra; nó có thể xanh cả khi bộ kiểm giả không in chuỗi kết nối.
- SP-1: vòng chạm bộ kiểm của SP-1 (đưa nó lên production), không sửa luật dòng, vai hay cửa `withCompany`.
