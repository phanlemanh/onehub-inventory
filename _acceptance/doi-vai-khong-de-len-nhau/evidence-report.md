---
schema_version: 2
feature_slug: doi-vai-khong-de-len-nhau
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 6103d9187b8684b26bf876d57a84990a01561ce7
human_signoff: Phan Le Manh 2026-12-26
---

# Evidence Report: doi-vai-khong-de-len-nhau

còn 2 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-2 | ui-check | PASS |

## Evidence

- eval: E1
  run_id: minted-doi-vai-khong-de-len-nhau-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T03:41:21Z
  output: |
    E1: 1 cases passed in tests/db/doi-vai-khong-de.db.test.ts
    __EXIT=0

- eval: E2
  run_id: minted-doi-vai-khong-de-len-nhau-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T03:41:21Z
  output: |
    E2: 12/12 browser cases passed
    __EXIT=0

- eval: E3
  run_id: E3-45557
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T03:41:21Z
  output: |
    E3: 1 cases passed in tests/db/doi-vai-khong-de.db.test.ts
    __EXIT=0

- eval: E4
  run_id: minted-doi-vai-khong-de-len-nhau-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T03:41:21Z
  output: |
    E4: 1 cases passed in src/modules/identity/members-http.test.ts
    __EXIT=0

- eval: E5
  run_id: E5-55514
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T03:41:21Z
  output: |
    E5: 1 cases passed in src/modules/identity/members-http.test.ts
    __EXIT=0

- eval: E6
  run_id: 61449
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T03:41:21Z
  output: |
    E6: 22 cases passed in tests/db/nhat-ky-quan-tri.db.test.ts
    __EXIT=0

- eval: E7
  run_id: minted-doi-vai-khong-de-len-nhau-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T03:41:21Z
  output: |
    E7: 3 cases passed in tests/doi-vai-mot-cho-goi.test.ts
    __EXIT=0

- eval: E8
  run_id: 20261226034121
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-26T03:41:21Z
  screenshot: evidence/E8-step1.png
  observed: |
    E8-step1.png (360x800, sáng): hộp «Đổi vai» mở trên nền mờ, dòng «Chọn các vai của [Tên] R trong sàn. Cần ít nhất một vai.». Chỉ «Đầu chủ» được chọn; «Đầu khách», «Trưởng nhóm», «Quản trị sàn» bỏ trống. Ngay dưới các ô là chữ đỏ «Vai của người này vừa được người khác đổi. Các ô trên là vai mới; bạn chọn lại rồi lưu.», xuống 2 dòng, không cắt. Nút «Lưu» và «Thôi» hiện đủ. Không có câu về quản trị cuối cùng.

    E8-step2.png (360x800, tối): cùng nội dung; chữ trắng và câu đỏ đọc rõ trên nền hộp tối, không chữ bị cắt, chỉ «Đầu chủ» được chọn.

    E8-step3.png (1440x900, sáng): hộp giữa màn, 4 ô xếp 2 cột, chỉ «Đầu chủ» được chọn, câu báo nằm ngay dưới các ô, đọc rõ, có «Thôi» và «Lưu». Dòng của R phía sau (bị làm mờ) hiện một nhãn vai «Đầu chủ».

    E8-step4.png (1440x900, tối): cùng bố cục và trạng thái ô, câu báo đỏ và nhãn đọc rõ.

    Cả 4 khung: ô chưa chọn có viền/quầng đỏ (kiểu trạng thái lỗi). Điều này không trái Expected. Hai tệp vai-moi đều ghi «Đầu chủ», khớp các ô chọn.

    Ảnh đã commit trong _acceptance/.../evidence: hai ảnh 360 trùng từng byte với ảnh chụp lại (cùng shasum). Hai ảnh 1440 khác byte; đã mở xem, hộp, câu báo và ô chọn giống nhau.
  network_observed: n-a (driver)
  output: |
    Không khởi động dev server 3470 vì steps không mở trang; playwright.db.config.ts tự dựng và tự tắt server riêng. Network: không đọc được từ driver này.
    Frame đã lưu, trong /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/ntu-cham-sach/_acceptance/doi-vai-khong-de-len-nhau/evidence/: E8-step1.png (360 sáng), E8-step2.png (360 tối), E8-step3.png (1440 sáng), E8-step4.png (1440 tối), doi-vai-{360,1440}-{sang,toi}.png, doi-vai-360-vai-moi.txt, doi-vai-1440-vai-moi.txt.

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-doi-vai-khong-de-len-nhau-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-26T03:41:21Z

- cmd: npm run build
  run_id: minted-doi-vai-khong-de-len-nhau-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-26T03:41:21Z

- cmd: DATABASE_URL= make e2e
  run_id: bzzcoatq4
  exit_code: 0
  verified_at: 2026-12-26T03:41:21Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được ghi là xanh trên cả hai phía. Baseline của cả tám eval là n-a (không đo), nên vòng này không có bằng chứng đỏ trên code cũ cho eval nào.

Giá trị verified_at trong các khối trên là mốc của vòng chấm, lấy từ mã lượt 20261226034121, không phải giờ riêng của từng lệnh.

Baseline khong do:

- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh E1: bo qua baseline: tep _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 26e7b28ff7f22204f0ce2100d16635eef7ca460d — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh E2: bo qua baseline: tep _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 26e7b28ff7f22204f0ce2100d16635eef7ca460d — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh E3: bo qua baseline: tep _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 26e7b28ff7f22204f0ce2100d16635eef7ca460d — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh E4: bo qua baseline: tep _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 26e7b28ff7f22204f0ce2100d16635eef7ca460d — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh E5: bo qua baseline: tep _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 26e7b28ff7f22204f0ce2100d16635eef7ca460d — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh E6: bo qua baseline: tep _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 26e7b28ff7f22204f0ce2100d16635eef7ca460d — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh E7: bo qua baseline: tep _acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 26e7b28ff7f22204f0ce2100d16635eef7ca460d — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1–E8 đều đạt; ba lệnh suite (make check, npm run build, make e2e) đều đạt.

Round 2: chấm lại sau khi trộn main vào nhánh; E1–E8 và ba lệnh suite đều đạt. Kết luận chung để người quyết (PENDING-JUDGMENT); các mục soát mã nằm trong review-findings.md.

### Re-pin lần 1 — 2026-12-26, do ghép ZL-4 18fae2ca4 trước khi vào main
run_id: repin-20261226T110554Z-30979
sha: 6103d9187b8684b26bf876d57a84990a01561ce7 · suites: 3 lệnh exit 0 · evals: 7/7 eval máy đạt kỳ vọng · ngoài làn máy: E8 · diff chạm vật đo ngoài làn máy: E8 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E2 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E3 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E4 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E5 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E6 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E7 (vùng bị chạm: src/app/(app)/contacts/page.tsx)
