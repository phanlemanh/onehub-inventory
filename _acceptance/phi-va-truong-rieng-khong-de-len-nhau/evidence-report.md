---
schema_version: 2
feature_slug: phi-va-truong-rieng-khong-de-len-nhau
verdict: REJECT
failed_evals: [E7]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 9faef495e5ebba94fcba4ccb780cc5b08e23a062
human_signoff:
---

# Evidence Report: phi-va-truong-rieng-khong-de-len-nhau

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-3 | test | PASS |
| E5 | AC-4 | script | PASS |
| E6 | AC-5 | script | PASS |
| E7 | AC-6 | script | FAIL |
| E8 | AC-7 | script | PASS |
| E9 | AC-8 | script | PASS |
| E10 | AC-6 | ui-check | PASS |

## Evidence

- eval: E1
  run_id: r1-l1-1-20261226022022
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T02:20:22Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E2
  run_id: bs3w5d3g6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T02:20:22Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E3
  run_id: brq0507ne
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T02:20:22Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E4
  run_id: minted-phi-va-truong-rieng-khong-de-len-nhau-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T02:20:22Z
  output: |
    2/2 red directions seen
    __EXIT=0

- eval: E5
  run_id: r1-l5-1-20261226022022
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T02:20:22Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E6
  run_id: banushv5d
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T02:20:22Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E7
  run_id: r1-l7-1-20261226022022
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T02:20:22Z
  output: |
    1) [1440] › tests/e2e-db/phi-truong-khong-de.spec.ts:329:1 › field
       Test timeout of 180000ms exceeded.
       Error: locator.click: Target page, context or browser has been closed
       Call log: waiting for getByRole('menuitem', { name: 'Sửa', exact: true })
       at editField (tests/e2e-db/phi-truong-khong-de.spec.ts:325:74)
       at tests/e2e-db/phi-truong-khong-de.spec.ts:379:3
    1 failed
    4 skipped
    19 passed (6.1m)
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=1

- eval: E8
  run_id: minted-phi-va-truong-rieng-khong-de-len-nhau-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T02:20:22Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E9
  run_id: minted-phi-va-truong-rieng-khong-de-len-nhau-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh
  verified_at: 2026-12-26T02:20:22Z
  output: |
    Duration  1.80s (import 60%, tests 34%, transform 5%)
    __EXIT=0

- eval: E10
  run_id: 20261226022022
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-26T02:20:22Z
  screenshot: evidence/E10-step1.png
  observed: |
    Đã mở bằng Read cả 8 frame.
    step1 (phi 360 sáng): thẻ Thuế phí với 3 khoản; ô Phí môi giới còn "1,5" đang gõ. Câu báo: "[Tên] P vừa sửa Thuế phí lúc 08:22. Nếu giữ bản của bạn, lần lưu tới sẽ thay phần [Tên] P vừa sửa." Nút "Giữ bản của tôi" viền nền trắng, nút "Dùng bản mới" tô xanh. Nút "Lưu" và thanh đáy còn đủ. Không chữ bị cắt.
    step2 (phi 360 tối): cùng nội dung và bố cục; chữ sáng trên nền tối đọc rõ, hai nút phân biệt được, không chữ bị cắt.
    step3 (truong 360 sáng): hộp "Sửa Hướng view", câu báo đứng đầu hộp: "Người khác vừa sửa các lựa chọn của Hướng view. Nếu giữ bản của bạn, lần lưu tới sẽ thay phần họ vừa sửa." Hai nút viền và tô xanh; ô lựa chọn còn "Hồ / Phố / Vườn"; "Lưu trường" và "Thôi" đầy đủ. Không chữ bị cắt.
    step4 (truong 360 tối): như step3 trên nền tối, đọc rõ, không cắt.
    step5 (phi 1440 sáng): app shell, mục Thuế phí đang chọn; "1,5" còn thấy; câu báo một dòng có tên "[Tên] P" và giờ 08:22, ghi rõ giữ bản của mình thì thay phần người kia; hai nút phân biệt được, nút "Lưu" bên dưới.
    step6 (phi 1440 tối): như step5, đọc rõ.
    step7 (truong 1440 sáng): hộp "Sửa Hướng view" trên nền mờ, cùng câu báo và hai nút, ô lựa chọn còn "Hồ / Phố / Vườn", "Thôi" và "Lưu trường".
    step8 (truong 1440 tối): như step7, đọc rõ.
    Đối chiếu Expected: đạt. Trường riêng không nêu tên và giờ; Expected chỉ đòi điều đó cho Thuế phí.
  network_observed: n-a (driver)
  output: |
    Nguồn gốc ảnh (kiểm bằng git, KHÔNG chụp lại): tôi không tự chạy chay.sh anh, vì lệnh này ghi thẳng vào _acceptance/.../evidence/, là chỗ lượt chấm cấm ghi. Tám ảnh là bản đã commit ở HEAD 9faef495e; git hash-object của từng tệp trùng blob trong HEAD và cây làm việc sạch. Commit này sửa conflict-note.tsx cùng lúc chụp lại cả 8 ảnh. HEAD:src = 9e3da21b37cb095fb185e4848cfb158792c5ddfd, trùng cây ghi trong chung-minh-man.md. Giờ trong ảnh là 08:22, trước giờ commit 08:31. Vậy việc ảnh được chụp đúng trên cây src này dựa vào khai báo trong hồ sơ, không phải do tôi tái tạo.
    Frame: E10-step1..8.png trong .acceptance-runs/phi-va-truong-rieng-khong-de-len-nhau/s4-ui/20261226022022/, là bản chép nguyên byte của phi-360-sang, phi-360-toi, truong-360-sang, truong-360-toi, phi-1440-sang, phi-1440-toi, truong-1440-sang, truong-1440-toi (không dùng capture.ui vì bước eval là mở ảnh có sẵn). Không khởi động dev server, không có traffic mạng để đọc. Không sửa mã.

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-phi-va-truong-rieng-khong-de-len-nhau-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-26T02:20:22Z

- cmd: npm run build
  run_id: minted-phi-va-truong-rieng-khong-de-len-nhau-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-26T02:20:22Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-phi-va-truong-rieng-khong-de-len-nhau-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-26T02:20:22Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được ghi là xanh trên cả HEAD lẫn baseline. Baseline của mọi eval là n-a, nên lượt này không chứng minh được eval nào phân biệt được với code cũ.

### Baseline khong do

- bash _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh E1: bo qua baseline: tep _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1c612e7fe69b7161900b68aec120e667f2512819 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh E2: bo qua baseline: tep _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1c612e7fe69b7161900b68aec120e667f2512819 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh E3: bo qua baseline: tep _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1c612e7fe69b7161900b68aec120e667f2512819 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh E4: bo qua baseline: tep _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1c612e7fe69b7161900b68aec120e667f2512819 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh E5: bo qua baseline: tep _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1c612e7fe69b7161900b68aec120e667f2512819 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh E6: bo qua baseline: tep _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1c612e7fe69b7161900b68aec120e667f2512819 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh E7: bo qua baseline: tep _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1c612e7fe69b7161900b68aec120e667f2512819 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh E8: bo qua baseline: tep _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1c612e7fe69b7161900b68aec120e667f2512819 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh E9: bo qua baseline: tep _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1c612e7fe69b7161900b68aec120e667f2512819 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần cho kết quả lẫn lộn.

## Iterations

Round 1: E7 failed — ca trình duyệt «field» ở khổ 1440 hết thời gian 180000ms khi chờ mục «Sửa» trong menu dòng (19 ca đạt, 4 ca bỏ qua, 1 ca hỏng); lượt này chưa xác định nguyên nhân gốc. Returned to implementation.
