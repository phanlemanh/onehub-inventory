---
schema_version: 2
feature_slug: ghep-cot-noi-ro-ly-do-chan
verdict: REJECT
failed_evals: ["E7"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: a0a8e7aac7546a4bc202f95486e26325f424e67e
human_signoff:
---

# Evidence Report: ghep-cot-noi-ro-ly-do-chan

Round 1. E7 (kiểm giao diện) trượt, và lệnh suite `make check` đỏ nhưng không gắn eval nào. Đã đọc từng khung ảnh E7 đã lưu.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-2 | test | PASS |
| E2 | AC-3 | test | PASS |
| E3 | AC-1 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-7 | test | PASS |
| E6 | AC-8 | test | PASS |
| E7 | AC-3 | ui-check | FAIL |
| E8 | AC-3 | script | PASS |
| E9 | AC-3 | script | PASS |
| E10 | AC-2 | script | PASS |
| E11 | AC-8 | script | PASS |
| E12 | AC-5 | script | PASS |
| E13 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T10:28:31Z
  output: |
    __EXIT=0

- eval: E2
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T10:28:31Z
  output: |
    __EXIT=0

- eval: E3
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T10:28:31Z
  output: |
    __EXIT=0

- eval: E4
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T10:28:31Z
  output: |
    7 passed (29.6s)
    __EXIT=0

- eval: E5
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T10:28:31Z
  output: |
    __EXIT=0

- eval: E6
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T10:28:31Z
  output: |
    __EXIT=0

- eval: E7
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E7-r1
  exit_code: 1
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-13T10:28:31Z
  screenshot: evidence/E7-step1.png
  observed: |
    Step 1 (sáng, 1440): «Giá chào» ghép vào «Giá gốc»; một dòng vàng «Lưu ý» «Cần người»; «Còn 1 câu» khớp một dòng vàng; nhóm giữ mở 3 cột, chỉ hai cột tên khác có «lưu tên «…»». Step 2 (tối, 1024): cùng nội dung, đọc rõ, không cắt chữ.
    Steps 3, 4, 5 (đủ 20 và giữ tên khác, sáng và tối): dòng «Chặn» đọc trọn tên cột, ví dụ, dấu, lý do khớp ca, nút. Nhưng mỗi khung có «Còn 1 câu» mà không dòng nào vàng; nền dòng Chặn trắng (255,255,255) ở sáng, (23,23,23) ở tối, cùng nền dòng kế bên.
    Step 6 (Xem trước): câu báo đỏ nêu tên «Giá chào», nút «Áp 0 dòng · 6 ô giữ chữ gốc»; không chữ đè, không thanh cuộn ngang.
  network_observed: n-a (driver)

- eval: E8
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E8-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-13T10:28:31Z
  output: |
    2 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E9
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E9-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-13T10:28:31Z
  output: |
    __EXIT=0

- eval: E10
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T10:28:31Z
  output: |
    Chạy chung lệnh với E3.
    __EXIT=0

- eval: E11
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T10:28:31Z
  output: |
    Chạy chung lệnh với E3.
    __EXIT=0

- eval: E12
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T10:28:31Z
  output: |
    Chạy chung lệnh với E4: 7 passed (29.6s)
    __EXIT=0

- eval: E13
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh
  verified_at: 2026-12-13T10:28:31Z
  output: |
    pha-thu: 9/9
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-SUITE-make_check-r1
  exit_code: 2
  verified_at: 2026-12-13T10:28:31Z
  note: lệnh đỏ, không gắn eval nào. Trong bước make test, 4 tệp bài và 8 bài trượt, trong đó có tools/proof_gate/proof-gate.test.ts (lưới chứng minh báo 12 lỗi trên chính kho, mẫu tệp chứng minh: tools/proof_gate/khuon-chung-minh.md). 4922 bài khác qua.

- cmd: npm run build
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-13T10:28:31Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ghep-cot-noi-ro-ly-do-chan-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-13T10:28:31Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên bản hiện tại lẫn bản gốc): E8 và E9. Cả hai là lưới bắt buộc của kho cho mọi vòng chạm giao diện, nên giữ như bài hồi quy có chủ ý, không phải bằng chứng riêng cho tính năng.

Baseline không đo:
- bash _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh E1: bo qua baseline: tep _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72d79872c2599143c76734e45cd6a7b386f008b2 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh E2: bo qua baseline: tep _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72d79872c2599143c76734e45cd6a7b386f008b2 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh E3: bo qua baseline: tep _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72d79872c2599143c76734e45cd6a7b386f008b2 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh E4: bo qua baseline: tep _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72d79872c2599143c76734e45cd6a7b386f008b2 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh E5: bo qua baseline: tep _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72d79872c2599143c76734e45cd6a7b386f008b2 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh E6: bo qua baseline: tep _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72d79872c2599143c76734e45cd6a7b386f008b2 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh pha-thu: bo qua baseline: tep _acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72d79872c2599143c76734e45cd6a7b386f008b2 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E7 trượt — ở các khung dòng «Chặn» (bước 3, 4, 5), «Còn N câu» không khớp số dòng vàng vì dòng bị chặn không tô vàng; thêm `make check` đỏ ở bước make test (4 tệp bài, 8 bài trượt, gồm lưới chứng minh trên chính kho). Trả về cho bước làm.
