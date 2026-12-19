---
schema_version: 2
feature_slug: siet-bai-kiem-hai-phan-tu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 3731d5eecbf0b589195ac0cff00b9b96428c3378
human_signoff: Phan Le Manh 2026-12-19
---

# Evidence Report: siet-bai-kiem-hai-phan-tu

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: b5pcat6kr
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh
  verified_at: 2026-12-19T00:16:57Z
  output: |
    bản cũ xanh oan 25/30 lần đổi ngăn khi không giữ ngăn (mỗi lần một lượt bài «E7 năm vai»; số báo, không phải điều kiện)

- eval: E2
  run_id: minted-siet-bai-kiem-hai-phan-tu-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh
  verified_at: 2026-12-19T00:16:57Z
  output: |
    đạt: ca «thiếu một trong hai chỗ» đỏ — thiếu chỗ chỉ đọc đã khai — tests/e2e-db/anh-can-quyen.spec.ts internal

- eval: E3
  run_id: r2-l3-1-20261219001657
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh
  verified_at: 2026-12-19T00:16:57Z
  output: |
    đạt: openTab đỏ với «two photo tabs shown at once» sau 12.0 giây, không sau 60

- eval: E4
  run_id: minted-siet-bai-kiem-hai-phan-tu-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh
  verified_at: 2026-12-19T00:16:57Z
  output: |
    đạt: bản mới 0 đỏ trên 241 ở 808912341 (bản cũ 19 trên 145)

- eval: E5
  run_id: r2-l5-1-20261219001657
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh
  verified_at: 2026-12-19T00:16:57Z
  output: |
    đạt: bản mới, ba bài khung chờ, khối 7 s đỏ 3 bài với «trang chua thay xong»

- eval: E6
  run_id: minted-siet-bai-kiem-hai-phan-tu-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh
  verified_at: 2026-12-19T00:16:57Z
  output: |
    chạy thường chỉ chứng không hỏng thêm: bản cũ cũng 0 đỏ trên 480 lần ở b2e1da01d

- eval: E7
  run_id: minted-siet-bai-kiem-hai-phan-tu-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh
  verified_at: 2026-12-19T00:16:57Z
  output: |
    đạt: diff giữ mọi điều các bài đang kiểm

- eval: E8
  run_id: minted-siet-bai-kiem-hai-phan-tu-E8-r2
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-19T00:16:57Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-siet-bai-kiem-hai-phan-tu-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-19T00:16:57Z

- cmd: npm run build
  run_id: minted-siet-bai-kiem-hai-phan-tu-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-19T00:16:57Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Ghi chú: E1 đến E7 là eval mới nên không có baseline đo được; E8 red trên baseline (có phân biệt).

### Baseline khong do

- bash _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh E1: bo qua baseline: tep _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh E2: bo qua baseline: tep _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh E3: bo qua baseline: tep _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh E4: bo qua baseline: tep _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh E5: bo qua baseline: tep _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh E6: bo qua baseline: tep _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh E7: bo qua baseline: tep _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: lịch sử round đầu nằm trong run-log và review-findings của round đó; không chép lại ở đây.
Round 2: E1 đến E8 và hai lệnh suite đều đạt; không eval nào đỏ.
