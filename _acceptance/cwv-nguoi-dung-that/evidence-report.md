---
schema_version: 2
feature_slug: cwv-nguoi-dung-that
verdict: REJECT
failed_evals: ["E2","E3","E7"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: d241c710344dff71ca11276b7d68157b44d42d01
human_signoff:
---

# Evidence Report: cwv-nguoi-dung-that

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | REJECT |
| E3 | AC-3 | test | REJECT |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | REJECT |

bo test khong chay: eval do E2, E3, E7 (make check, npm run build, DATABASE_URL= make e2e).

Lenh fail khong gan eval: khong co. Ba lenh fail (E2, E3, E7) deu gan dung eval cua no.

## Evidence

- eval: E1
  run_id: minted-cwv-nguoi-dung-that-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cwv-nguoi-dung-that/rang/chay.sh
  verified_at: 2026-12-18T08:11:14Z
  output: |
    bản phá thử moi-lan-an → đỏ với 'gui hon mot lo'

- eval: E2
  run_id: minted-cwv-nguoi-dung-that-E2-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/cwv-nguoi-dung-that/rang/chay.sh
  verified_at: 2026-12-18T08:11:14Z
  output: |
    psql: database "bang_quyen_cwv_nguoi_dung_that" does not exist
    DETAIL: It seems to have just been dropped or renamed.
    lỗi khi áp 005_thoa_thuan_du_loai.sql — giao dịch đã huỷ, sổ không ghi tệp này
    FAIL tests/db/cwv-nguoi-dung-that.db.test.ts (world → scratchDb → migrate, tests/db/helpers.ts:112)
    TypeError: Cannot read properties of undefined (reading 'pool') tại dropWorld
    Test Files 1 failed (1); Tests 9 skipped (9)

- eval: E3
  run_id: minted-cwv-nguoi-dung-that-E3-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/cwv-nguoi-dung-that/rang/chay.sh
  verified_at: 2026-12-18T08:11:14Z
  output: |
    FAIL tests/db/cwv-nguoi-dung-that.db.test.ts
    error: duplicate key value violates unique constraint "pg_database_datname_index"
    Key (datname)=(bang_quyen_cwv_nguoi_dung_that) already exists. (tests/db/helpers.ts:137)
    TypeError: Cannot read properties of undefined (reading 'pool') tại dropWorld
    Test Files 1 failed (1); Tests 9 skipped (9)

- eval: E4
  run_id: minted-cwv-nguoi-dung-that-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cwv-nguoi-dung-that/rang/chay.sh
  verified_at: 2026-12-18T08:11:14Z
  output: |
    bản phá thử khong-ep → đỏ với 'HỎNG so-do-toc-do-theo-san: bảng không ép row level security'

- eval: E5
  run_id: minted-cwv-nguoi-dung-that-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cwv-nguoi-dung-that/rang/chay.sh
  verified_at: 2026-12-18T08:11:14Z
  output: |
    bản phá thử toast-khi-hong → đỏ với 'man doi khi gui hong'

- eval: E6
  run_id: minted-cwv-nguoi-dung-that-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cwv-nguoi-dung-that/rang/chay.sh
  verified_at: 2026-12-18T08:11:14Z
  output: |
    dem-ca: 3 ca đạt ở tests/db/cwv-nguoi-dung-that.db.test.ts

- eval: E7
  run_id: minted-cwv-nguoi-dung-that-E7-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/cwv-nguoi-dung-that/rang/chay.sh
  verified_at: 2026-12-18T08:11:14Z
  output: |
    FAIL tests/db/cwv-nguoi-dung-that.db.test.ts
    error: duplicate key value violates unique constraint "pg_database_datname_index"
    Key (datname)=(bang_quyen_cwv_nguoi_dung_that) already exists. (tests/db/helpers.ts:137)
    TypeError: Cannot read properties of undefined (reading 'pool') tại dropWorld
    Test Files 1 failed (1); Tests 9 skipped (9)

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do
- bash _acceptance/cwv-nguoi-dung-that/rang/chay.sh E1: bo qua baseline: tep _acceptance/cwv-nguoi-dung-that/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e782a09f6a3c2fea8a12ec99c022c4f0eeb87fb8 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cwv-nguoi-dung-that/rang/chay.sh E2: bo qua baseline: tep _acceptance/cwv-nguoi-dung-that/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e782a09f6a3c2fea8a12ec99c022c4f0eeb87fb8 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cwv-nguoi-dung-that/rang/chay.sh E3: bo qua baseline: tep _acceptance/cwv-nguoi-dung-that/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e782a09f6a3c2fea8a12ec99c022c4f0eeb87fb8 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cwv-nguoi-dung-that/rang/chay.sh E4: bo qua baseline: tep _acceptance/cwv-nguoi-dung-that/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e782a09f6a3c2fea8a12ec99c022c4f0eeb87fb8 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cwv-nguoi-dung-that/rang/chay.sh E5: bo qua baseline: tep _acceptance/cwv-nguoi-dung-that/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e782a09f6a3c2fea8a12ec99c022c4f0eeb87fb8 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cwv-nguoi-dung-that/rang/chay.sh E6: bo qua baseline: tep _acceptance/cwv-nguoi-dung-that/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e782a09f6a3c2fea8a12ec99c022c4f0eeb87fb8 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cwv-nguoi-dung-that/rang/chay.sh E7: bo qua baseline: tep _acceptance/cwv-nguoi-dung-that/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e782a09f6a3c2fea8a12ec99c022c4f0eeb87fb8 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E2, E3, E7 failed — bai co so du lieu (tests/db/cwv-nguoi-dung-that.db.test.ts) khong dung duoc co so du lieu nhap: migrate bao khong thay database vua tao, va lan chay song song gap ten database da ton tai; moi ca bi bo qua. Returned to implementation.
