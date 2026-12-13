---
slug: khoa-nguoi-ban-giao
at: 2026-12-13T21:30:00Z
route: http://localhost:3486/proto/khoa-nguoi-ban-giao (dev server cổng 3486 của dãy A, dữ liệu giả, không cơ sở dữ liệu)
material: real-components
context: standalone
context_scenes: []
reaction: nac-1 (gui-kem-the-gate-1-5)
options:
divergence: skipped — màn theo khuôn danh-sach-khung có sẵn (màn mẫu members), không còn hai hướng bố cục khả dĩ
ds_skill: inventory-ui
states: [ready, dialog-filled, dialog-missing, empty, loading, error, forbidden, no-list-agent]
breakpoints: [mobile-360, desktop-1440]
themes: [light, dark]
patched: 3
deferred: 1
---

# design-pass — khoa-nguoi-ban-giao

Hỏi-5 của Cổng Phạm vi: bản bấm được của màn Bàn giao và hộp Bàn giao, trình ở Gate 1.5. Ghép từ component thật của kho:
`FramedList`, `ListFace`, `FormDialog` (luật báo thiếu), `Select`, `Badge`, `PageState`. Bản mẫu nằm ở
`src/app/(app)/proto/[slug]/khoa-nguoi-ban-giao.tsx` và được gỡ trước Cổng Bằng chứng (vùng G cho theo luật 31). Ảnh chụp
bằng khung trình duyệt của app, không chạy Playwright vì C đang giữ `s4`.

## Ma trận capture

| state          | breakpoint   | theme | file                                                         |
| -------------- | ------------ | ----- | ------------------------------------------------------------ |
| ready          | desktop-1440 | light | evidence/design-pass/ready--desktop-1440--light.png          |
| ready          | desktop-1440 | dark  | evidence/design-pass/ready--desktop-1440--dark.png           |
| ready          | mobile-360   | light | evidence/design-pass/ready--mobile-360--light.png            |
| ready          | mobile-360   | dark  | evidence/design-pass/ready--mobile-360--dark.png             |
| dialog-filled  | desktop-1440 | light | evidence/design-pass/dialog-filled--desktop-1440--light.png  |
| dialog-filled  | desktop-1440 | dark  | evidence/design-pass/dialog-filled--desktop-1440--dark.png   |
| dialog-filled  | mobile-360   | light | evidence/design-pass/dialog-filled--mobile-360--light.png    |
| dialog-filled  | mobile-360   | dark  | evidence/design-pass/dialog-filled--mobile-360--dark.png     |
| dialog-missing | tablet-1024  | dark  | evidence/design-pass/dialog-missing--tablet-1024--dark.png   |
| empty          | mobile-360   | dark  | evidence/design-pass/empty--mobile-360--dark.png             |

Bốn trạng thái `loading`, `error`, `forbidden`, `no-list-agent` mở được trên bản mẫu bằng `?state=`, chưa chụp: chúng là
khuôn chung của kho (`FramedList` chờ, `PageState`).

## Cảnh ngữ-cảnh

- Không có: dòng sổ «bỏ cảnh ngữ-cảnh — …». Bản mẫu chạy trong App Shell thật nhưng ngoài cột hai của Cài đặt. Màn thật
  nằm ở cột ấy như Thành viên và Nhật ký quản trị, vào và ra theo khuôn đã có.

## Findings

### Nhóm 1 — vá-được-trong-từ-vựng-token (đã vá tại chỗ)

- Số «12 căn · 30 khách» chuyển từ khe `secondary` sang dòng phụ của `ListFace`. Khe `secondary` ẩn dưới 56rem, nên trên
  điện thoại người dùng sẽ không thấy việc chính của dòng. Đặc tả UX mục Bàn giao sẽ sửa theo ở S3.
- Không in vế số 0: «5 khách» thay cho «0 căn · 5 khách». Ô chọn của loại có số 0 thì ẩn, đúng đặc tả.
- Dòng xem trước khi chưa chọn đủ nói «Sẽ chuyển 12 căn và 30 khách. Chọn người nhận để xem trước.», không in «…» thay
  tên.

### Nhóm 2 — đòi-đổi-DS/component (chờ Gate 1)

- Đặc tả và E9 nói nút «Bàn giao» tắt tới khi chọn đủ hai người. Luật của kho `submit-not-disabled`
  (`design/decisions.yaml:526`, `FormDialog`) giữ nút luôn bấm được và báo thiếu dưới từng ô. Bản mẫu theo luật của kho.
  Chờ chủ kho ở Gate 1.5 (Hỏi-6): theo luật kho thì sửa câu ấy của E9 và đặc tả.
