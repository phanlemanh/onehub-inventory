---
schema_version: 2
feature_slug: dua-deploy-yml-len-main
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: d03395de7d97e4f3721693942803b5faa2f322fa
human_signoff: Manh Phan 2026-11-28
---

# Evidence Report: dua-deploy-yml-len-main

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E3b | AC-3 | test | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-1 | script | PASS |
| E7 | AC-6 | script | PASS |
| E6 | AC-5 | script | PASS |
| E6b | AC-5 | script | PASS |
| E6c | AC-5 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-dua-deploy-yml-len-main-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dua-deploy-yml-len-main/rang/kiem.py
  verified_at: 2026-11-27T18:53:57Z
  output: |
    E1 ok: khối sổ tay ở HEAD bằng khối lúc ký dat-khoa-mot-lenh (182ca5b3)

- eval: E2
  run_id: minted-dua-deploy-yml-len-main-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dua-deploy-yml-len-main/rang/kiem.py
  verified_at: 2026-11-27T18:53:57Z
  output: |
    E2 ok: hai việc staging → production, chặn bằng DEPLOY_ENABLED, release.yml gọi một lần

- eval: E3
  run_id: minted-dua-deploy-yml-len-main-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dua-deploy-yml-len-main/rang/kiem.py
  verified_at: 2026-11-27T18:53:57Z
  output: |
    E3 ok: 12 tên đều có trong bảng biến, mỗi tên đặt ở đúng môi trường của việc đọc nó

- eval: E3b
  run_id: minted-dua-deploy-yml-len-main-E3b-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.test.dk_so_tay
  verified_at: 2026-11-27T18:53:57Z
  output: |
    Bài kiểm sổ tay hồ sơ dat-khoa-mot-lenh (tools/deploy/so-tay-khop.test.ts): các ca «E8 ·» đều pass.

- eval: E4
  run_id: minted-dua-deploy-yml-len-main-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dua-deploy-yml-len-main/rang/kiem.py
  verified_at: 2026-11-27T18:53:57Z
  output: |
    E4 ok: ngoài hồ sơ chỉ đổi deploy.yml (17 tệp)

- eval: E5
  run_id: minted-dua-deploy-yml-len-main-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dua-deploy-yml-len-main/rang/kiem.py
  verified_at: 2026-11-27T18:53:57Z
  output: |
    tu-kiem: 27/27 ca đúng

- eval: E7
  run_id: minted-dua-deploy-yml-len-main-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dua-deploy-yml-len-main/rang/kiem.py
  verified_at: 2026-11-27T18:53:57Z
  output: |
    E7 ok: môi trường production có người duyệt bắt buộc (phanlemanh)

- eval: E6
  run_id: minted-dua-deploy-yml-len-main-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-11-27T18:53:57Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E6b
  run_id: minted-dua-deploy-yml-len-main-E6b-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.script.build
  verified_at: 2026-11-27T18:53:57Z
  output: |
    npm run build hoàn tất, không lỗi.

- eval: E6c
  run_id: minted-dua-deploy-yml-len-main-E6c-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-11-27T18:53:57Z
  output: |
    make e2e hoàn tất, không lỗi.

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh cả trên HEAD lẫn baseline):

- E3b (npx vitest run tools/deploy/so-tay-khop.test.ts --coverage.enabled=false --reporter=verbose): xanh cả hai phía, là regression-guard của bài kiểm sổ tay hồ sơ trước đó, không chứng minh hành vi mới.

Baseline khong do:

- python3 _acceptance/dua-deploy-yml-len-main/rang/kiem.py E1: bo qua baseline: tep _acceptance/dua-deploy-yml-len-main/rang/kiem.py co o cay dang kiem nhung chua co o merge-base 1f4e7d368335a569760cbb9029c2b722987e5094 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/dua-deploy-yml-len-main/rang/kiem.py E2: bo qua baseline: tep _acceptance/dua-deploy-yml-len-main/rang/kiem.py co o cay dang kiem nhung chua co o merge-base 1f4e7d368335a569760cbb9029c2b722987e5094 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/dua-deploy-yml-len-main/rang/kiem.py E3: bo qua baseline: tep _acceptance/dua-deploy-yml-len-main/rang/kiem.py co o cay dang kiem nhung chua co o merge-base 1f4e7d368335a569760cbb9029c2b722987e5094 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/dua-deploy-yml-len-main/rang/kiem.py E4: bo qua baseline: tep _acceptance/dua-deploy-yml-len-main/rang/kiem.py co o cay dang kiem nhung chua co o merge-base 1f4e7d368335a569760cbb9029c2b722987e5094 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/dua-deploy-yml-len-main/rang/kiem.py --tu-kiem: bo qua baseline: tep _acceptance/dua-deploy-yml-len-main/rang/kiem.py co o cay dang kiem nhung chua co o merge-base 1f4e7d368335a569760cbb9029c2b722987e5094 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/dua-deploy-yml-len-main/rang/kiem.py E7: bo qua baseline: tep _acceptance/dua-deploy-yml-len-main/rang/kiem.py co o cay dang kiem nhung chua co o merge-base 1f4e7d368335a569760cbb9029c2b722987e5094 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval (E1, E2, E3, E3b, E4, E5, E7, E6, E6b, E6c) đều xanh; không có mục cần người phán xét.

### Re-pin lần 1 — 2026-11-28, do gộp main c55415fe (PR #133) vào nhánh VP10; thước E4 hồ sơ deploy (2efc5370); bài 3g chụp ra thư mục chạy (1cb3073b) — G-2811-45/51
run_id: repin-20261128T015659Z-62110
sha: 808af8c561772a5926a525f82fd346a9b9200303 · suites: 3 lệnh exit 0 · evals: 10/10 eval máy đạt kỳ vọng

### Re-pin lần 2 — 2026-12-09, do PR #259: deploy.yml gains SUPABASE_URL and PHOTO_STORE_KEY; runbook sign mark moved to cea25104 (G-0912-32)
run_id: repin-20261209T092241Z-71964
sha: 2b03cc38b4388f26f569e9539de3a050bd64a831 · suites: 3 lệnh exit 0 · evals: 10/10 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 3 — 2026-12-18, do dời mốc ký sổ tay sang 969538a35 cùng PR deploy.yml
run_id: repin-20261218T115645Z-11060
sha: e64f1b2a542c2165cee6cbd762d5da132e67a602 · suites: 3 lệnh exit 0 · evals: 10/10 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (khoá làn đổi môi trường chạy eval so pin cũ), E2 (khoá làn đổi môi trường chạy eval so pin cũ), E3 (khoá làn đổi môi trường chạy eval so pin cũ), E3b (khoá làn đổi môi trường chạy eval so pin cũ), E4 (khoá làn đổi môi trường chạy eval so pin cũ), E5 (khoá làn đổi môi trường chạy eval so pin cũ), E7 (khoá làn đổi môi trường chạy eval so pin cũ), E6 (khoá làn đổi môi trường chạy eval so pin cũ), E6b (khoá làn đổi môi trường chạy eval so pin cũ), E6c (khoá làn đổi môi trường chạy eval so pin cũ)

### Re-pin lần 4 — 2026-12-18, do ghim lại sau khi gộp main fa13846af (#358, #359)
run_id: repin-20261218T131639Z-95812
sha: 9b088d2d2d21120211961895cb55cfbfd38693b7 · suites: 3 lệnh exit 0 · evals: 10/10 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ e64f1b2 (paths không giao phần đổi, không chạy lại): E1←repin-20261218T115645Z-11060, E2←repin-20261218T115645Z-11060, E3←repin-20261218T115645Z-11060, E5←repin-20261218T115645Z-11060 · chạy lại theo phần đổi: E3b (vùng bị chạm: docs/van-hanh/dua-ban-len.md), E4 (không khai paths), E7 (không khai paths), E6 (lệnh trùng một suite chung — suite luôn chạy), E6b (lệnh trùng một suite chung — suite luôn chạy), E6c (lệnh trùng một suite chung — suite luôn chạy)

### Re-pin lần 5 — 2026-12-29, do PR 467: deploy.yml passes the Zalo and VNRE keys; pinned on main 3e879ac22; the lane of 29/12 13:27 was red at E6c under machine load, the lane of 22:18 was stopped on schedule
run_id: repin-20261229T173339Z-19446
sha: d03395de7d97e4f3721693942803b5faa2f322fa · suites: 3 lệnh exit 0 · evals: 10/10 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dua-deploy-yml-len-main/rang/kiem.py), E2 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dua-deploy-yml-len-main/rang/kiem.py), E3 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dua-deploy-yml-len-main/rang/kiem.py), E3b (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dua-deploy-yml-len-main/rang/kiem.py), E4 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dua-deploy-yml-len-main/rang/kiem.py), E5 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dua-deploy-yml-len-main/rang/kiem.py), E7 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dua-deploy-yml-len-main/rang/kiem.py), E6 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dua-deploy-yml-len-main/rang/kiem.py), E6b (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dua-deploy-yml-len-main/rang/kiem.py), E6c (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dua-deploy-yml-len-main/rang/kiem.py)
