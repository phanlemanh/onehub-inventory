---
slug: nap-tep-doc-dung-gia-tri
at: 2026-12-17T13:04:00Z
verdict: findings
p0: 4
p1: 5
p2: 1
---

Lượt phản biện thứ hai, trên AC-5 viết lại sau vòng chấm 2. Năm mục của lượt đầu đã xử ở Cổng Phạm vi sáng 17/12 và còn trong
lịch sử git của tệp này.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract | Số mất số 0 đầu đứng một mình trong cột giá hay cột số được miễn vì «đọc trọn», trái vế không số nào lọt | «900000001» trong cột giá thành 900 triệu đồng của tin | E2 và E4 thử các số ấy ở cột giá, số, diện tích | Đã sửa: ô có dạng số điện thoại không tận cùng 000 ở cột giá, số, ngày bị hỏi |
| P0 | contract | Luật tiền cho số điện thoại đi qua, và một chữ vừa phải hỏi vừa không được hỏi | «900.000.001.900.000.002» là hai số nhưng đọc thành một khoản tiền | Bản thử chạy lại đúng chữ ấy; E2 có hai số liền nhau | Đã sửa: khoản tiền tối đa bốn nhóm, không tận cùng 000 thì không được chứa cụm dạng số điện thoại; số tận cùng 000 viết như tiền ghi vào Out of scope |
| P0 | design | Bỏ ngày và giờ ra khỏi dãy làm mất chữ số của chính số điện thoại | «09:00:00:00:01» không bị hỏi | Bản thử chạy lại chữ ấy; E2 thử mọi cách cắt cụm | Đã sửa: ngày, giờ chỉ được bỏ khi đứng tách khỏi phần còn lại |
| P0 | contract | Giữ ô không có nghĩa ở cột giá, cột chọn và mã căn | Bấm giữ «Cọc 750.500.500» trong cột giá thì không có chỗ ghi chữ | E2 thử nút ấy ở từng loại cột | Đã sửa: nút nghĩa là đọc ô như khi không có luật này; cột chọn và mã căn không có nút |
| P1 | contract | Vế «chắc là số» bắt cả chữ thường, mà ô ấy không đưa lại được | «HĐ 03-2026-0905» bị coi là số điện thoại | E12 đòi không ô chữ thường nào bị coi là chắc | Đã sửa: chỉ viết liền hay cụm quen mới là chắc; mã 10 chữ số viết liền dạng di động ghi vào Out of scope |
| P1 | evals | E4 đòi lý do cũ và không quét cột số, cột tiền | Số điện thoại nằm trong giá của tin mà phép quét vẫn báo không có | E4 quét cả cột số và cột tiền | Đã sửa |
| P1 | design | Câu trả lời giữ dùng chữ rỗng, mà rời một ô trống cũng gửi chữ rỗng | Số vào tin mà không ai bấm nút | E2 và E3 thử ô trống và đổi đích của cột | Đã sửa: lựa chọn là một chữ cố định riêng, chỉ có nghĩa ở ô không chắc |
| P1 | contract | Hộp dán vào Bảng hàng không có bước trả lời | Dán một dòng có «Cọc 750.500.500» thì dòng không được thêm và không có nút | E2 có một ca của hộp dán | Ghi vào Out of scope: hộp nêu lý do, người sửa chữ hoặc dùng Nạp tệp |
| P1 | design | «Giữ chữ gốc» trên màn này đang nghĩa là ô ở ngoài tin | Người bấm vì tưởng số chỉ nằm trong bản ghi, mà số vào tin cho cả sàn đọc | E3 và E8 đọc chữ của nút | Đã sửa: nút tên «Đưa vào tin» |
| P2 | contract | Số điện thoại trong tên cột không được nhắc | Cột tên «Ghi chú 0900 000 001» thành trường riêng mang tên ấy | Không đo | Ghi vào Out of scope |
