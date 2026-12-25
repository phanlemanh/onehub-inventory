---
schema_version: 2
feature_slug: nap-tep-giu-kin-chu-nha
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 2138086ae266bf41920a934f84c4e52b115fc2b5
human_signoff:
---

# Evidence Report: nap-tep-giu-kin-chu-nha

Vòng 2: chín phép đo và ba lệnh suite đều xanh. Bước soát không còn mục nào nằm trong hợp đồng.

Còn tám mục ngoài hợp đồng chờ người quyết, trong đó một mục mức cao: cột thường có chữ «tel» ở giữa, như «Stella · Giá bán» hay «Hotels», bị tự bỏ như cột chủ nhà. Đọc `review-findings.md` trước khi ký.

Hai điều về cách đọc bằng chứng: đoạn đầu ra ghi lại của E4 không có dòng đếm ca, nên E4 ở đây dựa vào kết quả lệnh; `verified_at` là một mốc chung, lấy từ nhật ký lượt chạy sau khi các lệnh máy đã xong.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-7 | test | PASS |
| E9 | AC-8 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-giu-kin-chu-nha-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T00:38:13Z
  output: |
    E1: 11/11 new cases passed

- eval: E2
  run_id: minted-nap-tep-giu-kin-chu-nha-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T00:38:13Z
  output: |
    E2: 3/3 new cases passed

- eval: E3
  run_id: 16061
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T00:38:13Z
  output: |
    E3: 2/2 new cases passed

- eval: E4
  run_id: minted-nap-tep-giu-kin-chu-nha-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T00:38:13Z
  output: |
    stdout | tests/nhap-tep-ghep-cot-dap-an.test.ts > ghep-cot dap-an (E3) > every file against the answer key: ≥ 95% right, 0 decided wrong, questions within each file's ConnectionError

- eval: E5
  run_id: E5-16219
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T00:38:13Z
  output: |
    E5: 4/4 new cases passed

- eval: E6
  run_id: minted-nap-tep-giu-kin-chu-nha-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T00:38:13Z
  output: |
    E6: 3/3 new cases passed

- eval: E7
  run_id: minted-nap-tep-giu-kin-chu-nha-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T00:38:13Z
  output: |
    E7: 2/2 new cases passed

- eval: E8
  run_id: 15868
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T00:38:13Z
  output: |
    E8: 5/5 new cases passed

- eval: E9
  run_id: minted-nap-tep-giu-kin-chu-nha-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T00:38:13Z
  output: |
    E9: 8/8 earlier cases passed in tests/nap-tep-ai-ro-ri.test.ts

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-giu-kin-chu-nha-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-25T00:38:13Z

- cmd: npm run build
  run_id: minted-nap-tep-giu-kin-chu-nha-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-25T00:38:13Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-giu-kin-chu-nha-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-25T00:38:13Z

## Known limits

Các giới hạn đã khai của hàng nằm ở `_acceptance/nap-tep-giu-kin-chu-nha/gioi-han.md`.

## Ngoài hợp đồng

Có 8 mục ngoài hợp đồng chờ người quyết ở Gate 2 (1 mức cao, 4 mức vừa, 3 mức thấp), ghi ở `review-findings.md`.

## Analyst

none — không có eval nào được ghi nhận xanh trên cả HEAD lẫn baseline. Baseline không đo được ở cả chín eval, nên vòng này cũng chưa chứng minh được eval nào đỏ trên code cũ.

### Baseline khong do

- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 910d3a40cf15f9d696710beed6480fefa2547e52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 910d3a40cf15f9d696710beed6480fefa2547e52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 910d3a40cf15f9d696710beed6480fefa2547e52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 910d3a40cf15f9d696710beed6480fefa2547e52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 910d3a40cf15f9d696710beed6480fefa2547e52 — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E6: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 910d3a40cf15f9d696710beed6480fefa2547e52 — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E7: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 910d3a40cf15f9d696710beed6480fefa2547e52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E8: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 910d3a40cf15f9d696710beed6480fefa2547e52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E9: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 910d3a40cf15f9d696710beed6480fefa2547e52 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần.

## Iterations

Round 1: chín eval và ba lệnh suite đều xanh; REJECT vì một lỗi mức cao trong hợp đồng (AC-1) do bước soát tìm ra — tiêu đề chủ nhà viết dính với chữ mở đầu bằng nguyên âm hay chữ không phải âm tiết Việt không bị bỏ. Returned to implementation.

Round 2: chín eval và ba lệnh suite đều xanh, bước soát không còn mục trong hợp đồng; PASS. Giữa hai vòng, lời của AC-1 được ghi lại theo câu trả lời của chủ kho (ngoại lệ là bảng «Tên trùng chữ» trong hợp đồng).
