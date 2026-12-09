# Sửa sau chữ ký

Chủ kho đã ký Cổng Bằng chứng của hồ sơ này (2026-12-04). Dưới đây là mọi chỗ đổi sau chữ ký.

## Gộp main có hàng VP12 (`may-giu-nut`, PR #180), 2026-12-05

| Chỗ | Người dùng thấy khác gì | Bài kiểm | Phép |
| --- | --- | --- | --- |
| `src/modules/listings/ui/report-unit-error.tsx`: nút «Báo sai thông tin» ở đầu phần «Căn» của hồ sơ căn (màn Bảng hàng) đổi từ nút không viền sang nút viền | Có: trước là chữ kèm cờ không khung, nay là nút viền cùng chỗ, cùng cỡ. Ảnh: `evidence/sua-sau-ky/bao-sai-truoc-1440.png` → `bao-sai-sau-1440.png`, và cặp `-360` | Máy giữ nút (`tests/e2e/may-giu-nut.spec.ts`, luật «khác kiểu» ở chỗ «Đầu mục» chỉ nhận nút viền) xanh cả làn không phiên và làn có phiên; dòng lệch trỏ VP10-4 của nút này đã gỡ khỏi `tests/e2e/may-giu-nut.lech.json` | Sổ thiết kế `design/patterns/ho-so-can.md`: «mọi nút đầu phần là nút viền»; VP12 ghi nút này là lệch giao cho VP10-4; Phiên Giám Sát, 05/12 |
| «Sửa» của hồ sơ căn | Không đổi so với bản đã ký: một nút viền «Sửa» ở đầu thân hồ sơ (lối A). Máy giữ nút trên main còn đo bản cũ («Sửa» không viền ở đầu từng mục), nên tệp số đo mẫu được ghi lại theo bản đã ký và dòng lệch trỏ VP10-4 của «Sửa» được gỡ | Bản đồ chỗ của máy giữ nút thêm chỗ «Đầu thân hồ sơ» (`record-edit-bar`), chỉ nhận nút viền, vùng bấm 44 px trên điện thoại, trích dòng «Đầu thân có một nút viền «Sửa» (`record-edit`)» của `ho-so-can.md`; ma trận sổ ↔ bản đồ thêm dòng ấy và theo chữ mới của dòng `record-confirm` | Lối A chủ kho chọn 04/12 (đã ký ở Cổng Bằng chứng) |
