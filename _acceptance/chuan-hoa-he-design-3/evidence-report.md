---
schema_version: 2
feature_slug: chuan-hoa-he-design-3
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: b9fe1a58ac4694de075bbe38184ad01c609ad310
human_signoff: Phan Le Manh 2026-12-07
---

# Evidence Report: chuan-hoa-he-design-3

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |
| E11 | AC-1 | ui-check | PASS |
| E12 | AC-1 | script | PASS |
| E13 | AC-5 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-chuan-hoa-he-design-3-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-07T04:49:21Z
  output: |
    6 passed (55.2s)
    __EXIT=0

- eval: E2
  run_id: minted-chuan-hoa-he-design-3-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-07T04:49:21Z
  output: |
    Duration  1.21s (import 52%, transform 48%)
    __EXIT=0

- eval: E3
  run_id: minted-chuan-hoa-he-design-3-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-07T04:49:21Z
  output: |
    2 passed (18.0s)
    __EXIT=0

- eval: E4
  run_id: minted-chuan-hoa-he-design-3-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-07T04:49:21Z
  output: |
    1 passed (20.2s)
    __EXIT=0

- eval: E5
  run_id: minted-chuan-hoa-he-design-3-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-07T04:49:21Z
  output: |
    6 passed (36.8s)
    __EXIT=0

- eval: E6
  run_id: minted-chuan-hoa-he-design-3-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-07T04:49:21Z
  output: |
    3 passed (26.6s)
    __EXIT=0

- eval: E7
  run_id: minted-chuan-hoa-he-design-3-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-07T04:49:21Z
  output: |
    1 passed (16.2s)
    __EXIT=0

- eval: E8
  run_id: minted-chuan-hoa-he-design-3-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-07T04:49:21Z
  output: |
    4 passed (27.2s)
    __EXIT=0

- eval: E9
  run_id: minted-chuan-hoa-he-design-3-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-07T04:49:21Z
  output: |
    4 passed (30.7s)
    __EXIT=0

- eval: E10
  run_id: minted-chuan-hoa-he-design-3-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-3/rang/chay.sh
  verified_at: 2026-12-07T04:49:21Z
  output: |
    1 passed (34.8s)
    __EXIT=0

- eval: E11
  run_id: minted-chuan-hoa-he-design-3-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-07T04:49:21Z
  screenshot: evidence/E11-step1.png
  observed: |
    sau/dang-loc-1440-sang: strip "Dang loc:" with chips "Trang thai: Dang ban x" and "Gia chao: den 5 ty x", "Xoa tat ca" at the end; funnel marks on the two filtered headers; filter row cells equal height. truoc/dang-loc-1440-sang: no strip, no header marks, only a "Xoa loc" text beside the toolbar. sau/dang-loc-1440-toi: same strip in dark with legible navy chips. sau/dang-loc-1024-sang: same strip, table clipped at Gia chao. sau/khong-khop-1440-sang: strip plus empty state naming both filters in words and an "Xoa loc" button; truoc/khong-khop-1440-sang: generic message, no filters named. sau/dang-loc-360-sang and -toi: phone chips "Trang thai: Dang ban x" and "Gia chao: den 5 ty x" plus "Xoa tat ca" under the "Loc (2)" bar, readable in both themes. sau/khong-khop-360-sang: strip plus text naming both filters and an "Xoa loc" button. truoc/dang-loc-360-sang: chips only with column names, no values, "Xoa loc". Approved loc-dt-360-light-sau.jpg: same "Dang dang loc" chip pattern. All match Expected.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-chuan-hoa-he-design-3-E12-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-07T04:49:21Z
  output: |
    13 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E13
  run_id: minted-chuan-hoa-he-design-3-E13-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-07T04:49:21Z
  output: |
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-chuan-hoa-he-design-3-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-07T04:49:21Z

- cmd: npm run build
  run_id: minted-chuan-hoa-he-design-3-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-07T04:49:21Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-chuan-hoa-he-design-3-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-07T04:49:21Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 2 — baseline khong do lai round nay (evals.yaml khong doi tu lan baseline cuoi). Baseline cua moi eval round nay: n-a.

Eval khong-phan-biet (pass tren ca HEAD lan baseline, chung minh harness chu khong phai feature; nen viet lai de assert hanh vi moi hoac xac nhan la regression-guard co chu y):
- E12 — bước chấm khuôn (config:executors.design.khuon)
- E13 — sàn thiết kế (config:executors.design.floor)

Khong co eval judgment nen khong co judge panel nao can cham; moi eval la script hoac ui-check, khong co muc de human_override.

## Variance

none — every multi-run eval is uniform (moi eval chay mot lan, deterministic)

## Iterations

Round 1 va Round 2: lich su xem run-log.jsonl cua feature.
Round 3: moi eval E1-E13 va ba lenh suite (make check, npm run build, DATABASE_URL= make e2e) xanh tren commit b9fe1a58; cac loi ngoai hop dong nam trong review-findings.md cho nguoi quyet o Gate 2.
