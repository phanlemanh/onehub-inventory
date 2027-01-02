# Thiết kế: chep-1-o-gui-khach

## Chặn ở đâu

`publicParts` trong `src/modules/sharing/public-unit.ts` đọc mỗi ô đúng một lần, rồi trả hai thứ: phần công khai, trong đó ô bị bỏ là
trống; và tên các ô bị bỏ. `publicUnit` là phần thứ nhất. «Chép cho khách», thẻ căn và tin nhiều căn đều dựng chữ qua đây, nên không
phải chặn ở từng màn.

Tên ô bị bỏ không nằm trong `PublicUnit`: hồ sơ đã ký `do-dau-ra-trang-khach` giữ đúng chín khoá ở đó, và đếm số lần đọc từng ô.

## Luật nhận số

`carriesContact` trong `contact-check.ts` hỏi luật có sẵn `redactText` của mô-đun `imports`, bằng chữ thường. Lý do và các lối đã
loại ở `wiki/decisions/0117-chu-gui-khach-hoi-luat-nhan-so.md`.

## Người gửi thấy gì

Câu báo đứng ngay dưới đoạn chữ của căn, trước nút Chép và Gửi. Máy chủ đưa xuống tên ô, không đưa chữ đã bỏ.

| Ca | Câu |
| --- | --- |
| Một ô chữ | Không gửi Toà của căn này: ô ấy có số điện thoại, email hoặc dãy số dài. |
| Hai ô chữ | Không gửi Toà và Dự án của căn này: hai ô ấy có số điện thoại, email hoặc dãy số dài. |
| Ô số | Không gửi Diện tích của căn này: số quá lớn. |

## Kế hoạch

1. Bài đỏ trước trên `main`, chụp mốc chữ, rồi chặn ở `public-unit.ts`.
2. Trên commit ký của ZL-8: câu báo ở ngăn gửi, thẻ căn, tin nhiều căn.
3. Postgres đủ bốn đường vào, phép phá, trình duyệt ở 360, 414, 1024, 1440, `make check`, một vòng chấm.
