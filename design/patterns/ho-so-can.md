---
nhom: ho-so-can
doi_tuong: Phần màn trình hồ sơ một căn cạnh Bảng hàng (ngăn hồ sơ) và toàn màn trên điện thoại.
khuon:
  ten: RecordPanel
  nhap: "@/components/candidate/record-panel"
nhan_dien:
  - "src/modules/listings/ui/listing-record.tsx"
  - "src/modules/listings/ui/listing-record-full.tsx"
mau_dang_chay:
  tep: "src/modules/listings/ui/listing-record-full.tsx"
khe_bat_buoc: [title, summary, sections]
cam_ngoai_khuon: [Sheet, Dialog, DataGrid]
ngoai_le: []
nhan_viec: Đầu chủ mở một căn cạnh Bảng hàng, đọc đủ thông tin của căn và lần chào, sửa, xác nhận và xem lịch sử
---

Phần màn Hồ sơ căn trong màn Bảng hàng (`inventory`). Khuôn ruột theo `solution-crm-4` (Cổng Phạm vi hàng 3b), khung là
`RecordPanel`. Tệp này có từ hàng 3c (G-2911-39) để bốn hàng cùng thêm vào hồ sơ — 3c, 12, 15, 19b — có một chỗ ghi thứ
tự phần và khe cho nút, chủ kho chốt thứ tự MỘT lần. Hàng sau thêm vào hồ sơ thì điền khe ở đây, không tự chọn chỗ.

## Triết lý

Một căn một hồ sơ, đọc từ trên xuống: ảnh, tóm tắt, độ tươi và mức đủ, rồi các phần theo thứ tự cố định, lịch sử cuối cùng.
Việc của cả hồ sơ nằm ở đầu hồ sơ (nút chép liên kết, «…»); việc của một phần nằm ở đầu chính phần ấy, bên phải tên phần.
Không phần nào tự nổi lên đầu; không nút thứ hai cho cùng một việc.

## Thứ tự phần

| #   | Phần                                          | `data-slot`                                    | Hàng chủ | Ghi chú                                                     |
| --- | --------------------------------------------- | ---------------------------------------------- | -------- | ----------------------------------------------------------- |
| 1   | Ảnh bìa và dải ảnh                            | `record-photos`                                | 15       | điện thoại: ảnh bìa toàn bề ngang, dải ảnh vuốt             |
| 2   | Tóm tắt: trạng thái, giá chào, nơi            | `record-summary`                               | 3, 3h    |                                                             |
| 3   | Về tay và mức Thuế phí đã tính                | `record-net`                                   | 19, 19b  | dòng «Về tay … · theo mức từ <ngày>» ngay dưới giá          |
| 4   | Xác nhận lúc · mức đủ thông tin · «Còn thiếu» | `listing-confirmation`, `listing-completeness` | 3b, 15   | khung «Còn thiếu» của Sẵn sàng bán dùng chính danh sách này |
| 5   | Căn (thuộc tính của căn)                      | `listing-unit`                                 | 3b, 3h   |                                                             |
| 6   | Lần chào đang xem                             | `listing-offer`                                | 3b, 3g   |                                                             |
| 7   | Các lần chào của căn                          | `listings-of-unit`                             | 3b       |                                                             |
| 8   | Lịch sử                                       | `listing-history`                              | 3c       | luôn cuối hồ sơ                                             |

## Khe

| Chỗ        | Khe                                          | Hàng   | Ví dụ                                         |
| ---------- | -------------------------------------------- | ------ | --------------------------------------------- |
| Đầu hồ sơ  | `actions` — nút chép liên kết                | 3      | biểu tượng liên kết                           |
| Đầu hồ sơ  | `more` — menu «…» cho việc hiếm của cả hồ sơ | 12     | «Gắn sang căn khác»                           |
| Đầu phần 4 | `primary` — một nút chính theo trạng thái    | 15     | «Sẵn sàng bán» khi Chưa đủ để rao hay Tạm giữ |
| Đầu phần 6 | `sectionAction` — nút của phần lần chào      | 3g, 3c | «Sửa», «Đã xác nhận với chủ nhà»              |
| Đầu phần 5 | `sectionAction`                              | 3e     | «Báo sai thông tin»                           |
| Phần 1     | `photos`                                     | 15     | thêm, đổi bìa, gỡ ảnh                         |
| Phần 3     | `net`                                        | 19b    | «Về tay 2,88 tỷ · theo mức từ 01/11/2026»     |
| Chân hồ sơ | `footer` — việc với người giữ căn            | 3e     | «Hỏi đầu chủ»                                 |

Một phần có hai nút đầu phần thì nút phụ («Đã xác nhận với chủ nhà») đứng trái nút «Sửa», cùng dáng nút phụ.

Điện thoại (dưới 768 px): đầu phần có từ hai nút thì các nút xuống một hàng ngay dưới tên phần, tên phần giữ một dòng
(lối X, chờ chủ kho chốt cùng bản nháp bốn hàng; lối Y là nút phụ vào «…» của phần). Một nút thì giữ cạnh tên phần như
máy tính.

## Màn mẫu

Màn: inventory

## Khổ so

360, 414, 1024, 1440

## Mặt so

- Thứ tự phần
- Nút đầu hồ sơ và đầu phần
- Ảnh
- Trạng thái tải, lỗi, không đủ quyền
- Chữ và nhãn
- Quyền theo vai
- Điện thoại

## Dùng khi

Hồ sơ một bản ghi mở từ một dòng của Bảng hàng: căn và các lần chào của nó.

## Không dùng

Danh sách nhiều dòng (dùng họ Lưới, `design/patterns/luoi.md`); hộp sửa nhiều trường mở từ hồ sơ là hộp của phần, không
phải một hồ sơ thứ hai.

## Ví dụ sai

```tsx
// Nút của một phần đặt ở chân hồ sơ, xa phần nó sửa
<RecordPanel footer={<Button>Đã xác nhận với chủ nhà</Button>} />
```
