# Review findings: sua-go-xoa-du-lieu (round 8)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Khối sửa chủ nhà: bấm «Lưu» lần hai sau xung đột là ghi đè bản của đồng nghiệp, dù chưa chọn «Giữ bản của tôi»**
  Người dùng thấy gì: Khi hai người cùng sửa một chủ nhà, người thứ hai thấy báo đồng nghiệp vừa sửa nhưng nếu bấm Lưu lại ngay thì bản của đồng nghiệp bị ghi đè mà không ai xác nhận.
  Căn cứ: Mất chữ đồng nghiệp vừa lưu mà không hay, chỉ xảy ra khi hai người sửa cùng lúc và người sau bấm Lưu lần nữa; sửa nhỏ nhưng nên làm trước khi dữ liệu thật vào.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: high
  Đề xuất: new-contract

- **Luật nghiệp vụ mới về xoá căn không được khai trong `rules` của ontology**
  Người dùng thấy gì: Người dùng không thấy khác biệt; chỉ là mô tả luật xoá căn trong sổ mô hình nghiệp vụ còn thiếu, người sau đọc sổ có thể hiểu sai luật.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu hôm nay, chỉ gây nhầm cho người bảo trì về sau; bổ sung sau rất rẻ.
  file: `ontology/entities/Listing.yaml`
  severity: medium
  Đề xuất: known-limits

- **Khối sửa chủ nhà không báo `useRecordLeave`: rời hồ sơ là mất chữ đã gõ mà không hỏi**
  Người dùng thấy gì: Đang sửa tên hoặc số chủ nhà mà bấm Đóng hay Esc thì chữ đã gõ mất luôn, không có câu hỏi xác nhận như các chỗ sửa khác.
  Căn cứ: Chỉ mất chữ chưa lưu, gõ lại được, dữ liệu đã lưu không bị ảnh hưởng; giám sát đã chủ động để lại.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: medium
  Đề xuất: known-limits

- **Mô-đun contacts đọc thẳng bảng `listings` ở hai câu SQL mới**
  Người dùng thấy gì: Người dùng không thấy gì; căn đã xoá vẫn bị loại khỏi danh sách liên hệ đúng như mong đợi.
  Căn cứ: Kết quả đúng với người dùng và kho đã có tiền lệ tương tự; chỉ là vấn đề cấu trúc mã, sửa không đáng chi phí lúc này.
  file: `src/modules/contacts/contacts-http.ts`
  severity: low
  Đề xuất: wont-fix

- **`vnToday` chép lại luật «ngày ở Việt Nam» đã có ở `vnDay`**
  Người dùng thấy gì: Người dùng không thấy khác biệt; hai nơi cùng tính ngày theo giờ Việt Nam bằng cùng một cách.
  Căn cứ: Hai bản đang cho kết quả giống nhau, rủi ro lệch thấp và đã được đề xuất bỏ qua từ vòng 7.
  file: `src/modules/contacts/vn-day.ts`
  severity: low
  Đề xuất: wont-fix

- **Tra số thất bại (mất mạng, 429, 401, 500) bị nuốt thành «không có ai», đúng ở bước kiểm số còn sót của một yêu cầu xoá**
  Người dùng thấy gì: Khi kiểm lại số còn sót của một người đã xoá mà mạng rớt hoặc phiên hết hạn, màn hình trông như không còn ai giữ số đó, nên Trưởng nhóm có thể tưởng đã xoá xong trong khi còn sót dữ liệu.
  Căn cứ: Có thể bỏ sót dữ liệu cá nhân cần xoá nhưng chỉ khi gặp lỗi mạng đúng lúc kiểm; thử lại được sau khi đổi ô lọc, nên cần làm nhưng không chặn.
  file: `src/modules/contacts/ui/contacts-door.ts`
  severity: medium
  Đề xuất: new-contract

- **Rời hồ sơ căn khi đang sửa chủ nhà làm mất tên và số vừa gõ mà không hỏi**
  Người dùng thấy gì: Đang sửa chủ nhà rồi chuyển sang hồ sơ khác hoặc đóng thì tên và số vừa gõ biến mất mà không hỏi.
  Căn cứ: Chỉ mất chữ chưa lưu, gõ lại được; dữ liệu đã lưu an toàn và việc này đã được biết.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): lời từ chối «căn bị xoá trong lúc ghi link» do bài đơn vị tự dựng, không bài nào cho trigger thật của migration 045 đi qua lệnh gửi thật**
  Người dùng thấy gì: Nếu căn bị xoá đúng lúc người dùng đang gửi link, hiện chưa có bài kiểm thật bảo đảm người gửi nhận câu báo rõ ràng thay vì lỗi chung.
  Căn cứ: Tình huống hiếm và chỉ ảnh hưởng câu báo lỗi, không mất dữ liệu; thêm bài kiểm sau rẻ.
  file: `src/modules/sharing/create-share-link.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng ma trận không toàn phần): «bảng 12 bên đọc: không bên nào còn trả X2» đếm một bên đọc hai lần và bỏ hai cửa đọc theo mã căn**
  Người dùng thấy gì: Hai cửa xem giá đáy và căn so sánh chưa được kiểm riêng với căn đã xoá, dù hiện tại căn đã xoá vẫn không hiện ra ở đó.
  Căn cứ: Chưa có bằng chứng căn đã xoá lộ ra, chỉ thiếu bài kiểm để phát hiện nếu sau này lộ; bổ sung sau rẻ.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): ca «the source of both pages … holds the edit word» đòi khoá `edit` trong mã nguồn trang Hôm nay, nơi không thành phần nào đọc khoá ấy**
  Người dùng thấy gì: Một bài kiểm đòi chữ «Sửa» ở trang Hôm nay dù trang đó không hiện mục này; người dùng không bị ảnh hưởng.
  Căn cứ: Không ảnh hưởng người dùng, chỉ là một bài kiểm thừa, không đáng mở việc.
  file: `src/modules/contacts/ui/owner-part.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (âm tính không ghim thông điệp, không đối chứng dương trong cùng lượt): pha-thu.mjs tính «đỏ đúng» khi bài bị ghim hỏng vì bất kỳ lý do gì**
  Người dùng thấy gì: Phép thử phá bài kiểm có thể báo đúng vì một lý do khác lý do dự kiến; sản phẩm người dùng không đổi.
  Căn cứ: Chỉ làm giảm độ tin của phép đo nội bộ, không chạm người dùng hay dữ liệu; có thể siết dần ở vòng sau.
  file: `_acceptance/sua-go-xoa-du-lieu/rang/pha-thu.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
