---
type: entity
title: CompanyWorkArea (Vùng làm việc)
links:
  [
    ontology/entities/CompanyWorkArea.yaml,
    ontology/entities/ImportRun.yaml,
    db/migrations/066_boi_canh_va_vung_lam_viec.sql,
    wiki/decisions/0092-boi-canh-lan-nhap-va-may-bo-sung.md,
  ]
sources:
  [
    "_acceptance/nap-tep-khai-niem-moi/contract.md",
    "_acceptance/nap-tep-khai-niem-moi/design.md",
    "_acceptance/nap-tep-boi-canh-va-bo-sung/contract.md",
  ]
---

# CompanyWorkArea (Vùng làm việc)

## Definition

Một dự án (và phân khu khi biết) mà một sàn hay làm, kèm loại hình (`propertySubType`) và đơn vị giá người của sàn
quen dùng ở đó. Lần nạp tệp sau đoán sẵn bối cảnh từ các dòng này thay vì hỏi lại. Là dữ liệu của sàn nên mang
`companyId` bắt buộc. Riêng của ta; RESO không có. Không gọi là `Workspace`: module `workspace` là màn Hôm nay và điều
hướng.

## Rules

- Tên trường theo `Listing`, `Subdivision` và `Complex`: dự án là `subdivisionName` (RESO `SubdivisionName`), phân khu
  là `complexName` (RESO `ComplexName`). Một tên RESO không mang hai nghĩa trong kho.
- Mỗi dòng thuộc đúng một sàn từ lúc ghi và không chuyển sang sàn khác (quan hệ `works_in` của `Company`).
- Khác bối cảnh lần nhập ([import-run](import-run.md), danh sách `contexts`): bối cảnh sống và mất cùng một lần nạp tệp;
  vùng làm việc là của sàn, dùng lại cho nhiều lần nạp.
- Mỗi cặp dự án và phân khu của một sàn có một dòng (`work-area-one-place`). Dự án là của danh mục hoặc sàn tự tạo, đúng
  một trong hai.
- Chỉ lần nhập đã xong mới ghi: lượt ghi cuối ghi vùng, kèm lúc dùng gần nhất. Lần nhập dở không dạy gì. Hoàn tác thì vùng
  lui về lần nhập còn đứng gần nhất đã dùng nó, và gỡ khi không còn lần nào (`work-area-follows-finished-imports`).
- Lần nạp sau đoán theo từng điều: các vùng cùng một dự án thì điền dự án ấy; nhiều dự án thì điền dự án dùng gần nhất.
  Cả hai đều hỏi: chưa ai trả lời thì căn chưa mang dự án nào. Điều chính tệp nói luôn thắng vùng làm việc.
- Đơn vị giá máy đoán từ các số trong tệp không thay đơn vị đang nhớ khác Đồng; chỉ người chọn, hoặc tiêu đề cột giá
  chào nói đơn vị, mới thay. Đơn vị đang nhớ chỉ làm ô giá bị hỏi khi dự án của tệp đã rõ: dự án chưa ai xác nhận, hay
  dự án người vừa đổi đi, thì không hỏi gì.
- Không quyền mới: ai được nạp tệp thì đọc và ghi được vùng qua chính lần nạp ấy; không màn nào liệt kê vùng.

## Where in the code

`src/modules/company-config/work-areas.ts` (đọc, nhớ, quên), gọi từ `src/modules/imports/store.ts`; phép đoán ở
`src/modules/imports/file-context.ts`. Bảng `company_work_areas` ở migration `066_boi_canh_va_vung_lam_viec.sql`.

## History

Thêm ở hàng NT-F (nap-tep-khai-niem-moi), 10/12/2026; chủ kho duyệt phạm vi và kế hoạch cùng ngày. Lượt chấm 2 (11/12)
bắt hai tên trường lệch kho (`projectName`, và `subdivisionName` mang nghĩa phân khu); đổi thành `subdivisionName` và
`complexName` trước khi có bảng.

Hàng NT-D (nap-tep-boi-canh-va-bo-sung), 22/12/2026: có bảng, có người ghi và người đọc. Loại hàng đổi từ `propertyType` hai
giá trị sang `propertySubType`, vì hàng sau cần loại hình của từng căn (Hỏi-3 ở Cổng Phạm vi).
