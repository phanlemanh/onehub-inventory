---
schema_version: 2
feature_slug: nap-tep-tach-o-nhieu-nghia
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: e8a7838bc76cc3b4306b3d660b6104fbadbc4a39
human_signoff:
---

# Evidence Report: nap-tep-tach-o-nhieu-nghia

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 2. Không eval nào đỏ, nhưng hai lệnh suite không gắn eval (`make check` và `DATABASE_URL= make e2e`) thoát khác 0 nên verdict là REJECT. Chi tiết ở mục «Lệnh suite (hồi quy)» và «Lệnh fail không gắn eval» bên dưới.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-3 | script | PASS |
| E10 | AC-4 | script | PASS |
| E11 | AC-2 | script | PASS |
| E12 | AC-7 | ui-check | PASS |
| E13 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T21:50:43Z
  output: |
    Duration  3.00s (transform 38%, import 33%, tests 29%)
    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T21:50:43Z
  output: |
    Duration  1.24s (transform 57%, import 35%, tests 8%)
    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T21:50:43Z
  output: |
    Duration  12.84s (tests 36%, transform 25%, import 24%, environment 15%)
    __EXIT=0

- eval: E4
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T21:50:43Z
  output: |
    Duration  12.84s (tests 36%, transform 25%, import 24%, environment 15%)
    __EXIT=0

- eval: E5
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T21:50:43Z
  output: |
    Duration  52.68s (tests 89%, transform 6%, import 5%)
    __EXIT=0

- eval: E6
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T21:50:43Z
  output: |
    cach-ly: 70 ca đạt, vai quy_hang_app, nối bằng quy_hang_login
    __EXIT=0

- eval: E7
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T21:50:43Z
  output: |
    4 passed (1.3m)
    __EXIT=0

- eval: E8
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T21:50:43Z
  output: |
    Duration  122.49s (tests 95%, import 3%, transform 2%)
    __EXIT=0

- eval: E9
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T21:50:43Z
  output: |
    Duration  69.39s (tests 92%, transform 4%, import 4%)
    __EXIT=0

- eval: E10
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T21:50:43Z
  output: |
    Duration  69.39s (tests 92%, transform 4%, import 4%)
    __EXIT=0

- eval: E11
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T21:50:43Z
  output: |
    Duration  60.92s (tests 91%, transform 5%, import 4%)
    __EXIT=0

- eval: E12
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-20T21:50:43Z
  screenshot: evidence/E12-step1.png
  observed: |
    1440 sang (E12-step1, tach-o-1440-sang + p2): buoc «Giá trị và mã» tep o-nhieu-nghia.xlsx 55 dong. Cac the hoi (2+1 PN, Căn hộ > 2 tỷ, gọi 0900 000 002, Căn hộ / Nhà phố, TO-023 dong 23/24) roi the «17 dòng ghi đã bán: đổi thành Ngừng hẳn · Chủ bán nơi khác?» co huy hieu cam «Cần người», 7 dong liet ke, hai nut «Nhận đề xuất» / «Bỏ đề xuất». Muc «Ô máy tách thành nhiều phần», dong «6 ô ghi đã cọc — giữ nguyên chữ trong ghi chú, không thành đề xuất», roi 24 the: «Phân khu: The Empire vao Phân khu, đã bán vao de xuat (cần người)»; «Căn hộ, đã cọc» -> Loai hinh + ghi chu «đã cọc»; «Nhà phố/mặt tiền» -> Nhà phố + ghi chu «mặt tiền»; «Căn hộ / Nhà phố / đã bán» -> de xuat; ... ket thuc «Thô, đã bán»; nut «Quay lại» / «Tiếp (7)». Chu den nen sang, ro, khong cat. 1440 toi (E12-step2): cung noi dung, nen toi chu trang/xam, phan ghi chu xam nhat nhung doc duoc, huy hieu «Cần người» cam doc duoc. 1024 sang/toi (E12-step3/4 + p2/p3): cung noi dung trong cot hep hon, dong de xuat xuong dong 2 dong («...máy không chọn bên nào») khong bi cat, the nhom day du, p3 chi la chan trang voi «Quay lại»/«Tiếp (7)». p3 1440 gan nhu trong (848 byte) — chi phan dem. Doi chieu dap-an.json: 33 o tach, 17 de xuat, 7 nguoc, 6 o coc — khop.
  network_observed: n-a (driver)

- eval: E13
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E13-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-20T21:50:43Z
  output: |
    2 tệp giao diện ngoài bản đồ
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-tach-o-nhieu-nghia-SUITE-make_check-r2
  exit_code: 2
  verified_at: 2026-12-20T21:50:43Z
  output: |
    .next/types/validator.ts(654,39): error TS2307: Cannot find module '../../src/app/api/v1/listings/[id]/claim/route.js' or its corresponding type declarations.
    .next/types/validator.ts(694,39): error TS2307: Cannot find module '../../src/app/api/v1/listings/[id]/list-agent/route.js' or its corresponding type declarations.
    make: *** [typecheck] Error 2

- cmd: npm run build
  run_id: minted-nap-tep-tach-o-nhieu-nghia-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-20T21:50:43Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-tach-o-nhieu-nghia-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 2
  verified_at: 2026-12-20T21:50:43Z
  output: |
    1) [1024] › tests/e2e/settle.spec.ts:32:3 › cho ngan › ngan mo @cho
    Expected: 0 / Received: 3 (document.getAnimations running)
    1 failed, 2799 skipped, 2456 passed (29.0m)
    make: *** [e2e] Error 1

### Lệnh fail không gắn eval

- `make check` thoát 2 ở bước typecheck: `.next/types/validator.ts` không tìm thấy hai module route (`listings/[id]/claim/route.js` và `listings/[id]/list-agent/route.js`). Không gắn eval nào.
- `DATABASE_URL= make e2e` thoát 2: một ca đỏ `tests/e2e/settle.spec.ts:32` («ngăn mở @cho», ở 1024) vì còn 3 animation đang chạy khi kỳ vọng 0; 2456 ca đạt, 2799 bỏ qua. Không gắn eval nào.

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay.

Eval không phân biệt (xanh cả trên nhánh lẫn baseline), cần viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý:
- E13 (lệnh `design-floor-khuon.mjs --kiem --root .`)

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: BLOCKED — bằng chứng vòng 1 (commit cec15d9af); đã sửa ô tách có ghi chú không có chỗ ở (d84221818) và ghi luật tách vào ontology/wiki (af8de435e).
Round 2: REJECT — 13 eval đều xanh, nhưng `make check` (typecheck) và `DATABASE_URL= make e2e` (ca settle ngăn mở) thoát khác 0; hai lệnh này không gắn eval. Quay lại triển khai.
