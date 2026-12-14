---
schema_version: 2
feature_slug: cach-ly-don-nhan-dai
verdict: BLOCKED
failed_evals: []
reason: "bash _acceptance/cach-ly-don-nhan-dai/rang/chay.sh E3 — vuot thoi luong khai (long_running); lenh cho tra __QUA_HAN, chua co dong __EXIT=. Chay lai E3 voi timeout cong cu dai hon; day khong phai loi code."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: c2f08fc422667895a624dd3a02e56c19dd868725
human_signoff:
---

# Evidence Report: cach-ly-don-nhan-dai

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | BLOCKED |
| E4 | AC-4 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-cach-ly-don-nhan-dai-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-don-nhan-dai/rang/chay.sh
  verified_at: 2026-12-14T17:18:39Z
  output: |
    chay.sh E1: đạt

- eval: E2
  run_id: r3-l2-1-20261214171839
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-don-nhan-dai/rang/chay.sh
  verified_at: 2026-12-14T17:18:39Z
  output: |
    chay.sh E2: đạt

- eval: E3
  run_id: minted-cach-ly-don-nhan-dai-E3-r3
  baseline: n-a
  verifier: _acceptance/cach-ly-don-nhan-dai/rang/chay.sh
  output: |
    chay.sh: chờ khoá .acceptance-runs/cach-ly-don-nhan-dai/khoa
    chay.sh: chờ khoá .acceptance-runs/cach-ly-don-nhan-dai/khoa
    Lệnh bị cắt khi vượt thời lượng khai (long_running): trả __QUA_HAN, không có dòng __EXIT=. Chưa đo được E3.

- eval: E4
  run_id: r3-l4-1-20261214171839
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-don-nhan-dai/rang/chay.sh
  verified_at: 2026-12-14T17:18:39Z
  output: |
    chay.sh E4: đạt

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-cach-ly-don-nhan-dai-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-14T17:18:39Z

- cmd: npm run build
  run_id: minted-cach-ly-don-nhan-dai-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-14T17:18:39Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-cach-ly-don-nhan-dai-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-14T17:18:39Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được đo trên baseline nên chưa thể kết luận eval nào không-phân-biệt; không có eval nào green trên cả hai phía.

Baseline khong do:
- bash _acceptance/cach-ly-don-nhan-dai/rang/chay.sh E1: bo qua baseline: tep _acceptance/cach-ly-don-nhan-dai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a05e630c27610d70ac57b55d273f9c75729d4ee1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-don-nhan-dai/rang/chay.sh E2: bo qua baseline: tep _acceptance/cach-ly-don-nhan-dai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a05e630c27610d70ac57b55d273f9c75729d4ee1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-don-nhan-dai/rang/chay.sh E3: bo qua baseline: tep _acceptance/cach-ly-don-nhan-dai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a05e630c27610d70ac57b55d273f9c75729d4ee1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-don-nhan-dai/rang/chay.sh E4: bo qua baseline: tep _acceptance/cach-ly-don-nhan-dai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a05e630c27610d70ac57b55d273f9c75729d4ee1 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 3: E3 vượt thời lượng khai (long_running), lệnh chờ khoá rồi bị cắt trước khi in kết quả — BLOCKED, không phải lỗi mã; cần chạy lại E3 với timeout công cụ dài hơn. E1, E2, E4 và ba lệnh suite đạt. Lịch sử các round trước: xem git log của nhánh.
