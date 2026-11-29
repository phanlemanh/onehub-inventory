---
schema_version: 2
feature_slug: kiem-vong-doi-thao-tac
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 180f895954d3e81d06662f7ae6c6294b47796462
human_signoff: Manh Phan 2026-11-15
---

# Evidence Report: kiem-vong-doi-thao-tac

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E6b | AC-6 | script | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-8 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-kiem-vong-doi-thao-tac-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.vong_doi
  verified_at: 2026-11-15T07:38:29Z
  output: |
    npx vitest run tests/vong-doi-thao-tac.test.ts --coverage.enabled=false --reporter=verbose
    Lệnh chạy một lần cho cả tám eval E1-E8, kết thúc thành công.

- eval: E2
  run_id: minted-kiem-vong-doi-thao-tac-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.vong_doi
  verified_at: 2026-11-15T07:38:29Z
  output: |
    npx vitest run tests/vong-doi-thao-tac.test.ts --coverage.enabled=false --reporter=verbose
    Lệnh chạy một lần cho cả tám eval E1-E8, kết thúc thành công.

- eval: E3
  run_id: minted-kiem-vong-doi-thao-tac-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.vong_doi
  verified_at: 2026-11-15T07:38:29Z
  output: |
    npx vitest run tests/vong-doi-thao-tac.test.ts --coverage.enabled=false --reporter=verbose
    Lệnh chạy một lần cho cả tám eval E1-E8, kết thúc thành công.

- eval: E4
  run_id: minted-kiem-vong-doi-thao-tac-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.vong_doi
  verified_at: 2026-11-15T07:38:29Z
  output: |
    npx vitest run tests/vong-doi-thao-tac.test.ts --coverage.enabled=false --reporter=verbose
    Lệnh chạy một lần cho cả tám eval E1-E8, kết thúc thành công.

- eval: E5
  run_id: minted-kiem-vong-doi-thao-tac-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.vong_doi
  verified_at: 2026-11-15T07:38:29Z
  output: |
    npx vitest run tests/vong-doi-thao-tac.test.ts --coverage.enabled=false --reporter=verbose
    Lệnh chạy một lần cho cả tám eval E1-E8, kết thúc thành công.

- eval: E6
  run_id: minted-kiem-vong-doi-thao-tac-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.vong_doi
  verified_at: 2026-11-15T07:38:29Z
  output: |
    npx vitest run tests/vong-doi-thao-tac.test.ts --coverage.enabled=false --reporter=verbose
    Lệnh chạy một lần cho cả tám eval E1-E8, kết thúc thành công.

- eval: E6b
  run_id: minted-kiem-vong-doi-thao-tac-E6b-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-11-15T07:38:29Z
  output: |
    make check
    CODEOWNERS matches governance/autonomy.yaml

- eval: E7
  run_id: minted-kiem-vong-doi-thao-tac-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.vong_doi
  verified_at: 2026-11-15T07:38:29Z
  output: |
    npx vitest run tests/vong-doi-thao-tac.test.ts --coverage.enabled=false --reporter=verbose
    Lệnh chạy một lần cho cả tám eval E1-E8, kết thúc thành công.

- eval: E8
  run_id: minted-kiem-vong-doi-thao-tac-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.vong_doi
  verified_at: 2026-11-15T07:38:29Z
  output: |
    npx vitest run tests/vong-doi-thao-tac.test.ts --coverage.enabled=false --reporter=verbose
    Lệnh chạy một lần cho cả tám eval E1-E8, kết thúc thành công.

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-kiem-vong-doi-thao-tac-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-11-15T07:38:29Z

- cmd: make e2e
  run_id: minted-kiem-vong-doi-thao-tac-SUITE-make_e2e-r4
  exit_code: 0
  verified_at: 2026-11-15T07:38:29Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Baseline khong do: evals.yaml khong doi tu lan baseline cuoi (round 1); field baseline cua moi eval ghi n-a.

Eval khong-phan-biet (pass tren ca HEAD lan baseline):
- E6b (make check) — regression-guard co chu y: xac nhan toan bo kiem tra cua kho xanh va bai vong-doi-thao-tac nam trong make test; khong chung minh hanh vi moi.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 4: E1-E8 va E6b xanh, lenh suite build va e2e xanh tren cung cay ma da ghim. Cac round truoc: xem run-log.jsonl.

### Re-pin lần 1 — 2026-11-15, do gop main c53b35d (2b) sau luot cham 4
run_id: repin-20261115T081713Z-25278
sha: 5315e508b8e42480439d0065c679c494a5e54e5a · suites: 3 lệnh exit 0 · evals: 9/9 eval máy đạt kỳ vọng

### Re-pin lần 2 — 2026-11-16, do hàng 19 sửa công cụ kiểm vòng đời (sửa sau ký N-1511-3)
run_id: repin-20261116T040653Z-53403
sha: 356dd6365b86919a558cfe552d66843e3dffb7af · suites: 3 lệnh exit 0 · evals: 9/9 eval máy đạt kỳ vọng

### Re-pin lần 3 — 2026-11-28, do hàng 11 nhap-excel trước Cổng Bằng chứng, sau vòng chấm 12: 22 hồ sơ cổng nêu (gồm 11 hồ sơ có dòng sửa-sau-ký của PR #130) và nhap-excel (G-2811-62)
run_id: repin-20261128T091000Z-36001
sha: 2d814a8e2c6485c90d50ada24b850f92755ba800 · suites: 3 lệnh exit 0 · evals: 9/9 eval máy đạt kỳ vọng

### Re-pin lần 4 — 2026-11-29, do 3h (PR #137) ghim lại sau lượt 4, làn mới: 4 hồ sơ cổng nêu + 9 hồ sơ có dòng sửa-sau-ký của 3h (G-2811-62, G-2911-16)
run_id: repin-20261129T053900Z-74159
sha: 180f895954d3e81d06662f7ae6c6294b47796462 · suites: 3 lệnh exit 0 · evals: 9/9 eval máy đạt kỳ vọng · chập chờn (đỏ lần đầu, đạt khi chạy lại): suite 3/3
