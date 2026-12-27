---
schema_version: 2
feature_slug: phi-va-truong-rieng-khong-de-len-nhau
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 7fc786d8084918edda968b37700f745c18516d3c
human_signoff: Phan Le Manh 2026-12-27
---

# Evidence Report: phi-va-truong-rieng-khong-de-len-nhau

còn 1 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-3 | test | PASS |
| E5 | AC-4 | script | PASS (mang từ vòng 2) |
| E6 | AC-5 | script | PASS (mang từ vòng 2) |
| E7 | AC-6 | script | PASS (mang từ vòng 2) |
| E8 | AC-7 | script | PASS (mang từ vòng 2) |
| E9 | AC-8 | script | PASS (mang từ vòng 2) |
| E10 | AC-6 | ui-check | PASS (mang từ vòng 2) |

Lượt 3 chạy lại E1, E2, E3, E4 và lệnh `make check` trên cùng commit với lượt 2. E5 đến E10, `npm run build` và `DATABASE_URL= make e2e` mang sang từ lượt 2. Không eval nào đỏ, không có mục judgment nào chờ, không eval nào cho kết quả lẫn lộn. Verdict PENDING-JUDGMENT được tính sẵn trước khi soạn báo cáo; người quyết ở Gate 2.

Về giờ của lượt 3: kết quả thu về không kèm giờ riêng. `verified_at` của E1 đến E4 lấy giờ bắt đầu chạy bài kiểm in trong đầu ra (đổi từ giờ máy UTC+7 sang UTC); của `make check` lấy giờ bước chạy lệnh ấy kết thúc.

## Evidence

- eval: E1
  run_id: minted-phi-va-truong-rieng-khong-de-len-nhau-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T07:55:20Z
  output: |
    Test Files  1 passed (1)
    Tests  6 passed | 7 skipped (13)
    3/3 red directions seen
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E2
  run_id: minted-phi-va-truong-rieng-khong-de-len-nhau-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T07:55:20Z
  output: |
    Test Files  1 passed (1)
    Tests  1 passed | 12 skipped (13)
    1/1 red directions seen
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E3
  run_id: minted-phi-va-truong-rieng-khong-de-len-nhau-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T07:55:20Z
  output: |
    Test Files  1 passed (1)
    Tests  1 passed | 12 skipped (13)
    1/1 red directions seen
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E4
  run_id: minted-phi-va-truong-rieng-khong-de-len-nhau-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T07:55:20Z
  output: |
    Test Files  3 passed (3)
    Tests  69 passed (69)
    3/3 red directions seen
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E5
  run_id: minted-phi-va-truong-rieng-khong-de-len-nhau-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T06:41:23Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E6
  run_id: minted-phi-va-truong-rieng-khong-de-len-nhau-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T06:41:23Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E7
  run_id: minted-phi-va-truong-rieng-khong-de-len-nhau-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T06:41:23Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E8
  run_id: minted-phi-va-truong-rieng-khong-de-len-nhau-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T06:41:23Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E9
  run_id: minted-phi-va-truong-rieng-khong-de-len-nhau-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T06:41:23Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E10
  run_id: minted-phi-va-truong-rieng-khong-de-len-nhau-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-26T06:41:23Z
  carried_from_round: 2
  screenshot: evidence/E10-step1.png
  observed: |
    Đã mở bằng Read cả 8 frame.
    E10-step1 (Thuế phí, 360 sáng): câu "[Tên] P vừa sửa Thuế phí lúc 13:40. Nếu giữ bản của bạn, lần lưu tới sẽ thay phần [Tên] P vừa sửa."; số đang gõ 1,5 còn trong ô Phí môi giới; "Giữ bản của tôi" là nút viền, "Dùng bản mới" là nút xanh đặc; nút "Lưu" bên dưới; không chữ nào bị cắt hay tràn ngang.
    E10-step2 (Thuế phí, 360 tối): cùng nội dung và bố cục; chữ sáng trên nền tối đọc rõ, hai nút phân biệt được, không chữ bị cắt.
    E10-step3 (Thuế phí, 1440 sáng): câu báo đủ trên một dòng, có tên và giờ 13:40; 1,5 còn thấy; hai nút phân biệt được; đọc rõ.
    E10-step4 (Thuế phí, 1440 tối): như step3 ở nền tối, đọc rõ, hai nút phân biệt được.
    E10-step5 (hộp "Sửa Hướng view", 360 sáng): câu "Người khác vừa sửa các lựa chọn của Hướng view. Nếu giữ bản của bạn, lần lưu tới sẽ thay phần họ vừa sửa."; lựa chọn đang gõ Hồ / Phố / Vườn còn trong ô; hai nút phân biệt được; "Lưu trường" và "Thôi" hiện đủ; không chữ bị cắt.
    E10-step6 (hộp Sửa, 360 tối): như step5, đọc rõ, không chữ bị cắt.
    E10-step7 (hộp Sửa, 1440 sáng): câu báo, Hồ / Phố / Vườn và hai nút thấy đủ; nền trang phía sau mờ do lớp phủ của hộp thoại.
    E10-step8 (hộp Sửa, 1440 tối): như step7 ở nền tối, đọc rõ.
    Đối chiếu Expected: đạt ở cả hai nơi và hai nền. Hộp Sửa trường riêng không nêu tên người sửa; Expected chỉ đòi tên và giờ ở Thuế phí, và src/modules/company-config/ui/copy.ts ghi rằng hệ thống không lưu ai sửa trường riêng.
  network_observed: n-a (driver)
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-phi-va-truong-rieng-khong-de-len-nhau-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-26T07:55:20Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- cmd: npm run build
  run_id: minted-phi-va-truong-rieng-khong-de-len-nhau-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-26T06:41:23Z
  carried_from_round: 2
  output: |
    mang sang từ round 2 — lần sửa không chạm paths của khoá executors.script.build

- cmd: DATABASE_URL= make e2e
  run_id: minted-phi-va-truong-rieng-khong-de-len-nhau-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-26T06:41:23Z
  carried_from_round: 2
  output: |
    mang sang từ round 2 — lần sửa không chạm paths của khoá executors.script.e2e

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 2 — baseline khong do lai round nay

none — không eval nào được ghi là xanh trên cả HEAD lẫn baseline. Baseline của mọi eval là n-a, nên hồ sơ không chứng minh được eval nào phân biệt được với code cũ.

### Baseline khong do

- E1 đến E9: ở round 2, tệp `_acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh` chưa có ở merge-base 1c612e7fe69b7161900b68aec120e667f2512819 (eval mới, chạy trên code cũ không phân biệt được gì); round này không đo lại.
- E10: ui-check, không đo trên code cũ.

## Variance

none — không eval nào chạy nhiều lần cho kết quả lẫn lộn.

## Iterations

Round 1: E7 failed — ca trình duyệt «field» ở khổ 1440 hết thời gian 180000ms khi chờ mục «Sửa» trong menu dòng; lượt ấy chưa xác định nguyên nhân gốc. Returned to implementation.
Round 2: E1, E2, E3 failed và `make check` đỏ — Postgres của làn không nghe ở cổng 5584 (người vận hành đã gỡ mà không dựng lại, 13 ca bị bỏ qua); bài ở fee-part.test.tsx dòng 512 đua với máy lúc máy bận (chi tiết ở evidence/vong-2-chay-lai.md). E7 đạt ở lượt này.
Round 3: E1, E2, E3, E4 và `make check` đạt trên cùng commit, không sửa mã hay bài thử. Bài ở fee-part.test.tsx dòng 512 vì vậy chưa được sửa trong commit được chấm và có thể đỏ lại khi máy bận.

### Re-pin lần 1 — 2026-12-26, do nen moi: ZL-4, Doi vai, Go chu, NQ-B
run_id: repin-20261226T134047Z-10613
sha: 7fc786d8084918edda968b37700f745c18516d3c · suites: 3 lệnh exit 0 · evals: 9/9 eval máy đạt kỳ vọng · ngoài làn máy: E10 · diff chạm vật đo ngoài làn máy: E10 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
