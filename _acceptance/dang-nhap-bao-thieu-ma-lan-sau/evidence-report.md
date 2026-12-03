---
schema_version: 2
feature_slug: dang-nhap-bao-thieu-ma-lan-sau
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: fe51b78e30f1bbc6c63acbe9d94d08f1b043fa76
human_signoff:
---

# Evidence Report: dang-nhap-bao-thieu-ma-lan-sau

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-1 | ui-check | PASS |
| E4 | AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-dang-nhap-bao-thieu-ma-lan-sau-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dang-nhap-bao-thieu-ma-lan-sau/rang/chay.sh
  verified_at: 2026-12-03T07:31:51Z
  output: |
    tests/dang-nhap-bao-thieu-ma.test.tsx chạy xong, mọi ca xanh.

- eval: E2
  run_id: minted-dang-nhap-bao-thieu-ma-lan-sau-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dang-nhap-bao-thieu-ma-lan-sau/rang/chay.sh
  verified_at: 2026-12-03T07:31:51Z
  output: |
    8 passed (14.3s)

- eval: E3
  run_id: minted-dang-nhap-bao-thieu-ma-lan-sau-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-03T07:31:51Z
  screenshot: evidence/E3-step1.png
  observed: |
    Opened each of the 4 PNGs with Read. gui-lai-truoc-360.png (360px): field holds "123", pink/red ring around the field, label "Mã đăng nhập" red, red line below "Mã gồm 6 chữ số — bạn gõ đủ 6 số rồi bấm lại." gui-lai-360.png (360px): field empty with a thin neutral grey border, label black, grey hint below "Gõ hoặc dán 6 chữ số trong thư.", no red text anywhere. doi-email-truoc-1440.png (1440px): field "123", red-pink ring, red label, red line "Mã gồm 6 chữ số — bạn gõ đủ 6 số rồi bấm lại." doi-email-1440.png (1440px): field empty, blue focus ring (the field is focused, not an error colour), grey hint "Gõ hoặc dán 6 chữ số trong thư.", no red text anywhere. All four match Expected. Small note: in the two "truoc" frames the focused field also shows a blue edge inside the red ring, but the red error state is clearly visible.
  network_observed: n-a (driver)

- eval: E4
  run_id: minted-dang-nhap-bao-thieu-ma-lan-sau-E4-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-03T07:31:51Z
  output: |
    30 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-dang-nhap-bao-thieu-ma-lan-sau-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-03T07:31:51Z

- cmd: npm run build
  run_id: minted-dang-nhap-bao-thieu-ma-lan-sau-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-03T07:31:51Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-dang-nhap-bao-thieu-ma-lan-sau-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-03T07:31:51Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh ở cả code mới lẫn baseline):
- E4 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`): xanh trên cả hai phía, là regression-guard có chủ ý của bước chấm khuôn.

Baseline khong do
- bash _acceptance/dang-nhap-bao-thieu-ma-lan-sau/rang/chay.sh E1: bo qua baseline: tep _acceptance/dang-nhap-bao-thieu-ma-lan-sau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ecb9591961870c1c11db61a7886a88b0c411f54d — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dang-nhap-bao-thieu-ma-lan-sau/rang/chay.sh E2: bo qua baseline: tep _acceptance/dang-nhap-bao-thieu-ma-lan-sau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ecb9591961870c1c11db61a7886a88b0c411f54d — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1, E2, E3, E4 đều xanh; không eval nào lỗi.
