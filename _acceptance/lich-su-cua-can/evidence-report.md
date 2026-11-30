---
schema_version: 2
feature_slug: lich-su-cua-can
verdict: REJECT
failed_evals: ["E7e"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 18594f770d2750434679f60cbc25a03a26466f25
human_signoff:
---

# Evidence Report: lich-su-cua-can

Round 1. Verdict REJECT: một eval hỏng (E7e, bài đầu cuối trên cơ sở dữ liệu thật ở bốn khổ). Mọi eval khác xanh.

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
  run_id: minted-lich-su-cua-can-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-11-30T05:00:41Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh db: chạy xong, mã thoát 0

- eval: E1b
  run_id: minted-lich-su-cua-can-E1b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-11-30T05:00:41Z
  output: |
    cach-ly: 46 ca đạt, vai quy_hang_app, nối bằng quy_hang_login

- eval: E2
  run_id: minted-lich-su-cua-can-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-11-30T05:00:41Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh db: chạy xong, mã thoát 0

- eval: E3
  run_id: minted-lich-su-cua-can-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-11-30T05:00:41Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh db: chạy xong, mã thoát 0

- eval: E3u
  run_id: minted-lich-su-cua-can-E3u-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-11-30T05:00:41Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh unit: chạy xong, mã thoát 0

- eval: E4
  run_id: minted-lich-su-cua-can-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-11-30T05:00:41Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh db: chạy xong, mã thoát 0

- eval: E5
  run_id: minted-lich-su-cua-can-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-11-30T05:00:41Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh db: chạy xong, mã thoát 0

- eval: E6
  run_id: minted-lich-su-cua-can-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-11-30T05:00:41Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh db: chạy xong, mã thoát 0

- eval: E6u
  run_id: minted-lich-su-cua-can-E6u-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-11-30T05:00:41Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh unit: chạy xong, mã thoát 0

- eval: E7
  run_id: minted-lich-su-cua-can-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-11-30T05:00:41Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh unit: chạy xong, mã thoát 0

- eval: E7e
  run_id: minted-lich-su-cua-can-E7e-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-11-30T05:00:41Z
  output: |
    6 failed, 6 skipped, 12 passed (3.0m); 1 error outside any test.
    Ca hoi-dau-chu-khi-loi hỏng ở cả bốn khổ (360, 414, 1024, 1440): sau khi hiện [data-history=failed],
    nút «Hỏi đầu chủ» không tìm thấy (toBeEnabled, hết 20000ms, "element(s) not found").
    Ca doi-gia-hien-lich-su hỏng ở 1024 và 1440.
    Lệnh: bash _acceptance/lich-su-cua-can/rang/chay.sh e2e-db

- eval: E7-ui
  run_id: minted-lich-su-cua-can-E7-ui-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-11-30T05:00:41Z
  screenshot: evidence/E7-ui-step1.png
  observed: |
    E7-1440-sang.png (480x420 crop): small-caps heading «LỊCH SỬ», then a vertical blue timeline with five round icon nodes, newest first. The order is Xác nhận với chủ nhà (Bạn · 11:02 30/11/2026), Đổi trạng thái (Chưa đủ để rao → Đang bán, Bạn · 12:02 28/11/2026), Đổi giá (2,1 tỷ → 2,05 tỷ, Bạn · 12:02 26/11/2026), Đổi thông tin (Đã đổi: Nội thất, Diện tích, Bạn · 12:02 21/11/2026), Tạo lần chào (Bạn · 12:02 18/11/2026). Each row reads as việc, then cũ → mới, then vai, then lúc. The «Xác nhận với chủ nhà» and «Tạo lần chào» rows carry no cũ → mới line because those kinds have no change detail. The role shows as «Bạn», and no person's name appears. The Next.js dev badge overlaps the bottom right corner.
    E7-1440-toi.png: the same five rows and text in the same order on a dark ground, with a lighter blue timeline. The text is legible, contrast is fine, and nothing is broken.
    E7-360-sang.png (about 330 wide): «LỊCH SỬ», then exactly three rows (Xác nhận với chủ nhà, Đổi trạng thái, Đổi giá), each with its detail and the «Bạn · lúc» line. The «Xem cả 5 việc» button sits under the three rows.
    E7-360-mo.png: all five rows are shown, with a «Thu gọn» button under them.
    Against Expected: the phone shows three rows plus «Xem cả N việc» as required, and the rows are newest first with no person name. The cũ → mới part is absent on the two rows whose kind has no change detail (Created, OwnerConfirmed), which I treat as correct rather than a defect. The page position of the section cannot be judged from the crops.
  network_observed: n-a (driver)

- eval: E8
  run_id: minted-lich-su-cua-can-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-11-30T05:00:41Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh unit: chạy xong, mã thoát 0

- eval: E9
  run_id: minted-lich-su-cua-can-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-11-30T05:00:41Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh unit: chạy xong, mã thoát 0

- eval: E10
  run_id: minted-lich-su-cua-can-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-11-30T05:00:41Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh db: chạy xong, mã thoát 0

- eval: E11
  run_id: minted-lich-su-cua-can-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-11-30T05:00:41Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E12
  run_id: minted-lich-su-cua-can-E12-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-11-30T05:00:41Z
  output: |
    10 tệp giao diện ngoài bản đồ

- eval: E13
  run_id: minted-lich-su-cua-can-E13-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-11-30T05:00:41Z
  output: |
    10 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-lich-su-cua-can-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-11-30T05:00:41Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-lich-su-cua-can-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 2
  verified_at: 2026-11-30T05:00:41Z
  note: lệnh này không gắn eval nào và hỏng. 1 ca hỏng, 1489 ca xanh (10,9 phút). Ca hỏng là tests/e2e/ho-so-du-thong-tin.spec.ts:249 («E8 · the record only reads») ở khổ 1440, báo "unexpected button: Thử lại" trong hồ sơ khi mở bản ba lần chào. Cần người xem ca này có phải hệ quả của khối Lịch sử mới (nút «Thử lại» của trạng thái lỗi) hay không.

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh ở cả HEAD lẫn baseline), chứng minh bộ đo chứ không phải tính năng; nên viết lại để khẳng định hành vi mới, hoặc xác nhận là lưới hồi quy có chủ ý:
- E12, E13 (lệnh khuôn thiết kế): baseline green. Hai eval này bảo vệ khuôn của nhóm luoi và ho-so-can, không đo hành vi Lịch sử.

Baseline khong do
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- bash _acceptance/lich-su-cua-can/rang/chay.sh db: bo qua baseline: tep _acceptance/lich-su-cua-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6038c5d405d961bacbd0e390783566b454bea13a — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-cua-can/rang/chay.sh cach-ly: bo qua baseline: tep _acceptance/lich-su-cua-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6038c5d405d961bacbd0e390783566b454bea13a — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-cua-can/rang/chay.sh unit: bo qua baseline: tep _acceptance/lich-su-cua-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6038c5d405d961bacbd0e390783566b454bea13a — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-cua-can/rang/chay.sh e2e-db: bo qua baseline: tep _acceptance/lich-su-cua-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6038c5d405d961bacbd0e390783566b454bea13a — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E7e failed — ca hoi-dau-chu-khi-loi (cả bốn khổ) không thấy nút «Hỏi đầu chủ» sau khi lịch sử báo lỗi, và ca doi-gia-hien-lich-su hỏng ở 1024 và 1440. Lệnh suite DATABASE_URL= make e2e cũng có một ca hỏng ngoài eval. Returned to implementation.
