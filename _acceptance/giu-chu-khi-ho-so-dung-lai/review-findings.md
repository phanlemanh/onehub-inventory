# Review findings: giu-chu-khi-ho-so-dung-lai (round 2)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hai chú thích ngoài vùng vật còn nói lưới dựng lại ở mọi lần lọc, trái hành vi mới của hàng NQ-E**
  Người dùng thấy gì: Người dùng không thấy gì khác. Có hai ghi chú nội bộ còn mô tả cách bảng hoạt động trước đây, có thể khiến người sửa sau làm sống lại lỗi mất chữ đang gõ.
  Căn cứ: Không mất hay lộ dữ liệu và người dùng không gặp gì; sửa rất rẻ, nhưng trong lúc chưa sửa chỉ cần ghi vết để người làm sau biết.
  file: `src/modules/listings/ui/record-parts/call-lost.ts:7`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5: E6 tuyên «hai người thật, người kia gỡ căn» nhưng bài chỉ có một người, gỡ bằng chính phiên của người đang gõ**
  Người dùng thấy gì: Trường hợp đồng nghiệp gỡ căn trong lúc bạn đang gõ mới chỉ được thử bằng cách chính bạn gỡ ở một thẻ khác, trên cơ sở dữ liệu thật chưa thử với hai người.
  Căn cứ: Chưa thấy lỗi nào với người dùng, chỉ là bằng chứng yếu hơn lời đã hứa; người ký cần biết điều này khi đọc kết quả đo.
  file: `tests/e2e-db/giu-chu-dang-go.spec.ts:397`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5: E6 kê «tự gỡ từ «…»» trong các ca phải đo nhưng nhóm people không có ca nào như vậy**
  Người dùng thấy gì: Việc tự gỡ căn từ menu của hồ sơ chỉ được thử với máy chủ giả, chưa thử trên cơ sở dữ liệu thật như bản mô tả phép đo đã kê.
  Căn cứ: Hành vi này không đổi so với trước và vẫn có một bài thử khác phủ, nên rủi ro cho người dùng thấp; ghi lại để lời kê không bị hiểu là đã đo đủ.
  file: `_acceptance/giu-chu-khi-ho-so-dung-lai/evals.yaml:55`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5: E8 kê phép phá «ngăn gọi trở lại chân hồ sơ» là bắt buộc nhưng faults.py không có dòng ấy**
  Người dùng thấy gì: Người dùng không thấy gì khác. Bản mô tả phép thử còn kê một phép thử ngược không còn thực hiện được sau khi thiết kế đã đổi.
  Căn cứ: Không ảnh hưởng dữ liệu hay cách dùng; chỉ cần ghi vết để người đọc kết quả không tưởng danh sách đã đủ.
  file: `_acceptance/giu-chu-khi-ho-so-dung-lai/evals.yaml:76`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4: assert «không còn tên chủ nhà» ở ca ghi cuộc gọi không có đối chứng và xanh sẵn từ trước khi căn bị gỡ**
  Người dùng thấy gì: Ở trường hợp đang ghi cuộc gọi mà căn bị gỡ, phép thử không thực sự chứng minh được là tên chủ nhà đã rời màn, vì tên vốn đã không hiện lúc đó.
  Căn cứ: Chưa thấy thông tin nào bị lộ, giá và hai việc còn lại vẫn được kiểm đúng; đây là lỗ nhỏ trong bằng chứng, sửa rẻ nếu muốn siết sau.
  file: `tests/giu-chu-dang-go/page.test.tsx:672`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/5 lỗi rơi vào file không bộ đo nào phủ (_acceptance/giu-chu-khi-ho-so-dung-lai/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
