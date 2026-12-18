---
schema_version: 2
feature_slug: ghi-cuoc-goi-hien-ngay
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 1d757a78f8295ab7712d00bc585bbdcf37cb6bf8
human_signoff:
---

# Evidence Report: ghi-cuoc-goi-hien-ngay

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E1U | AC-1 | ui-check | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E5 | AC-2 | test | PASS |
| E4 | AC-1 | script | PASS |
| E1K | AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-ghi-cuoc-goi-hien-ngay-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-hien-ngay/rang/chay.sh
  verified_at: 2026-12-18T04:54:33Z
  output: |
    8 passed (50.6s)
    __EXIT=0

- eval: E2
  run_id: minted-ghi-cuoc-goi-hien-ngay-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-hien-ngay/rang/chay.sh
  verified_at: 2026-12-18T04:54:33Z
  output: |
    8 passed (50.6s)
    __EXIT=0

- eval: E3
  run_id: minted-ghi-cuoc-goi-hien-ngay-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-hien-ngay/rang/chay.sh
  verified_at: 2026-12-18T04:54:33Z
  output: |
    8 passed (50.6s)
    __EXIT=0

- eval: E5
  run_id: minted-ghi-cuoc-goi-hien-ngay-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-hien-ngay/rang/chay.sh
  verified_at: 2026-12-18T04:54:33Z
  output: |
    __EXIT=0

- eval: E4
  run_id: minted-ghi-cuoc-goi-hien-ngay-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi-hien-ngay/rang/chay.sh
  verified_at: 2026-12-18T04:54:33Z
  output: |
    hai-chieu: đạt
    __EXIT=0

- eval: E1K
  run_id: minted-ghi-cuoc-goi-hien-ngay-E1K-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-18T04:54:33Z
  output: |
    __EXIT=0

- eval: E1U
  run_id: 20261218045433
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-18T04:54:33Z
  screenshot: evidence/E1U-step1.png
  observed: |
    Đã mở và đọc cả 4 khung. step1 (1440, trước khi bấm): ngăn hồ sơ 1604 · S1.01 có nhãn «Chưa đủ để rao», dải «Sẵn sàng bán» cùng nút «Đưa lên Đang bán»; chân ngăn không có thanh dưới và không có nút gọi. step2 (1440, sau khi lưu, cùng lần mở, không tải lại): nhãn đổi thành «Đang bán», nút «Đưa lên Đang bán» biến mất, ở chân hồ sơ có thanh xanh «Ghi cuộc gọi» (còn thấy mờ dòng thông báo «Đã đưa căn 1604 lên Đang bán» đang tắt). step3 (360, trước khi bấm): hồ sơ 1604 phủ toàn màn, nhãn «Chưa đủ để rao», có «Sẵn sàng bán» và «Đưa lên Đang bán», không có thanh dưới và không có nút gọi. step4 (360, sau khi lưu): nhãn «Đang bán», thông báo «Đã đưa căn 1604 lên Đang bán» hiện, thanh dưới có nút xanh «Ghi cuộc gọi». Khớp Expected ở cả hai khổ.
  network_observed: clean

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ghi-cuoc-goi-hien-ngay-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-18T04:54:33Z

- cmd: npm run build
  run_id: minted-ghi-cuoc-goi-hien-ngay-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-18T04:54:33Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ghi-cuoc-goi-hien-ngay-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-18T04:54:33Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả HEAD lẫn baseline, chứng minh bộ đo chứ không phải tính năng):

- E1K: lệnh `R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .` xanh cả hai phía. Đây là lưới hồi quy khuôn thiết kế, có chủ ý giữ nguyên.

Baseline không đo:

- bash _acceptance/ghi-cuoc-goi-hien-ngay/rang/chay.sh e2e-db: bo qua baseline: tep _acceptance/ghi-cuoc-goi-hien-ngay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b131ec88895de2fc7fa228f7ad22780aec0f23bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi-hien-ngay/rang/chay.sh man: bo qua baseline: tep _acceptance/ghi-cuoc-goi-hien-ngay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b131ec88895de2fc7fa228f7ad22780aec0f23bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi-hien-ngay/rang/chay.sh hai-chieu: bo qua baseline: tep _acceptance/ghi-cuoc-goi-hien-ngay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b131ec88895de2fc7fa228f7ad22780aec0f23bd — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1, E1U, E2, E3, E4, E5, E1K đều đạt; các lệnh suite xanh. Không có eval đỏ.
