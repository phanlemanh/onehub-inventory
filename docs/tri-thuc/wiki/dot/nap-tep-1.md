---
loai: dot
ma: [HD1, HD2, HD3, HD4, GH1, GH2, GH3, GH4, GH5, GH6, GT1, GT2, GT3, GT4, GT5, GT6, GT7, BC1, BC2, BC3, BC4, BC5, BC6, AI1, AI2, AI3, ON1, ON2, ON3, TT1, TT2, TT3, DS1, DS2, DS3, DS4, DS5, DS6, DS7]
nguon: [raw/2026-12-09-nap-tep/loi-chu-kho.md]
cap_nhat: 2026-12-09
---
# Đợt nap-tep-1: chuẩn hoá ngay lúc sàn nạp tệp, và thấp tầng

Ngày 09/12/2026 chủ kho nạp thử bảng hàng thật của một sàn. Tệp có ba trang tính và khoảng 1.500 căn, tất cả là thấp tầng. Màn Nạp tệp chỉ đọc trang đầu, nhận ra 3 trên 19 cột và bày 16 câu hỏi «Tên cột lạ». Chủ kho nói một người bình thường sẽ dừng lại ở bước này.

Giải pháp chủ kho chốt «như mẫu»: máy làm trước, người sửa sau. Máy đọc mọi trang, tìm dòng tiêu đề và coi màu tô là dữ liệu. Bước ghép cột hỏi «sản phẩm cần biết gì, lấy từ cột nào», đoán theo giá trị, và cột lạ tự thành trường riêng. Giá trị được gộp biến thể rồi hỏi một lần cho mỗi nhóm. Máy đoán qua bốn tầng theo thứ tự: mẫu nhập của sàn, từ điển chung, đọc giá trị, rồi AI. Lần nhập sau cùng dạng tệp không còn câu hỏi nào và không gọi AI. Không ô nào mất, và người vẫn bấm xác nhận.

Sàn hay bỏ qua bối cảnh mà mình tự biết, như dự án và phân khu. Màn hỏi «Tệp này nói về đâu?» một lần, rồi nhớ câu trả lời thành vùng làm việc của sàn. Trường chuẩn mà tệp không có thì máy bổ sung theo ba luật: ô trống máy điền kèm nguồn, ô sàn đã ghi máy chỉ đề xuất sửa, và máy chỉ bổ sung từ nguồn kiểm được. Mỗi ô mang một trong bốn dấu đã có, kèm một nhãn nguồn.

Quyết định này lật mục hoãn H5: AI vào MVP với năm điều kiện. Máy chỉ gửi tên cột và vài giá trị ví dụ đã che dữ liệu người. Mỗi tệp chỉ gọi AI một lần. AI chỉ đề xuất. AI hỏng thì màn vẫn chạy. Chữ trong tệp là dữ liệu, không phải lệnh. Chủ kho quyết không đối chiếu Luật Bảo vệ dữ liệu cá nhân 2025 trước khi bật AI, và màn không thêm bước xin đồng ý hay cảnh báo. Việc che dữ liệu và bộ kiểm rò rỉ vẫn giữ, máy tự làm và người dùng không thấy.

Chủ kho cũng mở lại mục hoãn H6: thấp tầng vào MVP. Các khái niệm thấp tầng (số tầng, hoàn thiện, vị trí lô, loại hình liền kề, song lập, tứ lập, shophouse) vào lõi sau khi đối chiếu RESO. Danh mục có dãy và căn thấp tầng, và Bảng hàng lọc được theo phân khu và dãy.

Bảy việc để sau: nhập lại để cập nhật căn đã có, cột người phụ trách, một dòng nhiều căn, nhiều bảng trong một trang, tệp .xls cũ, tải dòng cần người về sửa rồi nạp lại, và bảng không có dòng tiêu đề.
