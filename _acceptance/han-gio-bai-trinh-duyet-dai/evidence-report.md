---
schema_version: 2
feature_slug: han-gio-bai-trinh-duyet-dai
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 8778eb1aa45b1947e0b87f2d324aca46e9a0e6e6
human_signoff:
---

# Evidence Report: han-gio-bai-trinh-duyet-dai

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-han-gio-bai-trinh-duyet-dai-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/han-gio-bai-trinh-duyet-dai/rang/chay.sh
  verified_at: 2026-12-31T01:12:49Z
  output: |
    E1: 7 files, every line as written down, none looser at HEAD; seven looser changes are each named

    __EXIT=0

- eval: E2
  run_id: minted-han-gio-bai-trinh-duyet-dai-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/han-gio-bai-trinh-duyet-dai/rang/chay.sh
  verified_at: 2026-12-31T01:12:49Z
  output: |
    E2: 7388 tests; the config or a group gives 4904 of them 30 s here and 90 s on CI, and 2484 the same in both; 8 of the colours have 120 s; none of the 125 budgets set in tests/e2e asks for CI

    __EXIT=0

- eval: E3
  run_id: minted-han-gio-bai-trinh-duyet-dai-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/han-gio-bai-trinh-duyet-dai/rang/chay.sh
  verified_at: 2026-12-31T01:12:49Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-han-gio-bai-trinh-duyet-dai-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-31T01:12:49Z

- cmd: npm run build
  run_id: minted-han-gio-bai-trinh-duyet-dai-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-31T01:12:49Z

- cmd: DATABASE_URL= make e2e
  run_id: bf2t1i2oc
  exit_code: 0
  verified_at: 2026-12-31T01:12:49Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh ở cả HEAD lẫn baseline): none. Câu này không có nghĩa là các eval đã đỏ trên code cũ: baseline không đo eval nào trong ba eval, nên khả năng phân biệt của chúng không được chứng bằng A/B ở vòng này.

Đoạn output giữ lại của E3 chỉ có dòng xuất xứ máy chấm và dòng kết thúc, không có các dòng «E3: …» ghi trong expected. Kết quả của E3 ở báo cáo này dựa trên mã kết thúc của lệnh.

Giá trị verified_at ở mọi khối là mốc cây đang chấm được checkout (lấy từ reflog của worktree), tức cận dưới. Nó không phải giờ kết thúc của từng lệnh.

### Baseline khong do

- bash _acceptance/han-gio-bai-trinh-duyet-dai/rang/chay.sh E1: bo qua baseline: tep _acceptance/han-gio-bai-trinh-duyet-dai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0f3a81616243712c1560e1ea64351f57d5ed1c4a — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/han-gio-bai-trinh-duyet-dai/rang/chay.sh E2: bo qua baseline: tep _acceptance/han-gio-bai-trinh-duyet-dai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0f3a81616243712c1560e1ea64351f57d5ed1c4a — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/han-gio-bai-trinh-duyet-dai/rang/chay.sh E3: bo qua baseline: tep _acceptance/han-gio-bai-trinh-duyet-dai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0f3a81616243712c1560e1ea64351f57d5ed1c4a — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1, E2, E3 và ba lệnh suite (make check, npm run build, make e2e) đều đạt. Không eval nào trượt.
