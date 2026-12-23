---
schema_version: 2
feature_slug: them-can-theo-vi-tri
verdict: REJECT
failed_evals: [E2]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 5f0881a9958e9b7a61be1c8f98b70851af654bb4
human_signoff:
---

# Evidence Report: them-can-theo-vi-tri

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | script | FAIL |
| E3 | AC-2 | test | PASS |
| E4 | AC-3 | test | PASS |
| E5 | AC-4 | script | PASS |
| E6 | AC-5 | test | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | test | PASS |
| E9 | AC-9 | test | PASS |
| E10 | AC-10 | script | PASS |
| E11 | AC-10 | script | PASS |
| E12 | AC-3 | ui-check | PASS |
| E13 | AC-10 | script | PASS |
| E14 | AC-10 | script | PASS |
| E15 | AC-4 | test | PASS |
| E16 | AC-7 | test | PASS |
| E17 | AC-2 | script | PASS |
| E18 | AC-5 | script | PASS |
| E19 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: r1-l1-1-20261223073412
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T07:34:12Z
  output: |
    Duration  6.60s (tests 98%, import 1%, transform 1%)

    __EXIT=0

- eval: E2
  run_id: r1-l2-1-20261223073412
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T07:34:12Z
  output: |
    1) [360] › tests/e2e-db/them-can-theo-vi-tri.spec.ts:186:1 › AC-1 · find a unit by its project and tower
      Error: expect(locator).toHaveCount(expected) failed
      Locator:  locator('[data-suggestion="unit"]').visible()
      Expected: 1
      Received: 0
      Timeout:  20000ms
        at tests/e2e-db/them-can-theo-vi-tri.spec.ts:225:37
    1 failed
      [360] › tests/e2e-db/them-can-theo-vi-tri.spec.ts:186:1 › AC-1 · find a unit by its project and tower
    1 passed (35.5s)

    __EXIT=1

- eval: E3
  run_id: b1hspcnaz
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T07:34:12Z
  output: |
    Duration  12.63s (tests 99%)

    __EXIT=0

- eval: E4
  run_id: minted-them-can-theo-vi-tri-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T07:34:12Z
  output: |
    Duration  521ms (import 77%, transform 21%, tests 1%)

    __EXIT=0

- eval: E5
  run_id: minted-them-can-theo-vi-tri-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T07:34:12Z
  output: |
    2 passed (20.0s)

    __EXIT=0

- eval: E6
  run_id: r1-l6-1-20261223073412
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T07:34:12Z
  output: |
    Duration  19.44s (tests 100%)

    __EXIT=0

- eval: E7
  run_id: r1-l7-1-20261223073412
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T07:34:12Z
  output: |
    2 passed (28.4s)

    __EXIT=0

- eval: E8
  run_id: minted-them-can-theo-vi-tri-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T07:34:12Z
  output: |
    Duration  1.18s (import 40%, tests 29%, environment 16%, transform 15%)

    __EXIT=0

- eval: E9
  run_id: r1-l9-1-20261223073412
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T07:34:12Z
  output: |
    Duration  12.96s (tests 99%)

    __EXIT=0

- eval: E10
  run_id: r1-l10-1-20261223073412
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T07:34:12Z
  output: |
    bai-cu: 42 e2e cases of 3 files, as written

    __EXIT=0

- eval: E11
  run_id: minted-them-can-theo-vi-tri-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T07:34:12Z
  output: |
    4 passed (38.8s)

    __EXIT=0

- eval: E12
  run_id: minted-them-can-theo-vi-tri-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-23T07:34:12Z
  screenshot: evidence/E12-step1.png
  observed: |
    Đã mở đủ 40 frame bằng Read, cùng 8 ảnh phác lối C (c-1..c-6, c-dien-thoai, c-dien-thoai-can-moi). Lối C là lối chủ kho chọn (decisions.jsonl d-14).

    step1-2 (gợi ý, 360 sáng/tối): ô «Căn» mở danh sách «Còn nữa, gõ thêm để thu hẹp», ba nhóm Dự án, Toà, dãy, Căn; mỗi căn có dự án · S1.05 · Căn hộ, tên dài xuống dòng, không bị cắt.
    step3-4 (gợi ý, 1440 sáng/tối): cùng danh sách cạnh Bảng hàng, khớp bố cục c-1.
    step5-6 (nhiều dự án, 360): mã WGX757-12 ra hai dòng, Đảo Xanh và Phố Sao, không dòng nào chọn sẵn, cuối có «Chỉ vị trí: dự án, toà, căn».
    step7-8 (nhiều dự án, 1440): HPF685-12, hai dự án, khớp c-2.
    step9-10 (không thấy, 360): «Danh mục chưa có căn S9.07-0305» và «Chỉ vị trí».
    step11-12 (không thấy, 1440): cùng nội dung, đọc được ở cả hai chế độ.
    step13-14 (lỗi, 360): «Chưa tìm được», «Thử lại», «Chỉ vị trí»; chữ S9.07-0306 còn nguyên.
    step15-16 (lỗi, 1440): như trên.
    step17-18 (trong danh mục, 360): dòng Vị trí «Phố Sao › S1.06 › 1260», nhãn nền đặc «Trong danh mục», câu «Vị trí lấy từ danh mục dùng chung nên không sửa ở đây.»; bên dưới có Toà, Loại hình, Diện tích, Hướng, Tầng.
    step19-20 (trong danh mục, 1440): như trên, thêm Phòng ngủ; đầu bản nháp ghi dự án · Căn hộ.
    step21-22 (có người giữ, 360): viền đỏ ô Căn, «S1.05-0701 đã có tin đang mở. [Tên] khac đang giữ.», nút «Mở hồ sơ» và «Hỏi đầu chủ».
    step23-24 (có người giữ, 1440): như trên, câu nằm trên một dòng.
    step25-26 (ba ô, 360): Tìm, Dự án, Toà, dãy, Căn; Toà và Căn mờ, ghi lý do «Chọn dự án trước»; cùng kiểu ô với Dự án.
    step27-28 (ba ô, 1440): như trên, khớp bố cục c-5.
    step29-30 (thiếu, 360): «Chọn dự án của căn này.» dưới ô Dự án, «Gõ số căn.» dưới ô Căn, các ô khác còn nguyên.
    step31-32 (thiếu, 1440): như trên.
    step33-34 (chờ khớp, 360): ba ô đã điền (Phố Sao, S9.07, 0305), nhãn viền «Căn chờ khớp», «Lưu với mã S9.07-0305»; tên dự án trong ô bị cắt đuôi («[MAU] Phố Sao manh1mxztfw») nhưng vẫn nhận ra, dòng Vị trí ghi đủ.
    step35-36 (chờ khớp, 1440): như trên, tên không bị cắt; khớp c-5.
    step37-38 (trùng mã, 360): «S8.02-0808 đang ở dự án [MAU] Đảo Xanh …» dưới ô Dự án; chữ trong ô bị cuộn mất đầu («AU] Phố Sao …») nhưng vẫn nhận ra, dòng Vị trí ghi đủ.
    step39-40 (trùng mã, 1440): câu lỗi đủ tên dự án, ba ô còn nguyên, nhãn «Căn chờ khớp».

    Đối chiếu Expected: nhãn «Trong danh mục» (nền đặc) và «Căn chờ khớp» (chỉ viền) khác nhau cả chữ lẫn kiểu, không chỉ màu. Không thấy chữ bị cắt tới mức mất nhận diện dự án hay toà. Bố cục đúng lối C.

    Khác nhỏ so với ảnh phác, không tính là sai lối: (a) câu «đã có tin đang mở» nằm dưới ô Căn, trong khi c-6 đặt dưới nhãn ở dòng Vị trí; (b) bản thật có thêm các dòng Toà, Loại hình, Diện tích, Hướng, Tầng, Phòng ngủ mà ảnh phác không có; (c) ở trạng thái thiếu, ô Căn đang mờ vẫn mang viền đỏ.
  network_observed: n-a (driver)
  output: |
    Giới hạn: tôi KHÔNG tự chạy lại `chay.sh anh` vì lệnh đó ghi vào _acceptance/ (bị cấm trong đề). Bản dựng và đăng nhập được xác nhận qua mã: spec dùng signedIn(), playwright.db.config.ts chạy `next dev` (dev server, không phải production build). bai-cu.py chỉ kiểm tệp có tồn tại, nên ảnh cũ còn sót có thể che một lượt shoot() bị bỏ. Bảng design.md còn 4 dòng cũ (loading, empty, error, no-results) không nằm trong 40 ảnh theo Expected. Không khởi động dev server ở 127.0.0.1:3470 vì không bước nào cần.

    Frame đã lưu, trong /Users/manhpl/dev/worktrees.noindex/k-dt6/_acceptance/them-can-theo-vi-tri/evidence/: E12-step1.png đến E12-step40.png (thứ tự: goi-y, nhieu-du-an, khong-thay, loi, trong-danh-muc, co-nguoi-giu, ba-o, thieu, cho-khop, trung-ma; mỗi trạng thái 360-sang, 360-toi, 1440-sang, 1440-toi).

- eval: E13
  run_id: minted-them-can-theo-vi-tri-E13-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-23T07:34:12Z
  output: |
    30 tệp giao diện ngoài bản đồ

    __EXIT=0

- eval: E14
  run_id: minted-them-can-theo-vi-tri-E14-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-23T07:34:12Z
  output: |
    __EXIT=0

- eval: E15
  run_id: minted-them-can-theo-vi-tri-E15-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T07:34:12Z
  output: |
    Duration  9.29s (tests 99%, import 1%)

    __EXIT=0

- eval: E16
  run_id: r1-l15-1-20261223073412
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T07:34:12Z
  output: |
    Duration  3.37s (tests 97%, import 2%, transform 1%)

    __EXIT=0

- eval: E17
  run_id: r1-l16-1-20261223073412
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T07:34:12Z
  output: |
    2 passed (17.4s)

    __EXIT=0

- eval: E18
  run_id: minted-them-can-theo-vi-tri-E18-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T07:34:12Z
  output: |
    2 passed (22.0s)

    __EXIT=0

- eval: E19
  run_id: r1-l18-1-20261223073412
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T07:34:12Z
  output: |
    1 passed (19.2s)

    __EXIT=0

### Lệnh suite (hồi quy)

Bộ test không chạy: eval đỏ E2 (`make check`, `npm run build`, `DATABASE_URL= make e2e`).

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (đạt trên cả nhánh lẫn baseline, nên chứng minh bộ đo chứ không chứng minh feature): E13, E14. Cần viết lại để khẳng định hành vi mới, hoặc xác nhận đây là chốt chống hồi quy có chủ ý.

### Baseline khong do

- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E1: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7fbe2631af26267d653042925807618d62bc5f7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E2: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7fbe2631af26267d653042925807618d62bc5f7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E3: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7fbe2631af26267d653042925807618d62bc5f7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E4: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7fbe2631af26267d653042925807618d62bc5f7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E5: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7fbe2631af26267d653042925807618d62bc5f7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E6: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7fbe2631af26267d653042925807618d62bc5f7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E7: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7fbe2631af26267d653042925807618d62bc5f7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E8: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7fbe2631af26267d653042925807618d62bc5f7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E9: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7fbe2631af26267d653042925807618d62bc5f7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E10: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7fbe2631af26267d653042925807618d62bc5f7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E11: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7fbe2631af26267d653042925807618d62bc5f7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E15: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7fbe2631af26267d653042925807618d62bc5f7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E16: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7fbe2631af26267d653042925807618d62bc5f7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E17: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7fbe2631af26267d653042925807618d62bc5f7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E18: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7fbe2631af26267d653042925807618d62bc5f7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E19: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7fbe2631af26267d653042925807618d62bc5f7 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E2 failed — e2e «AC-1 · find a unit by its project and tower» ở 360: danh sách gợi ý không hiện dòng căn nào trong khi bài đòi đúng một. Returned to implementation.
