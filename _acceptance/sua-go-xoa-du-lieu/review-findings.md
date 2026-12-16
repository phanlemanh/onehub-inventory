# Review findings: sua-go-xoa-du-lieu (round 7)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hộp «Xoá tên và số» bảo người dùng «sửa tay» ghi chú cuộc gọi, trong khi luật OwnerCall cấm sửa và sản phẩm không có lối nào để sửa**
  Người dùng thấy gì: Hộp xoá nói người dùng tự sửa ghi chú cuộc gọi, nhưng sản phẩm không cho sửa ghi chú đó. Tên hay số của người yêu cầu xoá có thể còn nằm trong ghi chú mà người xoá tưởng mình dọn được.
  Căn cứ: Hệ quả nhẹ đến vừa vì chỉ là câu chữ gây hiểu nhầm, dữ liệu không bị mất thêm; việc quét ghi chú đã được chủ kho cho để sau, sửa câu chữ rẻ nên có thể làm khi có dịp.
  file: `src/modules/contacts/ui/contacts-copy.ts`
  severity: medium
  Đề xuất: known-limits

- **Khối sửa chủ nhà trong hồ sơ căn không báo `useRecordLeave`, nên rời hồ sơ là mất chữ đã gõ mà không hỏi**
  Người dùng thấy gì: Khi đang sửa tên hay số chủ nhà trong hồ sơ căn mà bấm Đóng, Esc hay chuyển căn, chữ đã gõ mất đi mà không có câu hỏi nào.
  Căn cứ: Chỉ mất vài chữ vừa gõ, người dùng gõ lại được và không lộ hay mất dữ liệu đã lưu; đã được cân nhắc và để lại cho người quyết.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: medium
  Đề xuất: known-limits

- **Phiên hết hạn (401) bị báo sai nguyên nhân ở «Xoá căn» và «Xoá tên và số»**
  Người dùng thấy gì: Người bị hết phiên đăng nhập khi xoá căn hoặc xoá tên và số được báo là không đủ quyền hoặc máy chủ lỗi, nên không biết cần đăng nhập lại.
  Căn cứ: Không mất dữ liệu và người dùng thường tự thoát được bằng cách tải lại hoặc đăng nhập lại; chỉ gây bối rối, sửa rẻ nhưng không cấp bách.
  file: `src/modules/listings/ui/record-parts/more.tsx`
  severity: low
  Đề xuất: known-limits

- **Hành vi của ListingOwner đổi nhưng `wiki/entities/listing-owner.md` không được cập nhật**
  Người dùng thấy gì: Trang ghi chép nội bộ về chủ nhà chưa nói rằng giờ đã sửa được chủ nhà ngay trong hồ sơ căn. Người dùng sản phẩm không thấy ảnh hưởng.
  Căn cứ: Chỉ là tài liệu nội bộ lỗi thời, không ảnh hưởng người dùng, bổ sung sau rất rẻ.
  file: `ontology/entities/ListingOwner.yaml`
  severity: low
  Đề xuất: known-limits

- **`vnToday` viết lại luật «ngày ở Việt Nam» đã có ở `vnDay`**
  Người dùng thấy gì: Cách tính ngày hôm nay theo giờ Việt Nam được viết hai chỗ, hiện cho cùng kết quả nên người dùng không gặp gì.
  Căn cứ: Không có hậu quả nào với người dùng ở hiện tại; gộp lại cần chạm hai module nên chi phí vượt lợi ích trước mắt.
  file: `src/modules/contacts/vn-day.ts`
  severity: low
  Đề xuất: wont-fix

- **Erase dialog dead-ends when the contact was removed or merged meanwhile: nameless conflict and the same stale version sent every time**
  Người dùng thấy gì: Nếu đồng nghiệp gỡ hoặc gộp liên hệ khi Trưởng nhóm đang mở hộp xoá, hộp báo lỗi không có tên và bấm lại bao nhiêu lần cũng không xoá được, trong khi tên và số vẫn còn lưu.
  Căn cứ: Tình huống hiếm (hai người cùng lúc trên một liên hệ), không mất dữ liệu và mở lại hộp là thoát; tuy vậy yêu cầu xoá chưa xong nên đáng ghi lại.
  file: `src/modules/contacts/contacts-http.ts`
  severity: medium
  Đề xuất: known-limits

- **After erasing a removed contact, another removed contact with the same number stays stored and is not offered**
  Người dùng thấy gì: Một người từng bị gỡ rồi thêm lại nhiều lần có thể còn một dòng cũ giữ tên và số sau khi đã báo xoá xong. Trưởng nhóm không được gợi ý để xoá nốt dòng đó.
  Căn cứ: Nặng vì có thể còn dữ liệu cá nhân sau khi báo đã xoá, người dùng không tự thấy được; cần quyết định riêng về phạm vi xoá nên tách thành việc mới.
  file: `src/modules/contacts/ui/contacts-grid.tsx`
  severity: medium
  Đề xuất: new-contract

- **Clicking the muted row of a removed contact opens a blank record panel**
  Người dùng thấy gì: Bấm vào tên người đã gỡ trong kết quả tra số sẽ mở ra một khung hồ sơ trống, không tên, không nội dung.
  Căn cứ: Chỉ là màn trống khó hiểu, không mất hay lộ dữ liệu, đóng khung là xong.
  file: `src/modules/contacts/ui/contacts-grid.tsx`
  severity: low
  Đề xuất: known-limits

- **An expired session is reported as «no permission» on unit removal and as «server error» on erase**
  Người dùng thấy gì: Người hết phiên khi xoá căn được báo là không đủ quyền, còn khi xoá tên và số thì được báo máy chủ lỗi; bấm lại không bao giờ được cho tới khi đăng nhập lại.
  Căn cứ: Gây hiểu nhầm nhưng không mất dữ liệu, đăng nhập lại là giải quyết; sửa rẻ và có thể làm sau.
  file: `src/modules/listings/ui/record-parts/more.tsx`
  severity: low
  Đề xuất: known-limits

- **Leaving the record with an unsaved owner edit drops the typed name and numbers without asking**
  Người dùng thấy gì: Đóng hồ sơ hay chuyển căn khi đang sửa chủ nhà làm mất tên và số vừa gõ mà không hỏi lại.
  Căn cứ: Chỉ mất phần vừa gõ chưa lưu, gõ lại được; không ảnh hưởng dữ liệu đã lưu.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): e2e mẫu «xoá căn: not on … a sold one» xanh cả khi không có menu «…» nào để đọc**
  Người dùng thấy gì: Bài kiểm tra trình duyệt cho căn đã bán có thể báo đạt dù menu không hiện ra, nên một lỗi về quyền xoá căn có thể lọt qua. Người dùng cuối chưa gặp gì.
  Căn cứ: Không ảnh hưởng người dùng trực tiếp, chỉ làm lưới an toàn của bài đo lỏng hơn ở một ca; củng cố sau là đủ.
  file: `tests/e2e/sua-go-xoa-du-lieu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp): hai cặp phá của E1 ghim «xoá tên và số», đúng bằng bộ lọc của cả nhóm, nên ca nào đỏ vì lý do gì cũng tính là «đỏ đúng»**
  Người dùng thấy gì: Phép thử cố ý làm hỏng chức năng xoá có thể báo đã bắt đúng lỗi dù lỗi bắt được là lỗi khác. Người dùng cuối không thấy ảnh hưởng.
  Căn cứ: Chỉ làm giảm độ tin cậy của một phép đo nội bộ, không mất hay lộ dữ liệu; có thể siết sau.
  file: `_acceptance/sua-go-xoa-du-lieu/rang/pha-thu.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): ca «a list agent's lookup never shows a removed row, even if a door answered one» không chứng minh cửa đã được hỏi và đã trả lời**
  Người dùng thấy gì: Bài kiểm tra đơn vị có thể báo đạt mà chưa thật sự thử việc Đầu chủ không thấy dòng liên hệ đã gỡ. Người dùng cuối chưa gặp gì.
  Căn cứ: Chỉ là lưới an toàn của bài đo lỏng ở một ca, hành vi thật đã được bài e2e-db kiểm; sửa rẻ và có thể làm sau.
  file: `src/modules/contacts/ui/erase-item.test.tsx`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
