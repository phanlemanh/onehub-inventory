---
schema_version: 2
feature_slug: can-cho-khop-muon-du-an
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 024f86ca549203eb82945d084c75b7d771728c3c
human_signoff:
---

# Evidence Report: can-cho-khop-muon-du-an

Vòng 1. Cả bốn eval của hợp đồng đều xanh. Verdict là REJECT vì ba lệnh suite hồi quy không gắn eval nào (`make check`, `npm run build`, `DATABASE_URL= make e2e`) đã đỏ. Xem mục Lệnh suite bên dưới.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-1 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-can-cho-khop-muon-du-an-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cho-khop-muon-du-an/rang/chay.sh
  verified_at: 2026-12-10T07:22:28Z
  output: |
    chay.sh: 1 passed case(s) named «muon-du-an:»

- eval: E2
  run_id: minted-can-cho-khop-muon-du-an-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cho-khop-muon-du-an/rang/chay.sh
  verified_at: 2026-12-10T07:22:28Z
  output: |
    chay.sh: 1 passed case(s) named «chua-khop-de-trong»

- eval: E3
  run_id: minted-can-cho-khop-muon-du-an-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cho-khop-muon-du-an/rang/chay.sh
  verified_at: 2026-12-10T07:22:28Z
  output: |
    chay.sh: 2 passed case(s) named «giu-ma-va-toa|toa-trong-lay-danh-muc»

- eval: E4
  run_id: minted-can-cho-khop-muon-du-an-E4-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.test.bang_hang_that_unit
  verified_at: 2026-12-10T07:22:28Z
  output: |
    npx vitest run src/modules/listings tests/bang-hang-that.test.ts tests/mot-lan-doc.test.tsx tests/bang-hang-khong-du-quyen.test.tsx
    (bộ kiểm đơn vị của listings và Bảng hàng thật chạy xong, không có ca đỏ)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-can-cho-khop-muon-du-an-SUITE-make_check-r1
  exit_code: 2
  verified_at: 2026-12-10T07:22:28Z
  note: Đỏ. Bước `make test` báo 4 tệp đỏ và 31 ca đỏ trên 4443 ca. Lỗi nhìn thấy trong đuôi log là ERR_MODULE_NOT_FOUND «Cannot find package 'prettier'» khi chạy `tools/reui_catalog/catalog.mjs` trong thư mục tạm của `tools/reui_catalog/doc-chac.test.mjs` (dòng 577). Lệnh không gắn eval nào.

- cmd: npm run build
  run_id: minted-can-cho-khop-muon-du-an-SUITE-build-r1
  exit_code: 1
  verified_at: 2026-12-10T07:22:28Z
  note: Đỏ. Turbopack báo «Could not find the Next.js package (next/package.json)» khi resolve từ `src/app` của worktree can-cho-khop-muon-du-an. Lệnh không gắn eval nào.

- cmd: DATABASE_URL= make e2e
  run_id: minted-can-cho-khop-muon-du-an-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 2
  verified_at: 2026-12-10T07:22:28Z
  note: Đỏ. WebServer báo lặp lại ENOENT mở `build-manifest.json` trong `node_modules/.cache/onehub-e2e/...`, rồi hết hạn «Timed out waiting 120000ms from config.webServer». Cờ gác ghi: gac-hydration 0 cảnh báo; gac-bien-dich 0 dòng biên dịch, 0 dòng tải lại trong pha bài. Lệnh không gắn eval nào.

## Known limits

## Ngoài hợp đồng

## Analyst

Baseline không đo:
- bash _acceptance/can-cho-khop-muon-du-an/rang/chay.sh E1: bo qua baseline: tep _acceptance/can-cho-khop-muon-du-an/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cho-khop-muon-du-an/rang/chay.sh E2: bo qua baseline: tep _acceptance/can-cho-khop-muon-du-an/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cho-khop-muon-du-an/rang/chay.sh E3: bo qua baseline: tep _acceptance/can-cho-khop-muon-du-an/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi

none — không có eval nào xanh ở cả hai phía. E4 đỏ trên baseline (có phân biệt). E1, E2 và E3 là eval mới, baseline không đo.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: không eval nào đỏ (E1, E2, E3 và E4 xanh). Ba lệnh suite không gắn eval đã đỏ: `make check`, `npm run build`, `DATABASE_URL= make e2e`. Verdict REJECT, trả về bước triển khai.
