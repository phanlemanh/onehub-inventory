---
schema_version: 2
feature_slug: english-query-words-12b
verdict: BLOCKED
failed_evals: []
reason: "Lệnh DATABASE_URL= make e2e bị chuyển sang nền sau 600 giây (task borpv9vav, bắt đầu lúc khoảng 15:02, lúc 15:12 vẫn chưa có dòng kết thúc). Chưa có kết quả để xác nhận; chưa chạy lại. Cách xử lý: chạy lại với thời hạn công cụ dài hơn, không phải sửa mã."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: b8abb942425dd7707e3456cd35eaa90d2b10b694
human_signoff:
---

# Evidence Report: english-query-words-12b

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-english-query-words-12b-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/english-query-words-12b/rang/chay.sh
  verified_at: 2026-12-09T07:58:23Z
  output: |
    quet: 9 tu x 11 ngu canh x 5 vung · cham: 0 · giu: 14

- eval: E2
  run_id: minted-english-query-words-12b-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/english-query-words-12b/rang/chay.sh
  verified_at: 2026-12-09T07:58:23Z
  output: |
    (không có dòng tóm tắt; lệnh thoát sạch)

- eval: E3
  run_id: minted-english-query-words-12b-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/english-query-words-12b/rang/chay.sh
  verified_at: 2026-12-09T07:58:23Z
  output: |
    doc-tach-khoa: 548 tep · cham: 0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-english-query-words-12b-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-09T07:58:23Z

- cmd: npm run build
  run_id: minted-english-query-words-12b-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-09T07:58:23Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-english-query-words-12b-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 1
  verified_at: 2026-12-09T07:58:23Z
  note: chưa có kết quả thật. Lệnh bị chuyển sang nền sau 600 giây (task borpv9vav), tệp đầu ra còn rỗng, chưa chạy lại. Đây là BLOCKED, không phải lỗi mã.

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Không có eval nào được liệt kê là không-phân-biệt. Trường baseline của từng eval ghi n-a vì round này không đo lại.

## Variance

none — mọi eval chạy một lần, xác định, và đều đồng nhất.

## Iterations

Round 1: E1, E2, E3 đạt. Lệnh suite make e2e chưa có kết quả vì bị chuyển sang nền sau 600 giây. Verdict BLOCKED, cần chạy lại với thời hạn dài hơn.
