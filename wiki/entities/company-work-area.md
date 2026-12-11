---
type: entity
title: CompanyWorkArea (Vùng làm việc)
links: [ontology/entities/CompanyWorkArea.yaml, ontology/entities/ImportRun.yaml]
sources:
  ["_acceptance/nap-tep-khai-niem-moi/contract.md", "_acceptance/nap-tep-khai-niem-moi/design.md"]
summary: dự án sàn hay làm, để lần nạp tệp sau đoán bối cảnh
---

# CompanyWorkArea (Vùng làm việc)

## Definition

Một dự án (và phân khu khi biết) mà một sàn hay làm, kèm loại hàng (`Residential`, `Land`) và đơn vị giá người của sàn
quen dùng ở đó. Lần nạp tệp sau đoán sẵn bối cảnh từ các dòng này thay vì hỏi lại. Là dữ liệu của sàn nên mang
`companyId` bắt buộc. Riêng của ta; RESO không có. Không gọi là `Workspace`: module `workspace` là màn Hôm nay và điều
hướng.

## Rules

- Tên trường theo `Listing`, `Subdivision` và `Complex`: dự án là `subdivisionName` (RESO `SubdivisionName`), phân khu
  là `complexName` (RESO `ComplexName`). Một tên RESO không mang hai nghĩa trong kho.
- Mỗi dòng thuộc đúng một sàn từ lúc ghi và không chuyển sang sàn khác (quan hệ `works_in` của `Company`).
- Khác bối cảnh lần nhập ([import-run](import-run.md), danh sách `contexts`): bối cảnh sống và mất cùng một lần nạp tệp;
  vùng làm việc là của sàn, dùng lại cho nhiều lần nạp.
- Cả bốn thao tác (thêm, xem, sửa, gỡ) khai `later: NT-D` trong tệp thực thể: hàng NT-D dựng bảng, cách ly theo dòng và
  cửa ghi.

## Where in the code

Chưa có mã: hàng NT-F chỉ đặt khái niệm vào ontology và kiểu sinh `CompanyWorkArea` trong `src/generated/ontology.ts`.
Module sở hữu là `company-config` (`architecture/modules.yaml`); bảng đến ở NT-D qua `/new-migration`.

## History

Thêm ở hàng NT-F (nap-tep-khai-niem-moi), 10/12/2026; chủ kho duyệt phạm vi và kế hoạch cùng ngày. Lượt chấm 2 (11/12)
bắt hai tên trường lệch kho (`projectName`, và `subdivisionName` mang nghĩa phân khu); đổi thành `subdivisionName` và
`complexName` trước khi có bảng.
