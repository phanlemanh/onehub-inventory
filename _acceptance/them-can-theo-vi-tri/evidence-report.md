---
schema_version: 2
feature_slug: them-can-theo-vi-tri
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: b6a270ef4e8e020bae4f33fc911e2fc81bf323df
human_signoff:
---

# Evidence Report: them-can-theo-vi-tri

còn 3 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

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
  run_id: r2-l1-1-20261223150616
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T15:06:16Z
  output: |
    Duration  10.68s (tests 95%, import 4%, transform 2%)

    __EXIT=0

- eval: E2
  run_id: minted-them-can-theo-vi-tri-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T15:06:16Z
  output: |
    2 passed (16.3s)

    __EXIT=0

- eval: E3
  run_id: minted-them-can-theo-vi-tri-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T15:06:16Z
  output: |
    Duration  13.72s (tests 97%, import 2%, transform 1%)

    __EXIT=0

- eval: E4
  run_id: minted-them-can-theo-vi-tri-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T15:06:16Z
  output: |
    Duration  562ms (import 72%, transform 25%, tests 2%)

    __EXIT=0

- eval: E5
  run_id: minted-them-can-theo-vi-tri-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T15:06:16Z
  output: |
    2 passed (19.8s)

    __EXIT=0

- eval: E6
  run_id: minted-them-can-theo-vi-tri-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T15:06:16Z
  output: |
    Duration  58.74s (tests 99%)

    __EXIT=0

- eval: E7
  run_id: r2-l7-1-20261223150616
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T15:06:16Z
  output: |
    2 passed (28.9s)

    __EXIT=0

- eval: E8
  run_id: minted-them-can-theo-vi-tri-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T15:06:16Z
  output: |
    Duration  1.40s (import 36%, tests 25%, environment 24%, transform 15%)

    __EXIT=0

- eval: E9
  run_id: minted-them-can-theo-vi-tri-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T15:06:16Z
  output: |
    Duration  13.86s (tests 97%, import 2%, transform 1%)

    __EXIT=0

- eval: E10
  run_id: r2-l10-1-20261223150616
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T15:06:16Z
  output: |
    bai-cu: 42 e2e cases of 3 files, as written

    __EXIT=0

- eval: E11
  run_id: minted-them-can-theo-vi-tri-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T15:06:16Z
  output: |
    4 passed (37.6s)

    __EXIT=0

- eval: E12
  run_id: minted-them-can-theo-vi-tri-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-23T15:06:16Z
  screenshot: evidence/E12-step1.png
  observed: |
    Đã mở bằng Read cả 40 frame và 8 ảnh phác lối C (c-1..c-6, hai ảnh điện thoại).
    step1-4 (goi-y; 360 và 1440, sáng và tối): ô "Căn" chứa "sao s1.05 manh1..."; danh sách nổi có "Còn nữa, gõ thêm để thu hẹp", nhóm "Dự án" ([MAU] Phố Sao), "Toà, dãy" (S1.05), "Căn" (S1.05-0701, 0702, ...), mỗi căn ghi dự án · S1.05 · Căn hộ. Bản 360 xuống dòng nhưng đọc đủ.
    step5-8 (nhieu-du-an): mã thấp tầng (MPR739-12 ở 360, GTJ199-12 ở 1440) có hai dòng, [MAU] Đảo Xanh và [MAU] Phố Sao, toà và "Nhà phố"; không dòng nào được tô chọn; cuối có "Chỉ vị trí: dự án, toà, căn".
    step9-12 (khong-thay): "Danh mục chưa có căn S9.07-0305" và "Chỉ vị trí: dự án, toà, căn".
    step13-16 (loi): "Chưa tìm được", "Thử lại", "Chỉ vị trí"; chữ đã gõ S9.07-0306 còn nguyên.
    step17-20 (trong-danh-muc): ô Căn S1.06-1260; dòng Vị trí "[MAU] Phố Sao ... › S1.06 › 1260"; nhãn nền đặc "Trong danh mục"; câu "Vị trí lấy từ danh mục dùng chung nên không sửa ở đây."; dưới là Toà S1.06 và các ô Loại hình, Diện tích, Hướng, Tầng (1440 thêm Phòng ngủ).
    step21-24 (co-nguoi-giu): viền đỏ ở ô Căn, "S1.05-0701 đã có tin đang mở. [Tên] khac đang giữ."; Vị trí, nhãn "Trong danh mục", hai nút "Mở hồ sơ" và "Hỏi đầu chủ".
    step25-28 (ba-o): ô "Tìm", ô "Dự án" ("Chọn hoặc gõ tên"), "Toà, dãy" và "Căn" mờ với chữ "Chọn dự án trước"; cùng kích thước và kiểu viền với ô Dự án.
    step29-32 (thieu): ô Dự án viền đỏ, "Chọn dự án của căn này." ngay dưới; các ô khác giữ nguyên.
    step33-36 (cho-khop): Dự án, S9.07, 0305; Vị trí "... › S9.07 › 0305"; nhãn viền "Căn chờ khớp"; "Lưu với mã S9.07-0305".
    step37-40 (trung-ma): ô Dự án viền đỏ, "S8.02-0808 đang ở dự án [MAU] Đảo Xanh ...", các ô S8.02 và 0808 còn nguyên, nhãn "Căn chờ khớp".
    Đối chiếu phác lối C: một ô tìm, chọn "Chỉ vị trí" thì hiện Dự án, Toà, Căn bên dưới, dòng Vị trí kèm nhãn: khớp. Lệch nhỏ về vị trí câu báo người đang giữ (xem outputTail). Không frame nào mâu thuẫn Expected.
  network_observed: n-a (driver)
  output: |
    - Bản thật có thêm dòng "Toà" (lặp lại toà đã có ở dòng Vị trí) và các ô Loại hình, Diện tích, Hướng, Tầng, Phòng ngủ mà phác không có.
    - Câu giải thích ghi "danh mục dùng chung", phác ghi "danh mục chung".
    - Ở 360, tên dự án trong ô Dự án bị cắt hoặc cuộn một phần; vẫn nhận ra "Phố Sao" và dòng Vị trí hiện đủ.

- eval: E13
  run_id: minted-them-can-theo-vi-tri-E13-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-23T15:06:16Z
  output: |
    44 tệp giao diện ngoài bản đồ

    __EXIT=0

- eval: E14
  run_id: minted-them-can-theo-vi-tri-E14-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-23T15:06:16Z
  output: |
    __EXIT=0

- eval: E15
  run_id: minted-them-can-theo-vi-tri-E15-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T15:06:16Z
  output: |
    Duration  13.49s (tests 97%, import 2%, transform 1%)

    __EXIT=0

- eval: E16
  run_id: minted-them-can-theo-vi-tri-E16-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T15:06:16Z
  output: |
    Duration  3.77s (tests 90%, import 8%, transform 2%)

    __EXIT=0

- eval: E17
  run_id: minted-them-can-theo-vi-tri-E17-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T15:06:16Z
  output: |
    2 passed (17.5s)

    __EXIT=0

- eval: E18
  run_id: r2-l17-1-20261223150616
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T15:06:16Z
  output: |
    2 passed (21.5s)

    __EXIT=0

- eval: E19
  run_id: minted-them-can-theo-vi-tri-E19-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-theo-vi-tri/rang/chay.sh
  verified_at: 2026-12-23T15:06:16Z
  output: |
    1 passed (19.3s)

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-them-can-theo-vi-tri-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-23T15:06:16Z

- cmd: npm run build
  run_id: minted-them-can-theo-vi-tri-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-23T15:06:16Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-them-can-theo-vi-tri-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-23T15:06:16Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried từ round 1 — baseline không đo lại round này

Eval không phân biệt (đạt trên cả nhánh lẫn baseline, nên chứng minh bộ đo chứ không chứng minh feature): E13, E14. Cần viết lại để khẳng định hành vi mới, hoặc xác nhận đây là chốt chống hồi quy có chủ ý.

### Baseline khong do

Round này không đo baseline vì evals.yaml không đổi từ lần đo ở round 1, nên mọi khối eval ghi n-a. Ở round 1, các eval chạy qua `rang/chay.sh` không đo được trên code cũ vì tệp ấy chưa có ở đó.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E2 failed — e2e «AC-1 · find a unit by its project and tower» ở 360: danh sách gợi ý không hiện dòng căn nào trong khi bài đòi đúng một. Returned to implementation.
Round 2: mười chín eval và ba lệnh suite đều đạt; phán quyết chung là PENDING-JUDGMENT, chờ người quyết ở Gate 2 (đọc cùng review-findings.md).
