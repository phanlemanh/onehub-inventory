---
schema_version: 2
feature_slug: them-can-theo-vi-tri
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 0c260f3c0f572b7f146272b354bfd6eed5e40321
human_signoff: Phan Le Manh 2026-12-24
---

# Evidence Report: them-can-theo-vi-tri

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | script | PASS |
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
  run_id: minted-them-can-theo-vi-tri-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T20:08:16Z
  output: |
    Duration  10.24s (tests 96%, import 3%, transform 1%)

    __EXIT=0

- eval: E2
  run_id: r3-l2-1-20261223200816
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T20:08:16Z
  output: |
    2 passed (15.9s)

    __EXIT=0

- eval: E3
  run_id: minted-them-can-theo-vi-tri-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T20:08:16Z
  output: |
    Duration  13.45s (tests 97%, import 2%, transform 1%)

    __EXIT=0

- eval: E4
  run_id: minted-them-can-theo-vi-tri-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T20:08:16Z
  output: |
    Duration  545ms (import 72%, transform 25%, tests 2%)

    __EXIT=0

- eval: E5
  run_id: b24e1fpxe
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T20:08:16Z
  output: |
    2 passed (19.9s)

    __EXIT=0

- eval: E6
  run_id: r3-l6-1-20261223200816
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T20:08:16Z
  output: |
    Duration  63.46s (tests 99%)

    __EXIT=0

- eval: E7
  run_id: minted-them-can-theo-vi-tri-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T20:08:16Z
  output: |
    2 passed (30.5s)

    __EXIT=0

- eval: E8
  run_id: minted-them-can-theo-vi-tri-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T20:08:16Z
  output: |
    Duration  1.80s (tests 42%, import 27%, environment 19%, transform 12%)

    __EXIT=0

- eval: E9
  run_id: minted-them-can-theo-vi-tri-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T20:08:16Z
  output: |
    Duration  13.55s (tests 97%, import 2%, transform 1%)

    __EXIT=0

- eval: E10
  run_id: r3-l10-1-20261223200816
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T20:08:16Z
  output: |
    bai-cu: 58 e2e cases of 5 files, as written

    __EXIT=0

- eval: E11
  run_id: r3-l11-1-20261223200816
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T20:08:16Z
  output: |
    4 passed (38.9s)

    __EXIT=0

- eval: E12
  run_id: 20261223200816
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-23T20:08:16Z
  screenshot: evidence/E12-step1.png
  observed: |
    Đã mở bằng Read cả 40 frame và 8 ảnh phác lối C.
    step1-2 (goi-y 360, sáng/tối): ô Căn "sao s1.05 <mã>", danh sách "Còn nữa, gõ thêm để thu hẹp", nhóm Dự án, Toà/dãy S1.05, Căn S1.05-0701, 0702, mỗi căn đủ dự án · toà · loại hình, tên dài xuống dòng; nút Lưu căn.
    step3-4 (goi-y 1440): cùng nội dung, bản nháp cạnh Bảng hàng, các căn 0701-0705, khớp phác c-1.
    step5-6 (nhieu-du-an 360, SPH606-12) và step7-8 (1440, ORZ847-12): hai dòng, Đảo Xanh và Phố Sao, không dòng nào chọn sẵn, cuối là "Chỉ vị trí: dự án, toà, căn"; khớp phác c-2.
    step9-12 (khong-thay): "Danh mục chưa có căn S9.07-0305" và "Chỉ vị trí", đọc được ở cả sáng và tối.
    step13-16 (loi): "Chưa tìm được", "Thử lại", "Chỉ vị trí"; chữ S9.07-0306 còn nguyên.
    step17-18 (trong-danh-muc 360) và step19-20 (1440): dòng Vị trí "[MAU] Phố Sao ... › S1.06 › 1260", nhãn nền đặc "Trong danh mục", câu "Vị trí lấy từ danh mục dùng chung nên không sửa ở đây."; bên dưới là Toà, Loại hình, Diện tích, Hướng (bản 1440 thêm Tầng, Phòng ngủ); khớp phác c-3.
    step21-24 (co-nguoi-giu): ô Căn viền đỏ, "S1.05-0701 đã có tin đang mở. [Tên] khac đang giữ.", dòng Vị trí kèm nhãn, hai nút "Mở hồ sơ" và "Hỏi đầu chủ".
    step25-28 (ba-o): ô Tìm, rồi Dự án, "Toà, dãy", Căn cùng kiểu viền và bo góc; Toà và Căn mờ với "Chọn dự án trước"; khớp bố cục phác c-4.
    step29-32 (thieu): viền đỏ ở ô Dự án, "Chọn dự án của căn này." ngay dưới ô, các ô khác còn nguyên.
    step33-36 (cho-khop): Dự án, S9.07, 0305; Vị trí "... › S9.07 › 0305", nhãn viền "Căn chờ khớp", "Lưu với mã S9.07-0305"; khớp phác c-5.
    step37-40 (trung-ma): "S8.02-0808 đang ở dự án [MAU] Đảo Xanh ..." dưới ô Dự án, Toà S8.02 và Căn 0808 còn nguyên, nhãn "Căn chờ khớp". Ở 360, ô Dự án hiện "U] Phố Sao manh1my0kgmhq" (cuộn mất đầu).
    Không thấy mâu thuẫn với Expected.
  network_observed: n-a (driver)
  output: |
    (a) co-nguoi-giu: câu "đã có tin đang mở" nằm dưới ô Căn, còn "Mở hồ sơ"/"Hỏi đầu chủ" nằm sau dòng Vị trí, nhãn và câu giải thích. Phác c-6 đặt câu và hai nút liền nhau dưới nhãn.
    (b) 360: ô Dự án cắt đuôi tên dài (hậu tố giả ngẫu nhiên); ở trung-ma ô cuộn mất "[MA" đầu tên. Tên "Phố Sao" vẫn đọc được và dòng Vị trí hiện đủ.
    (c) Ảnh vi-tri-*.png đã commit trong evidence/ là bản cũ; cần chụp lại nếu hồ sơ phải giữ ảnh đúng commit.

- eval: E13
  run_id: minted-them-can-theo-vi-tri-E13-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-23T20:08:16Z
  output: |
    44 tệp giao diện ngoài bản đồ

    __EXIT=0

- eval: E14
  run_id: minted-them-can-theo-vi-tri-E14-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-23T20:08:16Z
  output: |
    __EXIT=0

- eval: E15
  run_id: bz8ap17r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T20:08:16Z
  output: |
    Duration  13.53s (tests 97%, import 2%, transform 1%)

    __EXIT=0

- eval: E16
  run_id: minted-them-can-theo-vi-tri-E16-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T20:08:16Z
  output: |
    Duration  10.43s (tests 97%, import 3%, transform 1%)

    __EXIT=0

- eval: E17
  run_id: minted-them-can-theo-vi-tri-E17-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T20:08:16Z
  output: |
    2 passed (16.5s)

    __EXIT=0

- eval: E18
  run_id: minted-them-can-theo-vi-tri-E18-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T20:08:16Z
  output: |
    2 passed (22.0s)

    __EXIT=0

- eval: E19
  run_id: r3-l18-1-20261223200816
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T20:08:16Z
  output: |
    1 passed (21.8s)

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-them-can-theo-vi-tri-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-23T20:08:16Z

- cmd: npm run build
  run_id: minted-them-can-theo-vi-tri-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-23T20:08:16Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-them-can-theo-vi-tri-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-23T20:08:16Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (đạt trên cả nhánh lẫn baseline, nên chứng minh bộ đo chứ không chứng minh feature): E13, E14. Cần viết lại để khẳng định hành vi mới, hoặc xác nhận đây là chốt chống hồi quy có chủ ý.

### Baseline khong do

- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E1: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ce5a2bf7b4e7a1962dc8f59584a517fab2d93163 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E2: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ce5a2bf7b4e7a1962dc8f59584a517fab2d93163 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E3: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ce5a2bf7b4e7a1962dc8f59584a517fab2d93163 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E4: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ce5a2bf7b4e7a1962dc8f59584a517fab2d93163 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E5: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ce5a2bf7b4e7a1962dc8f59584a517fab2d93163 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E6: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ce5a2bf7b4e7a1962dc8f59584a517fab2d93163 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E7: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ce5a2bf7b4e7a1962dc8f59584a517fab2d93163 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E8: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ce5a2bf7b4e7a1962dc8f59584a517fab2d93163 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E9: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ce5a2bf7b4e7a1962dc8f59584a517fab2d93163 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E10: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ce5a2bf7b4e7a1962dc8f59584a517fab2d93163 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E11: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ce5a2bf7b4e7a1962dc8f59584a517fab2d93163 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E15: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ce5a2bf7b4e7a1962dc8f59584a517fab2d93163 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E16: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ce5a2bf7b4e7a1962dc8f59584a517fab2d93163 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E17: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ce5a2bf7b4e7a1962dc8f59584a517fab2d93163 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E18: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ce5a2bf7b4e7a1962dc8f59584a517fab2d93163 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-theo-vi-tri/rang/chay.sh E19: bo qua baseline: tep _acceptance/them-can-theo-vi-tri/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ce5a2bf7b4e7a1962dc8f59584a517fab2d93163 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E2 failed — e2e «AC-1 · find a unit by its project and tower» ở 360: danh sách gợi ý không hiện dòng căn nào trong khi bài đòi đúng một. Returned to implementation.
Round 2: mười chín eval và ba lệnh suite đều đạt; phán quyết chung là PENDING-JUDGMENT, có mục trong hợp đồng chờ người quyết. Returned to implementation.
Round 3: mười chín eval và ba lệnh suite đều đạt trên 11b40e7c4; không còn mục trong hợp đồng. Các mục ngoài hợp đồng chờ người quyết ở Gate 2 (xem review-findings.md).

### Re-pin lần 1 — 2026-12-24, do ghép main có #418 và #399, dời mốc so bài cũ của E10
run_id: repin-20261223T232030Z-42218
sha: 0c260f3c0f572b7f146272b354bfd6eed5e40321 · suites: 3 lệnh exit 0 · evals: 18/18 eval máy đạt kỳ vọng · ngoài làn máy: E12 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/them-can-theo-vi-tri/rang/chay.sh), E2 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/them-can-theo-vi-tri/rang/chay.sh), E3 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/them-can-theo-vi-tri/rang/chay.sh), E4 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/them-can-theo-vi-tri/rang/chay.sh), E5 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/them-can-theo-vi-tri/rang/chay.sh), E6 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/them-can-theo-vi-tri/rang/chay.sh), E7 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/them-can-theo-vi-tri/rang/chay.sh), E8 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/them-can-theo-vi-tri/rang/chay.sh), E9 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/them-can-theo-vi-tri/rang/chay.sh), E10 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/them-can-theo-vi-tri/rang/chay.sh), E11 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/them-can-theo-vi-tri/rang/chay.sh), E13 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/them-can-theo-vi-tri/rang/chay.sh), E14 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/them-can-theo-vi-tri/rang/chay.sh), E15 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/them-can-theo-vi-tri/rang/chay.sh), E16 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/them-can-theo-vi-tri/rang/chay.sh), E17 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/them-can-theo-vi-tri/rang/chay.sh), E18 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/them-can-theo-vi-tri/rang/chay.sh), E19 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/them-can-theo-vi-tri/rang/chay.sh)
