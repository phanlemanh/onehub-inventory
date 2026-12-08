# Review findings: lich-su-cua-can (round 4)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Row 12 'reuse earlier listing' path writes no «Tạo lần chào» event**
  Người dùng thấy gì: Khi thêm tay một căn từ lần chào đã đóng trước đó, lần chào mới không có dòng «Tạo lần chào» trong lịch sử. Hồ sơ căn còn báo nhầm rằng việc trước đó chưa được ghi.
  Căn cứ: Chỉ làm lịch sử thiếu một dòng ở một đường thêm tay hiếm gặp, không mất dữ liệu gốc; thuộc phần thêm tay do hàng sau làm, sửa sau không đắt.
  file: `src/modules/listings/create.ts`
  severity: medium
  Đề xuất: new-contract

- **New entity ListingEvent is not listed under the listings module's `owns` in architecture/modules.yaml**
  Người dùng thấy gì: Người dùng không thấy gì khác. Chỉ là danh sách nội bộ về module nào giữ khái niệm lịch sử chưa được cập nhật.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, chỉ là sổ ghi chép nội bộ; bổ sung lúc nào cũng được và rẻ.
  file: `architecture/modules.yaml`
  severity: low
  Đề xuất: known-limits

- **Existing JSDoc for RECORD_LABELS now sits above the new recordWords function**
  Người dùng thấy gì: Người dùng không thấy gì; chỉ là một dòng chú thích trong mã nằm sai chỗ.
  Căn cứ: Không có hậu quả nào với người dùng, chỉ gây rối nhẹ cho người đọc mã; không đáng mở việc riêng.
  file: `src/app/(app)/inventory/page.tsx`
  severity: low
  Đề xuất: wont-fix

- **A listing added by hand from an earlier closed listing (row 12 reuse path) gets no «Tạo lần chào» event, so its history falsely says earlier events were not recorded**
  Người dùng thấy gì: Một lần chào thêm tay từ lần chào cũ sẽ thiếu dòng «Tạo lần chào», và lịch sử hiện câu «Việc trước ngày … chưa được ghi» dù lần chào mới tạo sau khi đã có sổ.
  Căn cứ: Hiển thị sai nhẹ ở một đường thêm tay, giá trị thật của lần chào không bị mất; thuộc việc thêm tay của hàng khác.
  file: `src/modules/listings/add-listing.ts`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 4 (assertion âm tính đứng một mình): mot-cho-ten-viec chỉ tìm chuỗi có ngoặc kép, nên không thấy bảng loại việc thứ hai đang có thật trong ui**
  Người dùng thấy gì: Một bài kiểm tra nội bộ có thể không phát hiện nếu ai đó dựng bảng tên loại việc thứ hai, nên tên việc có thể lệch nhau về sau mà không ai báo.
  Căn cứ: Không ảnh hưởng người dùng hôm nay, chỉ giảm độ tin của lưới kiểm tra về sau; vá lúc nào cũng được.
  file: `src/modules/listings/events.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert chuỗi có mặt thay cho quan hệ): dòng «Đổi thông tin» chỉ được kiểm tiền tố «Đã đổi: », không kiểm tên trường ứng với khoá trong change**
  Người dùng thấy gì: Bài kiểm tra không chốt từng tên trường trên dòng «Đổi thông tin», nên nếu sau này tên trường hiện sai thì bài kiểm tra vẫn xanh.
  Căn cứ: Chưa có lỗi hiển thị thật, chỉ là lưới an toàn lỏng; người dùng không bị mất dữ liệu và thêm ca kiểm tra là rẻ.
  file: `src/modules/listings/ui/record-parts/history.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): phía đọc lịch sử chỉ được đo bằng change JSON viết tay, không có ca nào đưa đầu ra của eventsOf vào detailOf/RecordHistory**
  Người dùng thấy gì: Một số dòng lịch sử (đổi trạng thái đóng/rút, đổi thông tin trường riêng) chưa được kiểm bằng dữ liệu do hệ thống tự ghi, nên có thể lệch mà bài kiểm tra không thấy.
  Căn cứ: Chưa thấy lỗi thật; rủi ro là bỏ sót lệch giữa phần ghi và phần hiển thị, người dùng tải lại là thấy đúng dữ liệu gốc, thêm ca kiểm tra không đắt.
  file: `tests/e2e-db/lich-su-cua-can.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert số lượng/cờ thay cho quan hệ): cat-501 kiểm 500 và truncated=true nhưng không kiểm việc bị cắt là việc cũ nhất, và chưa ca DB nào kiểm truncated=false**
  Người dùng thấy gì: Bài kiểm tra chưa chốt rằng khi quá 500 việc thì bỏ đúng việc cũ nhất, nên nếu cắt nhầm đầu thì có thể không ai thấy.
  Căn cứ: Chỉ xảy ra với căn có hơn 500 việc, rất hiếm; nếu cắt nhầm thì chỉ thiếu phần lịch sử hiển thị, dữ liệu vẫn nằm trong sổ.
  file: `tests/db/lich-su-cua-can.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert có mặt thay cho quan hệ): startedOn chỉ được kiểm đúng định dạng ISO, không kiểm bằng việc đầu tiên của sàn, và phía null không được đo ở máy chủ**
  Người dùng thấy gì: Bài kiểm tra chỉ xem mốc ngày có dạng đúng, chưa chốt đó là ngày việc đầu tiên của sàn, nên ngày hiện trong câu «Việc trước ngày … chưa được ghi» có thể sai mà không bị bắt.
  Căn cứ: Chưa có lỗi thật, chỉ là một ngày có thể lệch ở dòng ghi chú; không mất dữ liệu và thêm ca kiểm tra là rẻ.
  file: `tests/db/lich-su-cua-can.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 6 (đường dẫn hardcode ROOT): proto/chup.mjs chụp và ghi ảnh vào checkout của tác giả ở máy khác, không phải cây đang kiểm**
  Người dùng thấy gì: Người dùng cuối không bị ảnh hưởng; chỉ là tập lệnh chụp ảnh bản mẫu không chạy lại được trên máy khác.
  Căn cứ: Không đụng sản phẩm hay dữ liệu, chỉ khó chụp lại ảnh bản mẫu cũ; ảnh đã có sẵn nên không đáng sửa.
  file: `_acceptance/lich-su-cua-can/proto/chup.mjs`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
