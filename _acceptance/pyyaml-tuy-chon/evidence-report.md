---
schema_version: 2
feature_slug: pyyaml-tuy-chon
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 334391f8ab9b771686c276bedfe91f7da1e80ce2
human_signoff: Phan Le Manh 2026-12-07
---

# Evidence Report: pyyaml-tuy-chon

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

## Evidence

- eval: E1
  run_id: minted-pyyaml-tuy-chon-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pyyaml-tuy-chon/rang/kiem.py
  verified_at: 2026-12-06T22:45:26Z
  output: |
    AC-1 ok: HEAD {"a": 1, "b": null, "c": null}; base reader fails with 'bad flow map'

- eval: E2
  run_id: minted-pyyaml-tuy-chon-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pyyaml-tuy-chon/rang/kiem.py
  verified_at: 2026-12-06T22:45:26Z
  output: |
    AC-2 ok: HEAD stops with "unknown key 'server'" and empty stderr; base reader dies with 'bad flow map'

- eval: E3
  run_id: minted-pyyaml-tuy-chon-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pyyaml-tuy-chon/rang/kiem.py
  verified_at: 2026-12-06T22:45:26Z
  output: |
    AC-3 ok: 224 files read the same as the base reader, 1 the base reader cannot read; a broken copy differs on 181 files

- eval: E4
  run_id: minted-pyyaml-tuy-chon-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pyyaml-tuy-chon/rang/kiem.py
  verified_at: 2026-12-06T22:45:26Z
  output: |
    AC-4 ok: 293 test files, none imports PyYAML; at the base the scan finds ['tests/db/nhap-excel.db.test.ts', 'tests/nhap-excel-ontology.test.ts']; a planted yaml.load is caught

- eval: E5
  run_id: minted-pyyaml-tuy-chon-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pyyaml-tuy-chon/rang/kiem.py
  verified_at: 2026-12-06T22:45:26Z
  output: |
    AC-5 ok: no assertion removed or changed in 3 test files since 47e7d1d6; a copy with one expect removed is caught

- eval: E6
  run_id: minted-pyyaml-tuy-chon-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pyyaml-tuy-chon/rang/kiem.py
  verified_at: 2026-12-06T22:45:26Z
  output: |
    (phần đuôi đã lưu không có dòng tóm tắt; lệnh kết thúc thành công)

- eval: E7
  run_id: minted-pyyaml-tuy-chon-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pyyaml-tuy-chon/rang/kiem.py
  verified_at: 2026-12-06T22:45:26Z
  output: |
    (Use `node --trace-warnings ...` to show where the warning was created)

- eval: E8
  run_id: minted-pyyaml-tuy-chon-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pyyaml-tuy-chon/rang/kiem.py
  verified_at: 2026-12-06T22:45:26Z
  output: |
    AC-8 ok: on ['architecture/modules.yaml', 'ontology/actions.yaml', 'ontology/entities/ImportRun.yaml', 'ontology/relations.yaml'] the fallback reader under python3 -S equals PyYAML 6.0.4; a broken copy differs on 2

- eval: E9
  run_id: minted-pyyaml-tuy-chon-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pyyaml-tuy-chon/rang/kiem.py
  verified_at: 2026-12-06T22:45:26Z
  output: |
    AC-9 ok: 225 flow-map key shapes read under python3 -S equal PyYAML 6.0.4; the reader of 7a98643b silently misreads 42 quoted keys with a comma; a broken copy differs on 15

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-pyyaml-tuy-chon-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-06T22:45:26Z

- cmd: npm run build
  run_id: minted-pyyaml-tuy-chon-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-06T22:45:26Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-pyyaml-tuy-chon-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-06T22:45:26Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được đo green trên baseline; cả chín eval feature đều có baseline n-a (xem bên dưới), nên không có eval nào bị xếp là không-phân-biệt.

Baseline khong do:
- python3 _acceptance/pyyaml-tuy-chon/rang/kiem.py E1: bo qua baseline: tep _acceptance/pyyaml-tuy-chon/rang/kiem.py co o cay dang kiem nhung chua co o merge-base c73d593e16376ccfb2350fb32c1354358f71db06 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/pyyaml-tuy-chon/rang/kiem.py E2: bo qua baseline: tep _acceptance/pyyaml-tuy-chon/rang/kiem.py co o cay dang kiem nhung chua co o merge-base c73d593e16376ccfb2350fb32c1354358f71db06 — eval moi, chay tren code cu khong phan biet gi
- python3 -S _acceptance/pyyaml-tuy-chon/rang/kiem.py E3: bo qua baseline: tep _acceptance/pyyaml-tuy-chon/rang/kiem.py co o cay dang kiem nhung chua co o merge-base c73d593e16376ccfb2350fb32c1354358f71db06 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/pyyaml-tuy-chon/rang/kiem.py E4: bo qua baseline: tep _acceptance/pyyaml-tuy-chon/rang/kiem.py co o cay dang kiem nhung chua co o merge-base c73d593e16376ccfb2350fb32c1354358f71db06 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/pyyaml-tuy-chon/rang/kiem.py E5: bo qua baseline: tep _acceptance/pyyaml-tuy-chon/rang/kiem.py co o cay dang kiem nhung chua co o merge-base c73d593e16376ccfb2350fb32c1354358f71db06 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/pyyaml-tuy-chon/rang/kiem.py E6: bo qua baseline: tep _acceptance/pyyaml-tuy-chon/rang/kiem.py co o cay dang kiem nhung chua co o merge-base c73d593e16376ccfb2350fb32c1354358f71db06 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/pyyaml-tuy-chon/rang/kiem.py E7: bo qua baseline: tep _acceptance/pyyaml-tuy-chon/rang/kiem.py co o cay dang kiem nhung chua co o merge-base c73d593e16376ccfb2350fb32c1354358f71db06 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/pyyaml-tuy-chon/rang/kiem.py E8: bo qua baseline: tep _acceptance/pyyaml-tuy-chon/rang/kiem.py co o cay dang kiem nhung chua co o merge-base c73d593e16376ccfb2350fb32c1354358f71db06 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/pyyaml-tuy-chon/rang/kiem.py E9: bo qua baseline: tep _acceptance/pyyaml-tuy-chon/rang/kiem.py co o cay dang kiem nhung chua co o merge-base c73d593e16376ccfb2350fb32c1354358f71db06 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: bộ đọc dự phòng gặp khoá flow-map trần; AC-9 được mở lại cho khoá có nháy.
Round 2: E1..E9 và ba lệnh suite đều qua trên commit 19d567a362b48f90b812ad8afe2423376fe79c8c.

### Re-pin lần 1 — 2026-12-07, do hoá cũ do gộp main sau chữ ký và khai vùng E7; lượt trước treo ở E7
run_id: repin-20261207T042334Z-58030
sha: 334391f8ab9b771686c276bedfe91f7da1e80ce2 · suites: 3 lệnh exit 0 · evals: 9/9 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
