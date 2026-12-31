---
nhom: hop-thu
doi_tuong: Màn một người đọc và trả lời nhiều cuộc trò chuyện — danh sách người ở một bên, dòng tin và ô viết ở giữa, thông tin làm việc của người ấy ở cạnh.
khuon:
  ten: InboxScreen
  nhap: "@/modules/messaging/ui"
nhan_dien:
  - "src/app/(app)/inbox/**/page.tsx"
mau_dang_chay:
  tep: "src/modules/messaging/ui/inbox/inbox-screen.tsx"
khe_bat_buoc: [conversation-list, conversation, write-box, context-column]
cam_ngoai_khuon: [DataGrid, DataGridTable, Table, DataRegion]
ngoai_le: []
nhan_viec: Đầu chủ mở Hộp thư nhiều lần mỗi ngày, đọc tin chủ nhà của căn mình giữ và tự bấm gửi câu trả lời
---

Họ màn Hộp thư (`inbox` trong `design/screens/_shared.yaml`), mở ở hàng ZL-2 (`_acceptance/hop-thu-doc-va-tra-loi`). Chủ kho chọn
dáng ba vùng ngày 2026-12-24 trên bản mẫu bấm được («Chốt như vậy») và duyệt Cổng Phạm vi cùng ngày («Duyệt trang mới»), nhận Hỏi-5:
lập họ mới. Khuôn và nhận diện ở trên do bộ đọc bản đồ khuôn của kit đọc; bốn mục Triết lý, Màn mẫu, Khổ so, Mặt so do lưới chứng
minh màn của kho đọc (`tools/proof_gate/check.py`, quyết định 0019).

## Triết lý

Quen như Zalo, cộng thứ Zalo không có: các căn đang nói tới nằm ngay cạnh cuộc trò chuyện. Người dùng đọc, nhìn căn, trả lời, mà
không rời màn.

Người luôn bấm gửi. Mỗi tin nói đúng điều đã biết về nó: đang gửi, đã chuyển, chưa đi vì sao, hay chưa rõ. Màn không đoán, không tự
gửi lại.

Việc chưa làm được thì chỗ của nút là một dòng chữ có ổ khoá nói lý do, không phải một nút mờ. Phần đang viết không bao giờ mất vì
kết nối, vì chuyển cuộc, hay vì căn vừa đổi người giữ. Với chủ nhà chưa nhắn tới, ô viết của cuộc là ô lời chào kết bạn (ZL-4).

Màn chỉ có một chỗ nên không có cột trái (C-2). Không mục nào mang số đếm.

## Khe

| Chỗ            | Khe                                                                                 | Bắt buộc | Ví dụ                             |
| -------------- | ----------------------------------------------------------------------------------- | -------- | --------------------------------- |
| Vùng trái      | `conversation-list` — ô tìm, thẻ lọc, mỗi người một dòng                            | có       | tên, tin cuối, giờ, «Chờ trả lời» |
| Trên vùng trái | `list-notice` — một câu nói điều người đọc cần biết về cả danh sách                 | không    | «Có tin từ người chưa nhận ra…»   |
| Vùng giữa      | `conversation` — đầu cuộc có tên và một nút trạng thái, dưới là dòng tin tự cuộn    | có       | «Xong», «Mở lại»                  |
| Đáy vùng giữa  | `write-box` — hai ngăn «Trả lời» và «Ghi chú nội bộ», một nút, hoặc dòng chữ ổ khoá | có       | «Gửi», «Chưa gửi được lúc này.»   |
| Vùng phải      | `context-column` — thông tin làm việc của người ấy, chỉ đọc, mỗi mục mở được hồ sơ  | có       | «Căn của chủ nhà này»             |

Từ 1280 trở lên có đủ ba vùng, vùng phải đóng mở được. Hẹp hơn 1280 thì vùng phải thành một dải trên cuộc, bấm vào mở ngăn. Hẹp hơn
768 thì danh sách và cuộc trò chuyện là hai bước; cuộc trò chuyện che thanh đáy, nút quay lại trả về đúng dòng.

Từ 768 trở lên, khi hồ sơ căn đứng cạnh để ghi cuộc gọi thì danh sách và vùng phải tạm cất, để tin đang trả lời đọc trọn được. Đóng
hồ sơ thì hai vùng trở lại đúng chỗ đang cuộn (`_acceptance/hop-thu-canh-ho-so`).

## Màn mẫu

Màn: inbox

## Khổ so

360, 414, 1024, 1440

## Mặt so

- Ba vùng và cách chúng gập lại
- Danh sách: dòng người, thẻ lọc, ô tìm
- Dòng tin: tin tới, tin đi, ghi chú, trạng thái chuyển
- Ô viết và dòng chữ thay nút
- Cột thông tin làm việc
- Trạng thái chờ, rỗng, lỗi, không đủ quyền, mất kết nối
- Chữ và nhãn
- Điện thoại

## Dùng khi

Một người có nhiều cuộc trò chuyện với người ngoài sàn, và mỗi lần trả lời cần nhìn dữ liệu của sàn về người ấy.

## Không dùng

Một bản ghi có phần ghi chú hay lịch sử: đó là phần của hồ sơ (`design/patterns/ho-so-can.md`). Danh sách việc trong ngày: dùng họ
Trang chủ (`design/patterns/trang-chu.md`). Danh sách để lọc và sửa từng ô: dùng họ Lưới (`design/patterns/luoi.md`).

## Ví dụ sai

```tsx
<Button disabled={!connected}>Gửi</Button>
```

Nút mờ không nói vì sao. Chưa gửi được thì chỗ của nút là dòng chữ có ổ khoá, và lý do nằm ngay trên ô viết.
