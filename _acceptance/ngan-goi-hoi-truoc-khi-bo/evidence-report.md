---
schema_version: 2
feature_slug: ngan-goi-hoi-truoc-khi-bo
verdict: PASS
failed_evals: []
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 4fb4d6d048b727ac9550c48d213a7e1da113a940
human_signoff: Manh Phan 2026-12-20
---

# Evidence Report: ngan-goi-hoi-truoc-khi-bo

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-4 | test | PASS |
| E3 | AC-6 | test | PASS |
| E4 | AC-7 | test | PASS |
| E5 | AC-7 | ui-check | PASS |
| E6 | AC-8 | test | PASS |
| E7 | AC-9 | script | PASS |
| E8 | AC-1 | script | PASS |
| E9 | AC-7 | test | PASS |
| E10 | AC-7 | test | PASS |
| E11 | AC-8 | script | PASS |
| E12 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-ngan-goi-hoi-truoc-khi-bo-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh
  verified_at: 2026-12-19T19:21:15Z
  output: |
    bash _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh leave
    __EXIT=0

- eval: E2
  run_id: minted-ngan-goi-hoi-truoc-khi-bo-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh
  verified_at: 2026-12-19T19:21:15Z
  output: |
    bash _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh keys
    __EXIT=0

- eval: E3
  run_id: minted-ngan-goi-hoi-truoc-khi-bo-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh
  verified_at: 2026-12-19T19:21:15Z
  output: |
    bash _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh save
    __EXIT=0

- eval: E4
  run_id: minted-ngan-goi-hoi-truoc-khi-bo-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh
  verified_at: 2026-12-19T19:21:15Z
  output: |
    8 passed (17.4s)
    __EXIT=0

- eval: E5
  run_id: 20261219192115
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ngan-goi-hoi-truoc-khi-bo/evidence/run.mjs
  verified_at: 2026-12-19T19:21:15Z
  screenshot: evidence/E5-step1-1440-light.png
  observed: |
    I opened all six frames with Read.
    1440 light, step 1: the side panel «Kết quả cuộc gọi · [MAU] Toà E1 · 1404» has four result buttons (Hạ giá H, Giữ giá G, Đã cọc / bán B, Không nghe máy K). The red line «Chọn kết quả cuộc gọi (H, G, B hay K) rồi lưu.» reads in full. «Lưu» is solid blue, not faded, next to «Thôi». Matches expected.
    1440 light, step 2: the dialog «Bỏ thay đổi?» sits centred over the panel and page, with «Chữ bạn vừa gõ chưa được lưu; bỏ thì mất, ở lại thì còn nguyên.» and buttons «Bỏ thay đổi» (red) and «Ở lại» (blue). Nothing is cut off. «Hạ giá» is highlighted behind it. Matches expected.
    1440 light, step 3: the dialog is gone. «Hạ giá» is selected, «Giá mới» holds «4,65 tỷ», and the hint «Hiểu là 4,65 tỷ · trước 5,1 tỷ · −8,8%» shows. Matches expected.
    360 dark, step 1: the bottom sheet shows the four buttons and the line «Chọn kết quả cuộc gọi (H, G, B hay K) rồi lưu.» in red. «Lưu» is solid blue, not faded. Matches expected.
    360 dark, step 2: the dialog «Bỏ thay đổi?» sits above the sheet. Its text is fully visible, with «Ở lại» (blue) and «Bỏ thay đổi» (red tint) stacked, and no text is cut. Matches expected.
    360 dark, step 3: the sheet shows «Hạ giá» selected and «4,65 tỷ» in the field, with the hint «Hiểu là 4,65 tỷ · trước 5,1 tỷ · −8,8%». Matches expected.
  network_observed: clean

- eval: E6
  run_id: minted-ngan-goi-hoi-truoc-khi-bo-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh
  verified_at: 2026-12-19T19:21:15Z
  output: |
    bash _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh date
    __EXIT=0

- eval: E7
  run_id: minted-ngan-goi-hoi-truoc-khi-bo-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh
  verified_at: 2026-12-19T19:21:15Z
  output: |
    roadmap: NQ-A, NQ-B, NQ-C in order
    __EXIT=0

- eval: E8
  run_id: minted-ngan-goi-hoi-truoc-khi-bo-E8-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-19T19:21:15Z
  output: |
    __EXIT=0

- eval: E9
  run_id: minted-ngan-goi-hoi-truoc-khi-bo-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh
  verified_at: 2026-12-19T19:21:15Z
  output: |
    4 passed (37.8s)
    __EXIT=0

- eval: E10
  run_id: minted-ngan-goi-hoi-truoc-khi-bo-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh
  verified_at: 2026-12-19T19:21:15Z
  output: |
    bash _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh red
    __EXIT=0

- eval: E11
  run_id: minted-ngan-goi-hoi-truoc-khi-bo-E11-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-19T19:21:15Z
  output: |
    5 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E12
  run_id: minted-ngan-goi-hoi-truoc-khi-bo-E12-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-19T19:21:15Z
  output: |
    5 tệp giao diện ngoài bản đồ
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ngan-goi-hoi-truoc-khi-bo-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-19T19:21:15Z

- cmd: npm run build
  run_id: minted-ngan-goi-hoi-truoc-khi-bo-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-19T19:21:15Z

- cmd: DATABASE_URL= make e2e
  run_id: r1-l13-1-20261219192115
  exit_code: 0
  verified_at: 2026-12-19T19:21:15Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline), cần xác nhận là lưới hồi quy có chủ ý hoặc viết lại để assert hành vi mới:
- E8: lưới chung của kho (design floor), xanh cả hai phía.
- E11, E12: bước chấm khuôn (design khuon), xanh cả hai phía.

Baseline không đo:
- bash _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh leave: bo qua baseline: tep _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh keys: bo qua baseline: tep _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh save: bo qua baseline: tep _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh e2e: bo qua baseline: tep _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh date: bo qua baseline: tep _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh roadmap: bo qua baseline: tep _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh red-e2e: bo qua baseline: tep _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh red: bo qua baseline: tep _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: 12 eval và 3 lệnh suite đều xanh; không có eval thất bại.
