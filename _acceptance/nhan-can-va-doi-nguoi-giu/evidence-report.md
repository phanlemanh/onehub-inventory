---
schema_version: 2
feature_slug: nhan-can-va-doi-nguoi-giu
verdict: REJECT
failed_evals: [E15]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: ce143be01b0172751730c309ba0e182c9acbd9d4
human_signoff:
---

# Evidence Report: nhan-can-va-doi-nguoi-giu

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

bo test khong chay: eval do E15 (make check, npm run build). Hai lenh suite nay khong chay o round 6 nen khong co khoi SUITE va khong co run_id.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-2 | script | PASS |
| E4 | AC-2 | script | PASS |
| E5 | AC-3 | script | PASS |
| E6 | AC-3 | script | PASS |
| E7 | AC-4 | script | PASS |
| E8 | AC-5 | script | PASS |
| E9 | AC-5 | script | PASS |
| E10 | AC-6 | script | PASS |
| E11 | AC-1 | script | PASS |
| E12 | AC-5 | script | PASS |
| E13 | AC-5 | script | PASS |
| E14 | AC-1 | script | PASS |
| E15 | AC-5 | script | FAIL |
| E16 | AC-1 | ui-check | PASS |
| E17 | AC-3 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nhan-can-va-doi-nguoi-giu-E1-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T01:12:05Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E2
  run_id: r6-l2-1-20261221011205
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T01:12:05Z
  output: |
    dem-ca: 1 ca trình duyệt đạt, 4 lượt theo khổ

- eval: E3
  run_id: minted-nhan-can-va-doi-nguoi-giu-E3-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T01:12:05Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E4
  run_id: minted-nhan-can-va-doi-nguoi-giu-E4-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T01:12:05Z
  output: |
    dem-ca: 1 ca trình duyệt đạt, 4 lượt theo khổ

- eval: E5
  run_id: minted-nhan-can-va-doi-nguoi-giu-E5-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T01:12:05Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E6
  run_id: r6-l6-1-20261221011205
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T01:12:05Z
  output: |
    dem-ca: doi-nguoi-giu-tu-choi chỉ đo ở khổ 1440, 360 (khai trong chay.sh)

- eval: E7
  run_id: minted-nhan-can-va-doi-nguoi-giu-E7-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T01:12:05Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu.db.test.ts

- eval: E8
  run_id: minted-nhan-can-va-doi-nguoi-giu-E8-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T01:12:05Z
  output: |
    dem-ca: 2 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E9
  run_id: minted-nhan-can-va-doi-nguoi-giu-E9-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T01:12:05Z
  output: |
    dem-ca: nut-theo-vai chỉ đo ở khổ 1440, 360 (khai trong chay.sh)

- eval: E10
  run_id: minted-nhan-can-va-doi-nguoi-giu-E10-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T01:12:05Z
  output: |
    dem-ca: 1 ca trình duyệt đạt, 4 lượt theo khổ

- eval: E11
  run_id: minted-nhan-can-va-doi-nguoi-giu-E11-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T01:12:05Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E12
  run_id: minted-nhan-can-va-doi-nguoi-giu-E12-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T01:12:05Z
  output: |
    dem-ca: 4 ca đạt ở tests/product-invariants.test.ts

- eval: E13
  run_id: minted-nhan-can-va-doi-nguoi-giu-E13-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T01:12:05Z
  output: |
    dem-ca: 7 ca đạt ở tests/db/khoa-ban-giao-pha.db.test.ts

- eval: E14
  run_id: minted-nhan-can-va-doi-nguoi-giu-E14-r6
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-21T01:12:05Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

- eval: E15
  run_id: minted-nhan-can-va-doi-nguoi-giu-E15-r6
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T01:12:05Z
  cmd: GOC_18D=4383634d2 E15_CHIA=2 E15_TRONG_SO=3:2 bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E15
  output: |
    gop-manh: ngoài danh sách: 360, 414 và 1024 › vp13.spec.ts › vp13 › ô tệp (dòng 285)
    gop-manh: ngoài danh sách: 360, 414 và 1024 › vp13.spec.ts › vp13 › hộp mời (dòng 342)
    gop-manh: ngoài danh sách: 360, 414 và 1024 › vp13.spec.ts › vp13 › vùng thông báo (dòng 370)
    gop-manh: ngoài danh sách: 360, 414 và 1024 › vp13.spec.ts › vp13 › cột thứ hai (dòng 392)
    gop-manh: ngoài danh sách: 360, 414 và 1024 › vp13.spec.ts › vp13 › không tìm thấy (dòng 415)
    các đối chứng dương và âm của bước soát: đỏ đúng
    lượt thật từ 4383634d2: xanh
    ghi chú: src/modules/identity/permission-table.test.ts nằm ngoài tests/**, bước soát này không đọc nó.

- eval: E16
  run_id: 20261221011205
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-21T01:12:05Z
  screenshot: evidence/E16-1440-1-truoc-light.png
  observed: |
    Đã mở các khung bằng Read. Trước khi nhận, đáy hồ sơ có đúng một nút chính «Nhận căn» đầy chiều ngang trong khe đáy; sau khi nhận có thông báo «Đã nhận căn S1.01-1603.» và nút đáy thành «Ghi cuộc gọi» cùng vị trí, cùng khuôn.
    Hộp «Đổi người giữ S1.02-0801» ở 1440 và 360, sáng và tối: ô Đầu chủ đọc «[Tên] P (đang giữ)», nút «Đổi người giữ» và «Thôi» không bị che; danh sách có «Chưa ai giữ» ở cuối. Ở 360 hộp là thẻ nổi giữa màn hình, không phải ngăn kéo đáy như design.md dòng 187 nói; kỳ vọng chỉ đòi đọc được và không bị che nên vẫn khớp.
  network_observed: n-a (driver)

- eval: E17
  run_id: minted-nhan-can-va-doi-nguoi-giu-E17-r6
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-21T01:12:05Z
  output: |
    6 tệp giao diện ngoài bản đồ

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh cả trên HEAD lẫn baseline):
- E17: pass cả trên baseline lẫn trên code mới; chứng minh bước chấm khuôn chứ chưa chứng minh tính năng. Viết lại để khẳng định hành vi mới hoặc xác nhận đây là regression-guard có chủ ý.

Baseline khong do
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E1: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E2: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E3: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E4: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E5: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E6: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E7: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E8: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E9: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E10: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E11: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E12: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E13: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- GOC_18D=4383634d2 E15_CHIA=2 E15_TRONG_SO=3:2 bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E15: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 6: E15 failed — bước soát gop-manh báo 15 ca của vp13.spec.ts (5 ca × khổ 360, 414, 1024) nằm ngoài danh sách chia phần của E15; các đối chứng dương và âm đều đỏ đúng, lượt thật từ 4383634d2 xanh. Returned to implementation. Lịch sử các round trước nằm trong run-log.jsonl.
