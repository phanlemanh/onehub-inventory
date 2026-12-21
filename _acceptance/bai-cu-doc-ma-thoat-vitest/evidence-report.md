---
schema_version: 2
feature_slug: bai-cu-doc-ma-thoat-vitest
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 7ce7e919cf9ababf10efd34bedb580e64837030c
human_signoff:
---

# Evidence Report: bai-cu-doc-ma-thoat-vitest

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Lý do REJECT: lệnh suite `DATABASE_URL= make e2e` thoát khác 0 (2 ca e2e đỏ, không gắn eval nào), và eval E3 có kết quả không đáng tin dù khung bọc thoát 0 (xem Evidence). Không sửa code, không đổi branch, không chạy lại.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | KHÔNG XÁC NHẬN (khung bọc thoát 0, nội dung cho thấy vitest không chạy được) |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E7 | AC-7 | script | PASS |

không chạy theo hồ sơ: E6

## Evidence

- eval: E1
  run_id: minted-bai-cu-doc-ma-thoat-vitest-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh
  verified_at: 2026-12-21T11:59:46Z
  output: |
    đường đỏ của bai-cu.mjs unit với GIA_NPX=1 được ghi nhận; khung bọc thoát 0

- eval: E2
  run_id: minted-bai-cu-doc-ma-thoat-vitest-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh
  verified_at: 2026-12-21T11:59:46Z
  output: |
    đường xanh với GIA_NPX=0 (đối chứng dương); khung bọc thoát 0

- eval: E3
  run_id: minted-bai-cu-doc-ma-thoat-vitest-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh
  verified_at: 2026-12-21T11:59:46Z
  note: |
    Lệnh chạy xong với mã thoát của khung bọc là 0, nhưng nội dung cho thấy vitest không chạy được:
    "spawnSync npx ENOENT", ở các lần khác "stopped by SIGTERM" / "wrote no report".
    Mã thoát 0 của khung bọc không phản ánh việc suite pass, nên E3 không được tính là PASS.
  output: |
    vitest did not start: spawnSync npx ENOENT — old suites not trusted

- eval: E4
  run_id: minted-bai-cu-doc-ma-thoat-vitest-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh
  verified_at: 2026-12-21T11:59:46Z
  output: |
    đường đỏ GIA_NPX=red được ghi nhận; khung bọc thoát 0

- eval: E5
  run_id: minted-bai-cu-doc-ma-thoat-vitest-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh
  verified_at: 2026-12-21T11:59:46Z
  output: |
    E5: bản phá «s/run\.error/undefined/g» đỏ, nêu «vitest did not start»

- eval: E7
  run_id: minted-bai-cu-doc-ma-thoat-vitest-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh
  verified_at: 2026-12-21T11:59:46Z
  output: |
    vung: 13 tệp đổi

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bai-cu-doc-ma-thoat-vitest-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-21T11:59:46Z

- cmd: npm run build
  run_id: minted-bai-cu-doc-ma-thoat-vitest-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-21T11:59:46Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-bai-cu-doc-ma-thoat-vitest-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 2
  verified_at: 2026-12-21T11:59:46Z
  note: lệnh fail không gắn eval nào (evals rỗng). 2 ca đỏ trên 2467 pass, 2799 skipped.
  output: |
    2 failed
      [360] tests/e2e/settle.spec.ts:32:3 › cho ngan › ngan mo @cho
      [1440] tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts:826:3 › AC-9 · phone and keys
    ca AC-9: toHaveURL(/status=Active/) nhận http://127.0.0.1:3841/inventory?status=Incomplete
    gac-hydration: 0 canh bao
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

## Known limits

## Ngoài hợp đồng

## Analyst

none — danh sách eval không-phân-biệt rỗng; baseline không đo cho eval nào (cả sáu đều n-a), nên chưa có bằng chứng eval nào đỏ trên code cũ.

Baseline khong do
- bash _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh E1: bo qua baseline: tep _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3aab92c6ab6915a74ba0aeab18465cb94c3d0387 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh E2: bo qua baseline: tep _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3aab92c6ab6915a74ba0aeab18465cb94c3d0387 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh E3: bo qua baseline: tep _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3aab92c6ab6915a74ba0aeab18465cb94c3d0387 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh E4: bo qua baseline: tep _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3aab92c6ab6915a74ba0aeab18465cb94c3d0387 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh E5: bo qua baseline: tep _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3aab92c6ab6915a74ba0aeab18465cb94c3d0387 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh E7: bo qua baseline: tep _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3aab92c6ab6915a74ba0aeab18465cb94c3d0387 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: lệnh suite `DATABASE_URL= make e2e` đỏ (2 ca e2e, không gắn eval) và E3 không xác nhận được (vitest không chạy được trong môi trường chạy: ENOENT cho npx). Verdict REJECT, không sửa code ở bước này.
