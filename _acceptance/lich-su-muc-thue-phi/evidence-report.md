---
schema_version: 2
feature_slug: lich-su-muc-thue-phi
verdict: REJECT
failed_evals: ["E4","E5-db"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: d9d498d1117413eef38e5f5db5fa032866e4df30
human_signoff:
---

# Evidence Report: lich-su-muc-thue-phi

Round 2. Nội dung này thay toàn bộ round cũ; lịch sử round nằm ở mục Iterations.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS (mang từ vòng 1) |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS (mang từ vòng 1) |
| E4 | AC-4 | test | REJECT |
| E4-ui | AC-4 | ui-check | PASS |
| E5 | AC-5 | test | PASS |
| E5-ui | AC-5 | ui-check | PASS (carry-forward từ round 1) |
| E5-db | AC-5 | test | REJECT |
| E6 | AC-6 | test | PASS |
| E6-ui | AC-6 | ui-check | PASS |
| E6-khuon | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS (mang từ vòng 1) |
| E9-db | AC-9 | script | PASS |
| E9 | AC-9 | test | PASS |
| E10 | AC-10 | test | PASS (mang từ vòng 1) |
| E10-check | AC-10 | script | PASS |

Lệnh không gắn eval nào và đã hỏng: `bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E4` (phủ E4 và E5-db, lệnh kết thúc lỗi). Một lệnh này kéo cả hai eval cùng đỏ.

## Evidence

- eval: E2
  run_id: minted-lich-su-muc-thue-phi-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T04:40:43Z
  output: |
    Lệnh chạy xong, không in lỗi.

- eval: E4
  run_id: minted-lich-su-muc-thue-phi-E4-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T04:40:43Z
  output: |
    Ca 've-tay-giu-sau-doi-muc' đạt ở khổ 360, 414 và 1024, rồi hỏng ở khổ 1440 sau 5,4 giây:
    Error: Connection terminated unexpectedly (node_modules/pg/lib/client.js)
    Kết quả tổng: 1 failed, 13 skipped, 5 did not run, 5 passed (3.7m).
    Các ca 'dong-ve-tay-tren-db', 'cac-muc-tren-man', 'anh-ui-check', 'axe-sang-toi', 'anh-chung-minh' bị bỏ qua nên chưa được chạy ở cả bốn khổ.
    gac-hydration: 0 canh bao

- eval: E5-db
  run_id: minted-lich-su-muc-thue-phi-E5-db-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T04:40:43Z
  output: |
    Cùng lệnh với E4. Ca 'dong-ve-tay-tren-db' (phủ E5-db) nằm trong số ca bị bỏ qua
    sau khi kết nối cơ sở dữ liệu đứt ở khổ 1440, nên chưa được chạy ở khổ nào.

- eval: E4-ui
  run_id: minted-lich-su-muc-thue-phi-E4-ui-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-11-30T04:40:43Z
  screenshot: evidence/E4-truoc-1440.png
  observed: |
    Đã mở cả 4 khung (E4-truoc-1440, E4-sau-1440, E4-dat-lai-1440, E4-sau-360). Căn X (0602) giữ Về tay 2,88 tỷ trước và sau khi đổi phí môi giới, lên 2,91 tỷ sau khi đặt lại giá; căn Y (0601) ra 2,91 tỷ sau đổi.
    Thẻ điện thoại 360 cho X 2,88 tỷ, Y 3,24 tỷ, trùng khung 1440, bố cục không bị cắt chữ.
  network_observed: n-a (driver)

- eval: E5
  run_id: minted-lich-su-muc-thue-phi-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T04:40:43Z
  output: |
    Lệnh chạy xong, không in lỗi.

- eval: E6
  run_id: minted-lich-su-muc-thue-phi-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T04:40:43Z
  output: |
    Lệnh chạy xong, không in lỗi.

- eval: E6-ui
  run_id: minted-lich-su-muc-thue-phi-E6-ui-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-11-30T04:40:43Z
  screenshot: evidence/E6-ui-step1.png
  observed: |
    E6-A-1440-sang: màn Thuế phí liệt kê 3 khoản (thuế thu nhập cá nhân 2% bật, lệ phí trước bạ 0,5% tắt nhãn «Đã đổi», phí môi giới 1% bật), chân trang «Giá chào 3 tỷ bao phí → về tay 2,91 tỷ»; thẻ «Các mức đã áp» có 3 mức, mức từ 30/11/2026 mang nhãn «Đang áp», tên người hiện bằng [Tên].
    Khung tối 1440 cùng nội dung, đọc rõ; khung 360 xếp một cột, không tràn ngang; khung C (sàn chưa đổi mức) báo «Sàn chưa đổi mức lần nào» và về tay 2,895 tỷ.
  network_observed: n-a (driver)

- eval: E6-khuon
  run_id: minted-lich-su-muc-thue-phi-E6-khuon-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-11-30T04:40:43Z
  output: |
    13 tệp giao diện ngoài bản đồ

- eval: E7
  run_id: minted-lich-su-muc-thue-phi-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T04:40:43Z
  output: |
    Lệnh chạy xong, không in lỗi.

- eval: E9-db
  run_id: minted-lich-su-muc-thue-phi-E9-db-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T04:40:43Z
  output: |
    Lệnh chạy xong, không in lỗi.

- eval: E9
  run_id: minted-lich-su-muc-thue-phi-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T04:40:43Z
  output: |
    Lệnh chạy xong, không in lỗi.

- eval: E10-check
  run_id: minted-lich-su-muc-thue-phi-E10-check-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-11-30T04:40:43Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

### Mang sang từ round 1 (carry-forward)

Các eval dưới đây không bị delta chạm vào đường dẫn của chúng nên round này không chạy lại.

- eval: E1
  run_id: minted-lich-su-muc-thue-phi-E1-r1
  exit_code: 0
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T02:36:21Z
  carried_from_round: 1
  # carry-forward từ round 1 — delta không chạm paths của eval

- eval: E3
  run_id: minted-lich-su-muc-thue-phi-E3-r1
  exit_code: 0
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T02:36:21Z
  carried_from_round: 1
  # carry-forward từ round 1 — delta không chạm paths của eval

- eval: E5-ui
  run_id: minted-lich-su-muc-thue-phi-E5-ui-r1
  exit_code: 0
  verifier: config:executors.ui-check
  verified_at: 2026-11-30T02:36:21Z
  carried_from_round: 1
  # carry-forward từ round 1 — delta không chạm paths của eval
  screenshot: evidence/E5-ui-step1.png
  observed: |
    Bảy khung khớp nhau và khớp kỳ vọng. X 1440 sáng: căn 0602 có dòng "Về tay 2,88 tỷ · theo mức từ 30/11/2026: Thuế thu nhập cá nhân 2% · Phí môi giới 2%" kèm nhãn cam "mức cũ"; X 1440 tối giống hệt trong nền tối.
    Y (0601) Về tay 2,91 tỷ, phí môi giới 1%, không nhãn. V (1101) "theo mức từ trước" kèm "mức cũ". Z (1202) "Về tay bằng Giá chào (Không bao phí)". W (0801) không có dòng Về tay. X 360 dạng thẻ, cùng dòng X, không bị cắt.
  network_observed: n-a (driver)

- eval: E8
  run_id: minted-lich-su-muc-thue-phi-E8-r1
  exit_code: 0
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T02:36:21Z
  carried_from_round: 1
  # carry-forward từ round 1 — delta không chạm paths của eval

- eval: E10
  run_id: minted-lich-su-muc-thue-phi-E10-r1
  exit_code: 0
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T02:36:21Z
  carried_from_round: 1
  # carry-forward từ round 1 — delta không chạm paths của eval

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-lich-su-muc-thue-phi-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-11-30T04:40:43Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-lich-su-muc-thue-phi-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-11-30T04:40:43Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh trên cả HEAD lẫn baseline):
- E6-khuon: chạy `design-floor-khuon.mjs --kiem` và đạt cả trên mã cũ, nên chứng minh bộ chạy chứ không chứng minh tính năng; cần viết lại để assert hành vi mới hoặc xác nhận là lớp bảo vệ hồi quy có chủ ý.

Lưu ý về độ tin của E4-ui: E4-ui đạt nhờ bốn khung do các lần chạy đạt của spec lưu lại (11:47-11:52), trong khi lệnh E4 của round này đứt kết nối cơ sở dữ liệu ở khổ 1440. Khung ảnh khớp kỳ vọng nhưng không thay được ca 've-tay-giu-sau-doi-muc' ở 1440 và các ca bị bỏ qua.

Baseline không đo:
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E2: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6038c5d405d961bacbd0e390783566b454bea13a — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E4: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6038c5d405d961bacbd0e390783566b454bea13a — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E5: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6038c5d405d961bacbd0e390783566b454bea13a — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E6: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6038c5d405d961bacbd0e390783566b454bea13a — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E7: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6038c5d405d961bacbd0e390783566b454bea13a — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9-db: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6038c5d405d961bacbd0e390783566b454bea13a — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6038c5d405d961bacbd0e390783566b454bea13a — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Judge panels

Không có panel nào được đề xuất ở round này; không có mục judgment chờ người, `human_override` không áp dụng.

## Variance

none — mọi eval nhiều lần chạy đều đồng nhất (mọi eval round này chạy một lần, xác định)

## Iterations

Round 1: E1, E3, E5-ui, E8, E10 đạt và được mang sang round 2 (delta không chạm paths của chúng).
Round 2: E4, E5-db failed — lệnh `chay.sh E4` đứt kết nối cơ sở dữ liệu (Connection terminated unexpectedly) ở ca 've-tay-giu-sau-doi-muc' khổ 1440, 13 ca bị bỏ qua và 5 ca không chạy, nên E4 và E5-db chưa được chứng minh. Returned to implementation.
