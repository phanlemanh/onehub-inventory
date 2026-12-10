# Thiết kế — can-cho-khop-muon-du-an

Ngày 2026-12-10 · dãy C, đợt studio · hạng T2 · mặt `api` (bộ đọc Bảng hàng).

## Vấn đề

Bảng hàng dựng mỗi dòng từ một căn. Căn của danh mục mang tên dự án (`subdivisionName`), nên cột Dự án, cây Dự án và thứ
tự đầu của lưới có chữ. Căn chờ khớp (căn sàn nhập từ tệp mà danh mục chưa nhận ra) thì không: nhánh dựng nó ở
`src/modules/listings/inventory-read.ts:174-191` chỉ lấy mã căn và chữ toà của tệp, rồi mượn năm thuộc tính của căn danh
mục khi đã khớp (hàng 3h). Tên dự án và tên phân khu của căn đã khớp có sẵn trong lời đọc `readCatalogUnitsByKey`
(`src/modules/catalog/read-units.ts:85-87`) nhưng không được chép sang. Kết quả: căn chờ đã khớp danh mục vẫn trống cột Dự án.

## Cách sửa (chỉ `inventory-read.ts`)

Trong nhánh căn chờ, khi `m` (căn danh mục đã khớp) có mặt:

- thêm `subdivisionName` và `complexName` của `m`;
- `buildingName` theo Hỏi-1, dựng theo khuyến nghị (a): giữ chữ toà sàn đã ghi; dòng căn chờ không có chữ toà thì lấy
  `buildingName` của `m`.

Mã căn (`unitNumber`) vẫn là mã của sàn. Căn chờ chưa khớp không đổi gì. Thứ tự trong lưới không đo ở hàng này (sổ).

## Bài kiểm mới: `tests/db/can-cho-khop-muon-du-an.db.test.ts`

Dựng theo ca «can-cho-khop (E9)» của `tests/db/tin-rao-gia-tri-rieng.db.test.ts:589-673`: thế giới bảng quyền, danh mục
mẫu, nhập ba căn qua API (căn thứ ba là căn chờ mã `SA5-99.99`), gắn bí danh `ma_goc` vào một căn danh mục, chạy
`matchPendingUnits`, rồi đọc bằng đúng `readInventory` mà trang Bảng hàng gọi.

Căn danh mục đích chọn bằng truy vấn có cả dự án và phân khu, toà khác chữ toà của tệp; ca khẳng định hai tên ấy khác
rỗng trước khi so, để phép so có nghĩa.

- `chua-khop-de-trong`: trước khi khớp, căn chờ có mặt (mã `SA5-99.99`) mà không có `subdivisionName` hay `complexName`.
  Đây là chiều ngược của ca dưới trên cùng dữ liệu: bộ đọc không bịa dự án.
- `muon-du-an`: căn chờ đã khớp mang đúng `subdivisionName` và `complexName` của căn danh mục.
- `giu-ma-va-toa`: căn đã khớp giữ mã của sàn và chữ toà của tệp.
- `toa-trong-lay-danh-muc`: căn chờ nhập qua API với ô toà để trống, khớp xong thì toà là tên toà danh mục. Dữ liệu do bộ
  nhập thật ghi, không sửa thẳng bảng.

Đỏ trước sửa: `muon-du-an` và `toa-trong-lay-danh-muc` đỏ trên `f95ee7c0` (ghi ở S3).

## Ngoài phạm vi

- Tên dự án từ dòng tên tài liệu hay bối cảnh tệp (cần NT-A, NT-F và một cột ở `company_pending_units`).
- Căn chờ chưa khớp: cột Dự án vẫn trống tới khi danh mục có dự án thật (NT-G).
- Màn Bảng hàng, cây Dự án, `read-file.ts`, `targets.ts`, migration, ontology.

## Đặc tả UX

Không có màn, trạng thái hay luồng mới (sổ `descope` «bỏ đặc-tả-UX»).

## Câu chờ chủ kho

- Hỏi-1 (sổ): căn chờ đã khớp hiện toà nào — (a) chữ sàn, không có thì tên danh mục; (b) luôn tên danh mục; (c) chữ sàn,
  không có thì trống. Khuyến nghị (a).
- Hỏi-2 (sổ): nhận hàng hẹp này đi thay lát «tên dự án từ dòng tên tài liệu» cho lần nạp thử 14/12, hay chờ lát rộng.
  Khuyến nghị nhận.
