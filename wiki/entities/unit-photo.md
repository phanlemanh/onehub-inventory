---
type: entity
title: UnitPhoto (Hình ảnh của căn)
links: [ontology/entities/UnitPhoto.yaml]
sources:
  [
    "_acceptance/anh-va-san-sang-ban/contract.md",
    "docs/superpowers/specs/2026-11-29-anh-va-san-sang-ban-design.md",
    "https://dd.reso.org/DD2.1/",
  ]
summary: ảnh sàn giữ về một căn của mình, hai ngăn Gửi được và Nội bộ
---

# UnitPhoto (Hình ảnh của căn)

## Definition

Một ảnh sàn giữ về một căn của mình: căn danh mục, hay căn chờ khớp cho tới khi danh mục có căn ấy. Ảnh nằm ở một trong
hai ngăn: Gửi được (ảnh căn gửi được cho khách, một ảnh là ảnh bìa) hay Nội bộ (sổ, hợp đồng, giấy tờ chủ nhà). Mọi lần
chào của sàn trên căn ấy thấy cùng một bộ ảnh; chào lại lần sau không phải tải lại. Lệch RESO `Media` (ảnh gắn
`Property`) có chủ ý, như Quỹ hàng ADR-0014: sổ chụp ở ngăn Nội bộ là giấy của căn, không của lần chào.

## Rules

- Một ảnh trỏ đúng một căn của sàn. Căn chờ khớp được khớp vào căn danh mục thì ảnh của nó dời sang căn ấy, nối sau ảnh
  sẵn có; căn đích đã có ảnh bìa thì giữ bìa; vượt 30 ảnh vẫn giữ đủ. Hoàn tác lần nhập sau khi khớp không dời ảnh về.
- Căn có ảnh Gửi được thì có đúng một ảnh bìa: ảnh Gửi được đầu tiên tự là bìa, «Đặt làm ảnh bìa» đổi bìa, gỡ bìa thì ảnh
  Gửi được kế tiếp thành bìa. Ảnh Nội bộ không bao giờ là bìa.
- Ai thấy ngăn Nội bộ: Trưởng nhóm, và Đầu chủ giữ lần chào đang mở trên căn. Căn chưa ai giữ hay lần chào mới nhất đã
  đóng thì chỉ Trưởng nhóm. Đổi người giữ thì người cũ mất Nội bộ ngay lần đọc kế. Chặn ở cơ sở dữ liệu
  (`app.can_see_unit_internal`), không chỉ ẩn trên màn.
- Ai tải, gỡ, đặt bìa, chuyển ngăn: Trưởng nhóm; Đầu chủ giữ căn ở cả hai ngăn; căn chưa ai giữ thì Đầu chủ nào cũng sửa
  ngăn Gửi được (`app.can_change_unit_photos`). Chuyển ngăn cần quyền ở cả hai ngăn.
- Mọi người đọc được Bảng hàng thấy ngăn Gửi được, kể cả Quản trị sàn (chỉ đọc).
- Gỡ ảnh xoá hẳn hai bản byte (gốc và nhẹ); dòng ảnh ở lại kèm người và lúc gỡ, không lần đọc nào hiện lại (Hỏi-7).
- Mỗi ngăn tối đa 30 ảnh; máy chủ xét byte đầu tệp (JPEG, PNG, WebP), không xét đuôi tên (Hỏi-8).
- Bảng ca của vai × việc × tình trạng giữ căn viết trước ở `src/modules/listings/photos/bang-quyen-anh.json`; hàm cơ sở
  dữ liệu và bản TypeScript đều được kiểm trên bảng ấy.

## Where in the code

Bảng `unit_photos` (dòng ảnh) và `unit_photo_files` (byte trên máy dev, CI và lượt chấm), hai hàm quyền và trigger «ảnh đi
theo khi khớp» ở `db/migrations/024_anh_cua_can.sql`. Luật thuần ở `src/modules/listings/photos/rules.ts`, bản TypeScript
của luật quyền ở `src/modules/listings/photos/can-see-internal.ts`. Bài kiểm: `tests/db/anh-can-quyen.db.test.ts`,
`tests/anh-can-quyen.test.ts`, `tests/anh-can-tep.test.ts`; bộ cách ly `db/tests/cach-ly.sql`.

## History

Thêm ở hàng 15 (ảnh và Sẵn sàng bán), 29/11/2026: chủ kho duyệt phạm vi và kế hoạch cùng ngày; quyết định 0059.
