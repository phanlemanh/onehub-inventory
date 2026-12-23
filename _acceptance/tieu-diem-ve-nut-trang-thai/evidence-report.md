---
schema_version: 2
feature_slug: tieu-diem-ve-nut-trang-thai
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 4c4a848ea279ce085bda5e0f1358f19fd9e60028
human_signoff: Manh Phan 2026-12-22
---

# Evidence Report: tieu-diem-ve-nut-trang-thai

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | test | PASS |
| E3 | AC-2 | test | PASS |
| E4 | AC-2 | script | PASS |
| E5 | AC-3 | test | PASS (mang từ vòng 1) |
| E6 | AC-3 | script | PASS (mang từ vòng 1) |
| E10 | AC-3 | test | PASS (mang từ vòng 1) |
| E7 | AC-1 | ui-check | PASS |
| E8 | AC-2 | script | PASS |
| E9 | AC-2 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-tieu-diem-ve-nut-trang-thai-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh
  verified_at: 2026-12-21T20:25:44Z
  output: |
    Lệnh `chay.sh don-vi` kết thúc sạch; các ca status-menu-focus, status-menu, cot-thu-hai-chi-noi-chon và app-shell-status-shortcuts đều xanh.

- eval: E2
  run_id: minted-tieu-diem-ve-nut-trang-thai-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh
  verified_at: 2026-12-21T20:25:44Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E3
  run_id: minted-tieu-diem-ve-nut-trang-thai-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh
  verified_at: 2026-12-21T20:25:44Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E4
  run_id: minted-tieu-diem-ve-nut-trang-thai-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh
  verified_at: 2026-12-21T20:25:44Z
  output: |
    hai-chieu: HEAD xanh, ba cách phá đỏ đúng chỗ và đúng lời

- eval: E5
  run_id: minted-tieu-diem-ve-nut-trang-thai-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh
  verified_at: 2026-12-21T16:37:20Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-tieu-diem-ve-nut-trang-thai-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh
  verified_at: 2026-12-21T16:37:20Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E10
  run_id: minted-tieu-diem-ve-nut-trang-thai-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh
  verified_at: 2026-12-21T16:37:20Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-tieu-diem-ve-nut-trang-thai-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-21T20:25:44Z
  screenshot: evidence/E7-step2.png
  observed: |
    E7-step2.png: the toolbar button reads "Đang bán" with a clear blue focus ring around it. The grid has been redrawn: the footer reads "24 / 60 dòng", the "Trạng thái" column shows only "Đang bán" badges, and the column filter shows "Đang". The page URL, read from the DOM, is ?status=Active.
    E7-step3.png: the status menu is open, anchored directly under the same "Đang bán" button, with the list "Mọi trạng thái 60, Chưa đủ để rao 8, Đang bán 24 (check mark), Đang giao dịch 7, Đã bán 7, Tạm ngừng 7, Ngừng hẳn 7". "Đang bán" carries the check mark, and "Mọi trạng thái" has the highlight, which is the first item.
    Both frames match Expected.
  network_observed: clean

- eval: E8
  run_id: minted-tieu-diem-ve-nut-trang-thai-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-21T20:25:44Z
  output: |
    1 tệp giao diện ngoài bản đồ

- eval: E9
  run_id: minted-tieu-diem-ve-nut-trang-thai-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-21T20:25:44Z
  output: |
    Không có mã màu thô trong tệp giao diện mà vòng chạm.

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-tieu-diem-ve-nut-trang-thai-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-21T20:25:44Z

- cmd: npm run build
  run_id: minted-tieu-diem-ve-nut-trang-thai-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-21T20:25:44Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-tieu-diem-ve-nut-trang-thai-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-21T20:25:44Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay.

Eval xanh trên cả nhánh lẫn bản gốc (không phân biệt, chứng minh bộ đo chứ không phải tính năng; đây là lớp bảo vệ hồi quy có chủ ý, chưa cần viết lại):
- E8 (bước chấm khuôn)
- E9 (quét mã màu thô)

Baseline khong do: mọi eval ghi `baseline: n-a` vì round này không đo lại (evals.yaml không đổi từ lần đo cuối ở round 1).

## Variance

none — mọi eval chạy một lượt và đều xanh, không có eval nhiều lượt với pass_rate lẫn.

## Iterations

Round 1: E3 failed — bài BH-4 chạy từ project 1440 (chay.sh bh4) báo đỏ; trả về triển khai.
Round 2: tất cả eval và ba lệnh suite xanh; E1, E2, E3, E4, E7, E8, E9 chạy lại, E5, E6, E10 mang sang từ round 1.
