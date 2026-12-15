---
schema_version: 2
feature_slug: sua-tin-rao-cat-gia-1024
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 39287f22f7adca1457ad4bc32e57594f48c9fca0
human_signoff:
---

# Evidence Report: sua-tin-rao-cat-gia-1024

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-2 | ui-check | PASS |
| E7 | AC-5 | script | PASS |
| E8 | AC-5 | script | PASS |
| E9 | AC-5 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-sua-tin-rao-cat-gia-1024-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh
  verified_at: 2026-12-15T23:07:44Z
  output: |
    4 passed (35.2s)
    __EXIT=0

- eval: E2
  run_id: minted-sua-tin-rao-cat-gia-1024-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh
  verified_at: 2026-12-15T23:07:44Z
  output: |
    (cung lenh voi E1, chay mot lan) 4 passed (35.2s)
    __EXIT=0

- eval: E3
  run_id: minted-sua-tin-rao-cat-gia-1024-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh
  verified_at: 2026-12-15T23:07:44Z
  output: |
    2 passed (19.4s)
    __EXIT=0

- eval: E4
  run_id: minted-sua-tin-rao-cat-gia-1024-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh
  verified_at: 2026-12-15T23:07:44Z
  output: |
    2 passed (1.0m)
    __EXIT=0

- eval: E5
  run_id: minted-sua-tin-rao-cat-gia-1024-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh
  verified_at: 2026-12-15T23:07:44Z
  output: |
    Duration  2.30s (tests 34%, import 32%, environment 20%, transform 14%)
    __EXIT=0

- eval: E6
  run_id: minted-sua-tin-rao-cat-gia-1024-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-15T23:07:44Z
  screenshot: evidence/E6-step1-sau-floating-768-light.png
  observed: |
    Da mo bang Read tung anh. Anh hep (768 ngan noi, cot ghim 1440, phone 360): moi lan hai dong deu nhau, dong 1 «Lan n» + the trang thai, dong 2 gia·ngay doc tron («5,71 ty · 01/10/26», «5,51 ty · 14/06/26», «5,11 ty · 02/03/25»), khong «…», khong de chu, «Lan n» va gia thang le trai.
    Anh rong (1024 sang/toi, phone 412 sang, 414 toi): moi lan mot dong, gia thang cot, ngay day du; nen toi chu sang doc ro. Anh chu rong: chi Lan 3 xuong dong, khong mat chu. Anh truoc (d6a708b56) con loi «5,7…» cat gia, anh sau da het; tat ca khop Expected.
  network_observed: n-a (driver)

- eval: E7
  run_id: minted-sua-tin-rao-cat-gia-1024-E7-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-15T23:07:44Z
  output: |
    nợ cũ: src/modules/listings/ui/listing-record-full.tsx · khuôn RecordPanel
    __EXIT=0

- eval: E8
  run_id: minted-sua-tin-rao-cat-gia-1024-E8-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-15T23:07:44Z
  output: |
    __EXIT=0

- eval: E9
  run_id: minted-sua-tin-rao-cat-gia-1024-E9-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-15T23:07:44Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-sua-tin-rao-cat-gia-1024-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-15T23:07:44Z

- cmd: npm run build
  run_id: minted-sua-tin-rao-cat-gia-1024-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-15T23:07:44Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline, chứng minh harness chứ không phải feature; viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):
- E7: R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .
- E8: R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-s4.mjs" --root .

Baseline khong do:
- bash _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh E1: bo qua baseline: tep _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh E3: bo qua baseline: tep _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh E4: bo qua baseline: tep _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh E5: bo qua baseline: tep _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: tất cả eval xanh, không eval nào hỏng; chưa có vòng lặp lại.
