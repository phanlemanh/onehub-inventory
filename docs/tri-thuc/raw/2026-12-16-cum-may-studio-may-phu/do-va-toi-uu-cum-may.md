# Đo và tối ưu cụm máy chính + máy phụ, 09–16/12/2026

Bản rút gọn của hai báo cáo ngày 15/12 và 16/12 của phiên «đối chiếu cụm máy» trong đợt studio. Hai báo cáo đầy đủ, sổ
đo từng lượt và các tệp đếm nằm ở thư mục chạy cục bộ của máy chính, ngoài git. Máy chính là máy chạy đợt và giữ khoá
chấm; máy phụ là máy mở rộng của nó (quyết định 0081).

## Đã đo gì

Mười một phép thử trên máy phụ, chạy khi khe máy phụ của đợt trống, không sửa kho.

| Phép thử | Kết quả | Kết luận |
| --- | --- | --- |
| Quá tải: bốn bộ e2e chồng nhau cùng `make check` | 95 phút, không bộ nào xong; chạy nối đuôi 105 phút thì xanh | Chạy chồng không thêm sản lượng |
| Bấm giờ `make check` | bộ bài đơn vị 132 trên 165 giây; lint và kiểm kiểu 24 giây | Đổi công cụ lint, kiểm kiểu lợi tối đa 24 giây. Bỏ |
| T6b: cắt chuỗi nối đuôi của bộ kiểm sinh từ sổ màn ra bốn tệp | 1585 → 1222 giây (−23 %), 0 đỏ | Được |
| T7: tám tiến trình thay sáu | 1199 giây, mỗi bài chậm 23 % | Không lợi |
| T9: chuỗi bài cơ sở dữ liệu chia ba, mỗi phần một Postgres | 1236 → 729 giây (−41 %), 627 trên 627 | Được |
| T10: e2e trên bản build | 1585 → 1017 giây (−36 %), 2 đỏ | Được, có giá |
| T11: T6b cùng bản build | 1585 → 749 giây (−53 %), 3 đỏ | Hai cách cộng dồn |

## Chỗ nghẽn

Số của đợt trong 86 giờ tới 15/12: khoá chấm bị giữ 51 % thời gian (24 giờ cuối 67 %), một lượt trung vị 38 phút, một
hồ sơ tốn khoảng 3,7 giờ khoá. Máy phụ chỉ bận 17 %. Bộ e2e chung mất 30,6 phút trên máy chính và 26,4 phút trên máy
phụ, tức khoảng bốn phần năm một lượt chấm. Vậy chỗ nghẽn là một khoá chấm nối tiếp, không phải sức máy.

## 79 lần chạy bộ e2e chung, 09–15/12, 30 hồ sơ

| | Số lần | Xanh | Đỏ | Không ra phán quyết |
| --- | --- | --- | --- | --- |
| Lần đầu của một hồ sơ | 28 | 18 | 4 | 6 |
| Chạy lại | 51 | 36 | 4 | 11 |

- 17 lần không ra phán quyết: 12 lần ghi quá mốc 30 phút, 5 lần ghi lệnh bị đẩy xuống nền sau 600 giây.
- Trong 51 lần chạy lại, 32 lần là chạy đúng (lần sửa chạm thứ e2e đọc, lượt trước đỏ, hay lượt trước bỏ bộ bài).
- Với một danh sách hẹp 24 đường dẫn mà e2e đọc, luật mang sang của kit bỏ được 7 lần; tách phép kiểm «dòng lệch trỏ
  hàng» khỏi bài trình duyệt thì 9 lần.
- Kit 3.8.0 có khoá `feature_loop.suite_long_running` cho bộ bài dài; kho đang ghim 3.7.0.

## Việc rút ra

1. Khai mốc chờ cho bộ e2e chung ngay khi kit 3.8.0 vào kho.
2. Đưa T6b vào kho, kèm bài gác «không màn nào rơi khỏi mọi nhóm».
3. Khai danh sách hẹp cho khoá e2e, kèm bài gác danh sách và bản tách phép kiểm «dòng lệch trỏ hàng». Bản tách đã viết
   thử: 9 tệp, 58 trên 58 bài đơn vị đạt; hai bài trình duyệt thật chưa chạy.
4. Đưa T9 vào kho, kèm bài gác tổng số bài.
5. Chạy bài trình duyệt trên bản build: chạm luật «dữ liệu nội bộ không ra trang khách», phải giữ một lượt máy chủ dev
   cho bài gác hydrat hoá. Chờ chủ kho quyết.
6. Phần máy của lượt chấm chạy trên máy phụ: chủ kho đã quyết hướng ngày 14/12, làm sau 21/12; cần vòng của kit.
7. Bài đo khung chờ đỏ oan khi trang đang tải dần có hai khung chờ. Giám sát đợt studio thêm việc này ngày 16/12 từ số
   đo của hàng 18b trên máy phụ: nhánh chính đỏ 13 trên 145 ca, nhánh của hàng đỏ 8 trên 145 ca, cùng một câu lỗi.
   Chủ kho chưa nghe về việc này.

## Lời chủ kho

- 14/12: máy phụ là máy mở rộng của máy chính; giới hạn là do cách làm, cứ làm quá tải rồi tối ưu.
- 15/12, về hàng danh sách hẹp: «Đưa vào hàng».
- 16/12, về thứ tự «cắt chuỗi nối đuôi trước, rồi hàng danh sách hẹp kèm bản tách»: «Đồng ý thứ tự».
- 16/12, về việc khai mốc chờ ngay khi kit 3.8.0 vào kho: «Có, khai ngay».
- 16/12, về việc đưa các việc của kho vào lộ trình bằng một PR: «Có, mở PR».

## Giới hạn của số đo

Một kho, một tuần, một máy phụ. Mỗi phép thử chạy một lần. Số trên máy chính của T6b chưa đo: 23,6 phút là số máy phụ
nhân 1,16. Thời lượng mỗi lần chạy e2e là ước 28 phút, vì sổ chạy không ghi giây. Số «mang được» là mô phỏng trên sổ
chạy và git, chưa lượt chấm nào chạy theo luật mới.
