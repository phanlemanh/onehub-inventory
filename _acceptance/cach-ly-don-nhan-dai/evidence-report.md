---
schema_version: 2
feature_slug: cach-ly-don-nhan-dai
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 0c61c7a00f0bd7a7554516abcaa9d2780b96c767
human_signoff:
---

# Evidence Report: cach-ly-don-nhan-dai

Vòng 2. Cả bốn eval máy đều đạt và các lệnh suite đều xanh. Verdict vẫn là REJECT vì còn một phát hiện mức high nằm trong hợp đồng (AC-3, `tests/db/cach-ly-hai-luot.db.test.ts` dòng 286). Chi tiết ở `review-findings.md`.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |

## Evidence

- eval: E1
  run_id: r2-l1-1-20261214161532
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-don-nhan-dai/rang/chay.sh
  verified_at: 2026-12-14T16:15:32Z
  output: |
    chay.sh E1: đạt

- eval: E2
  run_id: r2-l2-1-20261214161532
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-don-nhan-dai/rang/chay.sh
  verified_at: 2026-12-14T16:15:32Z
  output: |
    chay.sh E2: đạt

- eval: E3
  run_id: r2-l3-1-20261214161532
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-don-nhan-dai/rang/chay.sh
  verified_at: 2026-12-14T16:15:32Z
  output: |
    chay.sh E3: đạt

- eval: E4
  run_id: r2-l4-1-20261214161532
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-don-nhan-dai/rang/chay.sh
  verified_at: 2026-12-14T16:15:32Z
  output: |
    chay.sh E4: đạt

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-cach-ly-don-nhan-dai-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-14T16:15:32Z

- cmd: npm run build
  run_id: minted-cach-ly-don-nhan-dai-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-14T16:15:32Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-cach-ly-don-nhan-dai-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-14T16:15:32Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Eval không phân biệt (xanh cả trên HEAD lẫn baseline): không có.

Ghi chú: eval không có panel judge nào; các eval đều là script.

## Variance

none — mọi eval đều chạy một lần, tất định, không có eval nhiều lượt chạy.

## Iterations

Round 1: S4 đạt trên e1bd841; năm phát hiện ngoài hợp đồng về bộ đo của hồ sơ được ghi lại chờ định tuyến.
Round 2: E1, E2, E3, E4 và ba lệnh suite đều đạt; REJECT vì một phát hiện high trong hợp đồng (AC-3): ca don-khi-bi-ngat vẫn chọn tên để xoá bằng LIKE. Trả về cho bước hiện thực.
