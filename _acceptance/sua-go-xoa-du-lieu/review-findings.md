# Review findings: sua-go-xoa-du-lieu (round 11)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Khối sửa chủ nhà trong hồ sơ căn không khai useRecordLeave: rời hồ sơ là mất chữ đã gõ mà không hỏi**
  Người dùng thấy gì: Khi đang sửa tên hoặc số chủ nhà trong hồ sơ căn mà đóng hồ sơ hay chuyển sang căn khác, chữ vừa gõ mất đi mà không có câu hỏi nào. Bản đã lưu thì không ảnh hưởng.
  Căn cứ: Chỉ mất phần đang gõ dở, dữ liệu đã lưu còn nguyên và người dùng gõ lại được trong vài giây; sửa không gấp.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: medium
  Đề xuất: known-limits

- **Module contacts đọc thẳng bảng `listings` của module listings ở hai câu SQL mới**
  Người dùng thấy gì: Người dùng không thấy gì khác: kết quả hiện đúng. Chỉ là cách code nối hai phần của sản phẩm làm việc bảo trì về sau khó hơn.
  Căn cứ: Không có hậu quả nào với người dùng, đã có tiền lệ tương tự và các vòng trước đã chấp nhận ghi nợ; sửa tốn công hơn lợi ích.
  file: `src/modules/contacts/contacts-http.ts`
  severity: low
  Đề xuất: wont-fix

- **`vnToday` chép lại luật «ngày ở Việt Nam» đã có ở `vnDay`**
  Người dùng thấy gì: Hiện hai nơi tính «hôm nay» theo giờ Việt Nam cho cùng kết quả, người dùng không thấy khác biệt. Nếu sau này đổi một nơi mà quên nơi kia thì ngày mặc định có thể lệch.
  Căn cứ: Không ảnh hưởng người dùng lúc này, nguy cơ lệch ngày chỉ xảy ra nếu ai đó sửa luật sau này; sửa rẻ nhưng không cần làm trong đợt này.
  file: `src/modules/contacts/vn-day.ts`
  severity: low
  Đề xuất: wont-fix

- **Hộp «Xoá tên và số» tắt câu hỏi «Bỏ thay đổi?» dù có ô ngày người dùng sửa được**
  Người dùng thấy gì: Trưởng nhóm đổi ngày nhận yêu cầu rồi bấm Thôi hoặc Esc thì ngày đã đổi mất mà không được hỏi lại. Lần mở sau ô ngày quay về hôm nay.
  Căn cứ: Không mất dữ liệu đã lưu và không gửi nhầm gì; người dùng chỉ phải chọn lại ngày, nên nhẹ.
  file: `src/modules/contacts/ui/erase-dialog.tsx`
  severity: low
  Đề xuất: known-limits

- **Sau khi xoá một liên hệ đang dùng tìm được bằng số gõ ở ô lọc, các liên hệ đã gỡ còn lại bị chính ô lọc ấy giấu, và không tra lại số**
  Người dùng thấy gì: Sau khi xoá một người, nếu còn liên hệ đã gỡ mang cùng số, thông báo bảo gõ số vào ô lọc để xoá nốt nhưng số đã nằm sẵn trong ô và bảng trống. Người dùng dễ tưởng không còn ai mang số đó, trong khi tên và số vẫn còn.
  Căn cứ: Có thể để sót dữ liệu cá nhân của người yêu cầu xoá nếu người dùng tin bảng trống; tuy vậy xoá ô lọc rồi gõ lại là thấy được, và chỉ xảy ra khi còn liên hệ đã gỡ cùng số.
  file: `src/modules/contacts/ui/contacts-grid.tsx`
  severity: medium
  Đề xuất: known-limits

- **Đang sửa chủ nhà trong hồ sơ căn mà đóng hồ sơ hay chuyển căn thì mất chữ đã gõ, không hỏi lại**
  Người dùng thấy gì: Đóng hồ sơ hay chuyển căn khi đang sửa chủ nhà làm mất chữ vừa gõ mà không báo. Dữ liệu đã lưu không đổi.
  Căn cứ: Chỉ mất phần gõ dở, dễ gõ lại, không lộ hay mất dữ liệu đã lưu.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assert âm tính một mình, ở đây rỗng hẳn): ca «erased with the typed number: it is in the body alone» quét kho trình duyệt nhưng không assert nào chạy**
  Người dùng thấy gì: Một bài kiểm tra tự động nói số vừa gõ không bị lưu trong kho trình duyệt nhưng thực ra không kiểm gì. Nếu sau này số bị lưu nhầm, bài kiểm tra vẫn báo xanh.
  Căn cứ: Sản phẩm hiện không có lỗi nhìn thấy, chỉ là một lưới an toàn bị thủng; vá được sau mà không ảnh hưởng người dùng.
  file: `src/modules/contacts/ui/contacts-door.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp): pha-thu.mjs tính «đỏ đúng» khi bài bị ghim hỏng vì bất kỳ lý do gì**
  Người dùng thấy gì: Công cụ thử phá có thể báo bài kiểm tra «đỏ đúng» dù nó hỏng vì lý do khác. Người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ làm giảm độ tin cậy của phép đo nội bộ, không động đến dữ liệu hay màn người dùng; nên ghi lại và vá khi tiện.
  file: `_acceptance/sua-go-xoa-du-lieu/rang/pha-thu.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên chặn cả lớp «ca bị đổi tên» nhưng chỉ đếm theo tệp): dem-ca.mjs không thấy một vế của bộ lọc `-t "a|b|c"` rỗng**
  Người dùng thấy gì: Công cụ đếm bài kiểm tra có thể bỏ sót khi một bài bị đổi tên nhưng các bài cùng nhóm vẫn đạt. Sản phẩm không bị ảnh hưởng.
  Căn cứ: Hiện đếm tay chưa thấy bài nào mất, người dùng không gặp gì; chỉ là rủi ro đo sót về sau.
  file: `_acceptance/sua-go-xoa-du-lieu/rang/dem-ca.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng thiếu phần tử): ca «none of them personal data» kiểm 4 trên 5 trường, bỏ `Listing.removedBy`**
  Người dùng thấy gì: Một bài kiểm tra mô hình dữ liệu bỏ sót một trường, nên nếu ai đánh dấu nhầm trường đó là dữ liệu cá nhân thì bài vẫn xanh. Hiện khai báo đang đúng.
  Căn cứ: Không có hậu quả với người dùng và khai báo đang đúng; thêm một dòng vào bài thử là đủ, không cần mở việc riêng.
  file: `tests/sua-go-xoa-du-lieu-mo-hinh.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): ca «the source of both pages … holds the edit word» đọc mã nguồn và đòi khoá `edit` ở trang Hôm nay, nơi không thành phần nào đọc khoá ấy**
  Người dùng thấy gì: Một bài kiểm tra kiểm một dòng khai báo ở trang Hôm nay mà trang đó không dùng. Người dùng không thấy ảnh hưởng.
  Căn cứ: Chỉ là bài thử thừa, màn thật đã có bài đo riêng; không gây hại nên không đáng sửa.
  file: `src/modules/contacts/ui/owner-part.test.tsx`
  severity: low
  Đề xuất: wont-fix

⚠ Cụm ngoài vùng phủ: 2/11 lỗi rơi vào file không bộ đo nào phủ (_acceptance/sua-go-xoa-du-lieu/rang/pha-thu.mjs, _acceptance/sua-go-xoa-du-lieu/rang/dem-ca.mjs) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
