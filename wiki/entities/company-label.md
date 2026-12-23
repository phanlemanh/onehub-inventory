---
type: entity
title: CompanyLabel (Nhãn riêng)
links:
  [
    ontology/entities/CompanyLabel.yaml,
    wiki/decisions/0029-cau-hinh-san-dua-vao-danh-tinh-va-danh-muc.md,
  ]
sources:
  [
    "_acceptance/lop-rieng-cua-san/contract.md",
    "_acceptance/danh-muc-can-nhu-onehub-invest/de-xuat-nhap-la-luc-anh-xa.md",
  ]
summary: nhãn riêng của sàn
---

# CompanyLabel (Nhãn riêng)

## Definition

Chữ một sàn dùng thay nhãn chuẩn của một khái niệm («Block» thay «Toà»). Bảng của sàn: có `company_id` và luật theo dòng; trang khách không đọc nhãn riêng (SP-4).

## Rules

Một nhãn đang dùng cho mỗi khái niệm; khái niệm là trường hay thực thể trong `ontology/labels.yaml`; chữ 1–40 ký tự. Ngừng dùng thì về nhãn chuẩn.

**Luật đã chốt ngày 23/12/2026, phần mềm chưa theo** ([0098](../decisions/0098-luat-loai-hinh-nha.md), câu 5): chữ hiển thị của từng loại hình cũng do mỗi sàn đặt, còn trang khách
giữ chữ chung. Hôm nay sàn chỉ đặt được nhãn cho trường và thực thể, chưa cho từng giá trị như «Biệt thự»; hàng `DT-14` sẽ mở phần này.

## Where in the code

`src/modules/company-config/`, bảng trong `db/migrations/010_lop_rieng_cua_san.sql`, ghi qua `/api/v1/company-layer`. Màn xem lại và sửa: `/company-layer` (`src/modules/company-config/ui/`), nút theo bảng quyền như hàng 9e. Bảng hàng đọc nhãn riêng của sàn đang đăng nhập (`myCompanyLayer`, `labelOverrides`); trang gửi khách không đọc (bài `tests/lop-rieng-cot.test.ts`).

## History

Thêm ở hàng 7e (lớp riêng của sàn), 13/11/2026; chủ kho duyệt phạm vi và kế hoạch cùng ngày.

Luật, 23/12/2026: ghi luật loại hình nhà, câu 5 ([0098](../decisions/0098-luat-loai-hinh-nha.md)) vào trang này. Mô hình và mã chưa đổi.
