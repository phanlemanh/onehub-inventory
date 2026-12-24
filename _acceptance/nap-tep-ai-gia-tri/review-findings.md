# Review findings: nap-tep-ai-gia-tri (round 3)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Luật đọc mới của lần nhập (bảng từ chung và chữ để ngoài bảng) không có trong ontology lẫn trang wiki ImportRun**
  Người dùng thấy gì: Người dùng không thấy gì khác khi nạp tệp. Người sửa phần đọc tệp sau này sẽ không tìm thấy luật đọc mới trong tài liệu nghiệp vụ, nên dễ làm sai lại chỗ chữ phải hỏi.
  Căn cứ: Không ảnh hưởng ngay tới người dùng và không lộ hay mất dữ liệu, bổ sung tài liệu sau thì rẻ, nhưng đây là quy định của kho nên cần ghi lại để không bị quên.
  file: `src/modules/imports/shared-words.ts`
  severity: medium
  Đề xuất: known-limits

- **paths của E4 thiếu src/modules/company-config/**, trong khi E4 đo trực tiếp groupKey của module ấy**
  Người dùng thấy gì: Người dùng chưa gặp gì ngay. Nhưng nếu sau này phần chuẩn hoá chữ dùng chung bị sửa, kết quả kiểm cũ có thể vẫn được coi là đạt mà không chạy lại, và một chữ để ngoài bảng có thể bị đọc sai mà không ai biết.
  Căn cứ: Rủi ro chỉ xảy ra khi có lần sửa sau, hôm nay không mất hay lộ dữ liệu nào, nên ghi thành hạn chế đã biết là đủ.
  file: `_acceptance/nap-tep-ai-gia-tri/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, thiếu ma trận toàn phần): E4 hứa tích «27 dấu × vị trí × bảy dấu ngăn» nhưng bài chỉ ghép mỗi cách viết với «/» và một dấu ngăn chọn theo i % 6**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào. Bài kiểm chỉ thử một phần các cách viết chữ để ngoài bảng so với lời đã hứa, nên một lần sửa sau có thể khiến máy tự đọc một ô đáng lẽ phải hỏi mà bài kiểm không bắt được.
  Căn cứ: Theo chính đề xuất này thì sản phẩm hiện đọc đúng và không mất hay lộ dữ liệu; phần thiếu là độ chắc của bằng chứng, người ký cần biết khi nhận hàng.
  file: `tests/nap-tep-ai-gia-tri.test.ts`
  severity: medium
  Đề xuất: known-limits

- **paths của E6 bỏ sót do/so-bai-cu.mjs và do/so-ca-goc.json, là chính thước và mốc mà E6 chạy (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp gì. Rủi ro là về sau, nếu chỉ thước đo hay mốc so bài cũ bị sửa, kết quả đạt cũ có thể được dùng lại mà không đo lại.
  Căn cứ: Không ảnh hưởng dữ liệu hay màn hình hiện tại, lần này phép đo vẫn được chạy lại, nên ghi thành hạn chế đã biết là đủ.
  file: `_acceptance/nap-tep-ai-gia-tri/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Ô song ngữ trước đây máy tự đọc được («Căn hộ / Apartment», «Đông Nam / SE») nay thành câu hỏi (r2 · tệp đã đổi)**
  Người dùng thấy gì: Ô ghi cùng một nghĩa bằng hai thứ tiếng, ví dụ «Căn hộ / Apartment», trước đây máy tự điền thì nay hỏi lại người nạp tệp.
  Căn cứ: Máy chỉ hỏi thêm chứ không ghi sai hay mất dữ liệu, người dùng trả lời một lần là qua, nên có thể ghi thành hạn chế đã biết.
  file: `src/modules/imports/cell-value.ts`
  severity: low
  Đề xuất: known-limits

- **paths của E6 thiếu do/so-bai-cu.mjs và do/so-ca-goc.json, là mã và số ghim mà chính E6 chạy (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp gì. Nếu sau này chỉ cách so bài cũ bị đổi, kết quả đạt cũ có thể được giữ nguyên mà không kiểm lại.
  Căn cứ: Không chạm dữ liệu của người dùng và chỉ có thể phát sinh ở lần sửa sau, nên ghi nhận là đủ.
  file: `_acceptance/nap-tep-ai-gia-tri/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Cột Loại nhà nay có hai bộ từ: ô đọc theo SHARED_WORDS, dòng «loại nhà» của bối cảnh tệp vẫn chỉ đọc VALUE_DICTIONARY (r1 · tệp đã đổi)**
  Người dùng thấy gì: Với tệp chỉ có một loại nhà ghi bằng từ mới như «Villa» hay «Townhouse», từng ô vẫn được đọc đúng nhưng phần tóm tắt chung của tệp có thể không ghi được loại nhà.
  Căn cứ: Hậu quả nhẹ: chỉ thiếu một dòng thông tin chung của tệp, không làm sai giá trị từng căn và không lộ dữ liệu.
  file: `src/modules/imports/shared-words.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, thiếu ma trận viết trước): «bảy chữ lỗi công thức» lấy danh sách từ chính mã đang đo, không ghim số phần tử (r1 · tệp đã đổi)**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì; nhưng nếu sau này máy thôi nhận ra một loại ô lỗi công thức thì bài kiểm tra có thể không phát hiện, và người nạp tệp sẽ bị hỏi thêm về ô lỗi đó.
  Căn cứ: Hậu quả nhẹ và chỉ xảy ra khi có thay đổi về sau, không mất hay lộ dữ liệu, người dùng vẫn trả lời được câu hỏi và bổ sung bài kiểm tra về sau là việc rẻ.
  file: `tests/nap-tep-ai-gia-tri.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
