---
schema_version: 2
feature_slug: dong-hop-xoa-ca-lop
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 8383cd16c863c964a371efe650db318f11a9f2a3
human_signoff: Manh Phan 2026-12-18
---

# Evidence Report: dong-hop-xoa-ca-lop

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 1) |
| E2 | AC-2 | script | PASS (mang từ vòng 1) |
| E3 | AC-3 | script | PASS (mang từ vòng 1) |
| E4 | AC-4 | script | PASS (mang từ vòng 1) |
| E5 | AC-5 | script | PASS (mang từ vòng 1) |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS (mang từ vòng 1) |
| E7d | AC-7 | script | PASS (mang từ vòng 1) |
| E8 | AC-8 | script | PASS (mang từ vòng 1) |
| E9 | AC-9 | script | PASS (mang từ vòng 1) |
| E10 | AC-1 | script | PASS (mang từ vòng 1) |
| E14 | AC-2 | script | PASS (mang từ vòng 1) |
| E15 | AC-3 | script | PASS (mang từ vòng 1) |
| E17 | AC-5 | script | PASS (mang từ vòng 1) |
| E18 | AC-4 | script | PASS (mang từ vòng 1) |
| E11 | AC-10 | ui-check | PASS (mang từ vòng 1) |
| E12 | AC-10 | script | PASS (mang từ vòng 1) |
| E13 | AC-10 | script | PASS (mang từ vòng 1) |
| E16 | AC-10 | script | PASS (mang từ vòng 1) |

## Evidence

Round 2 chạy lại E6 (lệnh E6 đã sửa) và bốn lệnh suite. Các eval còn lại mang từ round 1 (delta không chạm paths của chúng).

- eval: E6
  run_id: minted-dong-hop-xoa-ca-lop-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:21:27Z
  output: |
    gac-hydration: 0 canh bao

- eval: E1
  run_id: minted-dong-hop-xoa-ca-lop-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-dong-hop-xoa-ca-lop-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-dong-hop-xoa-ca-lop-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-dong-hop-xoa-ca-lop-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-dong-hop-xoa-ca-lop-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-dong-hop-xoa-ca-lop-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E7d
  run_id: minted-dong-hop-xoa-ca-lop-E7d-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-dong-hop-xoa-ca-lop-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-dong-hop-xoa-ca-lop-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E10
  run_id: minted-dong-hop-xoa-ca-lop-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E14
  run_id: minted-dong-hop-xoa-ca-lop-E14-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E15
  run_id: minted-dong-hop-xoa-ca-lop-E15-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E17
  run_id: minted-dong-hop-xoa-ca-lop-E17-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E18
  run_id: minted-dong-hop-xoa-ca-lop-E18-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E11
  run_id: 20261218061223
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-18T06:12:23Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval
  screenshot: evidence/E11-dong-da-xoa-360-sang.png
  observed: |
    Opened all 20 frames (5 states x 360/1440 x sang/toi): E11-dong-da-xoa, E11-dong-con-nguoi, E11-dong-chua-xoa, E11-dong-chua-ro, E11-hop-chua-ro. The notice after closing reads in full, no ellipsis, no clipping, no overflow, in all 16 notice frames; the «Chưa rõ…» line in the box sits above «Thử lại» / «Thôi» and is legible in light and dark.
    The «còn người» frames show exactly 2 head rows ([Tên] Chủ 35 and [Tên] Chủ 34, footer «2 / 3 dòng») and the notice says «Còn 2 liên hệ…»; caveat: the two head rows are not visibly dimmed in the pixels (code marks them muted). No frame shows two contradicting notices.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-dong-hop-xoa-ca-lop-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E13
  run_id: minted-dong-hop-xoa-ca-lop-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-18T06:12:23Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E16
  run_id: minted-dong-hop-xoa-ca-lop-E16-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-18T06:12:23Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-dong-hop-xoa-ca-lop-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-18T06:21:27Z

- cmd: npm run build
  run_id: minted-dong-hop-xoa-ca-lop-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-18T06:21:27Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-dong-hop-xoa-ca-lop-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-18T06:21:27Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay. Field baseline cua moi eval la n-a (round nay khong do).

Eval khong-phan-biet can ghi nhan (lenh dung lam cong kiem khuon va san thiet ke, la regression-guard co chu y, khong khẳng dinh hanh vi moi):
- E13 — design-floor-khuon.mjs --kiem
- E16 — design-floor-s4.mjs

Lenh suite xanh ca hai phia la regression-guard binh thuong, khong liet ke.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E6 failed — lenh chay E6 sai, da sua o commit 9be65356; cac eval khac xanh. Returned to implementation.
Round 2: moi eval PASS — E6 chay lai xanh, cac eval con lai mang tu round 1 (delta khong cham paths), make check, npm run build va make e2e xanh.

### Re-pin lần 1 — 2026-12-18, do gộp main có 18c (fe060583) sau chữ ký
run_id: repin-20261218T144921Z-53209
sha: 8383cd16c863c964a371efe650db318f11a9f2a3 · suites: 3 lệnh exit 0 · evals: 18/18 eval máy đạt kỳ vọng · ngoài làn máy: E11 · chập chờn (đỏ lần đầu, đạt khi chạy lại): suite 1/3 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ 9be6535 (paths không giao phần đổi, không chạy lại): E1←minted-dong-hop-xoa-ca-lop-E1-r1, E2←minted-dong-hop-xoa-ca-lop-E2-r1, E3←minted-dong-hop-xoa-ca-lop-E3-r1, E4←minted-dong-hop-xoa-ca-lop-E4-r1, E5←minted-dong-hop-xoa-ca-lop-E5-r1, E6←minted-dong-hop-xoa-ca-lop-E6-r2, E7←minted-dong-hop-xoa-ca-lop-E7-r1, E7d←minted-dong-hop-xoa-ca-lop-E7d-r1, E8←minted-dong-hop-xoa-ca-lop-E8-r1, E9←minted-dong-hop-xoa-ca-lop-E9-r1, E10←minted-dong-hop-xoa-ca-lop-E10-r1, E14←minted-dong-hop-xoa-ca-lop-E14-r1, E15←minted-dong-hop-xoa-ca-lop-E15-r1, E17←minted-dong-hop-xoa-ca-lop-E17-r1, E18←minted-dong-hop-xoa-ca-lop-E18-r1, E12←minted-dong-hop-xoa-ca-lop-E12-r1 · chạy lại theo phần đổi: E13 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E16 (lệnh mang biến shell — không biết lệnh đọc tệp nào)
