# Review findings: lien-he-tren-luoi (round 1)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Gộp liên hệ bỏ qua luật nhập: số có thể quá năm, ghi chú quá 1000 ký tự thì gộp hỏng**
  Người dùng thấy gì: Khi gộp hai liên hệ có nhiều số hoặc ghi chú dài, liên hệ sau gộp có thể có hơn năm số, hoặc việc gộp thất bại mà màn hình không nói lý do.
  Căn cứ: Chỉ gặp ở các cặp liên hệ có nhiều số hoặc ghi chú rất dài, không mất dữ liệu, người dùng tự rút gọn ghi chú rồi gộp lại được; sửa cần quyết định cách xử lý khi vượt giới hạn.
  file: `src/modules/contacts/contacts-http.ts`
  severity: medium
  Đề xuất: new-contract

- **Hàm đặc quyền app.contact_phones viết lại luật «căn mình giữ» thay vì dùng app.listing_kept_by_me**
  Người dùng thấy gì: Nếu sau này luật «căn của mình» đổi, số liên hệ và số chủ nhà ở hồ sơ căn có thể lệch nhau.
  Căn cứ: Hiện hai nơi cho cùng kết quả nên người dùng chưa thấy gì; rủi ro chỉ xuất hiện khi luật đổi, và ghi lại để lúc đó sửa cả hai chỗ là đủ.
  file: `db/migrations/028_lien_he_tren_luoi.sql`
  severity: low
  Đề xuất: known-limits

- **Dòng log và chú thích mới viết tiếng Việt, trái quy ước «logs, comments: English, always»**
  Người dùng thấy gì: Người dùng không thấy gì; chỉ người đọc nhật ký máy chủ và mã sẽ gặp chữ tiếng Việt thay vì tiếng Anh.
  Căn cứ: Không ảnh hưởng người dùng cuối hay dữ liệu, và kho đã có sẵn nhiều chỗ cùng kiểu nên sửa riêng chỗ này không đáng.
  file: `src/modules/contacts/contacts-http.ts`
  severity: low
  Đề xuất: wont-fix

- **Gộp hai liên hệ có ghi chú dài thất bại vì vượt giới hạn 1000 ký tự, người dùng chỉ thấy lỗi chung**
  Người dùng thấy gì: Trưởng nhóm gộp hai liên hệ có ghi chú dài sẽ chỉ thấy thông báo lỗi chung và không gộp được, không biết vì sao.
  Căn cứ: Không mất dữ liệu và có cách tránh là rút ngắn ghi chú trước, nhưng người dùng không được báo lý do nên dễ bí; chỉ gặp ở cặp có ghi chú dài.
  file: `src/modules/contacts/contacts-http.ts`
  severity: medium
  Đề xuất: new-contract

- **Tra số bị lỗi hay bị giới hạn lượt thì vẫn báo «không có ai giữ số này»**
  Người dùng thấy gì: Khi máy chủ lỗi hoặc tra quá nhiều lần, màn hình vẫn nói không có liên hệ nào giữ số đó, dù số có thể đã thuộc một liên hệ.
  Căn cứ: Có thể khiến người dùng tưởng số chưa có và tạo liên hệ trùng, nhưng hệ thống vẫn chặn số trùng khi thêm, và chỉ xảy ra khi có lỗi hoặc dùng quá nhiều.
  file: `src/modules/contacts/ui/contacts-door.ts`
  severity: medium
  Đề xuất: known-limits

- **Số của liên hệ đã bị gộp vẫn chỉ về liên hệ giữ lại, kể cả khi liên hệ ấy đã bỏ số đó**
  Người dùng thấy gì: Một số cũ đã bị bỏ sau khi gộp vẫn bị coi là của liên hệ giữ lại, nên không thể dùng cho liên hệ mới.
  Căn cứ: Tình huống hiếm (gộp rồi bỏ đúng số chuyển sang), không mất dữ liệu, nhưng số bị khoá lâu dài nên đáng ghi lại để xử lý sau.
  file: `db/migrations/028_lien_he_tren_luoi.sql`
  severity: low
  Đề xuất: known-limits

- **Gộp bị từ chối vì xung đột phiên bản thì lần thử lại cũng hỏng mãi cho tới khi tải lại trang**
  Người dùng thấy gì: Nếu người khác vừa sửa liên hệ, bấm gộp lại nhiều lần vẫn lỗi cho tới khi tải lại trang, và màn không nói phải làm vậy.
  Căn cứ: Không mất dữ liệu và tải lại trang là xong, chỉ gây bối rối khi hai người cùng sửa một liên hệ.
  file: `src/modules/contacts/ui/contacts-door.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 — tuyên quét LỚP (ma trận 5 người × 7 lệnh × 2 dòng) nhưng bài «ai làm được gì» chỉ có một điểm-case**
  Người dùng thấy gì: Phần kiểm tự động về ai được làm gì chỉ thử một trường hợp, nên nếu quyền bị sai ở ô khác thì bài kiểm không phát hiện.
  Căn cứ: Người dùng chưa thấy lỗi nào; đây là rủi ro bỏ sót về sau, bổ sung bài kiểm rẻ nhưng không phải lỗi đang xảy ra.
  file: `tests/db/lien-he.db.test.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 3 — lời hứa là TẬP mã bằng tập viết trước, nhưng assert chỉ đếm ≥2 và tìm thấy một tên**
  Người dùng thấy gì: Bài kiểm danh sách không bắt được trường hợp liên hệ đã xoá hay đã gộp vẫn hiện trong danh sách.
  Căn cứ: Chưa có bằng chứng lỗi thật cho người dùng; chỉ là lưới kiểm chưa đủ chặt và có thể bổ sung sau.
  file: `tests/db/lien-he.db.test.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 5 — E2, E8, E12 tuyên ma trận vai và cửa, bài DB chỉ có vài điểm-case; filter «vai công khai» không khớp bài nào**
  Người dùng thấy gì: Bài kiểm về cách ly giữa các sàn và quyền xem số chỉ phủ vài trường hợp, nên một lỗi ở trường hợp khác có thể lọt.
  Căn cứ: Người dùng chưa gặp lỗi; đây là lỗ hổng kiểm chứng ở vùng nhạy cảm nên nên ghi lại, nhưng không phải hỏng chức năng.
  file: `tests/db/lien-he.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 — E3 tuyên «bảng ca» kiểm đầu vào nhưng tệp bài không tồn tại, runner vẫn xanh**
  Người dùng thấy gì: Phép kiểm kiểu nhập liệu khi thêm liên hệ báo xanh dù một phần bài kiểm không hề chạy.
  Căn cứ: Không ảnh hưởng người dùng trực tiếp; chỉ làm kết quả chấm lạc quan hơn thực tế, sửa công cụ chấm là việc riêng.
  file: `_acceptance/lien-he-tren-luoi/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 — E9 tuyên «mọi nút ≥ 44 px» và «mỗi trạng thái của bảng trạng thái», bài chỉ đo một nút và ba trạng thái**
  Người dùng thấy gì: Bài kiểm giao diện chỉ đo một nút và vài trạng thái, nên nút nhỏ hơn 44 px hay trạng thái sai chữ có thể không bị phát hiện.
  Căn cứ: Chưa thấy lỗi nào trên màn; chỉ là kiểm chưa đủ rộng và bổ sung sau với chi phí vừa phải.
  file: `tests/e2e/lien-he.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 — câu trả lời 409 viết tay đúng khuôn bên đọc, không lấy từ writer**
  Người dùng thấy gì: Nếu máy chủ đổi dạng thông báo xung đột, bài kiểm vẫn xanh và màn hình có thể hiện sai mà không ai biết.
  Căn cứ: Chưa có lỗi thật; rủi ro chỉ xuất hiện khi đổi khuôn thông báo về sau.
  file: `src/modules/contacts/ui/contacts-door.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — nhánh âm-tính cho Q và K qua được khi không có «…», không có đối chứng dương rằng dòng L đang hiện**
  Người dùng thấy gì: Bài kiểm có thể báo đạt «không có nút Xoá, Gộp» ngay cả khi lưới chưa vẽ dòng nào, nên không chứng minh được nút bị ẩn đúng.
  Căn cứ: Chưa có lỗi người dùng thấy; chỉ làm bài kiểm kém tin cậy và sửa rẻ khi có dịp.
  file: `tests/e2e-db/lien-he.spec.ts`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
