---
type: entity
title: CompanyValueAlias (Cách viết riêng)
links:
  [
    ontology/entities/CompanyValueAlias.yaml,
    wiki/decisions/0029-cau-hinh-san-dua-vao-danh-tinh-va-danh-muc.md,
  ]
sources:
  [
    "_acceptance/lop-rieng-cua-san/contract.md",
    "_acceptance/danh-muc-can-nhu-onehub-invest/de-xuat-nhap-la-luc-anh-xa.md",
  ]
summary: cách viết riêng, một cặp của từ điển giá trị
---

# CompanyValueAlias (Cách viết riêng)

## Definition

Một cặp chữ sàn quen viết và giá trị chuẩn của một trường («ĐN» → Đông Nam). Các cặp của một sàn làm nên từ điển giá trị của sàn.

## Rules

Trường có tập giá trị đóng (trường chuẩn kiểu liệt kê, hay trường riêng chọn một đang dùng); giá trị thuộc tập ấy; một cặp đang dùng cho mỗi trường và chữ đã gấp (bỏ dấu, đ→d, chữ thường, gộp khoảng trắng). Trường riêng ngừng dùng hay lựa chọn bị bỏ thì cặp ấy thôi tra ra.

Từ hàng NT-C2 (nạp tệp, 19/12/2026):

- Khi nạp tệp, một ô tra từ điển theo khoá nhóm (`groupKey` cạnh `fold` trong `src/modules/company-config/rules.ts`): chữ đã gấp, mọi dấu câu và ký hiệu đọc là dấu cách trừ `? < > + ~ ≤ ≥ % =`. Cặp «LK» nên đọc cả ô «LK.», «Lk-»; không bỏ từ nào, nên «LK GÓC» vẫn là chữ khác. Từ điển vẫn lưu từng cách viết.
- Bốn trường chuẩn nữa có tập đóng và được nhớ: loại căn (`Unit.propertySubType`), phí (`Listing.feeInclusion`), nội thất (`Listing.furnished`), người ở (`Listing.occupantType`).
- Trường riêng chọn một do lần nạp tạo ra lấy một lựa chọn cho mỗi nhóm cách viết; các cách viết phụ của nhóm thành cặp của trường ấy.
- Không nhớ cách viết dài hơn 40 ký tự hay mang dữ liệu người (số điện thoại, tên): bỏ qua cả cặp, không cắt bớt.

## Where in the code

`src/modules/company-config/`, bảng trong `db/migrations/010_lop_rieng_cua_san.sql`, ghi qua `/api/v1/company-layer`. Màn xem lại và sửa: `/company-layer?part=aliases` (`src/modules/company-config/ui/`), nút theo bảng quyền như hàng 9e.

## History

Thêm ở hàng 7e (lớp riêng của sàn), 13/11/2026; chủ kho duyệt phạm vi và kế hoạch cùng ngày. Hàng NT-C2 (`_acceptance/nap-tep-gia-tri-theo-nhom/`), 19/12/2026: đọc theo khoá nhóm, nhớ thêm bốn trường.
