---
schema_version: 2
feature_slug: bai-cu-doc-ma-thoat-vitest
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: e0e4a12cc64f4822f3a80b6790041f7b747b2d8a
human_signoff:
---

# Evidence Report: bai-cu-doc-ma-thoat-vitest

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E7 | AC-7 | script | PASS |

không chạy theo hồ sơ: E6

Lệnh suite đỏ không gắn eval nào: `DATABASE_URL= make e2e` (một ca Playwright đỏ ở 1440, xem khối suite bên dưới). Mọi eval của hợp đồng đều đạt, nhưng lệnh suite hồi quy này đỏ nên verdict tổng là REJECT.

## Evidence

- eval: E1
  run_id: minted-bai-cu-doc-ma-thoat-vitest-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh
  verified_at: 2026-12-21T12:57:32Z
  output: |
    Với GIA_NPX=1 đơn vị bai-cu.mjs thật thoát khác 0, in «vitest exited 1 — old suites not trusted», không in «all green». Eval thoát 0 như dự kiến.

- eval: E2
  run_id: minted-bai-cu-doc-ma-thoat-vitest-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh
  verified_at: 2026-12-21T12:57:32Z
  output: |
    Với GIA_NPX=0 bai-cu.mjs thoát 0 và in «old suites (unit): 47 files, 797 cases, all green». Đối chứng dương của E1.

- eval: E3
  run_id: minted-bai-cu-doc-ma-thoat-vitest-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh
  verified_at: 2026-12-21T12:57:32Z
  output: |
    E3 đạt: sáu kết cục hỏng (term, no-report, term-no-report, cut-report, bad-report, npx không có trên PATH) đều đỏ có tên; các dòng «vitest … not trusted» ở trên là chiều đỏ được đo.

- eval: E4
  run_id: minted-bai-cu-doc-ma-thoat-vitest-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh
  verified_at: 2026-12-21T12:57:32Z
  output: |
    Với GIA_NPX=red bai-cu.mjs thoát khác 0 và nêu «old suite <tệp đầu> has 1 red cases», không nêu «vitest exited».

- eval: E5
  run_id: minted-bai-cu-doc-ma-thoat-vitest-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh
  verified_at: 2026-12-21T12:57:32Z
  output: |
    E5: bản phá «s/unreadable !== null) return/false) return/» đỏ, nêu «unreadable-report said null»

- eval: E7
  run_id: minted-bai-cu-doc-ma-thoat-vitest-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh
  verified_at: 2026-12-21T12:57:32Z
  output: |
    vung: 16 tệp đổi

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bai-cu-doc-ma-thoat-vitest-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-21T12:57:32Z

- cmd: npm run build
  run_id: minted-bai-cu-doc-ma-thoat-vitest-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-21T12:57:32Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-bai-cu-doc-ma-thoat-vitest-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 2
  verified_at: 2026-12-21T12:57:32Z
  output: |
    1 failed: [1440] tests/e2e/sua-tren-o.spec.ts:278 sua-tren-o phim-giu-nguyen
    Chờ `[data-slot="record-panel"]` hiện (tests/e2e/sua-tren-o.spec.ts:291), quá 5000ms, không tìm thấy phần tử.
    2799 skipped, 2468 passed (29.4m)
    gac-hydration: 0 canh bao
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
    Chạy trên Mini M6-01 phu-2.

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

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

Round 1: REJECT ở S4 vòng 1 (commit f4590eb78); trả về triển khai, sau đó bai-cu.mjs được sửa để gọi tên báo cáo cụt hoặc sai dạng (commit e0e4a12cc).
Round 2: sáu eval E1-E5 và E7 đạt, `make check` và `npm run build` xanh; lệnh suite `DATABASE_URL= make e2e` đỏ một ca ở 1440 (sua-tren-o phim-giu-nguyen, không gắn eval nào) nên verdict REJECT. Trả về triển khai.
