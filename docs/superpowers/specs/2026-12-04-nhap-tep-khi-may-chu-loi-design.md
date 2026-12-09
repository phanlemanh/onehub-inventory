# Nạp tệp khi máy chủ lỗi lúc tải danh sách Đầu chủ — thiết kế (hàng 11a)

Hồ sơ: `_acceptance/nhap-tep-khi-may-chu-loi/`. Hàng lộ trình 11a, mở từ mục Ngoài-16 của hàng 3h (chủ kho chọn «mở hợp
đồng mới» ngày 29/11/2026, `_acceptance/tin-rao-giu-gia-tri-rieng/decisions.jsonl` d-20261129T074333Z-71). Cổng Đáng:
chủ kho chọn «làm» ngày 04/12/2026.

## Vấn đề

Trưởng nhóm nạp tệp cho một Đầu chủ của sàn, nên màn Nạp tệp tải danh sách Đầu chủ (`GET /api/v1/imports/list-agents`)
khi mở. Hôm nay màn lấy thẳng thân trả lời làm danh sách (`setAgents(r.body ?? [])` trong
`src/modules/imports/ui/import-wizard.tsx`):

- máy chủ lỗi → thân là `{ error: … }`, không phải danh sách; tới bước Xem trước, `agents.map` ném lỗi và cả màn sập —
  mất tệp đã đọc và các lựa chọn đã làm;
- mất mạng → thân rỗng, ô chọn Đầu chủ trống mà không câu nào nói vì sao; bấm «Áp» chỉ được câu «Chưa chọn Đầu chủ».

Đầu chủ tự nạp cho mình không tải danh sách này, nên không gặp lỗi.

## Cách làm

1. Màn giữ trạng thái của danh sách: đang tải · đã có · mất mạng · máy chủ lỗi. Chỉ trả lời 200 có thân là một danh
   sách mới là «đã có»; mã khác, hay 200 mà thân không phải danh sách, là «máy chủ lỗi»; lời gọi không tới được máy chủ
   là «mất mạng». Không bao giờ đưa thân lỗi vào ô chọn.
2. (Chủ kho chọn lối A ở Cổng Phạm vi, 04/12/2026.) Ở bước Xem trước, khi danh sách hỏng, chỗ của ô chọn Đầu chủ hiện câu lỗi ba phần (chuyện gì · vì sao · làm gì tiếp,
   `design/language.md`) kèm nút «Thử lại», theo đúng cách màn này đã báo «Lần nhập gần đây» và «Hoàn tác» hỏng. Tên
   trường vẫn hiện phía trên, như ô chọn.
3. «Thử lại» chỉ tải lại danh sách. Tệp đã đọc, ghép cột, giá trị, dòng đã bỏ và bước đang đứng giữ nguyên; tải được
   thì ô chọn hiện lại tại chỗ, người chọn Đầu chủ rồi bấm «Áp» như thường. Trong lúc đang tải lại, nút không bấm thêm
   được.
4. Bấm «Áp» khi danh sách còn hỏng: không ghi gì, đưa con trỏ tới «Thử lại»; câu lỗi đã nói việc kế, nên không thêm câu
   «Chưa chọn Đầu chủ».

Lối B (không chọn): băng lỗi trên đầu bước như băng «mất kết nối» màn đang dùng khi xem trước hay ghi hỏng; trường chỉ
còn tên. Hai ảnh lối A và lối B ở 1024 px trình cạnh nhau tại Cổng Phạm vi (`_acceptance/nhap-tep-khi-may-chu-loi/figures/`).

Chữ (chủ kho chọn lối A ở Cổng Phạm vi, 04/12/2026): hai câu mới trong `src/modules/imports/ui/copy.ts`, khái niệm «Đầu chủ» lấy từ `label("ListAgent")`:

- máy chủ lỗi: «Chưa tải được danh sách đầu chủ — lỗi máy chủ. Bấm Thử lại; các bước đã làm không mất.»
- mất mạng: «Chưa tải được danh sách đầu chủ — mất kết nối mạng. Kết nối lại rồi bấm Thử lại; các bước đã làm không
  mất.»

Không đổi chỗ đặt màn, đường dẫn, bố cục bước hay chữ của các nút (phiên VP10-4 đang dời màn vào Tuỳ chỉnh của sàn).

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Trưởng nhóm mở Nạp tệp → chọn tệp → ghép cột → giá trị và mã → Xem trước, chọn Đầu chủ → Áp (điểm ra: Xong).
- Biên: Đầu chủ tự nạp không có ô chọn và không tải danh sách — không đổi.
- Lỗi & quay lại: danh sách hỏng → ở Xem trước thấy câu lỗi + «Thử lại» thay cho ô chọn → bấm «Thử lại» → ô chọn hiện
  lại, mọi bước trước giữ nguyên; hỏng lần nữa → câu lỗi đúng lý do lần mới.

### 2. Kiểm kê màn

| Màn                     | MỘT việc của màn                                         | Vào từ / ra tới                  |
| ----------------------- | -------------------------------------------------------- | -------------------------------- |
| ImportScreen (nhap-tep) | Đưa tệp hàng đang dùng vào Bảng hàng qua năm bước rồi áp | Thanh bên / Bảng hàng sau «Xong» |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                   | Màn      | Hiển thị gì                                                                                          | Người làm gì tiếp    |
| ---------------------------- | -------- | ---------------------------------------------------------------------------------------------------- | -------------------- |
| ST-nhap-tep-dau-chu-loi      | nhap-tep | Xem trước: tên trường, câu «Chưa tải được danh sách đầu chủ — lỗi máy chủ…», «Thử lại»               | Thử lại              |
| ST-nhap-tep-dau-chu-mat-mang | nhap-tep | Xem trước: tên trường, câu «… — mất kết nối mạng. Kết nối lại rồi bấm Thử lại…», «Thử lại»           | Kết nối lại, Thử lại |
| ST-nhap-tep-dau-chu-dang-tai | nhap-tep | Sau khi bấm Thử lại, lúc chờ: câu lỗi cũ giữ nguyên, «Thử lại» tạm không bấm được, không ô chọn rỗng | Chờ                  |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Câu lỗi là `role="alert"`; «Thử lại» là nút viền (outline) cỡ nhỏ như hai chỗ Thử lại khác của màn.
- «Áp» không bao giờ tắt (sổ `submit-not-disabled`); khi danh sách hỏng, bấm «Áp» đưa con trỏ tới «Thử lại».
- Dưới 768 px màn chỉ nói «dùng trên máy tính» — hai trạng thái mới không có ở điện thoại.

### 5. Xuất xứ component

| Component            | Nấc  | Vì sao (1 dòng)                                         |
| -------------------- | ---- | ------------------------------------------------------- |
| Field, FieldLabel    | dùng | Trường chọn Đầu chủ đã có                               |
| Button (outline, sm) | dùng | Cùng nút «Thử lại» của «Lần nhập gần đây» và «Hoàn tác» |
| Select               | dùng | Ô chọn Đầu chủ đã có, chỉ hiện khi danh sách đã tải     |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: wizard
Căn cứ: màn đã là luồng nhiều bước (`design/patterns/luong-nhieu-buoc.md`); vòng này chỉ thêm trạng thái lỗi trong thân
bước Xem trước, không đổi khuôn — không cần tra mẫu.

### 7. Thẻ việc

| Trường     | Giá trị                                                |
| ---------- | ------------------------------------------------------ |
| Ai dùng    | Trưởng nhóm                                            |
| Việc chính | Nạp tệp hàng cho một Đầu chủ của sàn, xem trước rồi áp |
| Tần suất   | mỗi tuần                                               |
| Số bản ghi | hàng trăm trở lên                                      |
| Thiết bị   | máy tính                                               |

<!-- UX-SPEC-TEMPLATE>>> -->

## Kiểm

- Bài đơn vị (jsdom) `tests/nhap-tep-khi-may-chu-loi.test.tsx`: máy chủ trả 500, trả 200 mà thân không phải danh sách,
  mất mạng; Thử lại thành công rồi áp gửi đúng Đầu chủ; «Áp» khi còn hỏng không ghi; Đầu chủ không gọi danh sách. Chiều
  đỏ: chính tệp ấy chạy trên mã trước khi sửa.
- Bài trình duyệt trên Postgres của dãy, thêm vào `tests/e2e-db/nhap-excel.spec.ts`: Trưởng nhóm thật, chặn lời gọi danh
  sách (500, rồi ngắt mạng), «Thử lại» thả lời gọi thật, áp và đọc căn trong cơ sở dữ liệu mang đúng Đầu chủ; hai trạng
  thái mới ở 1024 và 1440, sáng và tối, axe sạch; chụp ảnh cho bước chấm ảnh.
