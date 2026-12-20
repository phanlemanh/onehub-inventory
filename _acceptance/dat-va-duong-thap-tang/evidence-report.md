---
schema_version: 2
feature_slug: dat-va-duong-thap-tang
verdict: REJECT
failed_evals: ["E1"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 081c58b4fab022060750df874eb8a659b6ce3ac3
human_signoff:
---

# Evidence Report: dat-va-duong-thap-tang

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 1. Verdict REJECT: E1 failed. Bo test khong chay: eval do E1 (make check, npm run build khong chay round nay).

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | FAIL |
| E2 | AC-1 | script | PASS |
| E3 | AC-2 | test | PASS |
| E4 | AC-3 | script | PASS |
| E5 | AC-4 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | test | PASS |
| E10 | AC-10 | script | PASS |
| E11 | AC-10 | ui-check | PASS |
| E12 | AC-10 | script | PASS |
| E13 | AC-10 | script | PASS |
| E14 | AC-10 | script | PASS |
| E15 | AC-5 | test | PASS |

Lenh fail khong gan eval: khong co. Lenh fail gan eval: `bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E1` (gan E1).

## Evidence

- eval: E1
  run_id: minted-dat-va-duong-thap-tang-E1-r1
  exit_code: 3
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T16:07:16Z
  output: |
    Test Files  1 passed (1)
    Tests  12 passed | 5 skipped (17)
    chay.sh: 12 cases passed, wanted 11
    Cause: the pinned case count in chay.sh (11) is behind the test file (12). The lệnh stops here, so the later E1 commands did not run inside E1.

- eval: E2
  run_id: r1-l2-1-20261220160716
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T16:07:16Z
  output: |
    4 passed (36.8s)

- eval: E3
  run_id: r1-l3-1-20261220160716
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T16:07:16Z
  output: |
    4 passed (44.4s)

- eval: E4
  run_id: minted-dat-va-duong-thap-tang-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T16:07:16Z
  output: |
    2 passed (30.3s)

- eval: E5
  run_id: minted-dat-va-duong-thap-tang-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T16:07:16Z
  output: |
    Duration  13.81s (tests 98%, transform 1%, import 1%)

- eval: E6
  run_id: minted-dat-va-duong-thap-tang-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T16:07:16Z
  output: |
    Duration  1.39s (import 45%, transform 33%, environment 19%, tests 4%)

- eval: E7
  run_id: minted-dat-va-duong-thap-tang-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T16:07:16Z
  output: |
    Duration  43.97s (tests 99%, transform 1%)

- eval: E8
  run_id: minted-dat-va-duong-thap-tang-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T16:07:16Z
  output: |
    Duration  16.22s (tests 99%, import 1%, transform 1%)

- eval: E9
  run_id: minted-dat-va-duong-thap-tang-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T16:07:16Z
  output: |
    Duration  13.82s (tests 98%, transform 1%, import 1%)

- eval: E10
  run_id: minted-dat-va-duong-thap-tang-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T16:07:16Z
  output: |
    Duration  2.30s (tests 46%, transform 25%, import 23%, environment 7%)

- eval: E11
  run_id: minted-dat-va-duong-thap-tang-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-20T16:07:16Z
  screenshot: evidence/E11-step1-ho-so-nha-pho-360-sang.png
  observed: |
    Đã mở từng frame bằng Read. Nhà phố LK01-02 (360 và 1440, sáng và tối): đủ tám dòng, «72,5 m²», «5,5 m», «13,5 m»; «Diện tích 75 m²» vẫn ở chỗ cũ, tách khỏi hai dòng kia; nhãn dài xuống hai dòng nhưng không tràn hay cắt chữ.
    Bản nháp: tám ô đúng nhãn, mỗi ô có «Không bắt buộc», không có câu lỗi nào vì kịch bản không gây lỗi. Nhà phố trống LK01-04: tám dòng đều «—». Căn hộ C1-1306: không có dòng nào trong tám.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-dat-va-duong-thap-tang-E12-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-20T16:07:16Z
  output: |
    11 tệp giao diện ngoài bản đồ

- eval: E13
  run_id: minted-dat-va-duong-thap-tang-E13-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-20T16:07:16Z
  output: |
    (không in mã màu thô nào)

- eval: E14
  run_id: minted-dat-va-duong-thap-tang-E14-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-20T16:07:16Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E15
  run_id: minted-dat-va-duong-thap-tang-E15-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T16:07:16Z
  output: |
    Duration  12.06s (tests 98%, import 1%, transform 1%)

## Known limits

## Ngoài hợp đồng

Các mục ngoài hợp đồng nằm ở review-findings.md để người quyết ở Cổng 2.

## Analyst

Eval không phân biệt (xanh cả trên code cũ lẫn HEAD, chỉ chứng minh harness hoặc là regression-guard có chủ ý):
- E12: green trên baseline.
- E13: green trên baseline.

Baseline không đo:
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E1: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0c9e523afc7f93953a6f285adb84a36e9d87f047 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E2: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0c9e523afc7f93953a6f285adb84a36e9d87f047 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E3: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0c9e523afc7f93953a6f285adb84a36e9d87f047 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E4: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0c9e523afc7f93953a6f285adb84a36e9d87f047 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E5: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0c9e523afc7f93953a6f285adb84a36e9d87f047 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E6: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0c9e523afc7f93953a6f285adb84a36e9d87f047 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E7: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0c9e523afc7f93953a6f285adb84a36e9d87f047 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E8: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0c9e523afc7f93953a6f285adb84a36e9d87f047 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E9: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0c9e523afc7f93953a6f285adb84a36e9d87f047 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E10: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0c9e523afc7f93953a6f285adb84a36e9d87f047 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E15: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0c9e523afc7f93953a6f285adb84a36e9d87f047 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1 failed — the pinned case count in chay.sh is 11 but the test file has 12 cases (a case for a town house with none of the eight was added without updating the pin); the lệnh stops there and the later E1 commands do not run inside E1. Returned to implementation. Round 1 also carries one in-contract finding (AC-5, pending unit loses the row road); see review-findings.md.
