---
schema_version: 2
feature_slug: chuan-hoa-he-design-2
verdict: BLOCKED
failed_evals: ["E1","E14"]
reason: "ui-check:E9 không chạy được. Các tệp bằng chứng mà các bước nêu tên không tồn tại: evidence/chuyen-dong/ không có mo-0/1/2.png, sau-0/1/2.png, mo-360-0/1.png (chỉ có chín tệp chuyen-dong-{mo,doi,dong}-N-Xms.png, không tệp nào là khung điện thoại 360); evidence/pha/ không tồn tại nên thiếu mo-khong-chuyen-dong-1.png và không làm được phép kiểm chiều đỏ. Máy chủ dev tại http://127.0.0.1:3470 từ chối kết nối và người chấm không tự khởi động. Các khung tên khác không được chấm vì đó không phải phép kiểm E9 đòi."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: a781e260d2572e62bae18b386f844854c314e56e
human_signoff:
---

# Evidence Report: chuan-hoa-he-design-2

Vòng 1. Verdict tổng: BLOCKED (E9 không chạy được). Ngoài ra E1 và E14 không đạt.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | FAIL |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-3 | script | PASS |
| E5 | AC-4 | script | PASS |
| E6 | AC-5 | script | PASS |
| E7 | AC-6 | script | PASS |
| E8 | AC-7 | script | PASS |
| E9 | AC-7 | ui-check | BLOCKED |
| E10 | AC-8 | script | PASS |
| E11 | AC-8 | test | PASS |
| E12 | AC-9 | script | PASS |
| E13 | AC-10 | script | PASS |
| E14 | AC-1 | ui-check | FAIL |
| E15 | AC-1 | script | PASS |
| E16 | AC-4 | script | PASS |
| E17 | AC-9 | script | PASS |
| E18 | AC-10 | script | PASS |
| E19 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-chuan-hoa-he-design-2-E1-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:01:08Z
  output: |
    Chạy 8 bài, 4 worker. Chiều đỏ «the check goes red on the broken rules» xanh ở cả 4 khổ.
    Bài chính «a click on a plain or locked cell selects it» ở 1440 hết giờ 30 s:
    locator.evaluateAll: Target page, context or browser has been closed (phone-list.ts:23, qua regionReady, oCua, rowIdOf).
    3 bài ở 360, 414, 1024 bị bỏ qua (khổ ngoài phạm vi AC-1). 1 hỏng, 3 bỏ qua, 4 xanh.

- eval: E2
  run_id: minted-chuan-hoa-he-design-2-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:01:08Z
  output: |
    1 passed (32.1s)

- eval: E3
  run_id: minted-chuan-hoa-he-design-2-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:01:08Z
  output: |
    8 passed (32.3s)

- eval: E4
  run_id: minted-chuan-hoa-he-design-2-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-05T03:01:08Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-chuan-hoa-he-design-2-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:01:08Z
  output: |
    6 passed (52.9s)

- eval: E6
  run_id: minted-chuan-hoa-he-design-2-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:01:08Z
  output: |
    4 passed (40.7s)

- eval: E7
  run_id: minted-chuan-hoa-he-design-2-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:01:08Z
  output: |
    6 passed (28.5s)

- eval: E8
  run_id: minted-chuan-hoa-he-design-2-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:01:08Z
  output: |
    6 passed (34.5s)

- eval: E9
  run_id: minted-chuan-hoa-he-design-2-E9-r1
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-05T03:01:08Z
  network_observed: n-a (driver)
  output: |
    ls chuyen-dong/: không có tên tệp được đòi. Có chuyen-dong-doi-1-30ms, doi-2-75ms, doi-3-150ms, dong-1-0ms, dong-2-75ms, dong-3-140ms, mo-1-40ms, mo-2-100ms, mo-3-200ms (đều .png).
    ls evidence/pha/: không có thư mục. evidence/ chỉ có chuyen-dong, mau, reui, sau, truoc.
    curl http://127.0.0.1:3470/: HTTP 000, máy chủ không chạy.
    Không lưu khung nào, không ghi E9-network.txt.

- eval: E10
  run_id: minted-chuan-hoa-he-design-2-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:01:08Z
  output: |
    6 passed (1.1m)

- eval: E11
  run_id: minted-chuan-hoa-he-design-2-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.lop_rieng_unit
  verified_at: 2026-12-05T03:01:08Z
  output: |
    npx vitest run src/modules/company-config/ui/layer-cell-edit.test.tsx --coverage.enabled=false --reporter=verbose
    kết thúc sạch, không bài hỏng.

- eval: E12
  run_id: minted-chuan-hoa-he-design-2-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:01:08Z
  output: |
    2 passed (35.7s)

- eval: E13
  run_id: minted-chuan-hoa-he-design-2-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:01:08Z
  output: |
    2 passed (19.6s)

- eval: E14
  run_id: minted-chuan-hoa-he-design-2-E14-r1
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-05T03:01:08Z
  screenshot: evidence/E14-step1.png
  observed: |
    sau/bang-hang-ro-dong-1440: dòng 3 (1202) đang rê, ô # hiện biểu tượng mở hồ sơ; trước: cùng dòng chỉ có số 3. sau/ngan-theo-dong và ghim: ngăn ở 1101 · S1.01, đúng một dòng tô (dòng 2); trước: ngăn còn 0905 trong khi dòng 2 giữ tiêu điểm. sau/toi-1024: biểu tượng mở ở dòng 2, ngăn 1101. sau/tuy-chinh-sua-o: khung sửa nằm trên ô Tên trường dòng 1; trước chỉ có viền chọn. sau/thanh-vien sáng và tối: nhãn vai xám trung tính; trước xanh thương hiệu.
    sau/goi-y-but-chi: bút chì cạnh 2,71 tỷ ở dòng 2 đang rê và biểu tượng mở ở #, nhưng KHÔNG có chữ gợi ý cạnh bút chì. Khẳng định «chữ gợi ý hiện cạnh bút chì» chưa được chứng minh, 7 trên 8 khẳng định đạt.
  network_observed: n-a (driver)
  output: |
    Mở 8 khung sau và 8 khung trước tương ứng bằng Read. Khung lưu: E14-step1.png (sau ro-dong), E14-step2.png (trước ro-dong), E14-step3.png (sau goi-y-but-chi); ghi chú mạng ở E14-network.txt.
    7 trên 8 khẳng định đạt; khẳng định chữ gợi ý ở 1440 không thấy trong khung nên eval không đạt.

- eval: E15
  run_id: minted-chuan-hoa-he-design-2-E15-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T03:01:08Z
  output: |
    10 tệp giao diện ngoài bản đồ

- eval: E16
  run_id: minted-chuan-hoa-he-design-2-E16-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T03:01:08Z
  output: |
    10 tệp giao diện ngoài bản đồ

- eval: E17
  run_id: minted-chuan-hoa-he-design-2-E17-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T03:01:08Z
  output: |
    10 tệp giao diện ngoài bản đồ

- eval: E18
  run_id: minted-chuan-hoa-he-design-2-E18-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T03:01:08Z
  output: |
    10 tệp giao diện ngoài bản đồ

- eval: E19
  run_id: minted-chuan-hoa-he-design-2-E19-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T03:01:08Z
  output: |
    10 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-chuan-hoa-he-design-2-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-05T03:01:08Z

- cmd: npm run build
  run_id: minted-chuan-hoa-he-design-2-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-05T03:01:08Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-chuan-hoa-he-design-2-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 2
  verified_at: 2026-12-05T03:01:08Z

Ghi chú lệnh suite e2e (không gắn eval nào): 1760 bài xanh, 1572 bỏ qua, 4 hỏng, đều ở tests/e2e/behavior.spec.ts ở khổ 1024 và 1440: «record panel opens beside the grid and closes with Escape» và «next and previous keep the frame». Ca sau lệch hộp ngăn ở 1440 (rộng 511 so với 511,00006; x 921 so với 924,2155). Chưa gán được vào AC nào.

Lệnh không gắn eval mà hỏng, theo thứ tự: `bash _acceptance/chuan-hoa-he-design-2/rang/chay.sh E1` (gắn E1), `DATABASE_URL= make e2e` (không gắn eval), `ui-check:E14` (gắn E14).

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh ở cả HEAD lẫn baseline), chứng minh harness chứ không chứng minh feature:
- E15, E16, E17, E18, E19: cùng một lệnh `design-floor-khuon.mjs --kiem --root .`, baseline green. Đây là bộ chặn hồi quy chủ ý (khuôn không lệch), cần xác nhận là chủ ý hay viết lại để khẳng định hành vi mới.

Baseline không đo:
- bash _acceptance/chuan-hoa-he-design-2/rang/chay.sh E1: bỏ qua baseline: tệp _acceptance/chuan-hoa-he-design-2/rang/chay.sh có ở cây đang kiểm nhưng chưa có ở merge-base 6d641be3da2858e386189da4a9679421e4ca9a51, eval mới, chạy trên code cũ không phân biệt gì
- bash _acceptance/chuan-hoa-he-design-2/rang/chay.sh E2: bỏ qua baseline: tệp _acceptance/chuan-hoa-he-design-2/rang/chay.sh có ở cây đang kiểm nhưng chưa có ở merge-base 6d641be3da2858e386189da4a9679421e4ca9a51, eval mới, chạy trên code cũ không phân biệt gì
- bash _acceptance/chuan-hoa-he-design-2/rang/chay.sh E3: bỏ qua baseline: tệp _acceptance/chuan-hoa-he-design-2/rang/chay.sh có ở cây đang kiểm nhưng chưa có ở merge-base 6d641be3da2858e386189da4a9679421e4ca9a51, eval mới, chạy trên code cũ không phân biệt gì
- bash _acceptance/may-giu-nut/rang/chay.sh E3: bỏ qua baseline: tệp _acceptance/may-giu-nut/rang/chay.sh có ở cây đang kiểm nhưng chưa có ở merge-base 6d641be3da2858e386189da4a9679421e4ca9a51, eval mới, chạy trên code cũ không phân biệt gì
- bash _acceptance/chuan-hoa-he-design-2/rang/chay.sh E5: bỏ qua baseline: tệp _acceptance/chuan-hoa-he-design-2/rang/chay.sh có ở cây đang kiểm nhưng chưa có ở merge-base 6d641be3da2858e386189da4a9679421e4ca9a51, eval mới, chạy trên code cũ không phân biệt gì
- bash _acceptance/chuan-hoa-he-design-2/rang/chay.sh E6: bỏ qua baseline: tệp _acceptance/chuan-hoa-he-design-2/rang/chay.sh có ở cây đang kiểm nhưng chưa có ở merge-base 6d641be3da2858e386189da4a9679421e4ca9a51, eval mới, chạy trên code cũ không phân biệt gì
- bash _acceptance/chuan-hoa-he-design-2/rang/chay.sh E7: bỏ qua baseline: tệp _acceptance/chuan-hoa-he-design-2/rang/chay.sh có ở cây đang kiểm nhưng chưa có ở merge-base 6d641be3da2858e386189da4a9679421e4ca9a51, eval mới, chạy trên code cũ không phân biệt gì
- bash _acceptance/chuan-hoa-he-design-2/rang/chay.sh E8: bỏ qua baseline: tệp _acceptance/chuan-hoa-he-design-2/rang/chay.sh có ở cây đang kiểm nhưng chưa có ở merge-base 6d641be3da2858e386189da4a9679421e4ca9a51, eval mới, chạy trên code cũ không phân biệt gì
- bash _acceptance/chuan-hoa-he-design-2/rang/chay.sh E10: bỏ qua baseline: tệp _acceptance/chuan-hoa-he-design-2/rang/chay.sh có ở cây đang kiểm nhưng chưa có ở merge-base 6d641be3da2858e386189da4a9679421e4ca9a51, eval mới, chạy trên code cũ không phân biệt gì
- npx vitest run src/modules/company-config/ui/layer-cell-edit.test.tsx --coverage.enabled=false --reporter=verbose: bỏ qua baseline: tệp src/modules/company-config/ui/layer-cell-edit.test.tsx có ở cây đang kiểm nhưng chưa có ở merge-base 6d641be3da2858e386189da4a9679421e4ca9a51, eval mới, chạy trên code cũ không phân biệt gì
- bash _acceptance/chuan-hoa-he-design-2/rang/chay.sh E12: bỏ qua baseline: tệp _acceptance/chuan-hoa-he-design-2/rang/chay.sh có ở cây đang kiểm nhưng chưa có ở merge-base 6d641be3da2858e386189da4a9679421e4ca9a51, eval mới, chạy trên code cũ không phân biệt gì
- bash _acceptance/chuan-hoa-he-design-2/rang/chay.sh E13: bỏ qua baseline: tệp _acceptance/chuan-hoa-he-design-2/rang/chay.sh có ở cây đang kiểm nhưng chưa có ở merge-base 6d641be3da2858e386189da4a9679421e4ca9a51, eval mới, chạy trên code cũ không phân biệt gì

Không có judgment item nào được khai trong hợp đồng này (mọi eval là script, test hoặc ui-check), nên không có hội đồng chấm và không có human_override cần điền.

## Variance

none — mọi eval nhiều lượt đều đồng nhất (mọi eval chạy một lượt, tất định).

## Iterations

Round 1: E1 và E14 không đạt, E9 bị chặn. E1: bài chính của AC-1 ở 1440 hết giờ 30 s vì trang đóng trong lúc chờ vùng dữ liệu. E14: không thấy chữ gợi ý cạnh bút chì ở khung 1440. E9: thiếu tệp khung đã đặt tên, thiếu thư mục pha/ và máy chủ dev không chạy. Trả về triển khai.
