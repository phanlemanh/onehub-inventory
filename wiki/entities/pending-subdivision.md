---
type: entity
title: PendingSubdivision (Dự án chờ khớp)
links:
  [
    ontology/entities/PendingSubdivision.yaml,
    ontology/entities/Subdivision.yaml,
    ontology/entities/PendingUnit.yaml,
    wiki/decisions/0089-nguon-du-an-vnre.md,
    wiki/decisions/0091-du-an-cho-khop.md,
  ]
sources:
  [
    "_acceptance/khai-niem-dat-duong-dia-chi/contract.md",
    "_acceptance/khai-niem-dat-duong-dia-chi/design.md",
    "_acceptance/du-an-cho-khop/contract.md",
    "_acceptance/danh-muc-du-an-vnre/contract.md",
  ]
summary: dự án sàn gõ mà danh mục chung chưa có, chờ khớp
---

# PendingSubdivision (Dự án chờ khớp)

## Definition

Một dự án sàn gõ mà danh mục dùng chung chưa có, giữ nguyên chữ sàn gõ (`name`). Khi danh mục có dự án ấy, dòng này khớp
vào dự án của danh mục (`subdivisionKey`, trỏ `Subdivision`). Là dữ liệu của sàn nên mang `companyId` bắt buộc; danh mục
không bao giờ đổi theo. Riêng của ta, RESO không có. Tên là `PendingSubdivision`, không phải `PendingComplex`: ở kho này
`Subdivision` là dự án, `Complex` là phân khu.

## Rules

Luật `pending-subdivision-one-spelling`:

- một sàn có một dự án chờ khớp cho mỗi cách viết đã chuẩn hoá (bỏ dấu, gộp khoảng trắng, chữ thường);
- người có quyền nối một lần thì mọi căn chờ của dự án chờ ấy mang dự án của danh mục; máy không tự nối vì trùng tên;
- chữ sàn gõ ở lại trên chính dòng đã khớp, làm tên gọi riêng của sàn cho dự án ấy, nên `CompanyCatalogAlias` không đổi.

Dự án chờ sống qua căn chờ: người có quyền gán dự án chọn một tên mới thì dự án được tạo cùng lúc, không còn căn nào mang thì
nó thôi hiện ở gợi ý. Tên đã có trong danh mục thì dùng dự án của danh mục, không tạo. Căn mang dự án chờ không phép khớp nào
đụng tới ([0091](../decisions/0091-du-an-cho-khop.md)).

Nối và gỡ nối (hàng DT-11) làm ở Dữ liệu sàn. Nối ghi `subdivisionKey`, chuyển mọi căn còn dùng sang dự án danh mục rồi chạy
luật khớp; căn mà căn danh mục của nó đang có lần chào mở thì mang dự án và chờ tiếp. Mỗi căn đến qua chỗ nối nhớ dự án của
sàn đã dẫn nó tới, nên gỡ nối trả về đúng những căn ấy, trừ căn người đã đổi dự án và căn có lần chào đã chuyển hẳn sang căn
danh mục. Dự án đã gỡ nối thì tên của nó dẫn về chính nó, kể cả khi danh mục có dự án trùng tên. Chọn dự án của sàn bằng khoá
thì là chính nó khi danh mục có hai dự án cùng tên; gõ tên thì máy hỏi lại.

Lần nhập tệp đang chạy hỏi chỗ nối ở mỗi lô, nên mọi căn chờ của nó ở cùng một dự án dù ai nối hay gỡ giữa chừng. Nó cũng nhớ
dự án danh mục lúc mở tệp, nên căn danh mục của dự án ấy không bị bỏ khi chỗ nối vừa gỡ.

## Where in the code

Mô hình ở `ontology/entities/PendingSubdivision.yaml`, module chủ `company-config` (`architecture/modules.yaml`), cạnh
`PendingUnit`. Bảng và luật theo dòng: `db/migrations/061_du_an_cho_khop.sql`; `063_du_an_cho_hoi_quyen_mot_lan.sql` cho hai luật
quyền hỏi một lần mỗi câu và thu quyền thêm về ba cột. Luật tên và cửa tìm:
`src/modules/company-config/project-names.ts` và `projects.ts`. Nối và gỡ nối: `src/modules/company-config/project-link.ts`,
`db/migrations/070_noi_du_an.sql`; lần nhập đi theo chỗ nối: `followLinks` ở `projects.ts` và
`src/modules/imports/store.ts`.

## History

Thêm ở hàng DT-4 (khai-niem-dat-duong-dia-chi), 18/12/2026: chỉ khai khái niệm, nhãn và kiểu; bảng, cửa ghi và màn đến
ở DT-5.

Hàng DT-5 (du-an-cho-khop), 20/12/2026: có bảng, cửa tìm và cửa ghi; căn chờ trỏ tới dự án chờ.

Hàng DT-11 (danh-muc-du-an-vnre), 23/12/2026: nối được với dự án của danh mục và gỡ nối được; `subdivisionKey` hết trống.
