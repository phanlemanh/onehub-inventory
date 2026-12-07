# Review findings: them-can (round 3)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **company-config reads the catalog module's alias tables directly in nearInCompany**
  Người dùng thấy gì: Gợi ý «Có phải căn này?» vẫn chạy đúng. Chỉ là mã đọc bảng mã viết tắt nằm sai chỗ, nên sau này sửa định dạng mã dễ bị lệch.
  Căn cứ: Người dùng không thấy gì khác và không mất dữ liệu; chỉ làm việc bảo trì sau này khó hơn, nên ghi lại rồi sửa khi chạm tới phần này.
  file: `src/modules/company-config/store.ts`
  severity: medium
  Đề xuất: known-limits

- **listings reads company-config's company_pending_units table directly, against decision 0068 written in the same change**
  Người dùng thấy gì: Thêm căn và tìm căn chờ khớp vẫn hoạt động đúng. Chỉ có điều tài liệu quyết định nói một đằng, mã làm một nẻo.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu; chỉ là lệch giữa tài liệu và mã, sửa sau không tốn kém và không gây mất mát.
  file: `src/modules/listings/add-listing.ts`
  severity: medium
  Đề xuất: known-limits

- **New API handlers swallow server errors without logging, unlike the module's existing handlers**
  Người dùng thấy gì: Khi tìm căn hoặc thêm căn bị lỗi ở máy chủ, người dùng vẫn thấy câu báo lỗi và bấm thử lại được. Nhưng đội vận hành không có dấu vết để tìm nguyên nhân.
  Căn cứ: Người dùng không mất dữ liệu và thử lại được; hậu quả là khó chẩn đoán sự cố, nên ghi lại và bổ sung khi có dịp.
  file: `src/modules/listings/unit-search.ts`
  severity: medium
  Đề xuất: known-limits

- **Comments still say listings does not depend on company-config, which this change made false**
  Người dùng thấy gì: Người dùng không thấy khác biệt nào. Chỉ có ghi chú trong mã nói sai về quan hệ giữa hai phần.
  Căn cứ: Không có hậu quả với người dùng, chỉ gây hiểu nhầm nhẹ cho người đọc mã; sửa lúc nào cũng được nên không cần mở việc riêng.
  file: `src/modules/listings/listings-http.ts`
  severity: low
  Đề xuất: wont-fix

- **New add and unit-search handlers swallow every server error with no log**
  Người dùng thấy gì: Khi thêm căn gặp lỗi lạ ở máy chủ, người dùng chỉ thấy câu «thử lại» chung chung, kể cả khi thử lại sẽ không bao giờ qua. Đội vận hành cũng không có dấu vết.
  Căn cứ: Không mất dữ liệu và người dùng không bị kẹt hẳn, nhưng lỗi thật sẽ khó tìm; nên ghi vào hạn chế đã biết rồi bổ sung nhật ký sau.
  file: `src/modules/listings/add-listing.ts`
  severity: medium
  Đề xuất: known-limits

- **With «Lấy lại…» on and the price box cleared, the previous price is still saved**
  Người dùng thấy gì: Nếu bật «Lấy lại thông tin lần chào trước» rồi xoá ô giá, tin mới vẫn mang giá của lần trước mà người dùng không hề thấy. Người dùng có thể sửa giá sau trong hồ sơ.
  Căn cứ: Giá sai âm thầm là điều đáng lưu ý, nhưng chỉ xảy ra khi người dùng cố ý xoá giá, và sửa lại được ngay trong hồ sơ nên không mất dữ liệu.
  file: `src/modules/listings/create.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): cổng «chờ nối» của E19 dò một dòng chú thích trong mã nguồn**
  Người dùng thấy gì: Không ảnh hưởng người dùng. Phép kiểm tra nối với tính năng «Sẵn sàng bán» có thể báo xanh dù chưa thật sự đo gì.
  Căn cứ: Chỉ làm bài kiểm kém tin cậy, không đụng tới dữ liệu hay màn hình của người dùng; ghi lại và siết khi tính năng kia vào.
  file: `tests/e2e-db/them-can.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): điểm «trang khách không có lần chào mới» của E1 chỉ được đo bằng cách dò tên export của mô-đun sharing**
  Người dùng thấy gì: Chưa có phép đo thật rằng tin mới «Chưa đủ để rao» không lộ ra trang khách. Người dùng không thấy lỗi nào hiện tại.
  Căn cứ: Rủi ro là lộ tin chưa sẵn sàng ra trang khách nếu sau này có thay đổi, nhưng hiện chưa thấy lỗi và thêm phép đo sau không tốn kém.
  file: `tests/them-can-canh-trang-khach.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): bảng sự thật «bản nháp = cửa thêm» tự dựng thân POST, không lấy từ requestOf**
  Người dùng thấy gì: Không ảnh hưởng người dùng hiện tại. Nếu sau này bản nháp và cửa thêm lệch nhau thì bài kiểm này có thể không bắt được.
  Căn cứ: Chỉ là độ tin cậy của bài kiểm, không có lỗi thấy được và không mất dữ liệu; sửa sau với chi phí nhỏ.
  file: `src/modules/listings/ui/record-parts/draft-rules.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 + 1: vị trí «…» của đầu hồ sơ (A-14) đo trên DOM viết tay và bằng regex trên mã nguồn**
  Người dùng thấy gì: Không có lỗi người dùng thấy được. Nếu nút «…» bị dời chỗ trong hồ sơ, bài kiểm này có thể vẫn báo xanh.
  Căn cứ: Chỉ làm bài kiểm yếu hơn; người dùng không mất gì và việc bổ sung phép đo thật có thể làm sau.
  file: `tests/may-giu-nut-ban-do.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp): câu ghim của ca phá E3 bị một expect chung chặn trước**
  Người dùng thấy gì: Không ảnh hưởng người dùng. Nếu ô tìm lệch khỏi luật tra mã, bài kiểm vẫn đỏ nhưng thông báo không chỉ rõ mã nào lệch.
  Căn cứ: Chỉ làm chẩn đoán khó hơn khi bài kiểm đỏ, không có lỗi thật với người dùng; sửa rẻ nhưng không gấp.
  file: `tests/db/them-can.db.test.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/11 lỗi rơi vào file không bộ đo nào phủ (tests/them-can-canh-trang-khach.test.ts, tests/may-giu-nut-ban-do.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
