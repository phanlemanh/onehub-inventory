# Lượt chấm 2 dừng giữa chừng, và bảng cả lớp «vùng dựng lại khi không đáng»

## Lượt 2

- Mở 20:02 ngày 1/1/2027 trên `d8d26435f`, dừng 20:18 sau khi ba người soát đã trả xong nhận xét. Không có phép máy nào đỏ tới lúc dừng; `make e2e` mới
  chạy khoảng 460 ca. Lượt này không có kết luận. Lượt kế là lượt thứ ba của hàng và là lượt cuối.
- Nhận xét của ba người soát:
  1. Mức vừa, AC-9: Bảng hàng coi dấu người trống là một người khác nên tự dựng lại. Đã sửa: chỉ dấu của một người khác có tên mới dựng lại.
     Lời báo lúc dừng lượt nặng hơn sự thật: bài của tôi và bài thử của người soát vẽ trang không có khung. Vẽ trong khung thật thì hàng này chỉ tệ hơn
     mốc so ở một ô, khi trang không đọc được người mà khung đọc được. Ô ấy nay bằng mốc so.
  2. Mức vừa, bài đo: ca «góc nhìn giữ cột đã ẩn» ẩn một cột không có thật. Đã sửa, kèm đối chứng cột ấy có mặt khi không ẩn.
  3. Mức thấp, bài đo: «bảy phím × ba hộp» chỉ ba phím có thể đỏ. Đã sửa: ba hộp × ba trạng thái đầu, mỗi phím có đối chứng chạy thật.

## Mọi thứ nằm trong khoá dựng lại của Bảng hàng

| Phần của khoá                     | Đổi khi nào                              | Phải xảy ra                       | Bài                                                                    |
| --------------------------------- | ---------------------------------------- | --------------------------------- | ---------------------------------------------------------------------- |
| góc nhìn đang mở                  | người bấm một góc nhìn                   | dựng lại; có chữ thì hỏi trước    | `link > the lit entry`, bài có sẵn của góc nhìn (E7)                   |
| góc nhìn, đọc hỏng                | địa chỉ vẫn góc nhìn ấy mà đọc không ra  | giữ                               | `gone > … then well, on a saved view` × năm kiểu đọc                   |
| mục đang sáng được bấm lại        | người bấm                                | dựng lại; có chữ thì hỏi trước    | `link > the lit entry`                                                 |
| nơi, trạng thái bấm ở cột thứ hai | người bấm                                | dựng lại; có chữ thì hỏi trước    | `link > another project`, `a complex`, `a building`                    |
| trạng thái ở nút trên lưới        | người chọn                               | giữ (AC-1 tới AC-3)               | `status > …`; không còn nằm trong khoá                                 |
| bộ lọc của địa chỉ được xét lại   | trang mở lúc đọc hỏng, rồi đọc được      | dựng lại một lần, như BH-6 đã ký  | bài có sẵn của BH-6                                                    |
| người và sàn                      | đọc ra một người hay một sàn khác có tên | dựng lại, bỏ chữ (AC-7, AC-8)     | `gone > …, then it was another person's / another brokerage's` × năm   |
| người và sàn, dấu trống           | không đọc ra ai                          | giữ                               | `gone > …, then well: …` × năm                                         |
| vai, quyền                        | không nằm trong khoá                     | còn quyền xem: giữ; mất quyền: bỏ | `other roles, the page still theirs`; `the page is not theirs to see…` |
| khổ màn                           | không nằm trong khoá                     | giữ (AC-4)                        | `phone > …`                                                            |
| địa chỉ                           | không nằm trong khoá                     | giữ                               | `status > …` so địa chỉ sau mỗi lần chọn                               |

## Kiểu đọc lại × điều phải xảy ra

| Kiểu đọc lại                            | Bộ lọc, địa chỉ                       | Chữ đang gõ                                   | Rồi là người khác, sàn khác                     |
| --------------------------------------- | ------------------------------------- | --------------------------------------------- | ----------------------------------------------- |
| đọc được như cũ                         | giữ — `read as before`                | giữ — cùng tên                                | bỏ — cùng tên                                   |
| không đọc được căn                      | giữ — `the units could not be read`   | theo danh sách, như trước hàng này; hàng NQ-I | bỏ — cùng tên                                   |
| không đọc được gì                       | giữ — `nothing could be read`         | theo danh sách, như trước hàng này; hàng NQ-I | bỏ — cùng tên                                   |
| chỉ không đọc được người                | giữ — `the session alone…`            | giữ — cùng tên                                | bỏ — cùng tên                                   |
| đổi vai, còn quyền xem                  | giữ — `other roles…`                  | giữ — cùng tên                                | bỏ — cùng tên                                   |
| không đọc được người ngay lúc mở        | giữ — `as the page opened…`           | không cần: chưa ai gõ gì trước lần mở         | như hàng «chỉ không đọc được người»             |
| hết phiên thật                          | bỏ: nhường chỗ cho màn đăng nhập      | bỏ — trình duyệt thật, `the session over`     | không cần: màn đã nhường chỗ                    |
| bị khoá khỏi sàn                        | bỏ: nhường chỗ                        | bỏ — trình duyệt thật, `locked out`           | không cần: màn đã nhường chỗ                    |
| mất quyền xem                           | bỏ: màn «không có quyền»              | bỏ — `the page is not theirs to see any more` | không cần: màn đã nhường chỗ                    |
| đổi sàn ở thẻ khác                      | dựng lại                              | bỏ — trình duyệt thật, `another company…`     | chính là hàng này                               |
| mạng đứt                                | không cần: trình duyệt rời trang hẳn  | không cần: như trước, không qua khoá          | không cần: trang mở lại từ đầu                  |

## So với mốc so, trong khung thật

Khung của các màn đã đăng nhập có luật dựng lại riêng, không thuộc hàng này và giữ nguyên. `tests/giu-chu-dang-go/in-frame.test.tsx` vẽ trang trong khung
ấy, chạy trên ba bản mã ngày 1/1/2027:

| Ô                                                              | Mốc so `f435e8848` | Lượt 2 `d8d26435f` | Bản sửa |
| -------------------------------------------------------------- | ------------------ | ------------------ | ------- |
| đọc lại như cũ: chữ                                            | giữ                | giữ                | giữ     |
| đổi vai, còn quyền xem: chữ                                    | giữ                | giữ                | giữ     |
| chỉ trang không đọc được người: chữ, trạng thái, địa chỉ       | giữ                | **mất**            | giữ     |
| không ai đọc được người, rồi đọc được: trạng thái, địa chỉ, căn | giữ                | giữ                | giữ     |
| người khác, sàn khác × ba đường tới: chữ của người trước       | bỏ                 | bỏ                 | bỏ      |
| mất quyền xem: màn «không có quyền», không chữ                 | bỏ                 | bỏ                 | bỏ      |

Giới hạn giữ như mốc so: khi máy chủ tạm không đọc được phiên đăng nhập, chữ đang gõ vẫn có thể mất; hàng NQ-I nhận việc ấy.

Hai bảng đầu nói về vùng danh sách của Bảng hàng và hồ sơ trong nó, trang vẽ một mình. Sáu ca đỏ trên `d8d26435f`, 90 ca của trang xanh trên bản sửa. Cài lại lỗi cũ là bốn phép
phá ở E8: khoá theo thẳng dấu người; dấu trống tính là người khác, khi trang vẽ một mình và khi trang nằm trong khung; người đầu tiên có tên tính là người khác.
