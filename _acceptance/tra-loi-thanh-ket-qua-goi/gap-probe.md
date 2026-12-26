---
slug: tra-loi-thanh-ket-qua-goi
at: 2026-12-24
verdict: findings
p0: 5
p1: 24
p2: 2
---

# Soi độc lập trước Cổng Phạm vi

Một tác tử ngữ cảnh sạch đọc tám tệp hồ sơ, không đọc mã kho và tin mẫu, hai lượt: 20 điểm, rồi 11 điểm sau khi sửa. Lượt hai không còn điểm P0. Đã xử lý như cột cuối; chưa có lượt soi thứ ba.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract AC-2, E2 | Đòi mã chặn cả thứ chỉ máy hiểu được | «dưới 4 tỷ không bán», máy trả Hạ giá: qua mọi phép kiểm | E2, E10 | Tách hai nhóm; đã thử trên tin mẫu: mã chặn 9 trên 18 giá sai, phần còn lại đo ở AC-10 |
| P0 | design, đọc giá | Đoạn trích cụt vẫn «có nguyên văn» | «4 tỷ 1» trích thành «4 tỷ», ghi sai giá một lần bấm | E2 ca trích cụt, E7 chủ nhà tên Năm | Mã tự đọc mọi giá trong chữ gốc rồi so; 20 trên 20 ca trích cụt bị chặn; nhận giá trước, che sau |
| P0 | trang, Hỏi-1 | Nói giá đáy không bao giờ được gửi | Chủ nhà tự viết giá đáy thì nó đi theo | đọc trang | Sửa câu; nói rõ phần chủ nhà tự viết đi theo |
| P0 | trang, ô cơ hội | Lối khuyên trái «không gì được gửi ra ngoài» mà không báo | Chủ kho duyệt mà không biết mình đổi ngưỡng | đọc trang | Thêm vào Hỏi-1; ngưỡng chỉ sửa sau khi được chọn |
| P0 | design, AC-5 | Căn đổi giá trước khi mở cuộc lần đầu | Căn mang lời xác nhận chủ nhà chưa hề nói | E2 | Căn đổi sau giờ của tin thì im |
| P1 | design, AC-2 | Chủ nhà «ok em» với giá sàn đề nghị | Ghi «Giữ giá» ngược ý | E2 | Mã chặn; có trên trang |
| P1 | AC-4, AC-8 | Sửa giá thì cửa mới từ chối, cửa thường mất nguồn | Không lưu được «Tăng giá» đã sửa | E4 | Cửa mới có hai kiểu: ghi nguyên, ghi đã sửa |
| P1 | design, chọn căn | Nút không nói đủ việc của từng căn | Hai căn khác giá: căn này hạ, căn kia tăng | E3 | Mỗi nút nêu mã, việc, giá cũ và mới; có «Bỏ qua» |
| P1 | design, ghi | Ghi một căn đóng cả gợi ý | «mấy căn vẫn giữ giá»: căn hai hết đường ghi | E3 | Ghi theo từng căn |
| P1 | E5 | Lộ mã căn cho người không giữ | E thấy căn của D ở dòng «Đã ghi» | E3, E8 | E không thấy gì; ba vai kia theo luật căn cạnh cuộc |
| P1 | design, loạt tin | Định nghĩa hở ba ca | «dạ em cảm ơn» làm mất gợi ý; đã ghi rồi bớt giá thì im | E1, E5, E6 | Viết lại định nghĩa, chờ 20 giây |
| P1 | contract Notes | Không gì canh câu «chưa đạt thì không bật được» | Có khoá là bật được dù chưa đo | E7 | Khoá phát hành ở máy chủ |
| P1 | E10 | Không ghim bản Claude | Đo bản này, chạy bản khác | E7, E10 | Dấu đo đạt gồm tên bản, câu lệnh, mã đọc |
| P1 | design, Hỏi-3 | «Giữ giá» sai thuộc loại nào | Đã bán mà báo «Giữ giá» vẫn trong mức 2% | E10 | Vào loại 0; trang nói giá của bấm nhầm |
| P1 | trang | Con số sót 1 trên 37 đoán quá | Chủ kho tưởng chỉ sót 3% | đọc trang | Bỏ con số, nói không đoán được, kể thêm biệt danh và địa chỉ |
| P1 | design, công tắc | Người bật không được biết đủ | Không biết chữ ra nước ngoài, giữ 30 ngày | E7 so từng chữ | Bốn câu viết trọn |
| P1 | cả hồ sơ | Không nhắc căn cho thuê | «16 nhé» không rõ tỷ hay triệu | E1, E2 | Có hỗ trợ; 36 tin mẫu vốn là căn thuê; định luật số trần |
| P1 | design, E5 | Mất mạng rồi có tin mới | Màn nói «Chưa ghi» dù đã ghi, thành hai dòng | E5 ca ghép | Xét đã ghi trước mọi phép kiểm |
| P1 | trang, E10 | «0 sai căn» không đo gì | Tin mẫu không có chủ nhà nhiều căn | E3, E10 | Bỏ khỏi bảng tin mẫu; đo bằng bảng ca riêng |
| P2 | nhiều chỗ | 84 ô, trần, ảnh gửi khách, hạn 27/12 | Sót một kết quả; tiền gấp đôi | E1, E6, E9 | 90 ô; trần theo lời gọi; thêm ảnh; trang nói sẽ quá hạn |
| P1 | E7 | Đòi che «van» và đòi giữ «van» cùng lúc | Chủ nhà tên Vân nhắn «van giu gia nhe» | E7 | Lượt soi hai. Tên không dấu chỉ che sau tiếng xưng hô; phần sót ghi ở công tắc |
| P1 | Hỏi-3, E10 | Đổi giá ở tin phải im thuộc hai dòng | Lấy giá nhà hàng xóm mà vẫn trong mức 2% | E10 | Vào loại 0; ô 2% chỉ còn «Giữ giá», «Vẫn ngừng» |
| P1 | design, loạt tin | «ok em» làm mất gợi ý | Kiểu kết chuyện thường gặp | E1 | Lời đáp lễ không mở loạt mới |
| P1 | design, trang | Giấu số xấu nhất: mã để lọt 43 trên 61 «Giữ giá» sai | Trang hứa chắc hơn thực tế | E10 | Ghi vào design; trang nói câu mơ hồ do Claude phân biệt |
| P1 | design, giá sàn đề nghị | So với tin gần nhất của sàn, có thể chỉ là câu cảm ơn | «ok em» với 4 tỷ thành «Giữ giá 4,2 tỷ» | E2 | So với tin của sàn ngay trước loạt |
| P1 | design, ghi từng căn | Ghi căn 1 làm mốc loạt dời đi | Căn 2 bị báo nhầm là có tin mới | E3 | Tự việc ghi không mở loạt mới |
| P1 | AC-1, E6 | Năm tin rời: một hay hai lời gọi | Hai tiêu chí nói trái nhau | E1, E6 | Một lời gọi cho mỗi lần ngừng 20 giây |
| P1 | khoá phát hành | Không rõ băm gồm gì, tốn gì | Hàng khác sửa luật che thì mọi sàn ngừng đọc | E7 | Liệt kê; trang nói cái giá đo lại |
| P1 | công tắc | Khoá đóng thì không tắt được | Khoá mở lại, chữ tự được gửi tiếp | E7 | Đang bật thì luôn tắt được |
| P1 | design, ghi đã sửa | Bản sửa bị bỏ im sau mất mạng | D tin là đã hạ giá | E5 | Nói rõ bản sửa chưa lưu |
| P2 | E1 | Căn thuê chỉ đo giá | Chữ hiện sai với căn thuê | E1 | Dùng chữ căn thuê đã có |
