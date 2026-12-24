---
slug: so-co-zalo-va-ket-ban
at: 2026-12-24T05:10:00Z
verdict: findings
p0: 1
p1: 8
p2: 3
---

Lượt soát thứ hai, trên bản sửa theo lời chủ kho (commit `71a70245f`), bởi một tác tử chỉ đọc, không thấy lập luận của phiên soạn. Lượt đầu
(24/12, 8 điểm, hai P0) đã xử trọn trước khi chủ kho xem bản đầu; bảng của lượt ấy ở commit `71a70245f`.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Trưởng nhóm tìm và mời được, trái phạm vi Hộp thư chủ kho đã duyệt | Trưởng nhóm bấm «Tìm trên Zalo» thì bị từ chối đúng lúc dịch vụ hỏi quyền; mời được thì cũng không đọc được câu trả lời | E7: ma trận 108 ô, đối chứng dương chỉ là Đầu chủ giữ căn | fixed: chỉ Đầu chủ đang giữ căn; dùng lại thao tác tìm của ZL-2; Trưởng nhóm chờ ZL-3 |
| P1 | design | Câu «nhờ Trưởng nhóm gộp» dẫn tới gộp nhầm hai chủ nhà, hoặc tới ngõ cụt | Số ghi lệch dòng rồi sửa, hay xoá liên hệ rồi ghi lại cùng số: người Zalo kẹt ở liên hệ cũ | E5: ba ca người Zalo đang thuộc liên hệ khác | fixed: ở hai trường hợp ấy lần tìm chuyển người Zalo sang liên hệ đang mang số |
| P1 | design | Dấu không nói về số nào | Chủ nhà hai số: màn hiện một người mà lời mời tới người kia; số ghi sai đã sửa mà cột vẫn «Không thấy Zalo» | E3 ca hai số; E4 ca bỏ số và ca số ghi sai | fixed: dấu gắn với cuộc trò chuyện, lời mời nhắm đúng cuộc ấy, bỏ một số thì phải tìm lại |
| P1 | design | «Sau» phân biệt bằng số dòng rời bảng | Bộ lọc mới chỉ ẩn đúng dòng đang mở thì «Sau» vẫn sống, trái luật đã ký; hai dòng cùng rời thì tắt oan | E12: bảy ca của «Sau»; bản mẫu đạt sáu ca, hai chiều đỏ | fixed: phân biệt bằng việc bộ lọc, cách sắp, cách gộp nhóm có đổi hay không |
| P1 | design | Tìm trên Zalo bị tính là đã xem số | Sáng tìm ba chủ nhà thì ba căn ấy xuống cuối Hôm nay dù chưa gọi ai | E1: thứ tự Hôm nay trước và sau bằng nhau, 0 dòng dấu xem số mới | fixed: không ghi dấu xem số; sổ việc giữ ai tìm, lúc nào |
| P1 | contract | Số đang gõ vốn đã có trong sàn thì chưa có luật | Cửa vừa phải cho vừa phải từ chối; lưu lúc đang tìm thì mất kết quả | E1 ba ca lưu; E7 ca số của người khác giữ; E8 ca không lưu | fixed: một cửa riêng xét theo căn đang mở; lưu lúc đang tìm thì kết quả theo xuống dòng chủ nhà |
| P1 | design | Phần Hộp thư chưa có trạng thái và chưa đo đủ | Mời từ Hộp thư ra «Chưa rõ», màn bảo tìm lại mà ở đó không có nút tìm | E10 viết cho ba nơi | fixed: bảng «Trong Hộp thư»; ngoại lệ lúc mất kết nối ghi ở AC-10 |
| P1 | design | Bảng trạng thái còn ô trống, và một ô trái AC-4 | Người đã mời sàn trước vẫn có «Kết bạn» trong 30 ngày; tìm lại không thấy thì không ai biết dấu còn hay mất | E5: 24 ô quan hệ và 14 ô lý do, mỗi ô bốn phép so | fixed: thêm hàng «Không thấy», điều đồng nghiệp thấy và chữ ở cột; dấu trong 30 ngày luôn thắng |
| P1 | design | Trưởng nhóm mời được chủ nhà của căn chưa ai giữ | Chủ nhà đồng ý rồi nhắn lại mà cả sàn không ai đọc được | E7: bốn loại người không mời được | fixed: hết nhờ điểm thứ nhất |
| P2 | design | Luật đọc dấu rộng hơn quyền mời | Đầu khách phụ trách một chủ nhà cũ đọc được ở tầng dữ liệu người ấy có Zalo không | E7: ca chủ nhà cũ, đo cả ở tầng bảng | fixed: một điều kiện cho cả đọc lẫn làm |
| P2 | contract | Lời hứa xoá mạnh hơn cơ chế | Dịch vụ dừng thì tên, địa chỉ ảnh và lời chào còn trong bảng quá 2 phút | E8: ca dịch vụ đã dừng trước mốc 2 phút | fixed: quá hạn thì không lối nào đọc được, xoá hẳn ở lần gọi kế tiếp, như Hộp thư |
| P2 | evals | Ba chỗ không chạy được đúng như viết | Câu «việc trước chưa xong» không bao giờ tới vì màn tự dừng ở giây 15; 20 lượt mời đụng trần 20; «…» chỉ có một dấu «của mình» cho cả dòng | E2 dời giờ của dòng việc; E4 mỗi lượt một ngày giả; E1 lối thứ tư | fixed: màn theo dòng việc; RowActions mở rộng, mỗi việc một dấu riêng |

Người soát không thấy đường nào để dữ liệu của sàn này tới sàn khác (SP-1), hay để một lần bấm gửi quá một lời mời (SP-3). Hai điều họ ghi thêm cũng đã
vào hồ sơ: phép đo theo dõi cả cửa của màn Liên hệ, và việc của liên hệ bị gộp đi theo sang liên hệ được giữ (ZL-2 đã có trong mã).
