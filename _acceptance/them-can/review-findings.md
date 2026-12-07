## Trong hợp đồng

- **«Gắn sang căn khác» refuses a listing on a matched pending unit because the listing counts as its own blocker** — `src/modules/listings/ui/record-parts/draft-move.tsx:104` · medium · AC: AC-8
  Setup: listing L sits on pending unit P, and P has since been matched to catalog unit U (cpu.unit_key set). The search (unit-search.ts → openListingsOf in unit-search-place.ts) counts the open pending link of a matched pending unit as an open listing on U, so U comes back with openListingId = L. In MoveBody, `const taken = chosen?.openListingId ? openListingRefusal(codeOf(chosen)) : null` does not compare that id with `at.listingId`. So `taken` is set, `missing()` returns an error, and submit is blocked with «<U> đã có tin đang mở.» — the listing that blocks the move is the one being moved. The server allows this exact move: moveUnit's taken query excludes the listing itself (`p.listing_id <> $2` / `listing_id <> $2`), and migration 025 exists to support it. The result is that the most natural AC-8 move, a listing on a matched pending unit onto its own catalog unit, cannot be done from the UI. The e2e case 'gan-sang-can-khac-tren-man' only covers an unmatched pending unit (ZZ-…-GAN), so this path is not tested. Fix: count `taken` only when `chosen.openListingId !== at.listingId`.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The new copy hard-codes the word «tin», which the label table lists as a word to avoid for Listing**
  Người dùng thấy gì: Một vài câu báo trên màn thêm căn và gắn căn vẫn dùng chữ «tin», trong khi bảng từ ngữ của sản phẩm muốn gọi là «Hàng». Nếu một sàn đổi tên khái niệm này thì mấy câu đó sẽ không đổi theo.
  Căn cứ: Chỉ là lệch chữ trên vài câu báo, không mất dữ liệu và không làm sai thao tác; câu này đúng nguyên văn hợp đồng nên chủ kho cần chọn chữ nào thắng, sửa sau không đắt.
  file: `src/modules/listings/messages.ts`
  severity: medium
  Đề xuất: known-limits

- **latestClosedListing is dead code and a second copy of the rule in latestClosedOnPlace, with different behaviour**
  Người dùng thấy gì: Trong mã còn một hàm thừa không ai dùng, người dùng không thấy gì khác. Rủi ro chỉ là sau này người viết mã lấy nhầm bản thừa và lần chào cũ lấy lại sai.
  Căn cứ: Hiện không ảnh hưởng người dùng nào vì không có chỗ nào gọi hàm thừa; chỉ là nợ dọn dẹp, dọn sau rẻ và không mất dữ liệu.
  file: `src/modules/listings/create.ts`
  severity: medium
  Đề xuất: known-limits

- **moveUnit re-hard-codes the list of open statuses instead of reading the OPEN constant**
  Người dùng thấy gì: Danh sách trạng thái được coi là «đang mở» được chép ở thêm một chỗ khi gắn sang căn khác. Hôm nay vẫn đúng, nhưng nếu sau này đổi danh sách mà sót chỗ này thì việc gắn căn có thể xử lý lệch.
  Căn cứ: Hiện chưa gây sai lệch nào cho người dùng, chỉ có nguy cơ khi danh sách trạng thái đổi; sửa sau rẻ.
  file: `src/modules/listings/listings-http.ts`
  severity: low
  Đề xuất: known-limits

- **Comment still says listings does not depend on company-config, but modules.yaml now allows it**
  Người dùng thấy gì: Một dòng ghi chú trong mã mô tả sai cách các phần của sản phẩm phụ thuộc nhau. Người dùng không thấy và không bị ảnh hưởng.
  Căn cứ: Chỉ là ghi chú cũ, không đổi hành vi nào và không mất dữ liệu; chi phí theo dõi vượt hậu quả.
  file: `src/modules/listings/listings-http.ts`
  severity: low
  Đề xuất: wont-fix

- **Shape 1 (đo chỉ dẫn thay vì đầu ra): E19 quyết 'chờ nối' bằng một dòng chú thích JSDoc trong ready.tsx**
  Người dùng thấy gì: Phép kiểm xem hàng «Sẵn sàng bán» đã nối vào chưa đang dựa vào một dòng ghi chú trong mã, nên có thể báo «chờ nối» sai. Người dùng không thấy lỗi nào từ đây, chỉ là kết quả nghiệm thu kém tin cậy.
  Căn cứ: Không ảnh hưởng người dùng cuối hay dữ liệu; chỉ làm một phép đo nghiệm thu yếu, và sẽ được hàng 15 đo lại khi nối vào.
  file: `tests/e2e-db/them-can.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (khẳng định âm tính đứng một mình): 'chua co lan chao' có thể xanh mà không bao giờ mở menu «…»**
  Người dùng thấy gì: Một bài kiểm có thể báo đạt mà thực ra chưa mở menu «…» để xem lệnh gắn có bị ẩn đúng không. Người dùng chưa gặp lỗi gì, chỉ là bài kiểm này đo chưa chắc.
  Căn cứ: Chỉ là bài kiểm yếu, không ảnh hưởng người dùng hay dữ liệu; thêm đối chứng sau rất rẻ.
  file: `tests/e2e-db/them-can.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 1 (đo chỉ dẫn thay vì đầu ra): ý trang khách của E1 được thay bằng regex trên danh sách export của mô-đun sharing**
  Người dùng thấy gì: Chưa có bài kiểm nào đo trực tiếp rằng lần chào mới «Chưa đủ để rao» không lộ ra trang khách; bài hiện có chỉ canh tên các phần mã. Nếu có lỗi lộ thông tin thì bài này chưa chắc bắt được.
  Căn cứ: Việc lộ sang trang khách là rủi ro thật nhưng mã thêm căn không đụng tới phần dựng trang khách, nên khả năng xảy ra thấp; sửa sau bằng một bài đo dữ liệu thật không đắt.
  file: `tests/them-can-canh-trang-khach.test.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (fixture viết tay đúng khuôn bên đọc): draft-focus.test dựng tay markup của record-field**
  Người dùng thấy gì: Một bài kiểm nhỏ về việc đưa con trỏ tới ô lỗi đầu tiên dựng giả dữ liệu thay vì dùng thành phần thật. Người dùng không bị ảnh hưởng vì bài kiểm trên trình duyệt đã đo vòng thật.
  Căn cứ: Đã có bài kiểm trên trình duyệt phủ đúng việc này nên rủi ro bỏ sót thấp; sửa tốn công mà thêm ít giá trị.
  file: `src/modules/listings/ui/record-parts/draft-focus.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Shape 4 (khẳng định âm tính đứng một mình): 'company B saw pending unit of A' không có đối chứng dương cho cửa tìm trong cùng khối**
  Người dùng thấy gì: Bài kiểm xem sàn B không thấy căn chờ của sàn A chưa chứng minh được rằng ô tìm vẫn trả kết quả khi được phép. Nếu ô tìm hỏng hẳn thì bài này vẫn báo đạt.
  Căn cứ: Không có lỗi thật nào được chỉ ra và phép đối chứng đã có ở khối khác; thêm đối chứng sau rẻ, không mất dữ liệu.
  file: `tests/db/them-can.db.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
