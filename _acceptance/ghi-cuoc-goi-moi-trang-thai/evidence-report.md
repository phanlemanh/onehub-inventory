---
schema_version: 2
feature_slug: ghi-cuoc-goi-moi-trang-thai
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: c749bfe5079f23c56fb2d4a6a5adf7eed7c1a2a8
human_signoff: Phan Le Manh 2026-12-21
---

# Evidence Report: ghi-cuoc-goi-moi-trang-thai

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E1U | AC-1 | ui-check | PASS |
| E2 | AC-2 | test | PASS |
| E2L | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS (mang từ vòng 1) |
| E4 | AC-4 | test | PASS (mang từ vòng 1) |
| E5 | AC-5 | test | PASS (mang từ vòng 1) |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS (mang từ vòng 1) |
| E8 | AC-8 | test | PASS (mang từ vòng 1) |
| E9 | AC-4 | script | PASS |
| E10 | AC-9 | script | PASS |
| E11 | AC-10 | test | PASS (mang từ vòng 1) |
| E1K | AC-2 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T18:24:28Z
  output: |
    29 passed (1.5m)

- eval: E1U
  run_id: 20261220182428
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-20T18:24:28Z
  screenshot: evidence/E1U-step2-board-1440.png
  observed: |
    I opened these frames with Read: Active-1440, Active-360, Active-414, Pending-1440, Pending-360, Hold-1024, Hold-414 and board-360. I checked the other widths and statuses through the DOM measurements in E1U-data-*.json, not by opening their images.

    Active (Đang bán), 1440: the first group is a 2x2 block, Hạ giá H, Giữ giá G, Đã cọc / bán B, Không nghe máy K. After a gap comes a second group: Chủ tạm ngừng 4, Chủ đổi ý 5, Đã nói chuyện 6. The text is whole and the doc scrollWidth equals clientWidth.

    Active, 414 and 360: the same layout. The phone result sheet shows H·G / B·K, then the second group 4·5 / 6. No text is cut and there is no sideways scroll. In the DOM data every name has nameClipped=false, every button has btnClipped=false, and hOverflow is empty.

    Pending (Đang giao dịch): the list is Sàn mình bán 1, Cọc bể, bán lại 2, Chủ bán nơi khác 3, Chủ đổi ý 4, Đã nói chuyện 5, Không nghe máy 6. There is no Hạ giá. At 360 and 1440 nothing is cut and nothing scrolls sideways.

    Hold (Tạm ngừng): Chủ bán lại 1, Chủ đổi ý 2, Đã nói chuyện 3, Không nghe máy 4, Vẫn ngừng 5. At 414 and 1024 the text is whole. At 1024 the sheet is a side panel.

    Board at 360 (Bảng hàng, a card list): scrollWidth 360 equals clientWidth 360. The board is also flush at 414, 1024 and 1440.

    Across the 4 widths and 3 statuses the DOM data shows hOverflow empty and nameClipped/btnClipped all false for the buttons it lists. That list omits the Đã cọc / bán B button of Đang bán, because the code gives that button its own data-call-outcome, so I checked it in the frames. The button reads whole in the Active frames I opened, at 1440, 414 and 360.

    This differs from the round-1 failure, which cut text and scrolled sideways at 360 and 414. It no longer reproduces.

    One reading call: «kết quả thêm ở hàng thứ hai» matches the second group of rows after the H·G·B·K block, not a single physical row.
  network_observed: clean

- eval: E2
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T18:24:28Z
  output: |
    Duration  1.92s (import 42%, environment 25%, tests 18%, transform 15%)

- eval: E2L
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E2L-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T18:24:28Z
  output: |
    Duration  1.86s (import 44%, environment 20%, tests 18%, transform 17%)

- eval: E3
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E3-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T16:55:54Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E4-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T16:55:54Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E5-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T16:55:54Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T18:24:28Z
  output: |
    29 passed (1.5m)

- eval: E7
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E7-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T16:55:54Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E8-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T16:55:54Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T18:24:28Z
  output: |
    hai-chieu: đạt

- eval: E10
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T18:24:28Z
  output: |
    cach-ly: 78 ca đạt, vai quy_hang_app, nối bằng quy_hang_login

- eval: E11
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E11-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T16:55:54Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E1K
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E1K-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-20T18:24:28Z
  output: |
    27 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-20T18:24:28Z

- cmd: npm run build
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-20T18:24:28Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-20T18:24:28Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả HEAD lẫn baseline):

- E1K: baseline green — bước chấm khuôn xanh cả trên code cũ; là regression-guard có chủ ý.

Baseline không đo:

- bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh e2e-db: bo qua baseline: tep _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0bd1d4992198b865c80879216cd161b143c4ff8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh man: bo qua baseline: tep _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0bd1d4992198b865c80879216cd161b143c4ff8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh luat: bo qua baseline: tep _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0bd1d4992198b865c80879216cd161b143c4ff8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh hai-chieu: bo qua baseline: tep _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0bd1d4992198b865c80879216cd161b143c4ff8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh cach-ly: bo qua baseline: tep _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0bd1d4992198b865c80879216cd161b143c4ff8b — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: bị chặn — bảng kết quả ở khổ 360 và 414 cắt chữ và cuộn ngang (E1U). Returned to implementation.
Round 2: tất cả eval xanh sau khi sửa mở tấm kết quả từ đáy trên điện thoại (f6373d7fd, 7e62da3ed); E1, E6, E2, E2L, E9, E10, E1K, E1U chạy lại, E3, E4, E5, E7, E8, E11 mang từ round 1.

### Re-pin lần 1 — 2026-12-21, do gộp main 847db93ac và DT-3 vào một PR theo lệnh G; 18d 0d052eaad..ee1e2c2da không đổi mã ngoài _acceptance
run_id: repin-20261221T070411Z-51551
sha: c749bfe5079f23c56fb2d4a6a5adf7eed7c1a2a8 · suites: 3 lệnh exit 0 · evals: 13/13 eval máy đạt kỳ vọng · ngoài làn máy: E1U · diff chạm vật đo ngoài làn máy: E1U — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ 7e62da3 (paths không giao phần đổi, không chạy lại): E11←minted-ghi-cuoc-goi-moi-trang-thai-E11-r1 · chạy lại theo phần đổi: E1 (vùng bị chạm: src/modules/listings/listings-http.ts), E2 (vùng bị chạm: src/modules/listings/ui/record-parts/call-result.tsx), E2L (vùng bị chạm: src/modules/listings/save-door.ts), E3 (vùng bị chạm: db/migrations/059_dat_duong_tin_rao.sql), E4 (vùng bị chạm: src/modules/listings/listings-http.ts), E5 (vùng bị chạm: src/modules/listings/listings-http.ts), E6 (vùng bị chạm: src/modules/listings/listings-http.ts), E7 (vùng bị chạm: db/migrations/059_dat_duong_tin_rao.sql), E8 (vùng bị chạm: db/migrations/059_dat_duong_tin_rao.sql), E9 (vùng bị chạm: db/migrations/059_dat_duong_tin_rao.sql), E10 (vùng bị chạm: db/migrations/059_dat_duong_tin_rao.sql), E1K (lệnh mang biến shell — không biết lệnh đọc tệp nào)
