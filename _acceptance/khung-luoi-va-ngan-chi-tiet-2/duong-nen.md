---
slug: khung-luoi-va-ngan-chi-tiet-2
at: 2026-11-29T08:33:44.498Z
sha: b44f6c3a0836eaa4314df7ca8df9ed3ae13a81f9
nen: do
cong_cu: xanh
suite: do
luoi: xanh
engine: xanh
---

## Dòng đỏ

- nen suite: DO SAN executors.script.check ma 2

## Dòng vàng

- nen luoi: 1 vi pham cua chinh vong (khong tinh)
- VIOLATION [khung-luoi-va-ngan-chi-tiet-2]: hồ sơ có bằng chứng nhưng status chưa arm cổng — status=approved; PR đổi code chịu cổng (design/patterns/ho-so-can.md…) mà hồ sơ trong PR chưa arm. Cổng chỉ chấm hồ sơ ở implemented/verified/signed-off, hồ sơ này đang tàng hình. Đặt status: implemented để cổng chấm, hoặc gỡ evidence-report.md / tách hồ sơ khỏi PR nếu bằng chứng thuộc phạm vi đã bỏ.

## Ghi chú của dãy K (đọc trước khi dẫn lượt này)

Lượt đo DÙNG CHUNG trên nhánh chính `f74843ab` (sau khi #137 vào): cây đo là `b44f6c3a` = `f74843ab` + chỉ tệp giấy của hàng
này (`_acceptance/khung-luoi-va-ngan-chi-tiet-2/**`, `design/patterns/ho-so-can.md`, `docs/superpowers/plans/…`,
`PRODUCT-MAP.md`, `LO-TRINH.html`). Chạy 08:18:39Z → 08:33:44Z, 15 phút, khoá `duong-nen` của dãy K, Postgres dãy K
(5564), máy không dưới tải.

- Chân 1 `make check`: kiểm đơn vị 186 tệp, 2914 đạt, 2 bỏ qua; **đỏ duy nhất là của CHÍNH hàng này**: bước
  `design-assembly` báo `pattern:ho-so-can` — họ màn mới chờ chủ kho «giữ» (phiếu `design/waiting`), vì hàng này đã thêm
  tệp họ. Trên `f74843ab` trần (không tệp họ này) bước ấy không có lý do đỏ. Các hàng khác dẫn lượt này: coi chân 1 là xanh
  ở phần của nhánh chính.
- Chân 3 bộ bài trình duyệt (`make e2e`, bốn khổ): 1458 đạt, 1382 bỏ qua (theo khổ), 0 đỏ, 0 chập chờn.
- Lưới trước gộp: 1 vi phạm, của chính hàng này (hồ sơ `approved` có tệp chịu cổng — hết khi hồ sơ sang `implemented`).
