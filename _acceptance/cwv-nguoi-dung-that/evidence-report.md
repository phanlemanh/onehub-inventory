---
schema_version: 2
feature_slug: cwv-nguoi-dung-that
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: a2f84903479bdf6c11b2d90419b59b4a04840fd5
human_signoff: Manh Phan 2026-12-18
---

# Evidence Report: cwv-nguoi-dung-that

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS (mang từ vòng 1) |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | script | PASS (mang từ vòng 1) |
| E5 | AC-5 | test | PASS (mang từ vòng 1) |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS |

## Analyst

carried tu round 1 — baseline khong do lai round nay. Khong eval nao la khong-phan-biet: []. Lenh suite xanh-ca-hai-phia la regression-guard binh thuong, khong liet ke.

## Variance

none — every eval is deterministic (runs: 1), khong eval nao co pass_rate hon hop.

## Judge panels

Hop dong khong co judgment item; khong panel nao duoc de xuat, khong co human_override can dien.

## Evidence

- eval: E1
  run_id: minted-cwv-nguoi-dung-that-E1-r1
  exit_code: 0
  carried_from_round: 1
  baseline: n-a
  verifier: _acceptance/cwv-nguoi-dung-that/rang/chay.sh
  verified_at: 2026-12-18T08:11:14Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E2
  run_id: dem-ca-H9DoQI
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cwv-nguoi-dung-that/rang/chay.sh
  verified_at: 2026-12-18T08:25:40Z
  output: |
    dem-ca: 3 ca đạt ở tests/db/cwv-nguoi-dung-that.db.test.ts

- eval: E3
  run_id: minted-cwv-nguoi-dung-that-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cwv-nguoi-dung-that/rang/chay.sh
  verified_at: 2026-12-18T08:25:40Z
  output: |
    dem-ca: 2 ca đạt ở tests/db/cwv-nguoi-dung-that.db.test.ts

- eval: E4
  run_id: minted-cwv-nguoi-dung-that-E4-r1
  exit_code: 0
  carried_from_round: 1
  baseline: n-a
  verifier: _acceptance/cwv-nguoi-dung-that/rang/chay.sh
  verified_at: 2026-12-18T08:11:14Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-cwv-nguoi-dung-that-E5-r1
  exit_code: 0
  carried_from_round: 1
  baseline: n-a
  verifier: _acceptance/cwv-nguoi-dung-that/rang/chay.sh
  verified_at: 2026-12-18T08:11:14Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-cwv-nguoi-dung-that-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cwv-nguoi-dung-that/rang/chay.sh
  verified_at: 2026-12-18T08:25:40Z
  output: |
    dem-ca: 3 ca đạt ở tests/db/cwv-nguoi-dung-that.db.test.ts

- eval: E7
  run_id: dem-ca-3hU5Eh
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cwv-nguoi-dung-that/rang/chay.sh
  verified_at: 2026-12-18T08:25:40Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/cwv-nguoi-dung-that.db.test.ts

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-cwv-nguoi-dung-that-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-18T08:25:40Z

- cmd: npm run build
  run_id: minted-cwv-nguoi-dung-that-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-18T08:25:40Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-cwv-nguoi-dung-that-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-18T08:25:40Z

## Known limits

## Ngoài hợp đồng

## Iterations

Round 1: E2, E3, E7 khong dat trong luot do (ghi trong run-log); E1, E4, E5, E6 dat. Tra ve trien khai.
Round 2: E2, E3, E6, E7 chay lai va dat; E1, E4, E5 carry-forward tu round 1 (delta khong cham paths); make check, npm run build, DATABASE_URL= make e2e xanh. Verdict PASS.

### Re-pin lần 1 — 2026-12-19, do 20a thêm dòng tốc độ, G-1812-32/46
run_id: repin-20261219T015802Z-27366
sha: 746a2ed6c55a45e447bbcb78cd5b5b3d72e55f68 · suites: 3 lệnh exit 0 · evals: 7/7 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ f4a79bd (paths không giao phần đổi, không chạy lại): E1←minted-cwv-nguoi-dung-that-E1-r1, E2←dem-ca-H9DoQI, E3←minted-cwv-nguoi-dung-that-E3-r2, E5←minted-cwv-nguoi-dung-that-E5-r1, E6←minted-cwv-nguoi-dung-that-E6-r2, E7←dem-ca-3hU5Eh · chạy lại theo phần đổi: E4 (vùng bị chạm: db/tests/cach-ly.sql)

### Re-pin lần 2 — 2026-12-19, do bài AC-5 tìm dòng theo mã căn trọn sau BH-2, G-1912-36
run_id: repin-20261219T064834Z-93223
sha: 83393f63e25c46ebe2e265951c0f619888f302ba · suites: 3 lệnh exit 0 · evals: 7/7 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ 746a2ed (paths không giao phần đổi, không chạy lại): E2←dem-ca-H9DoQI, E3←minted-cwv-nguoi-dung-that-E3-r2, E4←repin-20261219T015802Z-27366, E6←minted-cwv-nguoi-dung-that-E6-r2, E7←dem-ca-3hU5Eh · chạy lại theo phần đổi: E1 (vùng bị chạm: tests/e2e-db/cwv-nguoi-dung-that.spec.ts), E5 (vùng bị chạm: tests/e2e-db/cwv-nguoi-dung-that.spec.ts)

### Re-pin lần 3 — 2026-12-20, do sau-ky: goc #381 da cham 5a9fa755 (main 8b421ff0); E8 metrics, CACH_LY_CA 70, E9 eval
run_id: repin-20261220T081949Z-44313
sha: a2f84903479bdf6c11b2d90419b59b4a04840fd5 · suites: 3 lệnh exit 0 · evals: 7/7 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ 83393f6 (paths không giao phần đổi, không chạy lại): E1←repin-20261219T064834Z-93223, E2←dem-ca-H9DoQI, E3←minted-cwv-nguoi-dung-that-E3-r2, E5←repin-20261219T064834Z-93223, E6←minted-cwv-nguoi-dung-that-E6-r2, E7←dem-ca-3hU5Eh · chạy lại theo phần đổi: E4 (vùng bị chạm: db/tests/cach-ly.sql)
