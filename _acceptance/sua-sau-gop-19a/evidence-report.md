---
schema_version: 2
feature_slug: sua-sau-gop-19a
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 84a46ed3ee16dae32b580c4c9942c816c56762a5
human_signoff:
---

# Evidence Report: sua-sau-gop-19a

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-5 | judgment | UNCERTAIN |
| E7 | AC-6 | script | PASS |
| E8 | AC-4 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-sua-sau-gop-19a-E1-r1
  exit_code: 0
  baseline: red
  verifier: không có nguồn
  verified_at: 2026-12-10T05:27:17Z
  output: |
    DB_LANE=${DB_LANE:-i} DB_PORT=${DB_PORT:-5592} npx vitest run -c vitest.db.config.ts tests/db/chu-khong-sieu-cap.db.test.ts --reporter=verbose
    bốn ca xanh, kể cả «đủ migration: vai chủ không siêu cấp áp hết»

- eval: E2
  run_id: minted-sua-sau-gop-19a-E2-r1
  exit_code: 0
  baseline: red
  verifier: không có nguồn
  verified_at: 2026-12-10T05:27:17Z
  output: |
    DB_LANE=${DB_LANE:-i} DB_PORT=${DB_PORT:-5592} npx playwright test -c playwright.db.config.ts tests/e2e-db/mot-cho-cai-dat.spec.ts
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-sua-sau-gop-19a-E3-r1
  exit_code: 0
  baseline: red
  verifier: không có nguồn
  verified_at: 2026-12-10T05:27:17Z
  output: |
    DB_LANE=${DB_LANE:-i} DB_PORT=${DB_PORT:-5592} npx vitest run -c vitest.db.config.ts tests/db/dang-nhap.db.test.ts tests/db/moi-nguoi.db.test.ts --reporter=verbose
    các ca vai-ham-danh-tinh-hep, vai-ham-doc-them, vai-api-khong-ghi-thang ra đúng kỳ vọng

- eval: E4
  run_id: 48468691262
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-sau-gop-19a/rang/ci-o-db.sh
  verified_at: 2026-12-10T05:27:17Z
  output: |
    ci-o-db: CI passes on 84a46ed3ee16dae32b580c4c9942c816c56762a5

- eval: E5
  run_id: minted-sua-sau-gop-19a-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-10T05:27:17Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E7
  run_id: minted-sua-sau-gop-19a-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-sau-gop-19a/rang/diff-bai.mjs
  verified_at: 2026-12-10T05:27:17Z
  output: |
    diff-bai: tests/db/moi-nguoi.db.test.ts đạt

- eval: E8
  run_id: minted-sua-sau-gop-19a-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-10T05:27:17Z
  output: |
    DATABASE_URL= make e2e
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-sua-sau-gop-19a-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-10T05:27:17Z

### Judgment

- eval: E6
  judged_by: judge panel (domain-correctness, operational-feasibility, spec-alignment) — đề xuất, fresh context
  verdict: UNCERTAIN
  rationale: Trang nêu đủ gốc chung (các ô e2e-db-phan, cach-ly-bai-db bị bỏ qua khi PR #256 còn nháp), ngoại lệ sửa migration kèm lời chủ kho 10/12 «Mở dãy I», và việc chủ kho tự áp bản vá vì móc chặn máy. Ý thứ tư (032 không lên bản chính thức trước bản sửa lỗi chép vai) chỉ khớp một phần: trang nêu bang-quyen-toan-san-360 làm «ví dụ», chưa rõ AC-5 có đòi đích danh hàng ấy hay không.
  votes:
    - domain-correctness: UNCERTAIN — Trang nêu đủ ba ý đầu; ý thứ tư chỉ khớp một phần vì trang cấm 032 lên bản chính thức trước «bản sửa lỗi chép vai», một hàng riêng hoặc gộp vào hàng khác, và chỉ nêu bang-quyen-toan-san-360 làm ví dụ.
    - operational-feasibility: UNCERTAIN — Trang nêu rõ gốc chung, ngoại lệ sửa migration và việc chủ kho tự áp bản vá; điều kiện thứ tự chưa chắc khớp AC-5 nếu AC-5 đòi gọi đích danh hàng bang-quyen-toan-san-360.
    - spec-alignment: PASS — Trang nêu cả bốn ý; chỗ lệch nhẹ là điều kiện gắn với bản sửa lỗi chép vai chứ không nói thẳng «trước hàng bang-quyen-toan-san-360», coi là cách diễn đạt đúng ý của điều kiện.
  required_evidence:
    - Văn bản AC-5 trong `_acceptance/sua-sau-gop-19a/contract.md`, để xem điều kiện thứ tự yêu cầu đích danh hàng `bang-quyen-toan-san-360` hay chỉ cần nêu bản sửa lỗi chép vai.
    - Nếu hợp đồng đòi đích danh hàng: trang `wiki/incidents/2026-12-09-ba-no-sau-gop-19a.md` phải ghi rõ «032 không lên bản chính thức trước hàng bang-quyen-toan-san-360», không dùng chữ «ví dụ». Có câu đó thì verdict đổi thành PASS.
  human_override: Manh Phan 2026-12-10 — Đạt

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do:
- bash _acceptance/sua-sau-gop-19a/rang/ci-o-db.sh: bo qua baseline: tep _acceptance/sua-sau-gop-19a/rang/ci-o-db.sh co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/sua-sau-gop-19a/rang/diff-bai.mjs: bo qua baseline: tep _acceptance/sua-sau-gop-19a/rang/diff-bai.mjs co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi
- DATABASE_URL= make e2e: baseline vuot tran 69 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval máy đạt; E6 (judgment) còn UNCERTAIN chờ người quyết ở Cổng 2 — verdict PENDING-JUDGMENT.
