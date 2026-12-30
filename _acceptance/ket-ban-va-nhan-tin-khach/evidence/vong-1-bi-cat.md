# Vòng chấm một bị cắt

Commit được chấm: `c13e2a13a793730d5e131f203714545fc660bb79`. Mở 12:18, bị cắt 14:15 ngày 30/12/2026 (giờ Việt Nam) vì máy chấm khởi động lại.
**Vòng này không có phán quyết.** Trang này không thay cho báo cáo bằng chứng; mọi phép phải đo lại, trừ E13 và E14.

## Lệnh máy

| Phép | Kết quả |
| --- | --- |
| E1, E2, E3, E4, E5, E7, E8, E9, E10, E10U, E11, E12, E13, E14, E15, E16 | mã 0 |
| `make check`, `npm run build` | mã 0 |
| `make e2e` | chưa có kết quả: dừng ở khoảng ca 6.022 trên 7.384, nhật ký chưa có ca đỏ |
| E6 | chưa chạy |

## Điều người soát nêu

18 điều. Phần kiểm chéo của bộ công cụ chưa kịp chạy. Cột «đối chiếu» là phiên làm hàng này tự đọc mã, không phải người kiểm độc lập.

| Điều | Mức | Đối chiếu | Xử lý trước vòng sau |
| --- | --- | --- | --- |
| L1. Người có hai vai nhắn trước cho người vừa mua vừa bán thì không thấy cuộc ấy trong danh sách Hộp thư | vừa | đúng | sửa `readInbox`; một phiên khác soi 49 tình huống, không ai thấy thêm gì |
| D1. AC-7 lúc «đang viết» chỉ đo một trong 12 chuyện đổi tay | cao | đúng | đo đủ 12, ở cửa và ở cơ sở dữ liệu |
| D2. 13 lần đặt thẳng của AC-5 chỉ được đếm tên | cao | đúng | đo đủ 13, tên lấy từ chính danh sách |
| D3. Bài «ở cửa và ở hàm» bỏ câu trả lời của cửa | cao | đúng | đo riêng từng lớp |
| D4. Hằng số so với chính nó | vừa | đúng | bài trên Postgres dùng hằng ấy cho số đo thật |
| Q1, Q2, Q5, Q6, Q7. Ontology, wiki và quyết định 0105 nói khác mã | vừa, thấp | đúng | sửa lời |
| Q4. Thiếu mục nhật ký wiki | thấp | đúng | đã thêm |
| D5. Đầu tệp hứa bộ luật được áp lên nhật ký thật | vừa | đúng | sửa lời, không đổi phép |
| D6, D7, D9, D10. Bài chỉ kiểm điều không có, hoặc bỏ sót một người | vừa, thấp | đúng | thêm đối chứng |
| Q3. Luật «khách hay chủ» chép lại trong TypeScript, chỉ theo một tầng gộp | vừa | chưa chạy lại | chưa sửa, ghi hạn chế |
| D8. Một bài đọc chữ trong mã nguồn | thấp | đúng | chưa sửa, ghi hạn chế |
