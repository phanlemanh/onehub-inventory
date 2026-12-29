---
nhom: trang-chu
doi_tuong: Trang mở đầu ngày của một người — dòng kết quả cho biết mục tiêu đang ở đâu, dưới đó các khung việc, mỗi dòng việc một nút làm ngay.
khuon:
  ten: FramedList
  nhap: "@/components/candidate/framed-list"
nhan_dien:
  - "src/modules/workspace/ui/today-screen.tsx"
mau_dang_chay:
  tep: "src/modules/workspace/ui/today-screen.tsx"
khe_bat_buoc: [queue-frame, task-row, one-button, result-panel]
cam_ngoai_khuon: [DataGrid, DataGridTable, Table, DataRegion]
ngoai_le: []
nhan_viec: Đầu chủ mở Hôm nay mỗi sáng, gọi hay nhắn chủ nhà những căn giá đứng yên và ghi chủ nhà nói gì
---

Họ màn Trang chủ (`home` trong `design/screens/_shared.yaml`), mở ở hàng 14 (`_acceptance/hom-nay`). Chủ kho duyệt ở Cổng
Phạm vi ngày 2026-12-09, nguyên văn «/acceptance-gate:approve hom-nay duyệt», nhận Hỏi-6: lập họ thứ sáu, đổi luật C-7
của `design/ia.md` từ năm họ thành sáu (sổ `d-20261209T002953Z-42`). Khuôn và nhận diện ở trên do bộ đọc bản đồ khuôn
của kit đọc; bốn mục Triết lý, Màn mẫu, Khổ so, Mặt so do lưới chứng minh màn của kho đọc (`tools/proof_gate/check.py`,
quyết định 0019).

## Triết lý

Mục tiêu → kết quả → hành động. Trang chủ không phải bảng số: đầu trang là một dòng kết quả nói mục tiêu đang ở đâu,
dưới đó là các khung việc sinh ra chính kết quả ấy. Mỗi khung việc là một danh sách người xem làm được ngay, mỗi dòng một
nút làm việc đó; làm xong thì dòng rời khung và dòng kết quả đổi theo, không tải lại trang.

Cạnh nút ghi việc, một dòng có thể mang thêm **nhiều nhất một nút nhắn**. Chủ kho chọn lối A ở Cổng Phạm vi của
`nhan-chu-nha-tu-hom-nay` (Hỏi-1, 24/12/2026): hai nút viền cạnh nhau, nút ghi việc giữ chỗ, chữ và việc như trước. Nhắn không
làm xong việc: dòng ở lại khung và mang dấu đã nhắn, hai số của dòng kết quả không đổi.

Dòng kết quả và khung việc đọc cùng một luật: hai số của dòng là hai số của luật đã dựng danh sách, không đếm lần hai.
Một khung việc nào cũng có đúng một chỉ số nó làm tươi, và một chỉ số nào cũng có ít nhất một khung việc kéo nó lên —
mục «Danh sách việc ↔ chỉ số» ghi cả hai chiều.

Đơn vị gốc là căn và người giữ căn. Trang chỉ hiện việc của chính người xem; người không có việc ở trang thấy câu nói rõ
trang này dành cho ai, không thấy việc của người khác.

## Khe

| Chỗ        | Khe                                                                                                  | Bắt buộc | Ví dụ                             |
| ---------- | ---------------------------------------------------------------------------------------------------- | -------- | --------------------------------- |
| Đầu trang  | `result-line` — dòng kết quả của mục tiêu                                                            | không    | «Hàng tươi 3/5 căn · còn 2 căn …» |
| Khung      | `queue-frame` — một `FramedList`, tên khung là tên danh sách, dòng đếm là số                         | có       | «Gọi chỉnh giá» · «2 căn»         |
| Dòng       | `task-row` — `ListFace` của căn, chữ phụ nói vì sao căn nằm ở đây                                    | có       | «Giá giữ 12 ngày»                 |
| Cuối dòng  | `one-button` — một nút ghi việc của dòng, kèm nhiều nhất một nút nhắn                                | có       | «Ghi cuộc gọi», cạnh nó «Nhắn»    |
| Cạnh khung | `result-panel` — hồ sơ của dòng trong khung hồ sơ chung, nối bằng `ListRecord`; điện thoại: ngăn đáy | có       | hồ sơ căn ở chế độ gọi, ô «Nhắn»  |

## Mở hồ sơ của một dòng

Từ 768, mọi thứ mở từ một dòng đứng trong **khung hồ sơ chung** của ứng dụng (quyết định 0024 và 0110): nổi bên phải, không lớp mờ, danh sách
bên trái vẫn dùng được, mỗi lúc một thứ. Màn nối khung ấy bằng `ListRecord` (`src/components/candidate/list-record.tsx`); hồ sơ căn đã có sẵn ở
`ListingListRecord` của mô-đun `listings`. Màn không dựng ngăn nào của riêng nó. Trên điện thoại, việc ghi và nhắn mở ngăn đáy (`BottomSheet`).

Khung không che trang, nên thanh trái, thanh đầu trang và nút «Lùi» của trình duyệt vẫn bấm được trong lúc đang gõ: đường nào rời trang cũng hỏi
«Bỏ thay đổi?» trước, ở mọi màn có khung này (`src/components/candidate/leave-page.ts`). Trừ cuộc gọi đang lưu, hay vừa bị máy chủ từ chối vì
vai: đi ngay, không hỏi, và kết quả của lần lưu vẫn được báo, đúng căn. Đóng thẻ hay tải lại trang thì trình duyệt không hỏi.
Đóng khung thì lịch sử trình duyệt không còn bước nào của nó: khung đang mở thì «Lùi» đóng khung; khung đã đóng thì «Lùi» rời trang, dù vừa làm
liền bao nhiêu dòng.

Trang đọc lại trong lúc khung đang mở thì hồ sơ đang mở được đọc cùng, dù dòng của nó đã rời danh sách, và chữ đang gõ giữ
nguyên. Căn không còn đọc được nữa (đã gỡ khỏi kho, hoặc người xem hết quyền) thì khung nói một câu, không vẽ số liệu nào của
căn, và để chữ đã gõ nằm lại cho người ta chép.

## Danh sách việc ↔ chỉ số

Danh sách việc kéo chỉ số nào lên:

| Danh sách việc     | Chỉ số          |
| ------------------ | --------------- |
| «Gọi chỉnh giá»    | Hàng tươi       |
| «Hỏi lại hàng chờ» | Hàng chờ đã hỏi |

Chỉ số nào có danh sách việc kéo lên:

| Chỉ số          | Danh sách việc     |
| --------------- | ------------------ |
| Hàng tươi       | «Gọi chỉnh giá»    |
| Hàng chờ đã hỏi | «Hỏi lại hàng chờ» |

## Màn mẫu

Màn: today

## Khổ so

360, 414, 1024, 1440

## Mặt so

- Khung và bố cục
- Dòng kết quả đầu trang
- Dòng việc: căn, vì sao, một nút ghi việc và nhiều nhất một nút nhắn
- Khung hồ sơ cạnh danh sách, ngăn đáy trên điện thoại
- Trạng thái chờ, rỗng, lỗi, không đủ quyền
- Chữ và nhãn
- Điện thoại

## Dùng khi

Trang mở đầu ngày của một vai: có một mục tiêu đo được và một hay vài danh sách việc làm tươi mục tiêu ấy, mỗi việc làm
xong trong khung hồ sơ cạnh danh sách mà không rời trang.

## Không dùng

Danh sách để quản trị chỉnh từng dòng (Thành viên, Thuế phí): dùng họ Danh sách khung (`design/patterns/danh-sach-khung.md`).
Bảng nhiều cột, lọc, sửa từng ô: dùng họ Lưới (`design/patterns/luoi.md`). Trang chỉ có số mà không có việc nào làm
ngay: không phải Trang chủ.

## Ví dụ sai

```tsx
<FramedList title="Gọi chỉnh giá" rows={rows} />
<p>{queue.items.length} căn cần gọi</p>
```

Đếm lần hai bên ngoài luật: số trên trang và số của danh sách sẽ lệch nhau khi luật đổi. Dòng kết quả lấy `held` và `due`
từ chính kết quả của `todayQueue`.

```tsx
<Sheet>
  <SheetContent side="right">…ghi kết quả của dòng…</SheetContent>
</Sheet>
```

Một ngăn trượt riêng từ phải: cùng một việc thành hai dáng và hai chỗ lưu, như đã xảy ra ở hàng 14. Dùng `ListRecord`; rào
`tests/behavior-guard.test.ts` đỏ khi có ngăn như vậy, ở màn hay trong khối dùng chung.
