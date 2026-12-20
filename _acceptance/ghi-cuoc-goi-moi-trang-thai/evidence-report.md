---
schema_version: 2
feature_slug: ghi-cuoc-goi-moi-trang-thai
verdict: BLOCKED
failed_evals: ["E9","E1U"]
reason: "db/scripts/cach-ly.sh refused to run: DB_LANE is not set and 4 onehub-inventory-db-* containers are already running. The script's own exit code is 2. The check did not execute, so this is not a PASS or FAIL of the isolation check. Needs DB_LANE=<lane> set by the owner or the lane, per the message (make db-up DB_LANE=<lane>). Not retried, and no env var was guessed."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 47fb6d10e2c61ce3dcb53789525578b757e0c4ba
human_signoff:
---

# Evidence Report: ghi-cuoc-goi-moi-trang-thai

Round 1. Bo test khong chay: eval do E9.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E1U | AC-1 | ui-check | FAIL |
| E2 | AC-2 | test | PASS |
| E2L | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-8 | test | PASS |
| E9 | AC-4 | script | FAIL |
| E10 | AC-9 | script | BLOCKED |
| E11 | AC-10 | test | PASS |
| E1K | AC-2 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T16:55:54Z
  output: |
    cmd: bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh e2e-db (covers E1, E6)
    27 passed (1.4m)

- eval: E1U
  run_id: 20261220165554
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-20T16:55:54Z
  screenshot: evidence/E1U-step2-board-1440.png   # frames: E1U-step2-board-{1440,1024,414,360}.png, E1U-step3-{Active,Pending,Hold}-{1440,1024,414,360}.png
  observed: |
    At 1440 and 1024 the call form per status shows the right outcomes (Active: Hạ giá H, Giữ giá G, Đã cọc / bán B, Không nghe máy K, then Chủ tạm ngừng 4, Chủ đổi ý 5, Đã nói chuyện 6; Pending has no Hạ giá; Hold has Vẫn ngừng) and text fits.
    At 360 the sheet scrolls sideways and text is cut: «Chủ bán nơi khác» loses «khác», badge «K» of «Không nghe máy» is cut off, badges 4 and 6 sit on the button border. At 414 badges 3 and 6 spill past the button border in Pending. This contradicts «chữ không cắt, không cuộn ngang ở bốn khổ».
  network_observed: n-a (driver)
  output: |
    PASS board opens at 1440, 1024, 414, 360 with no horizontal scroll; every status shows «Ghi cuộc gọi»; outcome lists match the contract per status at all four widths.
    FAIL at 360 the sheet's call-result and sheet-content blocks scroll horizontally in all 3 statuses; text or key badge cut or spilling (Active, Pending, Hold).
    FAIL at 414 badge digits spill past the button border («Chủ bán nơi khác 3», «Không nghe máy 6» in Pending); button scrollWidth larger than its width for «Không nghe máy» (Active, Pending, Hold) and «Chủ bán nơi khác» (Pending).

- eval: E2
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T16:55:54Z
  output: |
    cmd: bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh man
    Duration  3.19s (transform 54%, import 22%, tests 14%, environment 10%)

- eval: E2L
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E2L-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T16:55:54Z
  output: |
    cmd: bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh luat
    Duration  3.92s (transform 52%, import 20%, environment 18%, tests 10%)

- eval: E3
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T16:55:54Z
  output: |
    cmd: bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh db (covers E3, E4, E5, E7, E8)
    Duration  13.42s (tests 94%, transform 5%, import 1%)

- eval: E4
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T16:55:54Z
  output: |
    cmd: bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh db (shared run with E3)
    Duration  13.42s (tests 94%, transform 5%, import 1%)

- eval: E5
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T16:55:54Z
  output: |
    cmd: bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh db (shared run with E3)
    Duration  13.42s (tests 94%, transform 5%, import 1%)

- eval: E6
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T16:55:54Z
  output: |
    cmd: bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh e2e-db (shared run with E1)
    27 passed (1.4m)

- eval: E7
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T16:55:54Z
  output: |
    cmd: bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh db (shared run with E3)
    Duration  13.42s (tests 94%, transform 5%, import 1%)

- eval: E8
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T16:55:54Z
  output: |
    cmd: bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh db (shared run with E3)
    Duration  13.42s (tests 94%, transform 5%, import 1%)

- eval: E9
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E9-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T16:55:54Z
  output: |
    cmd: bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh hai-chieu
    cặp 7 (lối tắt «không đổi căn» chỉ nhận «Không nghe máy»): 27/168 ô đỏ
      đỏ  chi-ghi-15-o:Incomplete:Talked:360 ... chi-ghi-15-o:Withdrawn:WantsToRelist:1440 (cac o chi-ghi-15-o ngoai muc tieu cua cap, do o ca bai db va bai e2e)
    cặp 8 (bỏ «Chủ tạm ngừng» khỏi dòng Đang bán): 4/168 ô đỏ
      đỏ  luat:outcomes of a call by listing status (E2L) > the outcomes of Active match the contract, in order
      đỏ  man:outcomes by status (E2) > danh-sach-6-o
      đỏ  db:doi-can-16-o (E3) > Active · OwnerPaused → Hold
    cặp 9 (đổi nhãn một kết quả cũ trong labels.yaml): 2/168 ô đỏ
      đỏ  man:outcomes by status (E2) > danh-sach-6-o
      đỏ  db:cu-6-o (E8) > keeps the words of the six outcomes of row 14a
    hai-chieu: KHÔNG đạt

- eval: E10
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E10-r1
  exit_code: 1
  baseline: red
  verifier: config:executors.script.cach_ly
  verified_at: 2026-12-20T16:55:54Z
  output: |
    cmd: bash db/scripts/cach-ly.sh
    BLOCKED, khong chay duoc (cannotRun): cần DB_LANE: thấy 4 container onehub-inventory-db-* đang chạy — đặt DB_LANE=<dãy> (make db-up DB_LANE=<dãy>)
    Day khong phai ket qua dat hay hong cua bo kiem cach ly; cach-ly.sh tu tu choi chay. Khong thu lai, khong doan bien moi truong.

- eval: E11
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh
  verified_at: 2026-12-20T16:55:54Z
  output: |
    cmd: bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh bai-cu
    Duration  24.69s (tests 98%, import 1%, transform 1%)

- eval: E1K
  run_id: minted-ghi-cuoc-goi-moi-trang-thai-E1K-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-20T16:55:54Z
  output: |
    cmd: R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .
    27 tệp giao diện ngoài bản đồ

## Known limits

## Ngoài hợp đồng

## Analyst

Lenh fail khong gan eval: khong co; hai lenh fail deu da gan eval (E9 qua chay.sh hai-chieu, E1U qua ui-check).

Eval khong-phan-biet (xanh tren ca HEAD lan baseline): E1K (lenh design-floor-khuon.mjs --kiem). Day la regression-guard, can viet lai de assert hanh vi moi hoac xac nhan co chu y.

Bo test khong chay: eval do E9 (make check, npm run build, DATABASE_URL= make e2e).

Baseline khong do
- bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh e2e-db: bo qua baseline: tep _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0bd1d4992198b865c80879216cd161b143c4ff8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh man: bo qua baseline: tep _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0bd1d4992198b865c80879216cd161b143c4ff8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh luat: bo qua baseline: tep _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0bd1d4992198b865c80879216cd161b143c4ff8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh db: bo qua baseline: tep _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0bd1d4992198b865c80879216cd161b143c4ff8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh hai-chieu: bo qua baseline: tep _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0bd1d4992198b865c80879216cd161b143c4ff8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh bai-cu: bo qua baseline: tep _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0bd1d4992198b865c80879216cd161b143c4ff8b — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E9 and E1U failed, E10 blocked. E9 (hai-chieu) did not hold: several pairs reddened cells outside their targets (pair 7: 27 of 168 cells red; pair 8: 4 of 168; pair 9: 2 of 168). E1U found text cut and horizontal scroll at 360 and 414 widths. E10 could not run because DB_LANE is not set while 4 onehub-inventory-db-* containers run. Returned to implementation; E10 needs DB_LANE set by the owner or the lane.
