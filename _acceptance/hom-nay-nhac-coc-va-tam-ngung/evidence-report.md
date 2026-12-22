---
schema_version: 2
feature_slug: hom-nay-nhac-coc-va-tam-ngung
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: e636b26b2e06854411b8fae69710e16c10344234
human_signoff: Phan Le Manh 2026-12-21
---

# Evidence Report: hom-nay-nhac-coc-va-tam-ngung

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS (mang từ vòng 1) |
| E2 | AC-3 | test | PASS (mang từ vòng 1) |
| E3 | AC-4 | test | PASS |
| E4 | AC-5 | test | PASS (mang từ vòng 1) |
| E5 | AC-6 | test | PASS (mang từ vòng 1) |
| E6 | AC-7 | test | PASS (mang từ vòng 1) |
| E7 | AC-8 | script | PASS |
| E8 | AC-8 | ui-check | PASS |
| E9 | AC-9 | script | PASS (mang từ vòng 1) |
| E10 | AC-1 | test | PASS (mang từ vòng 1) |

## Evidence

- eval: E1
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh
  verified_at: 2026-12-21T00:46:58Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh
  verified_at: 2026-12-21T00:46:58Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh
  verified_at: 2026-12-21T02:45:23Z
  output: |
    bash _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh e2e-db
      4 passed (44.2s)

- eval: E4
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh
  verified_at: 2026-12-21T00:46:58Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh
  verified_at: 2026-12-21T00:46:58Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh
  verified_at: 2026-12-21T00:46:58Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-21T02:45:23Z
  output: |
    DATABASE_URL= make e2e
    may-phu-xuat-xu: Mini M6 phu

- eval: E8
  run_id: 20261221024523
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-21T02:45:23Z
  screenshot: evidence/E8-step1.png
  observed: |
    I opened the four named frames and the four panel frames.
    hai-khung-360-sang: the page title is «Hôm nay». The summary reads «Hàng tươi 4/5 căn · còn 1 căn nên gọi · Hàng chờ đã hỏi 0/6 căn». There are two separate frames. «Gọi chỉnh giá» (1 căn) shows «Giá giữ 40 ngày · 3 tỷ · Không bao phí» with a «Gọi» button. «Hỏi lại hàng chờ» (6 căn) shows rows «Tạm ngừng 81 ngày», «Đang giao dịch 81 ngày», «Đang giao dịch 71 ngày», «Tạm ngừng 40 ngày», «Đang giao dịch 40 ngày». Every row has a «Gọi» button. Text is not cut and there is no horizontal scroll. The bottom tab bar overlaps a row only because of the fullPage capture.
    hai-khung-414-toi: the same two frames in dark mode, readable. The call buttons read «Chưa có số chủ nhà». The reasons are the same and nothing is cut.
    hai-khung-1024-sang: two frames, with the reason as a badge on each row («Giá giữ 40 ngày», «Tạm ngừng 81 ngày», «Đang giao dịch 81 ngày» and so on). Each row has a «Ghi cuộc gọi» button. Nothing is cut and there is no horizontal scroll.
    hai-khung-1440-toi: the same two frames in dark mode, with badges and «Ghi cuộc gọi» on every row. Nothing is cut.
    Result panel of the Hold unit (S1.01 · S1.01-0904, status «Tạm ngừng»), taken from bang-tam-ngung at 360 light, 414 dark, 1024 light and 1440 dark: the title is «Kết quả cuộc gọi · S1.01 · S1.01-0904». The options are Chủ bán lại 1, Chủ đổi ý 2, Đã nói chuyện 3, Không nghe máy 4, Vẫn ngừng 5, with buttons «Thôi» and «Lưu». There is no «Hạ giá». It is a bottom sheet at 360 and 414 and a side panel at 1024 and 1440. Text is not cut. The screen behind is blurred, with no horizontal scroll.
    All three reasons («Giá giữ …», «Đang giao dịch … ngày», «Tạm ngừng … ngày») are readable. The two frames are separate. Every item has a call button. The Hold panel has no «Hạ giá». This matches the expected result at all four widths.
  network_observed: n-a (driver)

- eval: E9
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-21T00:46:58Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E10
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh
  verified_at: 2026-12-21T00:46:58Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-21T02:45:23Z

- cmd: npm run build
  run_id: minted-hom-nay-nhac-coc-va-tam-ngung-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-21T02:45:23Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Eval khong-phan-biet (xanh ca tren HEAD lan baseline, chung to harness chu khong phai feature; can viet lai de assert hanh vi moi hoac xac nhan la regression-guard co chu y):
- E9 (lenh: design-floor-khuon.mjs --kiem --root .)

Baseline khong do: moi eval round nay ghi baseline n-a vi evals.yaml khong doi tu lan baseline cuoi (round 1).

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: graded REJECT — returned to implementation.
Round 2: E3, E7, E8 and the suite commands re-run and green; E1, E2, E4, E5, E6, E9, E10 carried forward from round 1. Verdict PASS.

### Re-pin lần 1 — 2026-12-21, do gộp main 847db93ac và DT-2 vào một PR theo lệnh G; 18d 0d052eaad..ee1e2c2da không đổi mã ngoài _acceptance
run_id: repin-20261221T055940Z-67110
sha: e636b26b2e06854411b8fae69710e16c10344234 · suites: 3 lệnh exit 0 · evals: 9/9 eval máy đạt kỳ vọng · ngoài làn máy: E8 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ 26798bb (paths không giao phần đổi, không chạy lại): E1←minted-hom-nay-nhac-coc-va-tam-ngung-E1-r1, E2←minted-hom-nay-nhac-coc-va-tam-ngung-E2-r1, E3←minted-hom-nay-nhac-coc-va-tam-ngung-E3-r2, E4←minted-hom-nay-nhac-coc-va-tam-ngung-E4-r1, E5←minted-hom-nay-nhac-coc-va-tam-ngung-E5-r1, E6←minted-hom-nay-nhac-coc-va-tam-ngung-E6-r1, E10←minted-hom-nay-nhac-coc-va-tam-ngung-E10-r1 · chạy lại theo phần đổi: E7 (lệnh trùng một suite chung — suite luôn chạy), E9 (lệnh mang biến shell — không biết lệnh đọc tệp nào)
