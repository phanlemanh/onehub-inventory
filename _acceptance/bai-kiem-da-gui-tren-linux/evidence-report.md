---
schema_version: 2
feature_slug: bai-kiem-da-gui-tren-linux
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: fa539a96ba46199b9b99d3a4dbf6ffe7eb8fcba0
human_signoff:
---

# Evidence Report: bai-kiem-da-gui-tren-linux

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-3 | script | PASS |
| E2 | AC-1 | test | PASS |
| E3 | AC-2 | test | PASS |
| E4 | AC-3 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-bai-kiem-da-gui-tren-linux-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-kiem-da-gui-tren-linux/rang/chay.sh
  verified_at: 2027-01-02T01:20:29Z
  output: |
    E1: one file, 137 lines as written down, none gone or looser at HEAD; one budget from 240 to 480 s; ten looser changes are each named

    __EXIT=0

- eval: E2
  run_id: minted-bai-kiem-da-gui-tren-linux-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-kiem-da-gui-tren-linux/rang/chay.sh
  verified_at: 2027-01-02T01:20:29Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

    __EXIT=0

- eval: E3
  run_id: minted-bai-kiem-da-gui-tren-linux-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-kiem-da-gui-tren-linux/rang/chay.sh
  verified_at: 2027-01-02T01:20:29Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

    __EXIT=0

- eval: E4
  run_id: minted-bai-kiem-da-gui-tren-linux-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-kiem-da-gui-tren-linux/rang/chay.sh
  verified_at: 2027-01-02T01:20:29Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bai-kiem-da-gui-tren-linux-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2027-01-02T01:20:29Z

- cmd: npm run build
  run_id: minted-bai-kiem-da-gui-tren-linux-SUITE-build-r1
  exit_code: 0
  verified_at: 2027-01-02T01:20:29Z

- cmd: DATABASE_URL= make e2e
  run_id: r1-l7-1-20270102012029
  exit_code: 0
  verified_at: 2027-01-02T01:20:29Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh ở cả HEAD lẫn baseline): none. Baseline không đo eval nào của vòng này, nên không có bằng chứng đối chứng từ baseline rằng các eval đỏ trên code cũ.

Đuôi log được giữ lại của E2, E3, E4 chỉ có dòng xuất xứ máy phụ và mã thoát. Các câu ghim trong `expected` của ba eval này không nằm trong đoạn đuôi ấy, nên kết quả ở đây dựa trên mã thoát.

Mốc `verified_at` lấy từ run_id của lượt `make e2e`; máy không cấp giờ riêng cho từng eval.

Baseline không đo:
- bash _acceptance/bai-kiem-da-gui-tren-linux/rang/chay.sh E1: bo qua baseline: tep _acceptance/bai-kiem-da-gui-tren-linux/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f2fa64915add21de5a959afc03e64e31cdc2aba1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bai-kiem-da-gui-tren-linux/rang/chay.sh E2: bo qua baseline: tep _acceptance/bai-kiem-da-gui-tren-linux/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f2fa64915add21de5a959afc03e64e31cdc2aba1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bai-kiem-da-gui-tren-linux/rang/chay.sh E3: bo qua baseline: tep _acceptance/bai-kiem-da-gui-tren-linux/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f2fa64915add21de5a959afc03e64e31cdc2aba1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bai-kiem-da-gui-tren-linux/rang/chay.sh E4: bo qua baseline: tep _acceptance/bai-kiem-da-gui-tren-linux/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f2fa64915add21de5a959afc03e64e31cdc2aba1 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1, E2, E3, E4 và ba lệnh suite đều đạt.
