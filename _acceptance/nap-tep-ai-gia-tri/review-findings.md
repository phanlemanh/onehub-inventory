# Review findings: nap-tep-ai-gia-tri (round 2)

## Trong hợp đồng

- **Chữ để ngoài bảng mang dấu «?», «+», «=» lọt qua holdsKeptOutWord: «Đ/N?» vẫn bị ghi thành «Đông» mà không hỏi** — `src/modules/imports/shared-words.ts:83` · high · AC: AC-4
  Bản sửa của vòng 1 chưa đóng hết lớp lỗi AC-4. `holdsKeptOutWord` tìm ` ${word} ` (có dấu cách hai bên) trong `groupKey(part)`. Nhưng `groupKey` cố ý giữ các dấu `? < > + ~ ≤ ≥ % =` dính vào chữ (`GROUP_KEEP`, src/modules/company-config/rules.ts dòng 53; chú thích ở đó nói «Sổ hồng?» là một nghi ngờ). Vì vậy «N?» có khoá là «n?», không khớp «n». Ô không bị coi là có phần để ngoài, bảng từ vẫn bật và phần còn lại thành phần đọc được duy nhất.  Đã chạy `markTable` thật trên HEAD, tệp có cột ghi chú (dựng như tests/nap-tep-ai-gia-tri.test.ts): - «Đ/N?», «Đ / N?», «Đ/(N?)», «Đ/N+», «Đ/N=» -> fixed «Đông», phần kia rơi vào ghi chú - «T - N?» -> fixed «Tây»; «N?/E» -> fixed «Đông» - «Full / Cơ bản?», «Full - CB+» -> fixed Furnished - «Villa/LK?» -> fixed Single Family Residence; «Land/House?», «Land/House+» -> fixed Unimproved Land Đối chứng cùng lượt chạy: «Đ/N», «Đ/N!», «Đ/N*», «Đ/(N)» đều `ask`.  Tất cả mang why «short-spelling», không sinh câu hỏi. Trước hàng này không phần nào của các ô ấy đọc được nên cả ô là câu hỏi. Hậu quả: hướng hoặc loại nhà sai được ghi vào tin rao, đúng ở ô mà người viết đã đánh dấu nghi ngờ. Điều này trái AC-4 («N» để ngoài bảng thì kết quả như trước hàng này) và trái chính chú thích của hàm («alone or among others»).  Bài E4 không bắt được: ma trận «beside a word left out is asked» thử bốn dấu ngăn, hai thứ tự, hoa và thường, nhưng không có chữ để ngoài nào kèm dấu mà `groupKey` giữ lại. Đây là lần thứ hai gặp cùng một dáng lỗi, nên theo L3 của wiki/decisions/0056-luat-cham-bai-do.md phải quét cả lớp trước vòng kế.  Hướng sửa: khi so chữ để ngoài, tách phần thành từ bằng mọi ký tự không phải chữ hay số (gồm cả các dấu của `GROUP_KEEP`), rồi thêm các dấu ấy vào ma trận của E4. Cùng lúc cần quyết cho chữ dính số: «Villa / LK2» hiện cũng ra Single Family Residence.
- **Chốt chữ để ngoài không nhận ra chữ có dấu «?», «~», «+» đi kèm: «Đ/N?» vẫn bị ghi thành hướng Đông mà không hỏi** — `src/modules/imports/shared-words.ts:87` · medium · AC: AC-4
  holdsKeptOutWord so ` ${groupKey(part)} ` với ` ${word} `. groupKey cố ý giữ các dấu ? < > + ~ ≤ ≥ % = (GROUP_KEEP, src/modules/company-config/rules.ts), nên phần «N?» có khoá «n?», không khớp « n ». isKeptOut ở cell-value.ts:246 thành false, bảng từ vẫn được dùng, đúng một phần đọc được và ô bị tách. Đây là lỗi high của vòng 1 («Đ/N» thành Đông) còn sót ở dạng có dấu ngờ.  Đã chạy markTable thật trên HEAD 17d74fd98, tệp có cột ghi chú: - «Đ/N?», «Đ / N?» -> fixed «Đông», ghi chú «N?», 0 câu hỏi - «T, N?» -> fixed «Tây»; «E/N?», «Đ/~N», «Đ/N+» -> fixed «Đông» - «Full, cơ bản?», «Full, ~cơ bản», «Full / cơ bản+» -> fixed Furnished - «Villa / SH?» -> Single Family Residence; «Townhouse / LK?» -> Townhouse Đối chứng: «Đ/N» và «Full, cb» vẫn ask. Đọc «Đ/N?» với sharedWords: false (như trước hàng này) thì ra ask.  Hậu quả: giá trị có thể sai được ghi vào tin rao mà không hỏi, đúng lúc người viết tệp còn đánh dấu nghi ngờ. Trái AC-4 (chữ để ngoài bảng thì kết quả như trước hàng này). Ma trận E4 chỉ thử chữ để ngoài không kèm dấu, nên vẫn xanh. Hướng sửa: khi so chữ để ngoài thì coi cả các dấu của GROUP_KEEP là khoảng trắng, rồi thêm các dạng này vào ma trận E4.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **paths của E6 bỏ sót do/so-bai-cu.mjs và do/so-ca-goc.json, là chính thước và mốc mà E6 chạy**
  Người dùng thấy gì: Người dùng chưa gặp gì. Rủi ro là về sau, nếu chỉ thước đo hay mốc so bài cũ bị sửa, kết quả đạt cũ có thể được dùng lại mà không đo lại.
  Căn cứ: Không ảnh hưởng dữ liệu hay màn hình hiện tại, lần này phép đo vẫn được chạy lại, nên ghi thành hạn chế đã biết là đủ.
  file: `_acceptance/nap-tep-ai-gia-tri/evals.yaml:65`
  severity: low
  Đề xuất: known-limits

- **Ô song ngữ trước đây máy tự đọc được («Căn hộ / Apartment», «Đông Nam / SE») nay thành câu hỏi**
  Người dùng thấy gì: Ô ghi cùng một nghĩa bằng hai thứ tiếng, ví dụ «Căn hộ / Apartment», trước đây máy tự điền thì nay hỏi lại người nạp tệp.
  Căn cứ: Máy chỉ hỏi thêm chứ không ghi sai hay mất dữ liệu, người dùng trả lời một lần là qua, nên có thể ghi thành hạn chế đã biết.
  file: `src/modules/imports/cell-value.ts:253`
  severity: low
  Đề xuất: known-limits

- **paths của E6 thiếu do/so-bai-cu.mjs và do/so-ca-goc.json, là mã và số ghim mà chính E6 chạy**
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

⚠ Cụm ngoài vùng phủ: 2/5 lỗi rơi vào file không bộ đo nào phủ (_acceptance/nap-tep-ai-gia-tri/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
