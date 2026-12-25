# Kiến trúc thông tin: nguyên tắc và quy tắc đặt tên

Trang này gom các luật về cách sắp chỗ và gọi tên chỗ trong App Shell: dải biểu tượng, cột thứ hai, ngăn ☰ và thanh đáy
của điện thoại, menu tài khoản, đầu trang. Mỗi luật có mã để PR và sổ quyết định trỏ tới, và có chỗ quyết gốc. Chữ của
từng nhãn theo [`language.md`](language.md); trang này nói chữ ấy đứng ở đâu và đặt thế nào.

Chủ kho lập trang này ở hàng IA-1 ngày 2026-12-07 («Làm trong hàng này»), sau khi so cột Cài đặt với trang Settings
của mẫu Verve CRM.

## A. Nguyên tắc cấu trúc

| Mã  | Luật                                                                                                                                                                                                              | Quyết gốc                                                                                               |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| C-1 | Dải biểu tượng chỉ có màn làm việc, rồi một mục **Cài đặt** cuối dải. Không đặt màn quản trị lên dải.                                                                                                             | Lối A trang Kiến trúc thông tin, chủ kho duyệt 2026-12-04                                               |
| C-2 | Cột trái (cột thứ hai) là cách chia chính của màn: nó liệt kê các chỗ của màn và các chỗ ấy là lối vào chính. Màn chỉ có một trang thì không có cột trái và không có nút gập.                                     | `second-column-only-places` (VP13, 2026-12-05; hàng BH-3, chủ kho 16/12)                                |
| C-3 | Mọi cột trái cùng một kiểu: tên nhóm in hoa (chỉ bằng kiểu chữ, nhãn giữ cách viết), mỗi mục cấp một có biểu tượng hay chấm màu, mọi mục cấp một thẳng một lề với tên nhóm, không mục nào mang số.                | Hàng 2c, Cổng Phạm vi 2d; `left-column-one-look` (hàng BH-3)                                            |
| C-4 | Mỗi mục hiện theo quyền của chính nó. Nhóm không còn mục nào thì không vẽ.                                                                                                                                        | Hàng IA-1                                                                                               |
| C-5 | Mỗi chỗ một địa chỉ dưới gốc của mục dải. Địa chỉ cũ chuyển tiếp vĩnh viễn ngay ở phản hồi đầu của máy chủ.                                                                                                       | Hàng IA-1 (Hỏi-3)                                                                                       |
| C-6 | Màn rộng: dải và cột thứ hai. Điện thoại: thanh đáy và ngăn ☰ ở thanh trên; ngăn hiện cả các nhóm của cột thứ hai.                                                                                               | `navigation-in-frame` (2026-12-03)                                                                      |
| C-7 | Bảy họ trang: Lưới, Danh sách trong khung, Luồng nhiều bước, Đăng nhập, Hồ sơ, Trang chủ, Hộp thư. Trang chủ: chủ kho «/acceptance-gate:approve hom-nay duyệt», Hỏi-6. Hộp thư: chủ kho «Duyệt trang mới», Hỏi-5. | Cổng Phạm vi hom-nay, d-20261209T002953Z-42; Cổng Phạm vi hop-thu-doc-va-tra-loi, d-20261224T040817Z-25 |
| C-8 | Cài đặt của người nằm ở nhóm **Cá nhân**, của sàn ở nhóm **Sàn**. Menu tài khoản giữ lối tắt đổi nhanh (Chế độ màu) và mục **Cài đặt**; lối tắt và trang dùng chung một lựa chọn.                                 | Chủ kho 2026-12-07                                                                                      |

## B. Quy tắc đặt tên

| Mã  | Luật                                                                                                                                                                                                                                                                                |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T-1 | Tên một mục (dải, cột thứ hai, menu) là một khái niệm của bảng nhãn: danh từ, tối đa 17 ký tự, viết hoa chữ đầu. Không gõ cứng.                                                                                                                                                     |
| T-2 | Đầu nhóm gom chỗ theo chủ hoặc theo loại việc thì là chữ cố định trong bảng nhãn: **Cá nhân**, **Sàn**, «Theo trạng thái». Không dùng tên người hay tên sàn làm đầu nhóm. Nhóm là chính một đối tượng dữ liệu (một dự án trong cột của Bảng hàng) thì đầu nhóm là tên đối tượng ấy. |
| T-3 | Đầu trang đọc «‹mục dải› › ‹mục cột›»: tên mục dải, «›», rồi tên mục vừa mở, đúng chữ đã bấm. Hai tên trùng nhau thì chỉ hiện một. Thẻ trình duyệt mang tên mục vừa mở. Ngoại lệ: trang của họ Luồng nhiều bước (Nạp tệp) mang tên việc.                                            |
| T-4 | Tên chỗ khác tên thứ được chọn trong chỗ: chỗ là **Giao diện**, hàng chọn sáng, tối, theo thiết bị là **Chế độ màu**. Một chỗ sau này thêm lựa chọn khác thì không phải đổi tên.                                                                                                    |
| T-5 | Một thứ một tên ở mọi nơi: dải, cột thứ hai, ngăn ☰, menu tài khoản, đầu trang, thẻ trình duyệt, câu hướng dẫn.                                                                                                                                                                    |
| T-6 | Chữ nằm trong `avoid` của bảng nhãn không xuất hiện ở bất kỳ chỗ nào trên. Ví dụ «Cài đặt sàn».                                                                                                                                                                                     |

## C. Máy giữ

- `tests/ia-dat-ten.test.ts`: T-1, T-2, T-3, T-4, T-5 trên khai báo điều hướng, sổ màn và chữ của khung.
- `tests/e2e-db/mot-cho-cai-dat.spec.ts`: đầu trang và mục sáng trên màn thật ở chín chỗ của Cài đặt (T-3).
- `tests/language.test.ts`: nhãn từ bảng nhãn, chữ cấm, cách viết (T-1, T-6).
- `tests/vai-man-so-man.test.ts`, `tests/app-shell.test.tsx`: cột thứ hai và quyền (C-2, C-4).

## D. Đổi luật

Thêm hay đổi một luật ở trang này là quyết định của chủ kho, ghi vào sổ quyết định của hàng đề xuất nó và nêu trong mô
tả PR. Hàng sau áp luật như đã ghi, không hỏi lại.
