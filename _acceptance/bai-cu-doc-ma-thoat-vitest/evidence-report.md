---
schema_version: 2
feature_slug: bai-cu-doc-ma-thoat-vitest
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: c551f6cb20d642601157f9b7f55806f77b5ed188
human_signoff: Phan Le Manh 2026-12-21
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

## Evidence

- eval: E1
  run_id: minted-bai-cu-doc-ma-thoat-vitest-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh
  verified_at: 2026-12-21T13:44:10Z
  output: |
    bai-cu.mjs unit với GIA_NPX=1 đỏ có tên (vitest exited 1 — old suites not trusted), không in "all green"; lệnh đo thoát 0.

- eval: E2
  run_id: minted-bai-cu-doc-ma-thoat-vitest-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh
  verified_at: 2026-12-21T13:44:10Z
  output: |
    bai-cu.mjs unit với GIA_NPX=0 xanh: in "old suites (unit): 47 files, 797 cases, all green"; lệnh đo thoát 0.

- eval: E3
  run_id: minted-bai-cu-doc-ma-thoat-vitest-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh
  verified_at: 2026-12-21T13:44:10Z
  output: |
    E3 đạt: bảy kết cục hỏng (term, no-report, term-no-report, cut-report, bad-report, null-case, npx không có trên PATH) đều đỏ có tên; các dòng «vitest … not trusted» ở trên là chiều đỏ được đo.

- eval: E4
  run_id: minted-bai-cu-doc-ma-thoat-vitest-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh
  verified_at: 2026-12-21T13:44:10Z
  output: |
    GIA_NPX=red: bai-cu.mjs đỏ có tên tệp đầu của bai-cu.json với "has 1 red cases", không phải "vitest exited"; lệnh đo thoát 0.

- eval: E5
  run_id: minted-bai-cu-doc-ma-thoat-vitest-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh
  verified_at: 2026-12-21T13:44:10Z
  output: |
    E5: bản phá «s/return { unreadable: `cannot be counted: ${e.message}` };/throw e;/» đỏ, nêu «SyntaxError: Unexpected end of JSON input»

- eval: E7
  run_id: minted-bai-cu-doc-ma-thoat-vitest-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh
  verified_at: 2026-12-21T13:44:10Z
  output: |
    vung: 16 tệp đổi

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bai-cu-doc-ma-thoat-vitest-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-21T13:44:10Z

- cmd: npm run build
  run_id: minted-bai-cu-doc-ma-thoat-vitest-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-21T13:44:10Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-bai-cu-doc-ma-thoat-vitest-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-21T13:44:10Z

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

Round 1: REJECT — bai-cu.mjs chưa gọi tên một báo cáo vitest bị cắt hay hỏng; sửa ở e0e4a12cc. Returned to implementation.
Round 2: REJECT — việc đọc và đếm báo cáo vitest chưa nằm trong một khối try; sửa ở f40c6baed. Returned to implementation.
Round 3: E1, E2, E3, E4, E5, E7 đều đạt tại f40c6baed; verdict PASS.

### Re-pin lần 1 — 2026-12-21, do hoá cũ do gộp main 51ea28c0a (#389, #391) ở lượt gộp
run_id: repin-20261221T173548Z-54179
sha: c551f6cb20d642601157f9b7f55806f77b5ed188 · suites: 3 lệnh exit 0 · evals: 6/6 eval máy đạt kỳ vọng · không chạy theo hồ sơ: E6 · AC không có chốt máy: AC-6 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ f40c6ba (paths không giao phần đổi, không chạy lại): E1←minted-bai-cu-doc-ma-thoat-vitest-E1-r3, E2←minted-bai-cu-doc-ma-thoat-vitest-E2-r3, E3←minted-bai-cu-doc-ma-thoat-vitest-E3-r3, E4←minted-bai-cu-doc-ma-thoat-vitest-E4-r3, E5←minted-bai-cu-doc-ma-thoat-vitest-E5-r3 · chạy lại theo phần đổi: E7 (vùng bị chạm: _acceptance/bai-cu-doc-ma-thoat-vitest/card-plain.json)
