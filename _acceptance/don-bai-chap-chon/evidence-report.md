---
schema_version: 2
feature_slug: don-bai-chap-chon
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: a559917f9f571fb2932363e37a9b337473279224
human_signoff: Phan Le Manh 2026-12-22
---

# Evidence Report: don-bai-chap-chon

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-2 | test | PASS |
| E4 | AC-3 | script | PASS |
| E5 | AC-4 | script | PASS |
| E6 | AC-5 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-don-bai-chap-chon-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/don-bai-chap-chon/rang/chay.sh
  verified_at: 2026-12-22T09:11:40Z
  output: |
    cong: chiều đỏ: cấu hình bỏ outputDir làm thu-muc-ket-qua đỏ (1 ca)

    __EXIT=0

- eval: E2
  run_id: r1-l2-1-20261222091140
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/don-bai-chap-chon/rang/chay.sh
  verified_at: 2026-12-22T09:11:40Z
  output: |
    e8: 20/20 lượt xanh ở 1440, 0 thử lại

    __EXIT=0

- eval: E3
  run_id: minted-don-bai-chap-chon-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/don-bai-chap-chon/rang/chay.sh
  verified_at: 2026-12-22T09:11:40Z
  output: |
    e8-cham: bỏ chờ, 5/5 đỏ ở phép so chữ trước và sau

    __EXIT=0

- eval: E4
  run_id: minted-don-bai-chap-chon-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/don-bai-chap-chon/rang/chay.sh
  verified_at: 2026-12-22T09:11:40Z
  output: |
    sat-tran vitest: 0 ca từ 10 giây dưới trần chung, 11 lượt (21 ca từ 10 giây, đều có hạn riêng)

    __EXIT=0

- eval: E5
  run_id: minted-don-bai-chap-chon-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/don-bai-chap-chon/rang/chay.sh
  verified_at: 2026-12-22T09:11:40Z
  output: |
    chay.sh: chiều đỏ (hạn riêng 60 giây) đỏ đúng: 1 dòng «hạn khác 90000: tests/e2e/ho-so-can.spec.ts:»

    __EXIT=0

- eval: E6
  run_id: minted-don-bai-chap-chon-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/don-bai-chap-chon/rang/chay.sh
  verified_at: 2026-12-22T09:11:40Z
  output: |
    do-diff: 16 chiều đỏ đều đỏ đúng

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-don-bai-chap-chon-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-22T09:11:40Z

- cmd: npm run build
  run_id: minted-don-bai-chap-chon-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-22T09:11:40Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-don-bai-chap-chon-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-22T09:11:40Z

## Known limits

- Phép đọc của AC-3 và AC-4 dựa trên nhật ký CI đã có. Ca chậm được thêm sau khi gộp chỉ bị gọi tên khi có người chạy lại phép đọc trên nhật ký mới.
- `phim-dau-cot.spec.ts:108` ở 1440 (năm ca) chạy 20,3–25,3 giây trên Studio khi hai bộ e2e chạy cùng lúc, nhưng chỉ 13,8–17,7 giây trên CI. Ngưỡng của hồ sơ tính theo CI nên năm ca này không được sửa; một lượt chấm trên Studio quá tải còn có thể đỏ ở đây.
- `e2e-templates.test.ts` vẫn giữ cổng qua tiến trình con. AC-1 làm cho bài kiểm cổng không còn bị ảnh hưởng, không gỡ việc giữ cổng ấy.

## Ngoài hợp đồng

Năm phát hiện nằm ngoài phạm vi đã duyệt, chưa qua bác bỏ đối kháng, người quyết ở Gate 2. Chi tiết trong `review-findings.md`. Cả năm được đề xuất ghi vào hạn chế đã biết.

- Chưa có mục nhật ký wiki cho thay đổi này (mức low).
- E5 không nêu tên các tệp bài trên trình duyệt chưa được lượt CI nào đo (mức low).
- E5 có thể không gọi tên một lượt đi chậm mới ở `may-giu-nut` không được áp hạn riêng (mức medium).
- E5 chấp nhận mọi hạn riêng, kể cả hạn quá ngắn (mức low).
- E5 miễn cả tệp cho hạn riêng nằm trong nhánh if (mức medium).

## Analyst

Eval không phân biệt (xanh ở cả HEAD lẫn baseline): none. Lưu ý: baseline không đo cho cả sáu eval (n-a), nên chưa có so sánh A/B nào chứng minh chúng đỏ trên code cũ. Theo khai báo trong `rang/chay.sh`, E1, E4, E5 và E6 tự dựng chiều đỏ; E3 dựng bản bỏ bước chờ.

Giờ `verified_at` là dấu giờ mở vòng chấm (lấy từ mã lượt 20261222091140), không phải giờ kết thúc từng lệnh.

### Baseline khong do

- bash _acceptance/don-bai-chap-chon/rang/chay.sh E1: bo qua baseline: tep _acceptance/don-bai-chap-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base aa56d4bde33e86afb0eb260a88fb1f434b0c6071 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/don-bai-chap-chon/rang/chay.sh E2: bo qua baseline: tep _acceptance/don-bai-chap-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base aa56d4bde33e86afb0eb260a88fb1f434b0c6071 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/don-bai-chap-chon/rang/chay.sh E3: bo qua baseline: tep _acceptance/don-bai-chap-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base aa56d4bde33e86afb0eb260a88fb1f434b0c6071 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/don-bai-chap-chon/rang/chay.sh E4: bo qua baseline: tep _acceptance/don-bai-chap-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base aa56d4bde33e86afb0eb260a88fb1f434b0c6071 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/don-bai-chap-chon/rang/chay.sh E5: bo qua baseline: tep _acceptance/don-bai-chap-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base aa56d4bde33e86afb0eb260a88fb1f434b0c6071 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/don-bai-chap-chon/rang/chay.sh E6: bo qua baseline: tep _acceptance/don-bai-chap-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base aa56d4bde33e86afb0eb260a88fb1f434b0c6071 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: cả sáu eval và ba lệnh suite đều đạt.

## Lượt thử trước vòng chấm

Cùng máy Studio, cùng ngày: `make check` 510 giây, `make e2e` 2.526 ca xanh, 0 đỏ trong 37 phút, ở e5609552c (chưa gộp main
mới). E1–E6 chạy song song ở đúng b254026b1, đều đạt. E3 đỏ hai lần trước đó vì lỗi của phép đo, không phải của bài: dòng sổ
`d-20261222T091010Z-22`.

### Re-pin lần 1 — 2026-12-22, do main 6d751a4f5 (#405, #398) vào nhánh sau vòng chấm 1
run_id: repin-20261222T112602Z-99262
sha: a559917f9f571fb2932363e37a9b337473279224 · suites: 3 lệnh exit 0 · evals: 6/6 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (vùng bị chạm: tests/db/nhap-tep-co-khong-giu-chu.db.test.ts), E2 (vùng bị chạm: src/modules/imports/cell-value.ts), E3 (vùng bị chạm: src/modules/imports/cell-value.ts), E4 (vùng bị chạm: _acceptance/don-bai-chap-chon/card.html), E5 (vùng bị chạm: _acceptance/don-bai-chap-chon/card.html), E6 (vùng bị chạm: tests/db/nhap-tep-co-khong-giu-chu.db.test.ts)
