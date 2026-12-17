---
schema_version: 2
feature_slug: gan-can-tra-mot-tin
verdict: BLOCKED
failed_evals: ["E4"]
reason: |
  E1: Lenh chay xong voi __EXIT=1, nhung khong phai do bai kiem tra sai: moi test trong tests/db/gan-can-tra-mot-tin.db.test.ts (11/11) deu loi connect ECONNREFUSED 127.0.0.1:5583. Dich vu Postgres local cho lane nay (cong 5583) chua chay, nen khong the chay kiem tra DB. Can chay make db-up (DB_LANE/DB_PORT dung lane) roi chay lai. Khong sua code, khong doi branch.
  E2: Lệnh pinned chạy tới chay.sh E2 nhưng dừng ngay với exit 2: container Postgres onehub-inventory-db-a (lane a) không chạy, script yêu cầu chạy make db-up DB_LANE=a trước. Đây là service/DB local chưa được khởi động, không phải lỗi của bài kiểm; không chạy lại nhiều lần và không tự khởi động DB vì nằm ngoài bước được giao. Lệnh không bị công cụ giết (không timeout, không chuyển nền).
  E3: Lenh chay xong (khong bi cong cu giet), exit 1, nhung cac test DB khong chay duoc vi Postgres local chua chay: ECONNREFUSED 127.0.0.1:5583. Ket qua 81 failed, 3 passed, 76 skipped la do DB khong len, khong phai bang chung PASS/FAIL cua code. Can chay DB lane (make db-up voi DB_LANE/DB_PORT dung) roi chay lai E3.
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 9caf7b20f74fa68edefb5d02c63f7db5c20b050e
human_signoff:
---

# Evidence Report: gan-can-tra-mot-tin

bo test khong chay: eval do E4 (make check, npm run build)

Lenh fail khong gan eval: khong co (lenh fail duy nhat, `bash _acceptance/gan-can-tra-mot-tin/rang/chay.sh E4`, gan eval E4).

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | BLOCKED |
| E2 | AC-3 | script | BLOCKED |
| E3 | AC-3 | script | BLOCKED |
| E4 | AC-5 | script | FAIL |
| E5 | AC-5 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-gan-can-tra-mot-tin-E1-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/gan-can-tra-mot-tin/rang/chay.sh
  verified_at: 2026-12-17T22:54:47Z
  output: |
    Error: connect ECONNREFUSED 127.0.0.1:5583
    Serialized Error: { errno: -61, code: 'ECONNREFUSED', syscall: 'connect', address: '127.0.0.1', port: 5583 }
     Test Files  1 failed (1)
          Tests  11 failed (11)
     Duration  116ms (import 58%, transform 19%, tests 18%, worker 5%)
    BLOCKED: Postgres cong 5583 chua chay, khong phai loi cua bai kiem

- eval: E2
  run_id: minted-gan-can-tra-mot-tin-E2-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/gan-can-tra-mot-tin/rang/chay.sh
  verified_at: 2026-12-17T22:54:47Z
  output: |
    container onehub-inventory-db-a không chạy — make db-up DB_LANE=a
    BLOCKED: script dừng ngay vì container DB của lane a chưa chạy

- eval: E3
  run_id: minted-gan-can-tra-mot-tin-E3-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/gan-can-tra-mot-tin/rang/chay.sh
  verified_at: 2026-12-17T22:54:47Z
  output: |
    Error: connect ECONNREFUSED 127.0.0.1:5583
    Serialized Error: { errno: -61, code: 'ECONNREFUSED', syscall: 'connect', address: '127.0.0.1', port: 5583 }
     Test Files  5 failed (5)
          Tests  81 failed | 3 passed | 76 skipped (160)
     Duration  1.29s (import 72%, transform 21%, tests 6%, worker 1%)
    BLOCKED: 81 ca do loi ket noi DB, khong phai bang chung cua code

- eval: E4
  run_id: minted-gan-can-tra-mot-tin-E4-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/gan-can-tra-mot-tin/rang/chay.sh
  verified_at: 2026-12-17T22:54:47Z
  output: |
    Error: connect ECONNREFUSED 127.0.0.1:5583
    Error: connect ECONNREFUSED 127.0.0.1:5583

    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-gan-can-tra-mot-tin-E5-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-17T22:54:47Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do:
- bash _acceptance/gan-can-tra-mot-tin/rang/chay.sh E1: bo qua baseline: tep _acceptance/gan-can-tra-mot-tin/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gan-can-tra-mot-tin/rang/chay.sh E2: bo qua baseline: tep _acceptance/gan-can-tra-mot-tin/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gan-can-tra-mot-tin/rang/chay.sh E3: bo qua baseline: tep _acceptance/gan-can-tra-mot-tin/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gan-can-tra-mot-tin/rang/chay.sh E4: bo qua baseline: tep _acceptance/gan-can-tra-mot-tin/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1, E2, E3 khong chay duoc (Postgres local cua lane chua len, can make db-up roi chay lai); E4 khong dat (cung loi ket noi DB, ECONNREFUSED cong 5583); E5 xanh. Verdict BLOCKED, bo test make check va npm run build khong chay vi eval do E4. Returned to implementation / ha tang.
