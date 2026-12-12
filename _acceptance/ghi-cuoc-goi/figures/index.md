# Hình tại điểm quyết định — ghi-cuoc-goi

Kê từ sổ (tám câu Hỏi-n chờ chủ kho) và ba dòng `[GIẢ ĐỊNH]` của Coverage. Ngưỡng N5: từ ba bước nối tiếp hoặc từ hai
nhánh rẽ thì cần hình.

| Điểm | Đếm | Hình |
| --- | --- | --- |
| Hỏi-1 «Không nghe máy» có ghi một dòng cuộc gọi | 6 nhánh kết quả, mỗi nhánh ghi khác nhau | `luu-cuoc-goi` |
| Hỏi-2 tên khái niệm `OwnerCall` | dưới ngưỡng: 1 bước (đặt tên) — tên hiện trên hình `luu-cuoc-goi` | — |
| Hỏi-3 ai đọc được ghi chú | 3 nhánh vai (người giữ căn, Trưởng nhóm, vai khác) | `ai-doc-ghi-chu` |
| Hỏi-4 làm tròn tính ngược | dưới ngưỡng: 2 bước (tính, làm tròn lên) — ví dụ số trên thẻ | — |
| Hỏi-5 ghi chú tối đa 500 ký tự | dưới ngưỡng: 1 ngưỡng số | — |
| Hỏi-6 ngưỡng sống/chết của ô cơ hội | dưới ngưỡng: 2 nhánh nhưng là một mốc ngày | — |
| Hỏi-7 câu gợi ý cho pháp lý và tài chính | dưới ngưỡng: danh sách chữ, xem ảnh bản bấm được | — |
| Hỏi-8 xoá căn thì cuộc gọi ra sao (chạm xoá dữ liệu) | 3 nhánh (giữ căn · xoá theo · chặn cả lần gỡ) | `go-nhap-va-cuoc-goi` |
| [GIẢ ĐỊNH] trong Coverage | dưới ngưỡng: mỗi dòng một giả định | — |

## Đề bài `luu-cuoc-goi` (Hỏi-1, Hỏi-2; AC-4, AC-7, AC-8)

Loại: sơ đồ luồng một lần lưu. Nút: «Lưu cuộc gọi» → một PATCH `/api/v1/listings/{id}` kiểu `call` → một giao dịch →
rẽ sáu kết quả (Hạ giá · Giữ giá · Đã cọc · Sàn mình bán · Chủ bán nơi khác · Không nghe máy). Mỗi nhánh ghi rõ: đổi gì
của căn (giá / trạng thái / xác nhận / không đổi), việc nào vào sổ việc `listing_events`, và ĐÚNG một dòng
`owner_calls` «Cuộc gọi chủ nhà». Nhánh «Không nghe máy» tô nổi: không đổi căn, không tính xác nhận, chỉ một dòng
`owner_calls` (đây là Hỏi-1). Một nhãn: ghi chú chỉ vào `owner_calls`, không vào sổ việc (quyết định 0057).

## Đề bài `ai-doc-ghi-chu` (Hỏi-3; AC-8, AC-10)

Loại: sơ đồ nhánh theo vai, đọc phần «Lịch sử» của một căn. Nút: máy chủ đọc `owner_calls` → kiểm quyền xem số chủ nhà
của căn (`viewOwnerPhone`) → hai nhánh: có quyền (người giữ căn, Trưởng nhóm) thấy «Gọi chủ nhà · <kết quả>» kèm ghi
chú; không có quyền (Đầu khách, người không giữ căn, Quản trị sàn) thấy cùng dòng, không có ghi chú. Nhãn: lọc ở câu đọc
trên máy chủ, không ẩn ở giao diện; trang khách không bao giờ đọc bảng này (SP-4).

## Đề bài `go-nhap-va-cuoc-goi` (Hỏi-8; AC-8)

Loại: sơ đồ nhánh. Nút: «Gỡ lần nhập» → chọn căn của lần nhập có phiên bản 1 (chưa ai sửa) → căn ấy có dòng
`owner_calls` không (cuộc gọi «Không nghe máy» không tăng phiên bản) → ba lối, mỗi lối một ô: (A, máy khuyên, tô nổi)
giữ căn lại, nêu tên như căn đã sửa, cuộc gọi còn nguyên; (B) xoá căn, cuộc gọi đi theo như sổ việc — mất lần gọi hụt,
không khôi phục; (C) chặn cả lần gỡ — một căn đã gọi giữ chân cả lần nhập. Nhãn: căn không có cuộc gọi bị xoá như cũ ở
cả ba lối; xoá ghi chú theo yêu cầu dữ liệu cá nhân ở tầng quản trị, không thuộc hàng này.
