---
type: entity
title: CustomField (Trường riêng)
links:
  [
    ontology/entities/CustomField.yaml,
    wiki/decisions/0029-cau-hinh-san-dua-vao-danh-tinh-va-danh-muc.md,
  ]
sources:
  [
    "_acceptance/lop-rieng-cua-san/contract.md",
    "_acceptance/danh-muc-can-nhu-onehub-invest/de-xuat-nhap-la-luc-anh-xa.md",
  ]
summary: trường riêng của sàn
---

# CustomField (Trường riêng)

## Definition

Cột một sàn có mà chuẩn không có. Năm kiểu: chữ, số, ngày, chọn một, có/không. Giá trị nằm trên lần chào (thuộc tính `customFields`, lưu ở bảng lần chào từ hàng 10).

## Rules

Tối đa 20 trường đang dùng, giữ ở cả cửa và cơ sở dữ liệu; chọn một có 1–30 lựa chọn; mã cấp một lần, không đổi, không dùng lại; kiểu không đổi khi sửa; tên không trùng sau khi gấp chữ với trường riêng, nhãn riêng, tiêu đề chuẩn của Bảng hàng (từ hàng 3i có thêm Loại hình, Tầng, Hướng; cùng một danh sách cho màn cài đặt và cho nạp tệp, `LABELABLE_CONCEPTS` trong `layer-types.ts`); trường đã mang tên ấy từ trước giữ tên và vẫn sửa được. Ngừng dùng không xoá giá trị cũ.

Đổi danh sách lựa chọn phải nói đã thấy danh sách nào; danh sách đang có đã khác thì bị từ chối, không ghi gì, kể cả tên. Đổi tên thì chỉ gửi tên, danh sách không bị đụng tới. Hai người cùng đổi một tên thì người sau thắng.

## Where in the code

`src/modules/company-config/`, bảng trong `db/migrations/010_lop_rieng_cua_san.sql`, ghi qua `/api/v1/company-layer`. Màn xem lại và sửa: `/company-layer?part=fields` (`src/modules/company-config/ui/`), nút theo bảng quyền như hàng 9e. Cột riêng hiện trên Bảng hàng sau tám cột chuẩn, theo vị trí (`src/modules/listings/ui/inventory-rows.ts`, `customColumnsOf` trong `rules.ts`). Luật thuần ở `src/modules/company-config/rules.ts`.

## History

Hàng phi-va-truong-rieng-khong-de-len-nhau, 25/12/2026: đổi tên hay đổi lựa chọn từ màn mở trước không còn làm mất lựa chọn người khác vừa thêm; chủ kho duyệt phạm vi cùng ngày.

Thêm ở hàng 7e (lớp riêng của sàn), 13/11/2026; chủ kho duyệt phạm vi và kế hoạch cùng ngày.
