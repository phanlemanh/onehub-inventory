---
schema_version: 2
feature_slug: doc-moc-nhac-nhanh-e10-cua
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 58f93d892202c938385a238f66f47769a92f6d17
human_signoff: Phan Le Manh 2026-12-22
---

# Evidence Report: doc-moc-nhac-nhanh-e10-cua

1 mục trong hợp đồng (AC-6, bài 19a) đã được người ký định đoạt ở Cổng Bằng chứng 2026-12-22: ghi thành giới hạn đã biết, sửa bài ngay sau chữ ký.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-5 | test | PASS |
| E4 | AC-6 | script | PASS |
| E5 | AC-6 | test | PASS |
| E6 | AC-3 | test | PASS |
| E7 | AC-4 | test | PASS |
| E8 | AC-7 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh
  verified_at: 2026-12-21T20:45:49Z
  output: |
    cmd: DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh moi-luat
    __EXIT=0

- eval: E2
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh
  verified_at: 2026-12-21T20:45:49Z
  output: |
    cmd: DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh moi-luat
    __EXIT=0

- eval: E3
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh
  verified_at: 2026-12-21T20:45:49Z
  output: |
    cmd: DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh e10
    __EXIT=0

- eval: E4
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh
  verified_at: 2026-12-21T20:45:49Z
  output: |
    cmd: DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh cach-ly
    cach-ly: 79 ca đạt, vai quy_hang_app, nối bằng quy_hang_login
    __EXIT=0

- eval: E5
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh
  verified_at: 2026-12-21T20:45:49Z
  output: |
    cmd: DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh bang-quyen
    __EXIT=0

- eval: E6
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh
  verified_at: 2026-12-21T20:45:49Z
  output: |
    cmd: DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh moi-luat
    __EXIT=0

- eval: E7
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh
  verified_at: 2026-12-21T20:45:49Z
  output: |
    cmd: DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh moi-luat
    __EXIT=0

- eval: E8
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh
  verified_at: 2026-12-21T20:45:49Z
  output: |
    cmd: DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh doc-trang-thai
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-21T20:45:49Z

- cmd: npm run build
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-21T20:45:49Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-21T20:45:49Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 2 — baseline khong do lai round nay.

Khong co eval khong-phan-biet duoc liet ke. Lenh suite xanh-ca-hai-phia la regression-guard binh thuong.

## Variance

none — moi eval chay mot lan, deterministic, khong co pass_rate hon hop.

## Iterations

Round 1 va Round 2: xem run-log.jsonl cua hop dong.
Round 3: moi eval may va ba lenh suite xanh tren commit da ghim; verdict PENDING-JUDGMENT vi con findings can nguoi quyet o Cong 2 (xem review-findings.md). Khong co judgment item nao do hoi dong cham.
