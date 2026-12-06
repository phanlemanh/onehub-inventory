# Review findings: sp-3-viet-lai (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Decision 0066 points to decision 0065, which is not on main**
  Người dùng thấy gì: Nếu nhánh này gộp trước, người đọc wiki sẽ thấy một trang nhắc tới quyết định 0065 mà chưa tồn tại. Nút «Mở Zalo» không bị ảnh hưởng.
  Căn cứ: Hậu quả nhẹ: chỉ là một tham chiếu tạm treo trong tài liệu, tự hết khi 0065 được gộp, không mất dữ liệu và không ảnh hưởng người dùng sản phẩm.
  file: `wiki/decisions/0066-viet-lai-sp-3.md`
  severity: low
  Đề xuất: known-limits

- **checkSigned only checks that the approved text appears inside the signed text, so an added clause is not caught**
  Người dùng thấy gì: Nếu chủ kho sau này thêm một vế vào câu đã ký, phép kiểm vẫn báo xanh dù luật và hướng dẫn cho máy còn ở bản ngắn hơn. Người dùng sản phẩm không thấy gì, nhưng luật có thể lệch chữ ký mà không ai hay.
  Căn cứ: Hậu quả nhẹ và chỉ xảy ra khi chữ ký được sửa về sau; người duyệt vẫn đọc được chữ và sửa sau rất rẻ, không mất dữ liệu.
  file: `_acceptance/sp-3-viet-lai/rang/lib.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt» trong khi lời hứa là QUAN HỆ): checkSigned không đo chữ ký, chỉ đo chuỗi trong dòng đề xuất Hỏi-1**
  Người dùng thấy gì: Phép kiểm có thể báo xanh dù lời luật chưa thật sự được chủ kho ký duyệt, hoặc chữ ký đứng trước một lần sửa. Chữ luật hiện tại vẫn đúng, nên người dùng không bị ảnh hưởng.
  Căn cứ: Hậu quả nhẹ vì nội dung hiện tại đã đúng và đã được duyệt ở cổng; rủi ro chỉ là lưới kiểm lỏng hơn lời hứa, và siết lại sau rất rẻ.
  file: `_acceptance/sp-3-viet-lai/rang/lib.mjs`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
