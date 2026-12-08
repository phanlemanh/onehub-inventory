---
schema_version: 2
feature_slug: lich-su-cua-can
verdict: REJECT
failed_evals: [E7e]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: cfc939f58dea63b942d11f720d43204dc114284d
human_signoff:
---

# Evidence Report: lich-su-cua-can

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

Không có eval judgment nào trong hợp đồng này, nên không có panel judge nào được chấm và không có mục chờ human_override.

## Evidence

- eval: E1
  run_id: minted-lich-su-cua-can-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T05:25:12Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh db (chung voi E2, E3, E4, E5, E6, E10) xanh

- eval: E1b
  run_id: minted-lich-su-cua-can-E1b-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T05:25:12Z
  output: |
    cach-ly: 53 ca đạt, vai quy_hang_app, nối bằng quy_hang_login

- eval: E2
  run_id: minted-lich-su-cua-can-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T05:25:12Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh db xanh

- eval: E3
  run_id: minted-lich-su-cua-can-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T05:25:12Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh db xanh

- eval: E3u
  run_id: minted-lich-su-cua-can-E3u-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T05:25:12Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh unit (chung voi E6u, E7, E8, E9) xanh

- eval: E4
  run_id: minted-lich-su-cua-can-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T05:25:12Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh db xanh

- eval: E5
  run_id: minted-lich-su-cua-can-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T05:25:12Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh db xanh

- eval: E6
  run_id: minted-lich-su-cua-can-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T05:25:12Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh db xanh

- eval: E6u
  run_id: minted-lich-su-cua-can-E6u-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T05:25:12Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh unit xanh

- eval: E7
  run_id: minted-lich-su-cua-can-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T05:25:12Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh unit xanh

- eval: E7e
  run_id: minted-lich-su-cua-can-E7e-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T05:25:12Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh e2e-db: 2 failed, 6 skipped, 16 passed (4.3m)
    Hai ca hong: [1024] va [1440] tests/e2e-db/lich-su-cua-can.spec.ts:141 «doi-gia-hien-lich-su»
    Test timeout of 90000ms exceeded tai typePriceOnCell (spec.ts:127):
    locator.scrollIntoViewIfNeeded cho ô td[data-col-id="Listing.listPrice"] cua hang co ma 1604 khong tim thay
    1 error was not a part of any test

- eval: E7-ui
  run_id: minted-lich-su-cua-can-E7-ui-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-08T05:25:12Z
  screenshot: evidence/E7-ui-step1.png
  observed: |
    Four frames opened with Read. The history section is the only thing cropped in each frame, so its place in the record is not visible. I confirmed placement from source: the record-parts order list puts «listing-history» last of the ten parts.
    E7-1440-sang.png (light, 1440): heading «LỊCH SỬ». A vertical timeline with five rows, newest on top: «Xác nhận với chủ nhà» (Bạn · 11:26 08/12/2026), «Đổi trạng thái» (Chưa đủ để rao → Đang bán, Bạn · 12:26 06/12/2026), «Đổi giá» (2,1 tỷ → 2,05 tỷ, Bạn · 12:26 04/12/2026), «Đổi thông tin» (Đã đổi: Nội thất, Diện tích, Bạn · 12:26 29/11/2026), «Tạo lần chào» (Bạn · 12:26 26/11/2026). Each row has an icon node, a title, old → new where the kind has one, and a line with role and time. No person name. The Created and OwnerConfirmed rows have no old → new line, which is correct because they carry no change.
    E7-1440-toi.png (dark, 1440): same five rows, same order and text. Dark background, light text, blue nodes and rail, all readable.
    E7-360-sang.png (360, collapsed): heading, exactly three rows (Xác nhận với chủ nhà, Đổi trạng thái, Đổi giá), the rail fades out at the bottom, and a button «Xem cả 5 việc» sits below.
    E7-360-mo.png (360, expanded): all five rows and a «Thu gọn» button in place of «Xem cả 5 việc».
    The frames match the expected result. The «Đúng chỗ» part rests on the source check, not on the pixels.
  network_observed: n-a (driver)

- eval: E8
  run_id: minted-lich-su-cua-can-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T05:25:12Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh unit xanh

- eval: E9
  run_id: minted-lich-su-cua-can-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T05:25:12Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh unit xanh

- eval: E10
  run_id: minted-lich-su-cua-can-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T05:25:12Z
  output: |
    bash _acceptance/lich-su-cua-can/rang/chay.sh db xanh

- eval: E11
  run_id: minted-lich-su-cua-can-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-08T05:25:12Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E12
  run_id: minted-lich-su-cua-can-E12-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-08T05:25:12Z
  output: |
    11 tệp giao diện ngoài bản đồ

- eval: E13
  run_id: minted-lich-su-cua-can-E13-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-08T05:25:12Z
  output: |
    11 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-lich-su-cua-can-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-08T05:25:12Z

- cmd: DATABASE_URL= make e2e
  run_id: bx5crz9ai
  exit_code: 0
  verified_at: 2026-12-08T05:25:12Z

Lệnh fail không gắn eval: không có. Lệnh `bash _acceptance/lich-su-cua-can/rang/chay.sh e2e-db` thuộc E7e (đã nêu ở trên).

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh trên cả HEAD lẫn baseline): E12, E13 (lệnh `R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`). Đây là bước chấm khuôn dùng chung; cần viết lại để khẳng định hành vi mới hoặc xác nhận là regression-guard có chủ ý.

Baseline khong do:
- bash _acceptance/lich-su-cua-can/rang/chay.sh db: bo qua baseline: tep _acceptance/lich-su-cua-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0218d39d030e226a0c30ad453d6f7e8d32d17e7a — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-cua-can/rang/chay.sh cach-ly: bo qua baseline: tep _acceptance/lich-su-cua-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0218d39d030e226a0c30ad453d6f7e8d32d17e7a — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-cua-can/rang/chay.sh unit: bo qua baseline: tep _acceptance/lich-su-cua-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0218d39d030e226a0c30ad453d6f7e8d32d17e7a — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-cua-can/rang/chay.sh e2e-db: bo qua baseline: tep _acceptance/lich-su-cua-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0218d39d030e226a0c30ad453d6f7e8d32d17e7a — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform (mọi eval chạy một lần, không có phương sai)

## Iterations

Round 2: E7e failed — hai khổ 1024 và 1440 của ca «doi-gia-hien-lich-su» hết 90 giây khi tìm ô giá của hàng mã 1604 (scrollIntoViewIfNeeded không thấy ô). Returned to implementation. Lịch sử round 1 xem trong run-log.jsonl.
