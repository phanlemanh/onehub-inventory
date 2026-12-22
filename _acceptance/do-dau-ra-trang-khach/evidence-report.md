---
schema_version: 2
feature_slug: do-dau-ra-trang-khach
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 5a4276742a65c31ebe1c30085734a0dfd1ad54d2
human_signoff:
---

# Evidence Report: do-dau-ra-trang-khach

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Vòng 1 bị trả lại vì lệnh hồi quy `DATABASE_URL= make e2e` đỏ. Bốn eval của hợp đồng đều đạt. Lệnh đỏ không gắn eval nào, nên `failed_evals` để rỗng.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-do-dau-ra-trang-khach-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-dau-ra-trang-khach/rang/chay.sh
  verified_at: 2026-12-22T05:44:54Z
  output: |
    bash _acceptance/do-dau-ra-trang-khach/rang/chay.sh E1
    __EXIT=0

- eval: E2
  run_id: minted-do-dau-ra-trang-khach-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-dau-ra-trang-khach/rang/chay.sh
  verified_at: 2026-12-22T05:44:54Z
  output: |
    bash _acceptance/do-dau-ra-trang-khach/rang/chay.sh E2
    __EXIT=0

- eval: E3
  run_id: minted-do-dau-ra-trang-khach-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-dau-ra-trang-khach/rang/chay.sh
  verified_at: 2026-12-22T05:44:54Z
  output: |
    bash _acceptance/do-dau-ra-trang-khach/rang/chay.sh E3
    __EXIT=0

- eval: E4
  run_id: minted-do-dau-ra-trang-khach-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-dau-ra-trang-khach/rang/chay.sh
  verified_at: 2026-12-22T05:44:54Z
  output: |
    bash _acceptance/do-dau-ra-trang-khach/rang/chay.sh E4
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-do-dau-ra-trang-khach-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-22T05:44:54Z

- cmd: npm run build
  run_id: minted-do-dau-ra-trang-khach-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-22T05:44:54Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-do-dau-ra-trang-khach-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 2
  verified_at: 2026-12-22T05:44:54Z

### Lệnh đỏ không gắn eval: `DATABASE_URL= make e2e`

Kết quả lượt chạy: 2524 ca đạt, 3 ca đỏ, 2837 ca bỏ qua, mất 34,3 phút. Cả ba ca đỏ đều ở khổ 1440.

- `tests/e2e/phim-dau-cot.spec.ts:108:5`, ca «dau-cot-giu-phim: ô chữ Căn»
- `tools/e2e_templates/suite.ts:116:9`, ca «man appearance › khung khong-loi-trinh-duyet»
- `tests/e2e/sheet.spec.ts:202:5`, ca «sheet copy › copies what the cells show, tab-separated, with Control+c»

Phần đuôi đầu ra chỉ còn thông báo lỗi của ca `sheet.spec.ts`: bảng của Bảng hàng được chờ có `tabindex="0"` nhưng không có thuộc tính ấy (`sheet.spec.ts:50`, gọi từ dòng 207). Hai lượt canh đi kèm báo 0 cảnh báo hydration, 0 dòng biên dịch và 0 lần tải lại trong pha bài.

Nguyên nhân chưa xác định. Lệnh này chạy một lần và không có kết quả trên baseline, nên chưa biết ba ca đỏ do hàng này, do mã có sẵn hay do bài chập chờn.

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được ghi nhận là đạt trên cả nhánh lẫn baseline. Cả bốn eval đều có baseline n-a, nên lượt này cũng chưa chứng minh được là chúng đỏ trên mã cũ.

### Baseline khong do

- bash _acceptance/do-dau-ra-trang-khach/rang/chay.sh E1: bo qua baseline: tep _acceptance/do-dau-ra-trang-khach/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40202dc63ef2c74af7bd7c5343820362ecff7bde — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/do-dau-ra-trang-khach/rang/chay.sh E2: bo qua baseline: tep _acceptance/do-dau-ra-trang-khach/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40202dc63ef2c74af7bd7c5343820362ecff7bde — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/do-dau-ra-trang-khach/rang/chay.sh E3: bo qua baseline: tep _acceptance/do-dau-ra-trang-khach/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40202dc63ef2c74af7bd7c5343820362ecff7bde — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/do-dau-ra-trang-khach/rang/chay.sh E4: bo qua baseline: tep _acceptance/do-dau-ra-trang-khach/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40202dc63ef2c74af7bd7c5343820362ecff7bde — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần.

## Iterations

Round 1: E1–E4 đạt, `make check` và `npm run build` đạt; `DATABASE_URL= make e2e` đỏ 3 ca ở khổ 1440, nguyên nhân chưa xác định. Trả về bước thực hiện. `review-findings.md` còn hai mục trong hợp đồng (AC-4) về trường nội bộ lọt ra mà phép đo vẫn xanh.
