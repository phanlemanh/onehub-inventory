---
schema_version: 2
feature_slug: khoi-an-giu-toi-het-ca
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 9c80596a025bbe13928905ab83cc865fa53ddec6
human_signoff: Manh Phan 2027-01-02
---

# Evidence Report: khoi-an-giu-toi-het-ca

Ở lượt 2, bốn phép đo riêng của hàng này (E1 tới E4) đều đạt, và cả ba lệnh hồi quy `make check`, `npm run build`, `DATABASE_URL= make e2e` đều đạt. Lượt 1 bị REJECT vì một ca đỏ trong lệnh bộ kiểm trình duyệt. Lượt này lệnh ấy đạt.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-khoi-an-giu-toi-het-ca-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoi-an-giu-toi-het-ca/rang/chay.sh
  verified_at: 2027-01-01T15:26:56Z
  output: |
    E1: every run went as it had to

- eval: E2
  run_id: minted-khoi-an-giu-toi-het-ca-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoi-an-giu-toi-het-ca/rang/chay.sh
  verified_at: 2027-01-01T15:26:56Z
  output: |
    E2: every run went as it had to

- eval: E3
  run_id: minted-khoi-an-giu-toi-het-ca-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoi-an-giu-toi-het-ca/rang/chay.sh
  verified_at: 2027-01-01T15:26:56Z
  output: |
    E3: the pin goes red at a wait of 10000 ms

- eval: E4
  run_id: minted-khoi-an-giu-toi-het-ca-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoi-an-giu-toi-het-ca/rang/chay.sh
  verified_at: 2027-01-01T15:26:56Z
  output: |
    E4: 3 files, every line as written down, none looser, none touched since; five other changes are each named

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-khoi-an-giu-toi-het-ca-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2027-01-01T15:26:56Z

- cmd: npm run build
  run_id: minted-khoi-an-giu-toi-het-ca-SUITE-build-r2
  exit_code: 0
  verified_at: 2027-01-01T15:26:56Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-khoi-an-giu-toi-het-ca-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2027-01-01T15:26:56Z

## Known limits

## Ngoài hợp đồng

- Phép đo phạm vi (E4) không nhận ra nếu sau này thời gian chờ của phép kiểm bị nới, dù phép tự thử của nó làm như có canh. Ba mục mức thấp trong `review-findings.md` cùng nói về chỗ này.
- Phép đo phạm vi (E4) có thể báo đỏ oan khi một việc làm sau chỉ sửa bài kiểm không liên quan. Một mục mức thấp.

## Analyst

carried tu round 1 — baseline khong do lai round nay

none — không eval nào đo được là xanh ở cả hai phía. Baseline của cả bốn eval không đo, nên cũng không khẳng định được bằng phép A/B rằng các eval ấy đỏ trên mã cũ.

### Baseline khong do

- E1, E2, E3, E4: tệp `_acceptance/khoi-an-giu-toi-het-ca/rang/chay.sh` chưa có ở merge-base `f9d60217fe989fd04d02d9db339f6ea5792d7c5f` (ghi ở round 1). Đây là eval mới, chạy trên mã cũ không phân biệt được gì.

## Variance

none — không eval nào có nhiều lượt chạy cho kết quả lẫn lộn.

## Iterations

Round 1: E1, E2, E3, E4 đạt; lệnh suite `DATABASE_URL= make e2e` không đạt ở một ca (`ket-ban.spec.ts`, `axe, light (2/3)`, khổ 360, quá hạn chờ 5000 ms). REJECT.

Round 2: E1, E2, E3, E4 đạt; `make check`, `npm run build`, `DATABASE_URL= make e2e` đều đạt. PASS.

### Re-pin lần 1 — 2027-01-02, do nen co PR 491 va ca room again: bo kiem man doi sau luot cham
run_id: repin-20270101T233225Z-14312
sha: f9cef01ef5f9c4931a043da49d2a9e0182744866 · suites: 3 lệnh exit 0 · evals: 4/4 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (vùng bị chạm: tools/e2e_templates/e2e-templates.test.ts), E2 (vùng bị chạm: tools/e2e_templates/e2e-templates.test.ts), E3 (vùng bị chạm: tools/e2e_templates/e2e-templates.test.ts), E4 (vùng bị chạm: tools/e2e_templates/e2e-templates.test.ts)

### Re-pin lần 2 — 2027-01-02, do nen co PR 500: bo kiem man doi sau luot cham
run_id: repin-20270102T111342Z-58903
sha: 9c80596a025bbe13928905ab83cc865fa53ddec6 · suites: 3 lệnh exit 0 · evals: 4/4 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (vùng bị chạm: tools/e2e_templates/e2e-templates.test.ts), E2 (vùng bị chạm: tools/e2e_templates/e2e-templates.test.ts), E3 (vùng bị chạm: tools/e2e_templates/e2e-templates.test.ts), E4 (vùng bị chạm: tools/e2e_templates/e2e-templates.test.ts)
