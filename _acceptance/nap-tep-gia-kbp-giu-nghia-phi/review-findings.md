# Review findings: nap-tep-gia-kbp-giu-nghia-phi (round 1)

## Trong hợp đồng

Không có finding nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Luật nghiệp vụ mới về điều kiện phí theo tên cột không được ghi vào ontology/ trong cùng thay đổi**
  Người dùng thấy gì: Người dùng không thấy gì khác khi nạp tệp. Nhưng luật «tên cột giá quyết định giá đã gồm phí hay chưa» chưa có trong sổ mô tả nghiệp vụ chung, nên người làm sau dễ bỏ sót hoặc hiểu khác đi.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu hôm nay; ghi bổ sung sau thì rẻ, nhưng cần ghi vết vì đây là quy tắc chung của kho mà hàng này chưa làm.
  file: `src/modules/imports/mark.ts`
  severity: medium
  Đề xuất: known-limits

- **Máy chủ nhận ra khối dán bằng cách so fileName với một chuỗi chữ hiển thị của UI**
  Người dùng thấy gì: Nếu sau này đổi tên gọi của Bảng hàng, người còn để trang mở từ bản cũ mà dán căn vào có thể bị ghi điều kiện phí ngoài ý muốn, không có thông báo nào.
  Căn cứ: Hôm nay chưa xảy ra, chỉ chạm người còn dùng trang cũ sau một lần đổi chữ; không lộ dữ liệu, và sửa sau vẫn rẻ nếu nhớ tới, nên cần ghi vết.
  file: `src/modules/imports/store.ts`
  severity: low
  Đề xuất: known-limits

- **Hai chú thích có sẵn nay nói sai hành vi sau thay đổi**
  Người dùng thấy gì: Người dùng không gặp gì. Người sửa phần nạp tệp về sau có thể đọc lời ghi chú cũ, hiểu sai luật ghi phí và làm hỏng lại.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu; sửa rất rẻ ở lần chạm tới phần này, nên chỉ cần ghi vết.
  file: `src/modules/imports/ui/column-mapping.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng thiếu ca thật): đường «mẫu nhập có từ trước» chỉ là bản chép của «mẫu nhập», và E2 không có ca nào cho nó**
  Người dùng thấy gì: Trường hợp sàn đã lưu cách ghép cột từ trước bản này chưa được thử riêng. Nếu nó chạy sai, căn nạp vào có thể thiếu điều kiện phí mà không ai hay.
  Căn cứ: Chưa thấy lỗi nào trong sản phẩm, đây là chỗ bằng chứng mỏng hơn lời đã hứa; người ký nên biết điều đó, và bổ sung bài thử sau không đắt.
  file: `tests/nap-tep-gia-kbp-giu-nghia-phi.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp): bản phá của E6 ghim một câu cũng nằm trong khung mã nguồn mà Playwright in ra**
  Người dùng thấy gì: Người dùng không gặp gì. Một phép tự kiểm có thể báo đạt dù chưa thật sự thử tới việc cột «Về tay» bị trống ở lần nạp thứ hai.
  Căn cứ: Không chạm người dùng hay dữ liệu, chỉ làm một bằng chứng yếu hơn vẻ ngoài; sửa sau rẻ, nên ghi là hạn chế đã biết.
  file: `_acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/pha.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): ca khối dán ở E1 trả về trước khi kiểm cột có vào Giá chào hay không**
  Người dùng thấy gì: Người dùng không gặp gì. Hai trường hợp thử cho việc dán căn vào Bảng hàng vẫn có thể báo đạt ngay cả khi cột giá bị mất.
  Căn cứ: Không chạm người dùng hay dữ liệu, và việc này còn được một phép thử khác che; sửa sau rẻ.
  file: `tests/nap-tep-gia-kbp-giu-nghia-phi.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
