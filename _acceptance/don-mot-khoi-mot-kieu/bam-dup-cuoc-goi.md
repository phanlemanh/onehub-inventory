# Bấm đúp ở nơi ghi cuộc gọi

Ngày 26/12/2026. Hai nút lưu một cuộc gọi, những cách một cú bấm có thể thành hai việc, và lớp nào giữ. Bảng mọi lớp phủ của ứng dụng nằm ở
`_acceptance/canh-mot-khoi-mot-kieu/o-go-dang-luu.md`; bảng này là phần của cuộc gọi.

| Tình huống | «Lưu» ở ngăn kết quả | «Lưu» ở chế độ gọi | Lớp giữ |
| --- | --- | --- | --- |
| Cú bấm làm hiện câu hỏi giá, rồi bấm nữa ngay | 360, 414, 1024 | 1440 | `own-press.ts`; ở chế độ gọi, và với Enter trong ô giá, thêm lớp thứ hai: chỉ nút xác nhận mới xác nhận |
| Lưu hỏng ngay, rồi chạm lần nữa | 360, 414, 1024 | công ty mẫu không có lần hỏng; đo ở jsdom | `own-press.ts` |
| Lưu hỏng ngay khi còn giữ Enter | 360, 414, 1024 | như trên | `own-press.ts`, và nút bị khoá lúc đang lưu nên mất tiêu điểm |
| Hộp «Bỏ thay đổi?» phủ lên nút: bấm đúp lên nền hộp hay «Ở lại» | 360 từ hồ sơ căn, 1440 từ Hôm nay | 1440 | luật chung ở `second-press.ts`: cú đầu đóng hộp thì cú sau không làm gì ở thứ vừa lộ ra |

Bài: `tests/e2e/nut-luu-dung-cho.spec.ts` (trình duyệt), `tests/don-mot-kieu/call-press.test.tsx` (jsdom). Chế độ gọi chỉ mở ở 1440 trong bốn khổ đo.

Ca đầu và ca thứ ba có hai lớp ở vài ô: gỡ một lớp thì ca vẫn xanh, gỡ cả hai mới đỏ. Những ca ấy chứng minh còn ít nhất một lớp, không chứng minh
riêng phép chặn. Phép chặn được chứng minh bằng ca ở ngăn kết quả và bằng ca «xem Lịch sử trước» ở cả hai nơi.
