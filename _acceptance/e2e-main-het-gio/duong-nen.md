---
slug: e2e-main-het-gio
at: 2026-12-12T02:54:55.167Z
sha: 4760592b288c83e01d855a9678d112fa4fe3dad7
nen: do
cong_cu: xanh
suite: do
luoi: do
engine: xanh
---

## Dòng đỏ

- nen suite: DO SAN executors.script.check ma 2
- nen luoi: 1 vi pham co san
- VIOLATION [upgrade-design-assembly-0-140-2]: evidence is stale — code changed after verify (verified_commit 2953217327ec98f25d745a33aa1e43e198140e5e); re-run verify before merge. Changed:

## Hai dòng đỏ trên là hạ tầng của máy phụ, không phải của mã

Đường nền chạy trên Mac mini (khe phụ, `may-phu.mjs --db cn:5582`, `DATABASE_URL=` rỗng), 02:28–02:55Z ngày 12/12.
Giám sát đợt nhận cả hai dòng là hạ tầng (tin G → A-217, 12/12).

- **`executors.script.check` mã 2:** `make typecheck` đỏ vì `.next/types/validator.ts` của worktree khe trên mini còn
  từ lượt trước, trỏ tới `src/app/(app)/proto/can-cu-tra-gia/page.js` và `src/app/(app)/proto/ghi-cuoc-goi/page.js`
  (trang proto của hàng 14b, 14a), không có trên nhánh này. Tái hiện: chạy `make typecheck` trong một cây có `.next/`
  còn của một nhánh có thêm route. Trên Studio, cùng commit (`4760592b`), `make check` xanh.
- **Lưới trước-gộp, `upgrade-design-assembly-0-140-2`:** lưới chạy với `--base f052f746`, là `origin/main` cũ của mini,
  không phải main đã gộp vào nhánh (`0b1e55f7`). Tái hiện: `pre-merge-check.sh --base f052f746` trên nhánh. Trên Studio,
  `pre-merge-check.sh --base origin/main` chỉ báo vi phạm «chưa arm» của chính hồ sơ này (dòng vàng dưới).
- **Chân e2e của lượt này xanh:** 2255 đạt, 2389 bỏ qua, 0 đỏ (24,5′). Giám sát nhận nó làm lượt e2e trọn bộ của
  luật 35, với điều kiện cây đem chấm chỉ hơn `4760592b` các tệp trong `_acceptance/e2e-main-het-gio/**`.

## Dòng vàng

- nen luoi: 1 vi pham cua chinh vong (khong tinh)
- VIOLATION [e2e-main-het-gio]: hồ sơ có bằng chứng nhưng status chưa arm cổng — status=approved; PR đổi code chịu cổng (tools/design-assembly/adapters/playwright-steps.d.mts…) mà hồ sơ trong PR chưa arm. Cổng chỉ chấm hồ sơ ở implemented/verified/signed-off, hồ sơ này đang tàng hình. Đặt status: implemented để cổng chấm, hoặc gỡ evidence-report.md / tách hồ sơ khỏi PR nếu bằng chứng thuộc phạm vi đã bỏ.
