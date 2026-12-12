---
schema_version: 2
feature_slug: chep-cho-khach
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 54c988d7f65f8ce32e85bee5fa45d555c2525a70
human_signoff: Manh Phan 2026-12-12
---

# Evidence Report: chep-cho-khach

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-8 | test | PASS |
| E9 | AC-9 | ui-check | PASS |
| E10 | AC-10 | test | PASS |
| E11 | AC-9 | script | PASS |
| E12 | AC-11 | test | PASS |
| E13 | AC-9 | script | PASS |
| E14 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-chep-cho-khach-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T14:27:14Z
  output: |
    The runner printed no summary line; the run ended clean.

- eval: E2
  run_id: minted-chep-cho-khach-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T14:27:14Z
  output: |
    The runner printed no summary line; the run ended clean.

- eval: E3
  run_id: minted-chep-cho-khach-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T14:27:14Z
  output: |
    The runner printed no summary line; the run ended clean.

- eval: E4
  run_id: minted-chep-cho-khach-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T14:27:14Z
  output: |
    5 passed (16.0s)

- eval: E5
  run_id: minted-chep-cho-khach-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T14:27:14Z
  output: |
    The runner printed no summary line; the run ended clean.

- eval: E6
  run_id: minted-chep-cho-khach-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T14:27:14Z
  output: |
    5 passed (12.4s)

- eval: E7
  run_id: minted-chep-cho-khach-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T14:27:14Z
  output: |
    The runner printed no summary line; the run ended clean.

- eval: E8
  run_id: minted-chep-cho-khach-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T14:27:14Z
  output: |
    The runner printed no summary line; the run ended clean.

- eval: E9
  run_id: 20261211142714
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T14:27:14Z
  screenshot: evidence/E9-step1.png
  observed: |
    I opened all 14 frames and found no link field and no «Tạo link» in any of them. The frames show the states as follows.

    360 wide:
    - copy-ready: title «Gửi cho khách · 2 căn», notice «Đã bỏ 0905 (đang giao dịch) — không gửi được.», heading «Căn sẽ gửi (2)», «Khách sẽ nhận» boxes with three photos for 0703 and the line «Căn chưa có ảnh «Gửi được» — chỉ gửi chữ.» for 1101. Each unit has a blue «Gửi» and an outline «Chép»; the bottom has «Thêm lời nhắn» and «Chép tất cả».
    - copy-done: «Đã chép» tick on the unit and the line «Đã chép — dán vào Zalo để gửi.»
    - copy-blocked: «Chưa chép được — chọn chữ rồi chép tay.» above a manual-copy text block that starts «Em gửi anh/chị 2 căn phù hợp:».
    - excluded: the 0905 exclusion notice at the top.
    - share-loading: the «Gửi» button reads «Đang chuẩn bị ảnh…» and is greyed out for 0703.
    - share-cancelled: the cancelled state looks the same as copy-ready (both frames show the «Gửi» button and the «Chép» button for each unit, with no extra notice).
    - share-no-photo: «Chưa tải được ảnh — gửi chữ trước.» as a notice on the unit and in the panel.

    1440 wide:
    - The same panel sits beside the grid. Four frames (copy-ready, copy-done, copy-blocked, excluded) use the non-sharing device, so the buttons are «Chép chữ» and «Tải 3 ảnh» and the bottom bar is a blue «Chép tất cả». They carry the same words: «Đã chép» + «Đã chép — dán vào Zalo để gửi.», «Chưa chép được — chọn chữ rồi chép tay.», and the exclusion notice.
    - The three share-* frames show «Đang chuẩn bị ảnh…», plain «Gửi» (cancelled), and «Chưa tải được ảnh — gửi chữ trước.».

    The frame words match the state-table words in COPY_COPY. On the phone, «Gửi» and «Chép» are 44 px boxes (42 px painted).
  network_observed: n-a (driver)
  output: |
    Pixel check at 360: the filled «Gửi» button paints 42 px. Its box is 44 px; the 1 px transparent border on each side is not painted (bg-clip-padding). The machine measures the box, so 44 px holds.
    Network: no network reader in this driver, so the network field is n-a (driver). The file E9-network.txt holds only a one-line note saying so.
    Assertions: all of the above passed.

- eval: E10
  run_id: minted-chep-cho-khach-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T14:27:14Z
  output: |
    The runner printed no summary line; the run ended clean.

- eval: E11
  run_id: minted-chep-cho-khach-E11-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T14:27:14Z
  output: |
    8 passed (1.4m)

- eval: E12
  run_id: minted-chep-cho-khach-E12-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T14:27:14Z
  output: |
    The runner printed no summary line; the run ended clean.

- eval: E13
  run_id: minted-chep-cho-khach-E13-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-11T14:27:14Z
  output: |
    11 tệp giao diện ngoài bản đồ

- eval: E14
  run_id: minted-chep-cho-khach-E14-r4
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-11T14:27:14Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-chep-cho-khach-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-11T14:27:14Z

- cmd: npm run build
  run_id: minted-chep-cho-khach-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-11T14:27:14Z

## Known limits

## Ngoài hợp đồng

## Analyst

Evals green on both the branch and the baseline (non-discriminating):
- E13 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`): passes on the old code too. It is a regression guard on the design mould, not a proof of the new behaviour.

Baseline khong do:
- bash _acceptance/chep-cho-khach/rang/chay.sh E1: bo qua baseline: tep _acceptance/chep-cho-khach/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0b1cc7c44e107316ace74a6d763f0f1f194f0e61 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chep-cho-khach/rang/chay.sh E2: bo qua baseline: tep _acceptance/chep-cho-khach/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0b1cc7c44e107316ace74a6d763f0f1f194f0e61 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chep-cho-khach/rang/chay.sh E3: bo qua baseline: tep _acceptance/chep-cho-khach/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0b1cc7c44e107316ace74a6d763f0f1f194f0e61 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chep-cho-khach/rang/chay.sh E4: bo qua baseline: tep _acceptance/chep-cho-khach/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0b1cc7c44e107316ace74a6d763f0f1f194f0e61 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chep-cho-khach/rang/chay.sh E5: bo qua baseline: tep _acceptance/chep-cho-khach/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0b1cc7c44e107316ace74a6d763f0f1f194f0e61 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chep-cho-khach/rang/chay.sh E6: bo qua baseline: tep _acceptance/chep-cho-khach/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0b1cc7c44e107316ace74a6d763f0f1f194f0e61 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chep-cho-khach/rang/chay.sh E7: bo qua baseline: tep _acceptance/chep-cho-khach/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0b1cc7c44e107316ace74a6d763f0f1f194f0e61 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chep-cho-khach/rang/chay.sh E8: bo qua baseline: tep _acceptance/chep-cho-khach/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0b1cc7c44e107316ace74a6d763f0f1f194f0e61 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chep-cho-khach/rang/chay.sh E10: bo qua baseline: tep _acceptance/chep-cho-khach/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0b1cc7c44e107316ace74a6d763f0f1f194f0e61 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chep-cho-khach/rang/chay.sh E11: bo qua baseline: tep _acceptance/chep-cho-khach/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0b1cc7c44e107316ace74a6d763f0f1f194f0e61 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/chep-cho-khach/rang/chay.sh E12: bo qua baseline: tep _acceptance/chep-cho-khach/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0b1cc7c44e107316ace74a6d763f0f1f194f0e61 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 2 and Round 3: BLOCKED — the full browser suite ran past the 30-minute tool limit; no code fault was named.
Round 4: all 14 evals and both suite commands pass; E14 now declares a 60-minute cap for the browser suite, and E13 stays a regression guard.

### Re-pin lần 1 — 2026-12-12, do lấy main 0b1e55f7 trước khi gộp, sau khai danh sách tự chọn màn inventory; cùng là làn trước chữ ký
run_id: repin-20261212T061258Z-23182
sha: c286fc7547fa9a92c410e5d5e058948fdf9a5d4c · suites: 3 lệnh exit 0 · evals: 13/13 eval máy đạt kỳ vọng · ngoài làn máy: E9 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ 0a18f25 (paths không giao phần đổi, không chạy lại): E1←minted-chep-cho-khach-E1-r4, E2←minted-chep-cho-khach-E2-r4, E3←minted-chep-cho-khach-E3-r4, E4←minted-chep-cho-khach-E4-r4, E5←minted-chep-cho-khach-E5-r4, E6←minted-chep-cho-khach-E6-r4, E7←minted-chep-cho-khach-E7-r4, E8←minted-chep-cho-khach-E8-r4, E10←minted-chep-cho-khach-E10-r4, E11←minted-chep-cho-khach-E11-r4, E12←minted-chep-cho-khach-E12-r4 · chạy lại theo phần đổi: E13 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E14 (lệnh trùng một suite chung — suite luôn chạy)

### Re-pin lần 2 — 2026-12-12, do lấy main f1a80b3e (#217) sau chữ ký; bằng chứng hoá cũ vì hai bài trình duyệt của #217
run_id: repin-20261212T072135Z-48858
sha: 54c988d7f65f8ce32e85bee5fa45d555c2525a70 · suites: 3 lệnh exit 0 · evals: 13/13 eval máy đạt kỳ vọng · ngoài làn máy: E9 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ c286fc7 (paths không giao phần đổi, không chạy lại): E1←minted-chep-cho-khach-E1-r4, E2←minted-chep-cho-khach-E2-r4, E3←minted-chep-cho-khach-E3-r4, E4←minted-chep-cho-khach-E4-r4, E5←minted-chep-cho-khach-E5-r4, E6←minted-chep-cho-khach-E6-r4, E7←minted-chep-cho-khach-E7-r4, E8←minted-chep-cho-khach-E8-r4, E10←minted-chep-cho-khach-E10-r4, E11←minted-chep-cho-khach-E11-r4, E12←minted-chep-cho-khach-E12-r4 · chạy lại theo phần đổi: E13 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E14 (lệnh trùng một suite chung — suite luôn chạy)
