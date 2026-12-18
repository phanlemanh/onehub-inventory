---
schema_version: 2
feature_slug: nap-tep-ai-gioi-han-goi
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 01afa09132f024edbe2487a8928688e1a8b8e7d2
human_signoff: Phan Le Manh 2026-12-18
---

# Evidence Report: nap-tep-ai-gioi-han-goi

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-6 | test | PASS |
| E2 | AC-1, AC-2, AC-5 | script | PASS |
| E3 | AC-2 | script | PASS |
| E4 | AC-3 | script | PASS |
| E5 | AC-7 | test | PASS |
| E6 | AC-3 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-ai-gioi-han-goi-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-gioi-han-goi/rang/chay.sh
  verified_at: 2026-12-18T03:33:38Z
  output: |
    (bài không in dòng tóm tắt; lệnh kết thúc với mã 0)

- eval: E2
  run_id: minted-nap-tep-ai-gioi-han-goi-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-gioi-han-goi/rang/chay.sh
  verified_at: 2026-12-18T03:33:38Z
  output: |
    (bài không in dòng tóm tắt; lệnh kết thúc với mã 0)

- eval: E3
  run_id: minted-nap-tep-ai-gioi-han-goi-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-gioi-han-goi/rang/chay.sh
  verified_at: 2026-12-18T03:33:38Z
  output: |
    cach-ly: 68 ca đạt, vai quy_hang_app, nối bằng quy_hang_login

- eval: E4
  run_id: minted-nap-tep-ai-gioi-han-goi-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-gioi-han-goi/rang/chay.sh
  verified_at: 2026-12-18T03:33:38Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-nap-tep-ai-gioi-han-goi-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-gioi-han-goi/rang/chay.sh
  verified_at: 2026-12-18T03:33:38Z
  output: |
    (bài không in dòng tóm tắt; lệnh kết thúc với mã 0)

- eval: E6
  run_id: bs5t02xr2
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-18T03:33:38Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ai-gioi-han-goi-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-18T03:33:38Z

- cmd: npm run build
  run_id: minted-nap-tep-ai-gioi-han-goi-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-18T03:33:38Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào xanh trên cả hai phía baseline; E6 đỏ trên baseline (có phân biệt), E1 đến E5 không đo được baseline (lý do ở dưới).

### Baseline khong do

- bash _acceptance/nap-tep-ai-gioi-han-goi/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-ai-gioi-han-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a668d8b8973a2f64f84224adf42a3d9c6ece9ca5 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-gioi-han-goi/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-ai-gioi-han-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a668d8b8973a2f64f84224adf42a3d9c6ece9ca5 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-gioi-han-goi/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-ai-gioi-han-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a668d8b8973a2f64f84224adf42a3d9c6ece9ca5 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-gioi-han-goi/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-ai-gioi-han-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a668d8b8973a2f64f84224adf42a3d9c6ece9ca5 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-gioi-han-goi/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-ai-gioi-han-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a668d8b8973a2f64f84224adf42a3d9c6ece9ca5 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval E1 đến E6 và hai lệnh suite đều đạt; không có eval hỏng.

### Re-pin lần 1 — 2026-12-18, do hoá cũ do gộp nhánh chính có #335 sau chữ ký
run_id: repin-20261218T054622Z-75342
sha: 01afa09132f024edbe2487a8928688e1a8b8e7d2 · suites: 3 lệnh exit 0 · evals: 6/6 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ 8f9deeb (paths không giao phần đổi, không chạy lại): E3←minted-nap-tep-ai-gioi-han-goi-E3-r1, E5←minted-nap-tep-ai-gioi-han-goi-E5-r1 · chạy lại theo phần đổi: E1 (mục paths không chứng được: tests/fixtures/nhap-excel/*), E2 (vùng bị chạm: src/modules/imports/cell-readers.ts), E4 (vùng bị chạm: src/modules/imports/cell-readers.ts), E6 (lệnh trùng một suite chung — suite luôn chạy)
