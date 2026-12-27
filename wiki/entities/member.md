---
type: entity
title: Member (Thành viên)
links:
  [
    ontology/entities/Member.yaml,
    db/migrations/003_moi_nguoi_gan_vai.sql,
    db/migrations/006_bang_quyen_theo_vai.sql,
    ontology/actions.yaml,
    src/modules/identity/members.ts,
  ]
sources:
  [
    _acceptance/moi-nguoi-gan-vai/contract.md,
    _acceptance/bang-quyen-theo-vai/contract.md,
    _acceptance/doi-vai-khong-de-len-nhau/contract.md,
    wiki/decisions/0016-permission-model.md,
    wiki/decisions/0062-member-thuoc-identity.md,
  ]
summary: người làm việc trong một sàn, với vai sàn giao
---

# Member (Thành viên)

## Definition

Một người làm việc trong một sàn, với các vai sàn giao (một hay nhiều trong bốn vai của `ontology/roles.yaml`) và tên
sàn đặt cho người ấy. Tương ứng tài nguyên `Member` của RESO 2.1. Cùng một tài khoản đăng nhập có thể là thành viên của
nhiều sàn; mỗi sàn là một dòng riêng.

## Rules

- Tập vai không rỗng, không lặp, lấy trong bốn vai đã khai.
- Ai xem danh sách, mời người và đổi vai do bảng quyền quyết (`ontology/actions.yaml`, ba thao tác `listMembers`,
  `inviteMember`, `changeMemberRoles`); hôm nay chỉ Quản trị sàn của sàn đang làm. Mỗi người đọc được dòng của chính
  mình; đọc thẳng bảng thành viên cũng theo luật ấy.
- Mỗi sàn luôn còn ít nhất một Quản trị sàn.
- Lần đổi vai mang theo bộ vai mà người bấm đã thấy. Vai đã bị người khác đổi trước thì lần lưu bị từ chối, không ghi gì, và
  hộp «Đổi vai» hiện bộ vai mới để chọn lại. Bộ vai đang có đã đúng bằng bộ vai muốn lưu thì trả thành công và không ghi thêm.
  Luật nằm ở mã (`setMemberRoles`), không ở hàm cơ sở dữ liệu, nên mã sản phẩm chỉ có một chỗ gọi hàm ấy.
- Mỗi sàn giữ tên riêng của người; sàn khác không thấy, và mời một email đã có ở sàn khác trả lời như email mới.
- Chỉ gỡ được người đã khoá và không còn căn hay khách nào đứng tên (`removeMember`, hàng 18c). Người đã gỡ rời danh sách
  nhưng dòng còn đó để tên vẫn đúng trên lịch sử căn, khách và nhật ký; không căn hay khách nào gán được cho họ nữa.
  Mời lại cùng email thì dòng ấy sống lại với vai mới.

## Where in the code

- Cột vai, tên, người mời và bốn hàm hẹp: `db/migrations/003_moi_nguoi_gan_vai.sql`; ba hàm hỏi bảng quyền qua
  `app.allowed`, luật đọc theo dòng thu hẹp theo bảng: `db/migrations/006_bang_quyen_theo_vai.sql`.
- Bảng quyền: `ontology/actions.yaml`; tính phạm vi `src/modules/identity/permissions.ts`; cửa API
  `src/modules/identity/require-action.ts`.
- Logic và đường `/api/v1/members`: `src/modules/identity/members.ts`, `src/modules/identity/members-http.ts`; thư mời
  `src/modules/identity/invite-mail.ts`; danh sách vai `src/modules/identity/roles.ts`.
- Gỡ khỏi sàn: `db/migrations/050_go_thanh_vien.sql` (cột `removed_at`, hàm `app.member_remove`, chốt chặn gán cho người
  đã gỡ); cửa `POST /api/v1/members/[id]/remove`.
- Màn Thành viên: `src/app/(app)/settings/members/`; mỗi dòng một nút «…» (Đổi vai, Khoá hay Mở khoá, Gỡ khỏi sàn). Bài kiểm: `tests/db/moi-nguoi.db.test.ts`, `tests/db/doi-vai-khong-de.db.test.ts`, `tests/e2e-db/members.spec.ts`.

## History

Bảng thành viên (chỉ ai thuộc sàn nào) có từ hàng 8, 11/11/2026. Vai, tên theo sàn, lời mời từ hàng 9, 11/11/2026 (hồ sơ
`_acceptance/moi-nguoi-gan-vai/`, quyết định [0022](../decisions/0022-moi-nguoi-gan-vai.md)). Quyền quản trị người
chuyển vào bảng quyền chung ở hàng 9a, 12/11/2026 (hồ sơ `_acceptance/bang-quyen-theo-vai/`).

Hàng 9e, 12/11/2026: mục Thành viên của thanh bên và màn Thành viên hiện theo ô `listMembers` của bảng quyền, không so tên vai; nút Mời và Đổi vai đi qua `PermittedAction`; máy chủ trả 403 thì hộp thoại hiện câu «Không đủ quyền làm việc này» và trang làm mới (hồ sơ `_acceptance/bo-nut-theo-quyen/`, quyết định [0025](../decisions/0025-bo-nut-theo-quyen.md)).

Hàng 9c, 14/11/2026: màn Thành viên xếp lại theo khối ReUI `solution-users-8` (họ màn Danh sách khung) và hộp mời theo dáng `dialog-2`; quyền và luật mời không đổi (hồ sơ `_acceptance/thanh-vien-chon-tu-reui/`, quyết định [0033](../decisions/0033-ho-man-danh-sach-khung.md)).

Hàng 18a, 14/12/2026: Quản trị sàn khoá được người đã nghỉ. Người bị khoá giữ dòng và lịch sử, nhưng không cửa nào của sàn
ấy mở cho họ; sàn khác không đổi. Căn và khách của họ chuyển qua một [lần bàn giao](member-handover.md) (hồ sơ
`_acceptance/khoa-nguoi-ban-giao/`).

Hàng 18c, 18/12/2026: Quản trị sàn gỡ được người đã khoá ra khỏi sàn, khi người ấy không còn căn hay khách đứng tên. Mỗi
dòng của màn Thành viên gom việc vào một nút «…» (chủ kho chọn lối B). Lần gỡ ghi một dòng nhật ký quản trị; mời lại cùng
email đưa người trở về (hồ sơ `_acceptance/go-thanh-vien/`).
