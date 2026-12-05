# Sửa sau chữ ký — cua-ghi-theo-cot

Chủ kho đã ký Cổng Bằng chứng của hồ sơ này ngày 2026-12-04. Mục dưới ghi chỗ đổi sau chữ ký và lượt ghim lại đi kèm.

## 2026-12-05 — gộp cùng VP10-4 trên nhánh chính

PR #183 (hàng này) gộp lên main sau #180 (VP12) và #181 (VP10-4 «một Sửa cho cả hồ sơ»), mà nhánh của #183 chưa chứa hai PR
ấy. VP10-4 đổi `src/modules/listings/listings-http.ts`, một tệp eval E4 và E5 của hồ sơ này đo, nên cổng trên main báo
bằng chứng cũ.

| Chỗ | Người dùng thấy khác gì | Phép |
| --- | --- | --- |
| `src/modules/listings/listings-http.ts` (VP10-4): thêm kiểu sửa `record` — giá, thông tin căn và chi tiết lưu chung một lần | Không do hàng này: sửa cả hồ sơ là việc của VP10-4. Cửa ghi theo cột của hàng này không đổi | Không đổi mã hay bài của hồ sơ; chạy lại năm eval và ba bộ kiểm trên đầu main mới rồi ghim lại |

Soát bảng quyền: kiểu sửa `record` mở đúng thao tác `updateListing` (bài `listings-http.test.ts` của VP10-4 khẳng định),
đi qua cửa API đã khai `PATCH /api/v1/listings/[id]` và ghi bằng chính câu `update listings` của các kiểu sửa khác, tức
cửa `table listings update` đã khai và đã đo ở ô `updateListing`. VP10-4 không thêm migration, không cấp quyền theo cột
nào, không đổi căn của tin. Vì vậy bảng quyền và bài của hồ sơ này không phải đổi gì.

Ghim lại: lượt `repin-20261205T014629Z-44576` trên commit `0f4f62c3` — năm eval E1–E5 và ba bộ kiểm (`make check`,
`npm run build`, `DATABASE_URL= make e2e`) đạt. Lượt trước đó `repin-20261205T004519Z-66754` đỏ ở bộ kiểm giao diện vì
ba ca hết thời gian chờ khi máy quá tải (`may-giu-nut`, `sua-thong-tin-can`, đều của VP12 và VP10-4); chạy riêng hai tệp ấy
thì 73 ca đạt, và CI của main ở cùng commit đã xanh bộ kiểm giao diện. Dòng lượt đỏ giữ nguyên trong `run-log.jsonl`.
Chữ ký của chủ kho không đổi.
