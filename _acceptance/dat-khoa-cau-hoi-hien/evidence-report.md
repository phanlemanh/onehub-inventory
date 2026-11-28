---
schema_version: 2
feature_slug: dat-khoa-cau-hoi-hien
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 290aa90877e176295ed9cf92cf6f5f51a692b6c3
human_signoff: Manh Phan 2026-11-29
---

# Evidence Report: dat-khoa-cau-hoi-hien

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E1t | AC-1 | script | PASS |
| E4 | AC-4 | script | PASS (carry-forward round 3) |
| E4b | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E5t | AC-5 | script | PASS |
| E6 | AC-6 | test | PASS |
| E6b | AC-6 | script | PASS |
| E6c | AC-6 | script | PASS |
| E6d | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS (carry-forward round 3) |
| E7t | AC-7 | script | PASS (carry-forward round 3) |

## Evidence

- eval: E1
  run_id: kiem-1795875298935-30590
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-khoa-cau-hoi-hien/rang/kiem.mjs
  verified_at: 2026-11-28T14:14:43Z
  output: |
    kiem: 5/5 ca đạt (/Users/manhphan/dev/onehub-inventory-cham-134/.acceptance-runs/dat-khoa-cau-hoi-hien/kiem-1795875298935-30590)

- eval: E2
  run_id: kiem-1795875298935-30590
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-khoa-cau-hoi-hien/rang/kiem.mjs
  verified_at: 2026-11-28T14:14:43Z
  output: |
    kiem: 5/5 ca đạt (/Users/manhphan/dev/onehub-inventory-cham-134/.acceptance-runs/dat-khoa-cau-hoi-hien/kiem-1795875298935-30590)

- eval: E3
  run_id: kiem-1795875298935-30590
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-khoa-cau-hoi-hien/rang/kiem.mjs
  verified_at: 2026-11-28T14:14:43Z
  output: |
    kiem: 5/5 ca đạt (/Users/manhphan/dev/onehub-inventory-cham-134/.acceptance-runs/dat-khoa-cau-hoi-hien/kiem-1795875298935-30590)

- eval: E4b
  run_id: kiem-1795875298935-30590
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-khoa-cau-hoi-hien/rang/kiem.mjs
  verified_at: 2026-11-28T14:14:43Z
  output: |
    kiem: 5/5 ca đạt (/Users/manhphan/dev/onehub-inventory-cham-134/.acceptance-runs/dat-khoa-cau-hoi-hien/kiem-1795875298935-30590)

- eval: E1t
  run_id: kiem-1795875298489-30464
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-khoa-cau-hoi-hien/rang/kiem.mjs
  verified_at: 2026-11-28T14:14:43Z
  output: |
    tu-kiem: 15/15 ca đúng (/Users/manhphan/dev/onehub-inventory-cham-134/.acceptance-runs/dat-khoa-cau-hoi-hien/kiem-1795875298489-30464)

- eval: E5
  run_id: minted-dat-khoa-cau-hoi-hien-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-khoa-cau-hoi-hien/rang/pham-vi.mjs
  verified_at: 2026-11-28T14:14:43Z
  output: |
    pham-vi ok: 31 tệp so với 81bc090c; ngoài hồ sơ, một dòng nhật ký và hai trang máy vẽ chỉ dat-khoa.mjs và bài kiểm mới; mọi dòng đổi của dat-khoa.mjs nằm trong hàm hỏi (dòng 85–113)

- eval: E5t
  run_id: minted-dat-khoa-cau-hoi-hien-E5t-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-khoa-cau-hoi-hien/rang/pham-vi.mjs
  verified_at: 2026-11-28T14:14:43Z
  output: |
    tu-kiem: 5/5 ca đúng

- eval: E6
  run_id: minted-dat-khoa-cau-hoi-hien-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-khoa-cau-hoi-hien/rang/bai-deploy.sh
  verified_at: 2026-11-28T14:14:43Z
  output: |
    bai-deploy: tools/deploy xanh, có ca dat-khoa-ask

- eval: E6b
  run_id: minted-dat-khoa-cau-hoi-hien-E6b-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-11-28T14:14:43Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E6c
  run_id: minted-dat-khoa-cau-hoi-hien-E6c-r4
  exit_code: 0
  baseline: red
  verifier: config:executors.script.build
  verified_at: 2026-11-28T14:14:43Z
  output: |
    (npm run build xanh; không có dòng tóm tắt nào để chép)

- eval: E6d
  run_id: minted-dat-khoa-cau-hoi-hien-E6d-r4
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-11-28T14:14:43Z
  output: |
    make e2e xanh ở bốn khổ màn (không có dòng tóm tắt nào để chép)

- eval: E4
  run_id: bai-kiem-1795874124038-95336
  exit_code: 0
  verifier: _acceptance/dat-khoa-cau-hoi-hien/rang/bai-kiem.mjs
  verified_at: 2026-11-28T13:55:13Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-dat-khoa-cau-hoi-hien-E7-r3
  exit_code: 0
  verifier: _acceptance/dat-khoa-cau-hoi-hien/rang/ci.mjs
  verified_at: 2026-11-28T13:55:13Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E7t
  run_id: minted-dat-khoa-cau-hoi-hien-E7t-r3
  exit_code: 0
  verifier: _acceptance/dat-khoa-cau-hoi-hien/rang/ci.mjs
  verified_at: 2026-11-28T13:55:13Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Ghi chú: E6c và E6d có baseline red. Các eval còn lại không đo được baseline (xem bên dưới), nên không thể nói chúng phân biệt hay không phân biệt.

### Baseline khong do

- node _acceptance/dat-khoa-cau-hoi-hien/rang/kiem.mjs: bo qua baseline: tep _acceptance/dat-khoa-cau-hoi-hien/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base 81bc090ced2419afe21cc45fe43c98b45bb088e1 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dat-khoa-cau-hoi-hien/rang/kiem.mjs --tu-kiem: bo qua baseline: tep _acceptance/dat-khoa-cau-hoi-hien/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base 81bc090ced2419afe21cc45fe43c98b45bb088e1 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dat-khoa-cau-hoi-hien/rang/pham-vi.mjs: bo qua baseline: tep _acceptance/dat-khoa-cau-hoi-hien/rang/pham-vi.mjs co o cay dang kiem nhung chua co o merge-base 81bc090ced2419afe21cc45fe43c98b45bb088e1 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/dat-khoa-cau-hoi-hien/rang/pham-vi.mjs --tu-kiem: bo qua baseline: tep _acceptance/dat-khoa-cau-hoi-hien/rang/pham-vi.mjs co o cay dang kiem nhung chua co o merge-base 81bc090ced2419afe21cc45fe43c98b45bb088e1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dat-khoa-cau-hoi-hien/rang/bai-deploy.sh: bo qua baseline: tep _acceptance/dat-khoa-cau-hoi-hien/rang/bai-deploy.sh co o cay dang kiem nhung chua co o merge-base 81bc090ced2419afe21cc45fe43c98b45bb088e1 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform

## Iterations

Round 3: E4, E7, E7t chạy và xanh; các eval còn lại của feature đã xanh ở các vòng trước hoặc cùng vòng.
Round 4: toàn bộ eval PASS trên bản 290aa90877e176295ed9cf92cf6f5f51a692b6c3; E4, E7, E7t mang từ round 3 vì delta không chạm paths của chúng.
