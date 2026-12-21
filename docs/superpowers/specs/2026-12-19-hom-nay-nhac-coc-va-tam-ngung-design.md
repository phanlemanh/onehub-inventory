# Hôm nay nhắc căn đang giao dịch và tạm ngừng — đặc tả thiết kế

Hàng DT-3 của lộ trình (issue #326). Hồ sơ: `_acceptance/hom-nay-nhac-coc-va-tam-ngung/` (hợp đồng duyệt 19/12, kế hoạch
`ke-hoach.md`). Đi sau DT-2 (ghi cuộc gọi ở mọi trạng thái).

## Vấn đề

Hôm nay chỉ nhắc căn Đang bán giữ giá quá 10 ngày. Căn đã cọc (Đang giao dịch) hay chủ tạm ngừng không quay lại danh sách
của ai: cọc treo quá hạn công chứng, chủ ngừng rồi muốn bán lại, mà Đầu chủ không được nhắc gọi.

## Lời chủ kho ở Cổng Phạm vi

- Hỏi-1: nhắc căn Đang giao dịch sau 7 ngày, Tạm ngừng sau 30 ngày; hằng số `REMINDER_DAYS`.
- Hỏi-2: căn không có dấu vào trạng thái trong sổ việc thì đếm từ ngày căn vào kho.
- Hỏi-3: cuộc gọi «không nghe máy» không đặt lại đồng hồ.
- Hỏi-4: khung kéo chỉ số mới «Hàng chờ đã hỏi». Tên khung «Hỏi lại hàng chờ» (chủ kho đồng ý 19/12).

## Luật (một chỗ: `src/modules/listings/today-queue.ts`)

- Mốc vào trạng thái: việc `StatusChanged` muộn nhất mà trạng thái mới bằng trạng thái hiện tại; việc chỉ đổi giá chốt
  hay lý do ngừng không tính. Không có việc như thế thì lấy ngày vào kho.
- Mốc cuộc gọi: cuộc gọi muộn nhất có người nghe (mọi kết quả trừ không nghe máy).
- Căn tới hạn khi mốc muộn hơn trong hai mốc đã qua đủ số ngày của trạng thái. Số ngày trên lý do đếm từ lúc vào trạng
  thái, nên «Đang giao dịch 40 ngày» luôn nói đúng tuổi của cọc.
- Chỉ số: căn đếm được mà chưa tới hạn, trên tổng căn Đang giao dịch và Tạm ngừng của người xem.
- Sắp: chưa mở số hôm nay trước, rồi lâu nhất trước, rồi theo mã.

Câu đọc (`today-read.ts`) chỉ giảm số dòng của sổ việc và bảng cuộc gọi xuống dòng mới nhất mỗi khoá, cho căn Đang giao
dịch và Tạm ngừng của chính người xem, trong `withCompany` của người xem. Không migration: dùng chỉ mục có sẵn của hai
bảng; phép đo E10 (300 căn, 5 000 việc, dưới 300 ms) quyết điều đó.

## Màn

- Khung «Hỏi lại hàng chờ» đứng riêng dưới khung «Gọi chỉnh giá», cùng khuôn trang chủ: `FramedList`, mỗi dòng một căn,
  chữ phụ là lý do «<trạng thái> <số> ngày», cuối dòng đúng một nút. Khung không hiện khi không có căn nào tới hạn.
- Dòng kết quả thêm chỉ số «Hàng chờ đã hỏi A/K căn» cạnh hàng tươi; bảng «Danh sách việc ↔ chỉ số» của
  `design/patterns/trang-chu.md` ghi cả hai chiều.
- Nút của dòng mở cùng bảng kết quả cuộc gọi (`CallResultPanel`), với bộ kết quả của trạng thái căn theo
  `OUTCOMES_BY_STATUS` của DT-2, ghi qua cửa cuộc gọi.
- Sau một lần lưu: cuộc gọi có người nghe đưa căn ra khỏi khung; căn về Đang bán đi qua luật của «Gọi chỉnh giá», nên N và M
  của hàng tươi chỉ đổi theo luật ấy; không nghe máy giữ căn tại chỗ. Không tải lại trang.
- Bốn khổ 360, 414, 1024, 1440; trên điện thoại nút «Gọi» mở số và gọi như hàng 14.

## Không làm

- Không thêm cột «vào trạng thái lúc nào» cho tin chào; không đổi 10 ngày của giữ giá; không nhắc căn Chưa đủ để rao;
  Trưởng nhóm chưa xem lời nhắc của cả nhóm.

## Sổ cấu trúc

Sổ `design/structure.yaml` giữ một dòng cho mỗi cặp thực thể × việc; cặp «ghi cuộc gọi» đã quyết ngày 12/12. Màn Hôm nay
dùng lại hành động ấy và thêm nó vào `design/screens/today.yaml` lúc dựng màn (sổ quyết định của hồ sơ, dòng 18).
