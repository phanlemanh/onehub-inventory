# Review findings: sua-go-xoa-du-lieu (round 10)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Khối sửa chủ nhà trong hồ sơ căn không khai useRecordLeave: rời hồ sơ là mất chữ đã gõ mà không hỏi**
  Người dùng thấy gì: Đầu chủ đang sửa tên hay số chủ nhà mà đóng hồ sơ hoặc chuyển sang căn khác thì mất phần vừa gõ, không có câu hỏi xác nhận. Bản đã lưu không bị ảnh hưởng.
  Căn cứ: Chỉ mất vài chữ vừa gõ chưa lưu, gõ lại được trong vài giây, không mất dữ liệu đã lưu; sửa có thể làm ở đợt sau.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: medium
  Đề xuất: known-limits

- **Module contacts đọc thẳng bảng `listings` của module listings ở hai câu SQL mới**
  Người dùng thấy gì: Người dùng không thấy khác biệt nào; luật căn đã xoá không tính là căn đang dùng vẫn chạy đúng. Rủi ro chỉ là sau này có người sửa một nơi mà quên nơi kia.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu hôm nay, chỉ là nợ cấu trúc đã được ghi nhận, sửa sau không đắt.
  file: `src/modules/contacts/contacts-http.ts`
  severity: low
  Đề xuất: known-limits

- **`vnToday` chép lại luật «ngày ở Việt Nam» đã có ở `vnDay`**
  Người dùng thấy gì: Hiện ngày nhận yêu cầu xoá vẫn tính đúng theo giờ Việt Nam. Rủi ro chỉ xảy ra nếu sau này một bản bị sửa mà bản kia không.
  Căn cứ: Hai bản đang cho kết quả giống nhau nên người dùng không bị ảnh hưởng, và việc gộp không đáng công ở đợt này.
  file: `src/modules/contacts/vn-day.ts`
  severity: low
  Đề xuất: wont-fix

- **Ngày nhận yêu cầu vừa gõ bị mất khi lần xoá được trả lời «đã xoá từ trước» mà còn liên hệ cùng số chờ: hộp kế mở lại với ngày hôm nay**
  Người dùng thấy gì: Trong một tình huống hiếm (xoá nhiều liên hệ cùng số và lần xoá đầu bị trùng với đồng nghiệp), hộp của liên hệ kế có thể hiện ngày hôm nay thay vì ngày trưởng nhóm vừa chọn. Nếu không để ý, ngày nhận yêu cầu ghi sai.
  Căn cứ: Cần nhiều điều kiện cùng lúc mới gặp, ô ngày vẫn hiện sẵn để người xoá nhìn thấy và sửa, nhưng nếu lọt thì dấu ngày không sửa lại được.
  file: `src/modules/contacts/ui/contacts-grid.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay không theo câu đọc thật) kéo theo hình dạng 4: ca đơn vị «dấu vết» không bao giờ đưa số đầy đủ cho lệnh xoá, nên bản ghi cả số vào nhật ký vẫn xanh**
  Người dùng thấy gì: Một bài kiểm tra tự động không bắt được trường hợp nhật ký ghi lộ số điện thoại đã xoá. Sản phẩm hiện chưa bị sai, và bài kiểm tra trên môi trường thật vẫn quét nhật ký.
  Căn cứ: Người dùng chưa gặp lỗi nào và còn một bài khác canh cùng việc này, nên chỉ là lưới an toàn mỏng hơn dự định.
  file: `src/modules/contacts/erase.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp, không đối chứng xanh cùng lượt): pha-thu.mjs tính «đỏ đúng» khi bài bị ghim hỏng vì bất kỳ lý do gì**
  Người dùng thấy gì: Phép thử cố ý phá sản phẩm có thể báo bài kiểm tra đỏ đúng dù nó đỏ vì lý do khác. Người dùng cuối không bị ảnh hưởng, chỉ làm bằng chứng nghiệm thu yếu hơn.
  Căn cứ: Không đụng sản phẩm hay dữ liệu, chỉ làm bằng chứng kiểm thử kém chặt; đã nêu từ vòng trước và có thể bổ sung sau.
  file: `_acceptance/sua-go-xoa-du-lieu/rang/pha-thu.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): ca «the source of both pages … holds the edit word» đọc mã nguồn và đòi khoá `edit` ở trang Hôm nay, nơi không thành phần nào đọc khoá ấy**
  Người dùng thấy gì: Một bài kiểm tra tự động kiểm tra chữ khai trong mã chứ không kiểm tra chữ hiện trên màn. Người dùng không bị ảnh hưởng.
  Căn cứ: Không tác động người dùng, bài trình duyệt vẫn đo màn thật; chỉ làm một bài kiểm tra kém ý nghĩa.
  file: `src/modules/contacts/ui/owner-part.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng thiếu phần tử): ca «none of them personal data» kiểm 4 trên 5 trường, bỏ `removedBy`**
  Người dùng thấy gì: Một bài kiểm tra mô hình dữ liệu bỏ sót một trường khi xác nhận không chứa dữ liệu cá nhân. Hiện khai báo đúng nên người dùng không bị ảnh hưởng.
  Căn cứ: Khai báo đang đúng và sửa phép đo rất rẻ nhưng không có hậu quả thực với người dùng, nên chấp nhận và ghi vết.
  file: `tests/sua-go-xoa-du-lieu-mo-hinh.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 5 (tuyên chặn cả lớp «ca bị đổi tên» nhưng chỉ đếm theo tệp): dem-ca.mjs không thấy một vế của bộ lọc `-t "a|b|c"` rỗng**
  Người dùng thấy gì: Nếu sau này một ca kiểm tra bị đổi tên, bộ chạy có thể vẫn báo xanh dù ca ấy không đo gì. Hiện chưa có ca nào bị rỗng và người dùng không bị ảnh hưởng.
  Căn cứ: Chưa gây sai lệch nào hôm nay, chỉ là rủi ro bỏ sót về sau trong khâu kiểm thử.
  file: `_acceptance/sua-go-xoa-du-lieu/rang/dem-ca.mjs`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/9 lỗi rơi vào file không bộ đo nào phủ (_acceptance/sua-go-xoa-du-lieu/rang/pha-thu.mjs, _acceptance/sua-go-xoa-du-lieu/rang/dem-ca.mjs) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
