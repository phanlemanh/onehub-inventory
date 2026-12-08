---
schema_version: 2
feature_slug: lich-su-cua-can
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 473c9e2d2b0d3107971be8b5dc0671280f99d77c
human_signoff: Phan Le Manh 2026-12-08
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
| E7e | AC-7 | test | PASS |
| E7-ui | AC-7 | ui-check | PASS |
| E8 | AC-8 | test | PASS |
| E9 | AC-9 | test | PASS |
| E10 | AC-10 | test | PASS |
| E11 | AC-1 | script | PASS |
| E12 | AC-7 | script | PASS |
| E13 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-lich-su-cua-can-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T08:08:06Z
  output: |
    chay.sh db đạt (cùng lệnh phủ E1-E6, E10); ca cach-ly-12-o và hoan-tac-nhap-xoa-day-chuyen xanh.

- eval: E1b
  run_id: minted-lich-su-cua-can-E1b-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T08:08:06Z
  output: |
    cach-ly: 53 ca đạt, vai quy_hang_app, nối bằng quy_hang_login

- eval: E2
  run_id: minted-lich-su-cua-can-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T08:08:06Z
  output: |
    chay.sh db đạt (cùng lệnh phủ E1-E6, E10); ca nhap-tao-n-viec và hoan-tac-van-go-duoc xanh.

- eval: E3
  run_id: minted-lich-su-cua-can-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T08:08:06Z
  output: |
    chay.sh db đạt (cùng lệnh phủ E1-E6, E10); ca duong-ghi-102-o xanh.

- eval: E3u
  run_id: minted-lich-su-cua-can-E3u-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T08:08:06Z
  output: |
    chay.sh unit đạt (cùng lệnh phủ E3u, E6u, E7, E8, E9).

- eval: E4
  run_id: minted-lich-su-cua-can-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T08:08:06Z
  output: |
    chay.sh db đạt (cùng lệnh phủ E1-E6, E10); hàng trạng thái, Đã bán, Đã rút xanh.

- eval: E5
  run_id: minted-lich-su-cua-can-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T08:08:06Z
  output: |
    chay.sh db đạt (cùng lệnh phủ E1-E6, E10); hàng thông tin, trường riêng, 3h, Gắn sang căn khác xanh.

- eval: E6
  run_id: minted-lich-su-cua-can-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T08:08:06Z
  output: |
    chay.sh db đạt (cùng lệnh phủ E1-E6, E10); ca xac-nhan-4-vai xanh.

- eval: E6u
  run_id: minted-lich-su-cua-can-E6u-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T08:08:06Z
  output: |
    chay.sh unit đạt (cùng lệnh phủ E3u, E6u, E7, E8, E9).

- eval: E7
  run_id: minted-lich-su-cua-can-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T08:08:06Z
  output: |
    chay.sh unit đạt (cùng lệnh phủ E3u, E6u, E7, E8, E9).

- eval: E7e
  run_id: minted-lich-su-cua-can-E7e-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T08:08:06Z
  output: |
    18 passed (1.8m)

- eval: E7-ui
  run_id: E7-ui
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T08:08:06Z
  screenshot: evidence/E7-ui-step1.png
  observed: |
    E7-1440-sang.png (light, 1440 project): section titled «LỊCH SỬ» with a timeline of five rows, newest on top: «Xác nhận với chủ nhà» (Bạn · 14:11 08/12/2026), «Đổi trạng thái» (Chưa đủ để rao → Đang bán, Bạn · 06/12), «Đổi giá» (2,1 tỷ → 2,05 tỷ, Bạn · 04/12), «Đổi thông tin» (Đã đổi: Nội thất, Diện tích, Bạn · 29/11), «Tạo lần chào» (Bạn · 26/11). Each row has an icon on a vertical line, a title, a detail line where there is one, and «Bạn · time». No person names. All five kinds are present. There is no «Lần chào n» label, as expected for a one-listing sample.
    E7-1440-toi.png (dark): same five rows and content, dark surface, light text, icons and line still legible.
    E7-360-sang.png (360, collapsed): only three rows (Xác nhận với chủ nhà, Đổi trạng thái, Đổi giá) and a «Xem cả 5 việc» button below.
    E7-360-mo.png (360, expanded): all five rows, and the button now reads «Thu gọn».
    Against Expected: right shape, four parts per row where applicable (action · old→new · role «Bạn» · time), three rows on the phone. Not visible in the frames: the section's position at the end of the record, because they are section crops. No frame contradicts Expected.
  network_observed: n-a (driver)

- eval: E8
  run_id: minted-lich-su-cua-can-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T08:08:06Z
  output: |
    chay.sh unit đạt (cùng lệnh phủ E3u, E6u, E7, E8, E9).

- eval: E9
  run_id: minted-lich-su-cua-can-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T08:08:06Z
  output: |
    chay.sh unit đạt (cùng lệnh phủ E3u, E6u, E7, E8, E9).

- eval: E10
  run_id: minted-lich-su-cua-can-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-cua-can/rang/chay.sh
  verified_at: 2026-12-08T08:08:06Z
  output: |
    chay.sh db đạt (cùng lệnh phủ E1-E6, E10); cua-doc-3-ca, khoa-tra-ve, cat-501 xanh.

- eval: E11
  run_id: minted-lich-su-cua-can-E11-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-08T08:08:06Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E12
  run_id: minted-lich-su-cua-can-E12-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-08T08:08:06Z
  output: |
    11 tệp giao diện ngoài bản đồ

- eval: E13
  run_id: minted-lich-su-cua-can-E13-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-08T08:08:06Z
  output: |
    11 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-lich-su-cua-can-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-08T08:08:06Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-lich-su-cua-can-SUITE-DATABASE_URL_make_e2e-r4
  exit_code: 0
  verified_at: 2026-12-08T08:08:06Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh trên cả HEAD lẫn baseline):
- E12, E13 (lệnh `node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`): green trên baseline. Chúng chứng minh bước chấm khuôn không lệch, đây là regression-guard; cân nhắc xác nhận là chủ ý hoặc viết lại để khẳng định hành vi mới.

Baseline khong do
- bash _acceptance/lich-su-cua-can/rang/chay.sh db: bo qua baseline: tep _acceptance/lich-su-cua-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e10a3a84816f9ce209ee7648da0f8cf47d2954c3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-cua-can/rang/chay.sh cach-ly: bo qua baseline: tep _acceptance/lich-su-cua-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e10a3a84816f9ce209ee7648da0f8cf47d2954c3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-cua-can/rang/chay.sh unit: bo qua baseline: tep _acceptance/lich-su-cua-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e10a3a84816f9ce209ee7648da0f8cf47d2954c3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-cua-can/rang/chay.sh e2e-db: bo qua baseline: tep _acceptance/lich-su-cua-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e10a3a84816f9ce209ee7648da0f8cf47d2954c3 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform

## Iterations

Round 4: tất cả eval PASS (18 eval, 2 lệnh suite). Các round trước nằm ngoài đầu vào của bước này; xem run-log.jsonl.

### Re-pin lần 1 — 2026-12-08, do gộp main bf066f8c và #216 5006d31a trước khi gộp #247 (luật 32 của giám sát)
run_id: repin-20261208T131035Z-70733
sha: 473c9e2d2b0d3107971be8b5dc0671280f99d77c · suites: 3 lệnh exit 0 · evals: 17/17 eval máy đạt kỳ vọng · ngoài làn máy: E7-ui · diff chạm vật đo ngoài làn máy: E7-ui — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
