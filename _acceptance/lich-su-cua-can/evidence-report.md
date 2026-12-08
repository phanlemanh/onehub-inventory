---
schema_version: 2
feature_slug: lich-su-cua-can
verdict: REJECT
failed_evals: ["E7e"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: a0f2a83835f35ac0e61ca1a0cfb792304f35ec4d
human_signoff:
---

# Evidence Report: lich-su-cua-can

Round 3. Một eval không đạt: E7e. Lệnh `bash _acceptance/lich-su-cua-can/rang/chay.sh e2e-db` kết thúc với mã khác 0 và là lệnh duy nhất đỏ. Cả 18 ca chạy ở bốn khổ đều xanh, 6 ca bị bỏ qua có chủ ý (e7-anh, cần LICH_SU_ANH=1). Lỗi nằm ở bước dọn của bộ chạy: bộ đăng nhập ghi vào `_acceptance/` (9 tệp trong `_acceptance/lich-su-cua-can/evidence/`) và bước canh hồ sơ (`tests/e2e-db/canh-ho-so.ts:75`) ném lỗi. Lệnh này không gắn eval nào khác ngoài E7e.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E1b | AC-1 | script | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E3u | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E6u | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS |
| E7e | AC-7 | test | FAIL |
| E7-ui | AC-7 | ui-check | PASS |
| E8 | AC-8 | test | PASS |
| E9 | AC-9 | test | PASS |
| E10 | AC-10 | test | PASS |
| E11 | AC-1 | script | PASS |
| E12 | AC-7 | script | PASS |
| E13 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-lich-su-cua-can-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T06:36:16Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh db: 1 lần chạy, 1 đạt.

- eval: E2
  run_id: minted-lich-su-cua-can-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T06:36:16Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh db: 1 lần chạy, 1 đạt.

- eval: E3
  run_id: minted-lich-su-cua-can-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T06:36:16Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh db: 1 lần chạy, 1 đạt.

- eval: E4
  run_id: minted-lich-su-cua-can-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T06:36:16Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh db: 1 lần chạy, 1 đạt.

- eval: E5
  run_id: minted-lich-su-cua-can-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T06:36:16Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh db: 1 lần chạy, 1 đạt.

- eval: E6
  run_id: minted-lich-su-cua-can-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T06:36:16Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh db: 1 lần chạy, 1 đạt.

- eval: E10
  run_id: minted-lich-su-cua-can-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T06:36:16Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh db: 1 lần chạy, 1 đạt.

- eval: E1b
  run_id: minted-lich-su-cua-can-E1b-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T06:36:16Z
  output: |
    cach-ly: 53 ca đạt, vai quy_hang_app, nối bằng quy_hang_login

- eval: E3u
  run_id: minted-lich-su-cua-can-E3u-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T06:36:16Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh unit: 1 lần chạy, 1 đạt.

- eval: E6u
  run_id: minted-lich-su-cua-can-E6u-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T06:36:16Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh unit: 1 lần chạy, 1 đạt.

- eval: E7
  run_id: minted-lich-su-cua-can-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T06:36:16Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh unit: 1 lần chạy, 1 đạt.

- eval: E8
  run_id: minted-lich-su-cua-can-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T06:36:16Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh unit: 1 lần chạy, 1 đạt.

- eval: E9
  run_id: minted-lich-su-cua-can-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T06:36:16Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh unit: 1 lần chạy, 1 đạt.

- eval: E7e
  run_id: minted-lich-su-cua-can-E7e-r3
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T06:36:16Z
  output: |
    18 ca đạt, 6 ca bỏ qua (e7-anh, cần LICH_SU_ANH=1) ở bốn khổ; doi-gia-hien-lich-su chạy ở 1024 và 1440, axe-sang-toi đạt ở mọi khổ đã chạy.
    Bước dọn của bộ chạy đăng nhập ném lỗi: "the signed-in suite wrote into _acceptance/ (9 files)", gồm E7-1440-sang.png, E7-1440-toi.png, E7-360-mo.png, E7-360-sang.png và các tệp E7-ui-*.
    Nguồn lỗi: tests/e2e-db/canh-ho-so.ts:75, gọi từ teardown.ts:20.
    "1 error was not a part of any test" — lệnh dừng với mã khác 0 dù mọi ca đạt.

- eval: E7-ui
  run_id: E7-ui-2026-12-08-laneC
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-08T06:36:16Z
  screenshot: evidence/E7-ui-step1.png
  observed: |
    E7-1440-sang.png (E7-ui-step1): the «LỊCH SỬ» header over a vertical timeline with a blue line and round icons. Five rows run newest to oldest. Each row has a bold title, a grey old → new line for the three change kinds, and «Bạn · time date» underneath. There are no names. A Next.js dev badge «N» sits at the bottom right.
    E7-1440-toi.png (E7-ui-step2): the same five rows and order on a dark background. Titles are white, details grey, icons light blue, and everything is legible.
    E7-360-sang.png (E7-ui-step3): 3 rows (Xác nhận với chủ nhà, Đổi trạng thái, Đổi giá), the line fading out below, and the button «Xem cả 5 việc».
    E7-360-mo.png (E7-ui-step4): all 5 rows, down to Tạo lần chào, and the button «Thu gọn».
    Against the expected «đúng chỗ, đúng dáng, đủ bốn phần mỗi dòng, ba dòng trên điện thoại»: the shape, the three phone rows and the old → new lines match. The caveat is the position at the end of the record, which these crops cannot show, and the two rows with no detail line.
  network_observed: n-a (driver)

- eval: E11
  run_id: minted-lich-su-cua-can-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-08T06:36:16Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E12
  run_id: minted-lich-su-cua-can-E12-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-08T06:36:16Z
  output: |
    11 tệp giao diện ngoài bản đồ

- eval: E13
  run_id: minted-lich-su-cua-can-E13-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-08T06:36:16Z
  output: |
    11 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-lich-su-cua-can-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-08T06:36:16Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-lich-su-cua-can-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-08T06:36:16Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên nhánh lẫn baseline): E12, E13 (lệnh `design-floor-khuon.mjs --kiem`). Chúng chứng minh bộ chạy, không chứng minh tính năng; nên viết lại để khẳng định hành vi mới hoặc xác nhận là lưới hồi quy có chủ ý.

Lệnh đỏ không gắn eval nào khác: không có. Lệnh duy nhất đỏ là `bash _acceptance/lich-su-cua-can/rang/chay.sh e2e-db`, gắn với E7e.

Baseline không đo:
- bash _acceptance/lich-su-cua-can/rang/chay.sh db: bo qua baseline: tep _acceptance/lich-su-cua-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 69b6ca32976cdb3e76599214478c11e7580c7be1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-cua-can/rang/chay.sh cach-ly: bo qua baseline: tep _acceptance/lich-su-cua-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 69b6ca32976cdb3e76599214478c11e7580c7be1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-cua-can/rang/chay.sh unit: bo qua baseline: tep _acceptance/lich-su-cua-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 69b6ca32976cdb3e76599214478c11e7580c7be1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-cua-can/rang/chay.sh e2e-db: bo qua baseline: tep _acceptance/lich-su-cua-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 69b6ca32976cdb3e76599214478c11e7580c7be1 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — mọi eval nhiều lần chạy đều đồng nhất (mọi eval chạy một lần, xác định).

## Iterations

Round 1: không có trong dữ liệu round 3 này; xem lịch sử run-log.
Round 2: REJECT trên E7e và trạng thái lịch sử khi mất mạng (theo commit 9aea20a7).
Round 3: E7e không đạt — các ca e2e-db đều xanh nhưng bước dọn của bộ đăng nhập thấy 9 tệp bị ghi vào `_acceptance/` (ảnh E7 và E7-ui-network.txt) và dừng lệnh. Trở lại bước triển khai.
