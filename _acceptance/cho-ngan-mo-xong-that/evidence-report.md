---
schema_version: 2
feature_slug: cho-ngan-mo-xong-that
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 2b5a006a752f52d9ffeea8ca80d0c1701bf9ff8c
human_signoff:
---

# Evidence Report: cho-ngan-mo-xong-that

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Vòng 2 bị từ chối vì một lệnh suite đỏ: `DATABASE_URL= make e2e` (không gắn eval nào). Tám eval E1–E8 đều đạt, nên `failed_evals` để rỗng.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-cho-ngan-mo-xong-that-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T08:50:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E2
  run_id: minted-cho-ngan-mo-xong-that-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T08:50:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E3
  run_id: minted-cho-ngan-mo-xong-that-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T08:50:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E4
  run_id: minted-cho-ngan-mo-xong-that-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T08:50:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E5
  run_id: minted-cho-ngan-mo-xong-that-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T08:50:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E6
  run_id: minted-cho-ngan-mo-xong-that-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T08:50:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E7
  run_id: minted-cho-ngan-mo-xong-that-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T08:50:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E8
  run_id: minted-cho-ngan-mo-xong-that-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T08:50:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-cho-ngan-mo-xong-that-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-22T08:50:36Z

- cmd: npm run build
  run_id: minted-cho-ngan-mo-xong-that-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-22T08:50:36Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-cho-ngan-mo-xong-that-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 2
  verified_at: 2026-12-22T08:50:36Z

Lệnh đỏ `DATABASE_URL= make e2e` chạy trên Mini M6 phu: 1 bài đỏ, 2585 bài qua, 2838 bài bỏ qua (30.7 phút).

- Bài đỏ: `tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts:826`, khổ 1440, «AC-9 · phone and keys: a 44 px target on the phone, the list by keyboard, names that read …».
- Chỗ đỏ: dòng 854, `toHaveURL(/status=Active/)` chờ 5000 ms, địa chỉ vẫn là `/inventory?status=Incomplete` sau khi bấm ArrowDown rồi Enter.
- Các bộ canh trong cùng lượt: `gac-hydration` 0 cảnh báo, `gac-bien-dich` 0 dòng biên dịch.

Nguyên nhân chưa được xác định. Tìm trong tệp bài này không thấy lời gọi `openSheet`, `shown` hay import `settle`. Lượt E8 cùng vòng ghi «tests/e2e tron: ma thoat 0» (đọc từ nhật ký của bước chấm E8), tức bộ `tests/e2e` chạy trong lượt đó không đỏ. Hai điều này gợi ý bài chập chờn, nhưng chưa chứng minh được.

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào xanh trên cả nhánh lẫn baseline. Baseline không đo eval nào (mọi eval ghi n-a), nên vòng này cũng chưa chứng được eval nào phân biệt code mới với code cũ.

Baseline khong do

- bash _acceptance/cho-ngan-mo-xong-that/rang/chay.sh E1: bo qua baseline: tep _acceptance/cho-ngan-mo-xong-that/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40202dc63ef2c74af7bd7c5343820362ecff7bde — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cho-ngan-mo-xong-that/rang/chay.sh E2: bo qua baseline: tep _acceptance/cho-ngan-mo-xong-that/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40202dc63ef2c74af7bd7c5343820362ecff7bde — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cho-ngan-mo-xong-that/rang/chay.sh E3: bo qua baseline: tep _acceptance/cho-ngan-mo-xong-that/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40202dc63ef2c74af7bd7c5343820362ecff7bde — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cho-ngan-mo-xong-that/rang/chay.sh E5: bo qua baseline: tep _acceptance/cho-ngan-mo-xong-that/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40202dc63ef2c74af7bd7c5343820362ecff7bde — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cho-ngan-mo-xong-that/rang/chay.sh E6: bo qua baseline: tep _acceptance/cho-ngan-mo-xong-that/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40202dc63ef2c74af7bd7c5343820362ecff7bde — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cho-ngan-mo-xong-that/rang/chay.sh E7: bo qua baseline: tep _acceptance/cho-ngan-mo-xong-that/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40202dc63ef2c74af7bd7c5343820362ecff7bde — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cho-ngan-mo-xong-that/rang/chay.sh E8: bo qua baseline: tep _acceptance/cho-ngan-mo-xong-that/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40202dc63ef2c74af7bd7c5343820362ecff7bde — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval vòng này chạy một lần, không eval nào có pass_rate lẫn.

## Iterations

Round 1: E2, E3, E8 failed. E2: ca đối chứng hàm cũ «ngan mo khi khung tre» khổ 1440 không trả về sớm. E3: ca đối chứng hàm cũ «ngan bam tre» khổ 360 đếm 3 lần bấm thay vì 2. E8: một bài đỏ, tests/e2e/sua-tren-o.spec.ts «phim-giu-nguyen» khổ 1440, chưa xác định nguyên nhân.

Round 2: E1–E8 đều đạt. Lệnh suite `DATABASE_URL= make e2e` đỏ một bài, tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts «AC-9 · phone and keys» khổ 1440, chưa xác định nguyên nhân.

Ghi chú: verified_at của mỗi khối là giờ kết quả lệnh được ghi trong nhật ký của bước chấm.
