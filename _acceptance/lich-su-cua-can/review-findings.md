---
feature_slug: lich-su-cua-can
round: 3
---

# Review findings: lich-su-cua-can

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Row 12's 'reuse' add path writes no «Created» event, so it bypasses the single event writer**
  Người dùng thấy gì: Khi Đầu chủ thêm tay một lần chào mới từ lần chào đã đóng của cùng căn, lịch sử không có dòng «Tạo lần chào». Hồ sơ còn báo sai là việc trước ngày nào đó chưa được ghi.
  Căn cứ: Lỗi làm lịch sử thiếu và hiện thông báo gây hiểu nhầm, nhưng không mất dữ liệu giá hay trạng thái. Việc thêm tay thuộc hàng 12 nên sửa cùng hàng đó là rẻ nhất.
  file: `src/modules/listings/create.ts`
  severity: high
  Đề xuất: new-contract

- **A listing added by hand from an earlier closed listing (row 12 reuse) never gets its «Tạo lần chào» event**
  Người dùng thấy gì: Lần chào thêm tay từ lần chào cũ đã đóng không có dòng «Tạo lần chào» trong lịch sử, và hồ sơ báo nhầm là việc trước ngày nào đó chưa được ghi.
  Căn cứ: Lịch sử thiếu một dòng và có thông báo sai, nhưng giá và trạng thái vẫn đúng. Thuộc đường thêm tay của hàng 12 nên xử lý ở đó.
  file: `src/modules/listings/create.ts`
  severity: medium
  Đề xuất: new-contract

- **New entity ListingEvent has no owning module in architecture/modules.yaml**
  Người dùng thấy gì: Người dùng không thấy khác biệt nào. Chỉ là sổ kiến trúc chưa ghi module nào giữ khái niệm lịch sử, nên người sau có thể khó tìm chỗ đặt luật.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu. Sửa sau rất rẻ, chỉ là một dòng khai báo.
  file: `architecture/modules.yaml`
  severity: medium
  Đề xuất: known-limits

- **Client casts the /events response without validating it, and an unknown kind crashes the history part**
  Người dùng thấy gì: Nếu máy chủ trả về loại việc lạ hoặc dữ liệu hỏng, hồ sơ căn có thể bị lỗi trắng thay vì chỉ báo «Không tải được lịch sử».
  Căn cứ: Chỉ xảy ra khi máy chủ và giao diện lệch phiên bản, hiếm gặp. Người dùng tải lại là xong và không mất dữ liệu.
  file: `src/modules/listings/ui/record-parts/history.tsx`
  severity: low
  Đề xuất: known-limits

- **recordWords was inserted between RECORD_LABELS and its JSDoc, so that comment now sits orphaned above recordWords's own JSDoc**
  Người dùng thấy gì: Người dùng không thấy gì. Chỉ là một chú thích đặt lệch chỗ trong mã.
  Căn cứ: Không có hậu quả với người dùng, chỉ hơi khó đọc mã. Sửa không đáng một vòng riêng.
  file: `src/app/(app)/inventory/page.tsx`
  severity: low
  Đề xuất: wont-fix

- **Shape 2 (fixture viết tay thay vì lấy từ tệp đã commit): ca pha-thu-khong-ep-rls tự viết câu phá khác với tệp phá đã commit**
  Người dùng thấy gì: Bài thử kiểm tra việc cách ly giữa các sàn đo một kiểu hỏng khác với kiểu đã nêu. Nếu sau này ai bỏ cơ chế ép cách ly đúng kiểu đó, bài có thể không báo đỏ.
  Căn cứ: Không làm người dùng thấy lỗi ngay, chỉ giảm độ tin của lưới an toàn. Nhưng cách ly giữa các sàn là điều rất quan trọng nên nên ghi lại để chỉnh khi có dịp.
  file: `tests/db/lich-su-cua-can.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 2 (fixture viết tay): ô bon-trang-thai kiểm một nút do bài tự dựng thay cho nút «Hỏi đầu chủ» thật của hồ sơ**
  Người dùng thấy gì: Bài thử nói nút «Hỏi đầu chủ» vẫn bấm được khi lịch sử đang tải hay lỗi, nhưng thực ra thử một nút giả. Nếu lịch sử làm hỏng nút thật ở trạng thái khác, bài có thể không bắt được.
  Căn cứ: Chưa có bằng chứng người dùng bị ảnh hưởng, và bài chạy trình duyệt thật đã đo trạng thái lỗi. Rủi ro thấp, sửa bài thử khá rẻ.
  file: `src/modules/listings/ui/record-parts/history.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Shape 3 (assert có mặt thay cho quan hệ): chua-gan-can sắp xếp listingNumber rồi chỉ so tập [1,2]**
  Người dùng thấy gì: Bài thử không phân biệt được nếu «Lần chào 1» và «Lần chào 2» bị gắn nhầm cho nhau. Lịch sử của căn có hai lần chào có thể ghi sai số mà bài vẫn xanh.
  Căn cứ: Nếu sai thì người dùng đọc nhầm việc thuộc lần chào nào, nhưng dữ liệu gốc không mất. Hiện chưa thấy lỗi thật.
  file: `tests/db/lich-su-cua-can.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (assertion âm tính đứng một mình): phía đọc của phap-ly-co-ten-khong-ra không kiểm status, không có đối chứng dương**
  Người dùng thấy gì: Bài thử khẳng định lịch sử không lộ tên hay số điện thoại, nhưng nếu cửa đọc trả lỗi thì bài vẫn xanh vì không có gì để lộ. Điều hứa về không lộ thông tin cá nhân chưa được đo chắc.
  Căn cứ: Lộ thông tin cá nhân sẽ nặng, nhưng chưa có dấu hiệu nó xảy ra, vì dữ liệu pháp lý đã không được lưu chữ tự do. Thêm một kiểm chứng dương là rẻ.
  file: `tests/db/lich-su-cua-can.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (tuyên cả lớp, chỉ đo vài điểm): dong-nam-loai tuyên 5 dòng × (chữ việc, chi tiết, vai, lúc) nhưng chỉ ghim vai ở 2 dòng**
  Người dùng thấy gì: Trong năm dòng lịch sử mẫu, chỉ hai dòng được kiểm chắc chữ vai người làm. Ba dòng còn lại nếu hiện sai vai thì bài vẫn xanh.
  Căn cứ: Nhẹ: nếu sai thì chỉ hiện nhầm nhãn vai trên dòng lịch sử, không mất dữ liệu. Bổ sung bài thử rẻ nhưng không gấp.
  file: `src/modules/listings/ui/record-parts/history.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (tuyên cả lớp, chỉ đo vài điểm): mot-cho-ten-viec tuyên năm loại việc nhưng danh sách quét chỉ có bốn**
  Người dùng thấy gì: Người dùng không thấy gì. Bài kiểm tra việc đặt tên loại việc ở một nơi bỏ sót loại «Tạo lần chào».
  Căn cứ: Chỉ làm lưới an toàn của mã hơi thủng, không ảnh hưởng người dùng. Hiện không có chỗ nào dựng trùng tên.
  file: `src/modules/listings/events.test.ts`
  severity: medium
  Đề xuất: wont-fix

- **Shape 2 (fixture viết tay): phía 'không đổi' của ba đường trạng thái đưa vào eventsOf một listing tự dựng mà không đường ghi nào tạo ra**
  Người dùng thấy gì: Người dùng không thấy gì. Ba ca thử «không đổi gì» dùng dữ liệu dựng tay, nên đo ít ý nghĩa.
  Căn cứ: Không ảnh hưởng người dùng, và đường thật đã từ chối lần lưu không đổi. Sửa không mang thêm giá trị đáng kể.
  file: `src/modules/listings/events.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Shape 5 (tuyên cả lớp, chỉ đo vài điểm): ô 'lưu' của duong-ghi-102-o chỉ so một khoá của change**
  Người dùng thấy gì: Bài thử ở tầng cơ sở dữ liệu chỉ kiểm giá chốt khi đánh dấu Đã bán, chưa kiểm ngày chốt. Nếu ngày chốt bị ghi sai vào lịch sử thì bài này không bắt.
  Căn cứ: Ngày chốt đã có ca thử ở tầng thấp hơn nên rủi ro thấp. Bổ sung chỉ là mở rộng bài thử.
  file: `tests/db/lich-su-cua-can.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (assertion âm tính đứng một mình): trang-khach-khong-viec khẳng định danh sách vai rỗng mà không có đối chứng dương**
  Người dùng thấy gì: Bài thử khẳng định trang cho khách không đọc được lịch sử, nhưng truy vấn kiểm tra chưa từng được chứng minh là tìm ra được quyền đọc khi nó có thật. Nếu truy vấn hỏng thì bài xanh rỗng.
  Căn cứ: Việc lộ lịch sử nội bộ ra khách là điều nghiêm trọng, nhưng chưa có dấu hiệu nó xảy ra. Thêm đối chứng là rẻ nên nên ghi lại.
  file: `tests/db/lich-su-cua-can.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (assertion âm tính đứng một mình): actorOf chỉ khẳng định 'khác nhau', không ghim vai đứng đầu theo thứ tự hợp đồng**
  Người dùng thấy gì: Bài thử không đảm bảo người có nhiều vai được hiện đúng vai đứng đầu. Có thể hiện nhầm vai mà bài vẫn xanh.
  Căn cứ: Nếu sai chỉ hiện nhãn vai khác trên dòng lịch sử, không mất dữ liệu. Nhẹ và sửa bài thử rẻ.
  file: `src/modules/listings/ui/record-parts/history.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Shape 1 (đo chỉ dẫn thay vì đầu ra): ca 'paid: row 3c' grep mã nguồn tệp test thay vì đo kết quả của nó**
  Người dùng thấy gì: Người dùng không thấy gì. Bài thử chỉ kiểm có hai ca thử về thêm và chuyển căn nằm trong tệp, không kiểm chúng chạy xanh.
  Căn cứ: Không ảnh hưởng người dùng, và hai ca thật đã có chạy riêng. Sửa tốn công cho lợi ích nhỏ.
  file: `tests/them-can-canh-noi.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Shape 5 (tuyên cả lớp, chỉ đo vài điểm): doi-gia-hien-lich-su được tuyên chạy ở bốn khổ nhưng bị skip ở 768**
  Người dùng thấy gì: Ca thử đổi giá rồi thấy lịch sử cập nhật chỉ chạy ở hai khổ lớn, bỏ khổ 768. Nếu lỗi chỉ xảy ra ở khổ máy tính bảng thì có thể lọt.
  Căn cứ: Ô sửa giá đã chỉ có từ 768 nhưng ca vẫn bỏ khổ này, nên có khe hở nhỏ. Nếu có lỗi thì người dùng tải lại là thấy, không mất dữ liệu.
  file: `tests/e2e-db/lich-su-cua-can.spec.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
