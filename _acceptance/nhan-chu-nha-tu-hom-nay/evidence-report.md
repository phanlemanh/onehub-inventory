---
schema_version: 2
feature_slug: nhan-chu-nha-tu-hom-nay
verdict: REJECT
failed_evals: [E11]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: ffd375b7b315e31a717f75213b38dcbd4fd1a35e
human_signoff:
---

# Evidence Report: nhan-chu-nha-tu-hom-nay

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |
| E11 | AC-11 | script | FAIL |
| E11U | AC-11 | ui-check | PASS |
| E12 | AC-12 | script | PASS |
| E13 | AC-11 | script | PASS |
| E14 | AC-11 | script | PASS |
| E15 | AC-11 | script | PASS |

bộ test không chạy: eval đỏ E11 (`make check`, `npm run build`, `DATABASE_URL= make e2e` chưa chạy ở vòng này).

## Evidence

- eval: E1
  run_id: minted-nhan-chu-nha-tu-hom-nay-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-27T17:10:05Z
  output: |
      1 passed (51.4s)

    __EXIT=0

- eval: E2
  run_id: r1-l2-1-20261227171005
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-27T17:10:05Z
  output: |
      2 passed (1.4m)

    __EXIT=0

- eval: E3
  run_id: bq6hqjm2c
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-27T17:10:05Z
  output: |
    2/2 breaks were seen

    __EXIT=0

- eval: E4
  run_id: minted-nhan-chu-nha-tu-hom-nay-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-27T17:10:05Z
  output: |
      2 passed (1.2m)

    __EXIT=0

- eval: E5
  run_id: minted-nhan-chu-nha-tu-hom-nay-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-27T17:10:05Z
  output: |
      1 passed (1.0m)

    __EXIT=0

- eval: E6
  run_id: minted-nhan-chu-nha-tu-hom-nay-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-27T17:10:05Z
  output: |
      1 passed (1.9m)

    __EXIT=0

- eval: E7
  run_id: minted-nhan-chu-nha-tu-hom-nay-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-27T17:10:05Z
  output: |
      1 passed (1.5m)

    __EXIT=0

- eval: E8
  run_id: minted-nhan-chu-nha-tu-hom-nay-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-27T17:10:05Z
  output: |
      1 passed (43.3s)

    __EXIT=0

- eval: E9
  run_id: minted-nhan-chu-nha-tu-hom-nay-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-27T17:10:05Z
  output: |
      4 passed (2.6m)

    __EXIT=0

- eval: E10
  run_id: baatxjmv0
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-27T17:10:05Z
  output: |
      2 passed (1.9m)

    __EXIT=0

- eval: E11
  run_id: minted-nhan-chu-nha-tu-hom-nay-E11-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-27T17:10:05Z
  output: |
      9 failed
        [360] › tests/e2e/nhan-chu-nha.spec.ts:310:1 › the drawer on a low screen: whom it is with stays on the screen, and every button can be reached
        [360] › tests/e2e/nhan-chu-nha.spec.ts:371:3 › Today and its drawer, light
        [360] › tests/e2e/nhan-chu-nha.spec.ts:371:3 › Today and its drawer, dark
        [414] › tests/e2e/nhan-chu-nha.spec.ts:371:3 › Today and its drawer, light
        [414] › tests/e2e/nhan-chu-nha.spec.ts:371:3 › Today and its drawer, dark
        [1024] › tests/e2e/nhan-chu-nha.spec.ts:371:3 › Today and its drawer, light
        [1024] › tests/e2e/nhan-chu-nha.spec.ts:371:3 › Today and its drawer, dark
        [1440] › tests/e2e/nhan-chu-nha.spec.ts:371:3 › Today and its drawer, light
        [1440] › tests/e2e/nhan-chu-nha.spec.ts:371:3 › Today and its drawer, dark
      9 skipped
      42 passed (4.1m)
    gac-hydration: 0 canh bao
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

    __EXIT=1

- eval: E11U
  run_id: minted-nhan-chu-nha-tu-hom-nay-E11U-r1
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-27T17:10:05Z
  screenshot: evidence/E11U-step1.png
  observed: |
    list-360/-dark (step1-2): Hôm nay, 3 căn «Gọi chỉnh giá» và 1 căn «Hỏi lại hàng chờ», mỗi dòng có Gọi + Nhắn. list-1440/-dark (step3-4): Nhắn + Ghi cuộc gọi bên phải, nhãn giá giữ/tạm ngừng.
    compose-360/-dark (step5-6): ngăn đáy «SA5 12.08 · [Tên] An», tin soạn sẵn đủ chữ, một nút Gửi, Đóng viền. compose-1440/-dark (step7-8): cùng nội dung, ngăn bên phải.
    waiting-360/-dark, waiting-1440/-dark (step9-12): dòng SA5 có «Đã nhắn 00:12 · chờ chủ nhà», các dòng khác không có.
    answered-360/-dark, answered-1440/-dark (step13-16): S2 «Chưa đi» (đỏ), SA5 «chờ chủ nhà», S3 «Chủ nhà đã trả lời · Tháng sau chị bán lại, vẫn gi...» (xanh).
    answered-drawer-* (step17-20): «S3 07.02 · [Tên] Vân», tin đã gửi «Đã chuyển», câu trả lời của chủ nhà, một nút Gửi.
    not-sent-drawer-* (step21-24): «S2 03.11 · [Tên] Bình», «Chưa đi: Zalo từ chối tin này.», nút chính Gửi lại, Kết bạn và Tìm trên Zalo viền.
    not-friend-* (step25-28): «S4 09.09 · [Tên] Dũng», «Chưa kết bạn với Zalo của sàn.», Kết bạn, Tìm trên Zalo, Đóng đều nút phụ.
    lost-* (step29-32): «SA5 12.08 · [Tên] An», ô soạn kèm «Zalo của sàn mất kết nối từ 00:12, đang tự nối lại.», không có nút Gửi.
    inbox-* (step33-36): 3 cuộc, tên [Tên] Bình/Vân/An đủ, chip «Gọi chỉnh giá · S2 03.11», «Hỏi lại hàng chờ · S3 07.02», tab «Chờ trả lời» nguyên vẹn.
    inbox-filter-* (step37-40): menu «Việc kế» gồm Tất cả, Gọi chỉnh giá, Hỏi lại hàng chờ.
    inbox-task-* (step41-44): cuộc của [Tên] An; ở 1440 bảng bên có «Việc kế: Gọi chỉnh giá» đủ chữ; ở 360 có chip căn, không che tên.
    record-unit-* (step45-48): hồ sơ căn SA5 12.08, «•••• ••• 001», «Mở Hộp thư» nút viền, «Ghi cuộc gọi» nút chính; 360 còn đang tải một phần.
    record-contact-* (step49-52): hồ sơ [Tên] An, số che, «Mở Hộp thư» nút viền, chữ đủ.
    Bản sáng và tối cùng nội dung, chữ đọc được. Khớp Expected: mọi điều đều «có».
  network_observed: n-a (driver)
  output: |
    Ghi chú không tính là hỏng: record-unit-360[-dark] chụp khi còn đang tải (ô ảnh xám, tab không có số đếm, khoảng trống chỗ dòng trạng thái kết bạn mà bản 1440 có). Menu lọc xuống dòng «Gọi chỉnh / giá», «Hỏi lại hàng / chờ» nhưng đủ chữ. Khác ảnh cách A: ngăn thật không có «••• 001» ở đầu, và «Đóng» ở đáy thay vì góc trên (câu hỏi không hỏi hai điểm này).

    Evidence: E11U-step1..52.png trong .acceptance-runs/nhan-chu-nha-tu-hom-nay/s4-ui/20261227171005 (bảng đối tên: E11U-frames.txt; theo thứ tự list, compose, waiting, answered, answered-drawer, not-sent-drawer, not-friend, lost, inbox, inbox-filter, inbox-task, record-unit, record-contact; mỗi trạng thái 360, 360-dark, 1440, 1440-dark). Log: E11U-run.log. Bản gốc còn ở .acceptance-runs/nhan-chu-nha-tu-hom-nay/e11u/.

- eval: E12
  run_id: minted-nhan-chu-nha-tu-hom-nay-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-27T17:10:05Z
  output: |
    a file changed since: red with «changed since the trial: services/zalo/src/main.ts»

    __EXIT=0

- eval: E13
  run_id: minted-nhan-chu-nha-tu-hom-nay-E13-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-27T17:10:05Z
  output: |
    82 tệp giao diện ngoài bản đồ

    __EXIT=0

- eval: E14
  run_id: minted-nhan-chu-nha-tu-hom-nay-E14-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-27T17:10:05Z
  output: |
    82 tệp giao diện ngoài bản đồ

    __EXIT=0

- eval: E15
  run_id: minted-nhan-chu-nha-tu-hom-nay-E15-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-27T17:10:05Z
  output: |
    82 tệp giao diện ngoài bản đồ

    __EXIT=0

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên nhánh lẫn trên baseline): E13, E14, E15 (cùng một lệnh chấm khuôn). Chúng chứng minh bộ đo, chưa chứng minh tính năng; cần xác nhận là chốt chống hồi quy có chủ ý.

Baseline không đo:

- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E1: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 11ee17f36a2554aba199d8a91658f4ff38662f36 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E2: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 11ee17f36a2554aba199d8a91658f4ff38662f36 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E3: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 11ee17f36a2554aba199d8a91658f4ff38662f36 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E4: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 11ee17f36a2554aba199d8a91658f4ff38662f36 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E5: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 11ee17f36a2554aba199d8a91658f4ff38662f36 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E6: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 11ee17f36a2554aba199d8a91658f4ff38662f36 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E7: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 11ee17f36a2554aba199d8a91658f4ff38662f36 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E8: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 11ee17f36a2554aba199d8a91658f4ff38662f36 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E9: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 11ee17f36a2554aba199d8a91658f4ff38662f36 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E10: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 11ee17f36a2554aba199d8a91658f4ff38662f36 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E11: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 11ee17f36a2554aba199d8a91658f4ff38662f36 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E12: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 11ee17f36a2554aba199d8a91658f4ff38662f36 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E11 failed — 9 bài trình duyệt đỏ; cả 9 tệp error-context cho thấy màn in «Zalo của sàn mất kết nối từ 23:37 (hoặc 23:38) ngày 27/12/2026, đang tự nối lại.», còn mẫu bài đo chờ chỉ nhận giờ, hoặc ngày dạng dd/mm đứng trước giờ. Suy đoán (chưa chạy lại để xác nhận): mốc mất kết nối rơi vào ngày hôm trước vì lượt chạy vừa qua nửa đêm; chưa xác định bên sai là bài đo hay câu trên màn. Returned to implementation.
