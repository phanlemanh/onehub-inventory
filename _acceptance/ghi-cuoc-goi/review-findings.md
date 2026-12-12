# Review findings: ghi-cuoc-goi (round 2)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **OwnerCall rule keeper-only claims the database checks 'Active', and implemented_in points only at the migration (r1)**
  Người dùng thấy gì: Một dòng mô tả luật trong tài liệu mô hình nói cơ sở dữ liệu cũng kiểm trạng thái «Đang bán», nhưng thực tế chỉ phần mềm kiểm. Người dùng không thấy gì khác, chỉ người đọc tài liệu có thể hiểu nhầm.
  Căn cứ: Không ảnh hưởng người dùng, chỉ làm người đọc tài liệu hiểu lệch và sửa lại sau rất rẻ.
  file: `ontology/entities/OwnerCall.yaml`
  severity: low
  Đề xuất: known-limits

- **HistoryBody.truncated now also covers calls, but its doc still says 'events' only (r1)**
  Người dùng thấy gì: Lời chú giải của cờ báo «lịch sử bị cắt bớt» chưa nhắc tới cuộc gọi. Người dùng vẫn thấy lịch sử đúng, chỉ lập trình viên về sau dễ hiểu nhầm.
  Căn cứ: Không ảnh hưởng người dùng và chỉ xảy ra khi một căn có hơn vài trăm dòng lịch sử; sửa sau rất rẻ.
  file: `src/modules/listings/events-http.ts`
  severity: low
  Đề xuất: known-limits

- **Listings UI repeats company-config's fee endpoint and trusts its response with an unchecked cast (r1)**
  Người dùng thấy gì: Khối tính giá lấy bảng thuế phí bằng một đường dẫn chép lại và tin dữ liệu trả về mà không kiểm. Hôm nay vẫn chạy đúng; nếu sau này phía bảng phí đổi dạng dữ liệu, khối tính giá có thể hỏng muộn và khó hiểu.
  Căn cứ: Hôm nay không gây lỗi cho người dùng, rủi ro chỉ xuất hiện khi có thay đổi sau này, và người dùng tải lại được.
  file: `src/modules/listings/ui/record-parts/call-calc.tsx`
  severity: low
  Đề xuất: known-limits

- **listing-record-full.tsx grows past the 800-line cap (r1)**
  Người dùng thấy gì: Một tệp mã của hồ sơ căn dài hơn giới hạn quy ước 30 dòng. Người dùng không thấy khác biệt nào.
  Căn cứ: Không có hậu quả nào cho người dùng và vượt rất ít; tách tệp sau này tốn công hơn lợi ích trước mắt.
  file: `src/modules/listings/ui/listing-record-full.tsx`
  severity: low
  Đề xuất: wont-fix

- **Brokerage % field does nothing when the company has removed the default brokerage item from its fee schedule (r1)**
  Người dùng thấy gì: Ở sàn đã xoá khoản môi giới khỏi bảng thuế phí, ô «Môi giới %» vẫn nhập được nhưng không làm số tiền về tay thay đổi. Người dùng có thể tưởng số đã tính theo tỉ lệ họ gõ.
  Căn cứ: Chỉ gặp ở sàn đã tự xoá khoản này, không mất dữ liệu và không ghi gì sai, nhưng số hiển thị có thể gây nhầm khi nói giá với chủ nhà.
  file: `src/modules/company-config/fee-schedule.ts`
  severity: medium
  Đề xuất: known-limits

- **«Sàn mình bán» with the close date cleared is sent anyway and fails with an unrelated error message (r1)**
  Người dùng thấy gì: Nếu đầu chủ xoá trống ngày chốt rồi lưu lối «Sàn mình bán», hệ thống từ chối nhưng báo một câu không liên quan tới ngày. Người dùng không biết cần điền lại ngày.
  Căn cứ: Không mất dữ liệu, không ghi sai, người dùng thử lại và điền ngày là xong; chỉ là thông báo khó hiểu.
  file: `src/modules/listings/ui/record-parts/call-mode-rules.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (ma trận viết trước không khớp ô thực chạy): phim-ket-qua-16-o thiếu vị trí «nhóm còn thiếu» (r1)**
  Người dùng thấy gì: Chưa có phép thử nào kiểm các phím H, G, B, K khi con trỏ đang ở mục Còn thiếu. Nếu phím hành xử sai ở đó, lỗi sẽ chỉ lộ khi người dùng gặp.
  Căn cứ: Là thiếu phép thử chứ chưa thấy lỗi thật, người dùng bấm lại hay dùng chuột được, và bổ sung phép thử sau rẻ.
  file: `tests/ghi-cuoc-goi-man.test.tsx`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt» thay cho quan hệ): dòng từ điển chỉ được kiểm là có chứa 'OwnerCall' (r1)**
  Người dùng thấy gì: Phép thử chỉ kiểm từ điển có nhắc tên khái niệm cuộc gọi, không kiểm tên hiển thị khớp nhãn. Nếu sau này hai bên lệch nhau, phép thử vẫn xanh.
  Căn cứ: Không ảnh hưởng người dùng hôm nay, chỉ là chữ trong tài liệu có thể lệch, và sửa sau rẻ.
  file: `tests/ghi-cuoc-goi-mo-hinh.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (quan hệ «cùng việc như sửa thường» bị đo bằng bảng viết tay) (r1)**
  Người dùng thấy gì: Phép thử so các việc ghi vào sổ với một bảng gõ tay thay vì so với lần sửa thường. Nếu sau này đường sửa thường đổi, hai đường có thể lệch mà không ai báo.
  Căn cứ: Hôm nay không gây lỗi, chỉ là rủi ro lệch về sau và có thể bắt lại khi sửa đường sửa thường.
  file: `tests/db/ghi-cuoc-goi.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assert âm tính một mình): khong-cuon-ngang coi phần tử vắng mặt là 0 (r1)**
  Người dùng thấy gì: Phép thử «không cuộn ngang» có thể báo xanh dù không tìm thấy vùng cần đo. Nếu sau này có lỗi cuộn ngang, phép thử có thể không bắt được.
  Căn cứ: Hôm nay không có lỗi nhìn thấy, chỉ là lưới an toàn yếu, và người dùng gặp lỗi cuộn ngang vẫn tự tải lại được.
  file: `tests/e2e/ghi-cuoc-goi.spec.ts`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
