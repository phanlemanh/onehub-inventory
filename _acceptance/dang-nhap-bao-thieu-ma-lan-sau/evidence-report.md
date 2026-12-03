---
schema_version: 2
feature_slug: dang-nhap-bao-thieu-ma-lan-sau
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 9d171d482f66f01e1e3dd0d40de5db97ee379a6d
human_signoff:
---

# Evidence Report: dang-nhap-bao-thieu-ma-lan-sau

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-1 | ui-check | PASS |
| E4 | AC-1 | script | PASS |
| E5 | AC-2 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-dang-nhap-bao-thieu-ma-lan-sau-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dang-nhap-bao-thieu-ma-lan-sau/rang/chay.sh
  verified_at: 2026-12-03T08:13:50Z
  output: |
    bash _acceptance/dang-nhap-bao-thieu-ma-lan-sau/rang/chay.sh E1
    (đầu ra rỗng ở phần cuối; lệnh kết thúc sạch)

- eval: E2
  run_id: minted-dang-nhap-bao-thieu-ma-lan-sau-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dang-nhap-bao-thieu-ma-lan-sau/rang/chay.sh
  verified_at: 2026-12-03T08:13:50Z
  output: |
    8 passed (12.3s)

- eval: E3
  run_id: minted-dang-nhap-bao-thieu-ma-lan-sau-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-03T08:13:50Z
  screenshot: evidence/E3-step1.png
  observed: |
    Frame 1 (360 "truoc"): the field holds "123" with a red border. The label "Mã đăng nhập" is red. Below the field is the red line "Mã gồm 6 chữ số — bạn gõ đủ 6 số rồi bấm lại." This matches Expected (the red positive control).
    Frame 2 (360 after): the field is empty. The label is black. Below the field is the gray hint "Gõ hoặc dán 6 chữ số trong thư." No red anywhere on screen. The border is a pale mauve gray, not red.
    Frame 3 (1440 "truoc"): the field holds "123" with a red border and ring. The label is red. Below the field is the red line "Mã gồm 6 chữ số — bạn gõ đủ 6 số rồi bấm lại." This matches Expected.
    Frame 4 (1440 after "Dùng email khác" and sending the code again): the field is empty, with a blue focus ring. The label is black. Below the field is the gray hint "Gõ hoặc dán 6 chữ số trong thư." No red anywhere on screen.
  network_observed: n-a (driver)

- eval: E4
  run_id: minted-dang-nhap-bao-thieu-ma-lan-sau-E4-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-03T08:13:50Z
  output: |
    30 tệp giao diện ngoài bản đồ

- eval: E5
  run_id: minted-dang-nhap-bao-thieu-ma-lan-sau-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dang-nhap-bao-thieu-ma-lan-sau/rang/chay.sh
  verified_at: 2026-12-03T08:13:50Z
  output: |
    8 passed (12.3s)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-dang-nhap-bao-thieu-ma-lan-sau-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-03T08:13:50Z

- cmd: npm run build
  run_id: minted-dang-nhap-bao-thieu-ma-lan-sau-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-03T08:13:50Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-dang-nhap-bao-thieu-ma-lan-sau-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-03T08:13:50Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả HEAD lẫn baseline):

- E4 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`): xanh cả hai phía, là regression-guard có chủ ý của bước chấm khuôn; không chứng minh hành vi mới.

Baseline không đo:

- bash _acceptance/dang-nhap-bao-thieu-ma-lan-sau/rang/chay.sh E1: bo qua baseline: tep _acceptance/dang-nhap-bao-thieu-ma-lan-sau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8eb4313e94b020efe4d39fa5c4e770df091457fc — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dang-nhap-bao-thieu-ma-lan-sau/rang/chay.sh E2: bo qua baseline: tep _acceptance/dang-nhap-bao-thieu-ma-lan-sau/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8eb4313e94b020efe4d39fa5c4e770df091457fc — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1, E2, E3, E4 đều xanh; không eval nào lỗi.
Round 3: E1 đến E5 và ba lệnh suite đều xanh; không eval nào lỗi.
