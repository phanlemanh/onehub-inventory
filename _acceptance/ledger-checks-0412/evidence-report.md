---
schema_version: 2
feature_slug: ledger-checks-0412
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 25bf30fb1105ce33cdacb32f57cece239e2bbbc4
human_signoff:
---

# Evidence Report: ledger-checks-0412

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-2 | script | PASS |
| E4 | AC-2 | script | PASS |
| E5 | AC-3 | script | PASS |
| E6 | AC-3 | script | PASS |
| E7 | AC-4 | script | PASS |
| E8 | AC-4 | script | PASS |
| E9 | AC-5 | script | PASS |
| E10 | AC-5 | script | PASS |
| E11 | AC-6 | script | PASS |
| E12 | AC-5 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-ledger-checks-0412-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ledger-checks-0412/rang/do.mjs
  verified_at: 2026-12-04T00:55:38Z
  output: |
    hang: the seven rows name their check, each file names its decision; design_check green @25bf30fb

- eval: E2
  run_id: minted-ledger-checks-0412-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ledger-checks-0412/rang/hai-chieu.mjs
  verified_at: 2026-12-04T00:55:38Z
  output: |
    hai-chieu: 3 case(s) green untouched and red as pinned @25bf30fb

- eval: E3
  run_id: minted-ledger-checks-0412-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ledger-checks-0412/rang/do.mjs
  verified_at: 2026-12-04T00:55:38Z
  output: |
    dan: paste-login-code held by tests/dan-ma-dang-nhap.test.tsx: a pasted «123 456» reads 123456; a pasted «123-456» reads 123456; the code field takes a one-time code on a number pad @25bf30fb

- eval: E4
  run_id: minted-ledger-checks-0412-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ledger-checks-0412/rang/hai-chieu.mjs
  verified_at: 2026-12-04T00:55:38Z
  output: |
    hai-chieu: 4 case(s) green untouched and red as pinned @25bf30fb

- eval: E5
  run_id: minted-ledger-checks-0412-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ledger-checks-0412/rang/do.mjs
  verified_at: 2026-12-04T00:55:38Z
  output: |
    ghim: the sign-in test and its hash table are as on main, the pin is green @25bf30fb

- eval: E6
  run_id: minted-ledger-checks-0412-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ledger-checks-0412/rang/hai-chieu.mjs
  verified_at: 2026-12-04T00:55:38Z
  output: |
    hai-chieu: 1 case(s) green untouched and red as pinned @25bf30fb

- eval: E7
  run_id: minted-ledger-checks-0412-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ledger-checks-0412/rang/do.mjs
  verified_at: 2026-12-04T00:55:38Z
  output: |
    audit: patterns-and-content: claimed: complete, but it rests on checks the audit did not re-run; templates lacks web-vitals only; the eight claimed by their checks (submit-not-disabled=claimed, leave-unsaved-asks=claimed, button-verbs-by-ta...

- eval: E8
  run_id: minted-ledger-checks-0412-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ledger-checks-0412/rang/hai-chieu.mjs
  verified_at: 2026-12-04T00:55:38Z
  output: |
    hai-chieu: 2 case(s) green untouched and red as pinned @25bf30fb

- eval: E9
  run_id: minted-ledger-checks-0412-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ledger-checks-0412/rang/do.mjs
  verified_at: 2026-12-04T00:55:38Z
  output: |
    nguyen: src untouched, only comment lines in existing tests, the eight rows keep source and answer, the seven judgment -> closed @25bf30fb

- eval: E10
  run_id: minted-ledger-checks-0412-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ledger-checks-0412/rang/hai-chieu.mjs
  verified_at: 2026-12-04T00:55:38Z
  output: |
    hai-chieu: 6 case(s) green untouched and red as pinned @25bf30fb

- eval: E11
  run_id: minted-ledger-checks-0412-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-04T00:55:38Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E12
  run_id: minted-ledger-checks-0412-E12-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-04T00:55:38Z
  output: |
    (không in dòng «lệch:» nào; bước chấm khuôn sạch)

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-ledger-checks-0412-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-04T00:55:38Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ledger-checks-0412-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-04T00:55:38Z

## Known limits

## Ngoài hợp đồng

## Analyst

Non-discriminating (xanh ở cả HEAD lẫn baseline):

- E12: `R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .` — vòng này không đổi màn nào nên đây là regression-guard có chủ ý, không phải bằng chứng cho tính năng.

Baseline khong do:

- baseline lane: lệnh `make check` vượt trần 180 giây mỗi lệnh, đã dừng cả cây tiến trình; BLOCKED hạ tầng, không phải kết quả của code cũ.
- node _acceptance/ledger-checks-0412/rang/do.mjs hang --base 890d1c3feabf374f9040544dcfcef0232928b92a: bo qua baseline: tep _acceptance/ledger-checks-0412/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ledger-checks-0412/rang/hai-chieu.mjs --only hang --base 890d1c3feabf374f9040544dcfcef0232928b92a: bo qua baseline: tep _acceptance/ledger-checks-0412/rang/hai-chieu.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ledger-checks-0412/rang/do.mjs dan --base 890d1c3feabf374f9040544dcfcef0232928b92a: bo qua baseline: tep _acceptance/ledger-checks-0412/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ledger-checks-0412/rang/hai-chieu.mjs --only dan --base 890d1c3feabf374f9040544dcfcef0232928b92a: bo qua baseline: tep _acceptance/ledger-checks-0412/rang/hai-chieu.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ledger-checks-0412/rang/do.mjs ghim --base 890d1c3feabf374f9040544dcfcef0232928b92a: bo qua baseline: tep _acceptance/ledger-checks-0412/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ledger-checks-0412/rang/hai-chieu.mjs --only ghim --base 890d1c3feabf374f9040544dcfcef0232928b92a: bo qua baseline: tep _acceptance/ledger-checks-0412/rang/hai-chieu.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ledger-checks-0412/rang/do.mjs audit --base 890d1c3feabf374f9040544dcfcef0232928b92a: bo qua baseline: tep _acceptance/ledger-checks-0412/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ledger-checks-0412/rang/hai-chieu.mjs --only audit --base 890d1c3feabf374f9040544dcfcef0232928b92a: bo qua baseline: tep _acceptance/ledger-checks-0412/rang/hai-chieu.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ledger-checks-0412/rang/do.mjs nguyen --base 890d1c3feabf374f9040544dcfcef0232928b92a: bo qua baseline: tep _acceptance/ledger-checks-0412/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ledger-checks-0412/rang/hai-chieu.mjs --only nguyen --base 890d1c3feabf374f9040544dcfcef0232928b92a: bo qua baseline: tep _acceptance/ledger-checks-0412/rang/hai-chieu.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1 đến E12 đều xanh, không eval nào hỏng; ba chỗ hở của phép đo nguyen ghi ở review-findings.md để người quyết ở Cổng 2.
