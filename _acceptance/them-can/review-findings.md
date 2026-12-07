# Review findings: them-can (round 4)

## Trong hợp đồng

- **With «Lấy lại thông tin» ticked, clearing the price still saves the old price** — `src/modules/listings/create.ts:480` · medium · AC: AC-5
  When the box is on, withReuse fills the price input with the previous listing's price, and it is on by default for a Withdrawn listing. If the person then deletes that price to leave it blank, setText sets price to "". requestOf (draft-submit.ts:48) then omits listPrice because the field is empty, and still sends `reuse: true`. On the server, addListing sets listing.listPrice to null, and createListingFrom inserts `coalesce($4, o.list_price)`, so the previous price comes back. The draft showed an empty price (the summary price is null too), but the saved listing carries the old asking price. The client cannot express «reuse the details but no price»: an empty price is read as «take the previous one».
- **Near codes can return the same catalog unit twice, giving duplicate suggestion keys** — `src/modules/company-config/store.ts:459` · low · AC: AC-11
  nearInCompany unions the catalog's original codes (catalog_aliases ma_goc) with the company's own codes (company_catalog_aliases ma) and applies `select distinct kind, id, code`. That removes duplicates only when the code is identical. A unit whose original code and company code differ only in separators (for example «A-01» and «A.01») gives two rows with the same unitKey, and both fold to the same string, so both are one keystroke from the typed code. unit-search.ts then maps both to the same catalog unit, and suggestionGroups builds two rows with the same key `unit:${upi}` (draft-suggest.ts keyOf). The near group lists the unit twice, and React and Autocomplete see a duplicate key.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **company-config đọc thẳng bảng của mô-đun catalog (catalog_aliases, company_catalog_aliases) trong nearInCompany**
  Người dùng thấy gì: Người dùng không thấy gì khác: gợi ý mã gần đúng vẫn ra đúng căn. Chỉ là phần tra mã danh mục nằm sai chỗ, về sau sửa luật tra mã dễ bị lệch giữa hai nơi.
  Căn cứ: Không mất dữ liệu và không sai kết quả hiện tại, chỉ là nợ cấu trúc làm việc sửa sau tốn kém hơn; nên gom vào một việc dọn riêng.
  file: `src/modules/company-config/store.ts`
  severity: high
  Đề xuất: new-contract

- **listings đọc thẳng bảng company_pending_units (do company-config làm chủ), trái quyết định 0068 mà chính diff này thêm vào**
  Người dùng thấy gì: Người dùng không thấy khác biệt: thêm căn và tìm căn chờ khớp vẫn chạy đúng. Rủi ro là về sau đổi cách lưu căn chờ ở một nơi có thể làm hỏng nơi kia mà không ai hay.
  Căn cứ: Không ảnh hưởng dữ liệu hay thao tác hiện tại; chi phí sửa tăng dần khi chỗ rò nhân lên nên nên xếp thành việc dọn riêng.
  file: `src/modules/listings/add-listing.ts`
  severity: high
  Đề xuất: new-contract

- **Hai handler mới nuốt mọi lỗi máy chủ mà không ghi log và không đổi 42501 thành 403, khác mẫu của các handler khác**
  Người dùng thấy gì: Khi thêm căn hoặc tìm căn gặp lỗi bất ngờ, người dùng chỉ thấy báo lỗi chung và bấm Thử lại; đội kỹ thuật không có dấu vết để tìm nguyên nhân.
  Căn cứ: Hậu quả nhẹ với người dùng (thử lại hoặc báo lại), không mất dữ liệu, nhưng khó điều tra khi sự cố xảy ra; sửa sau không đắt.
  file: `src/modules/listings/add-listing.ts`
  severity: medium
  Đề xuất: known-limits

- **Phần đầu migration 025 dẫn sai số quyết định (0063 thay vì 0069)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng; chỉ là một dòng chú thích trỏ nhầm tài liệu quyết định.
  Căn cứ: Không có hậu quả gì với người dùng; người đọc tra lại vẫn tìm được quyết định đúng qua liên kết ngược nên chấp nhận và ghi vết.
  file: `db/migrations/025_gan_tin_can_cho_sang_can.sql`
  severity: low
  Đề xuất: wont-fix

- **Add door swallows every server error without logging, and an RLS refusal (42501) comes back as 500**
  Người dùng thấy gì: Nếu việc thêm căn bị từ chối hoặc hỏng bên trong, người dùng chỉ thấy bản nháp báo lỗi và nút Thử lại, bấm lại vẫn hỏng như cũ mà không có lời giải thích.
  Căn cứ: Người dùng không mất dữ liệu đã gõ nhưng có thể kẹt không biết vì sao; trường hợp hiếm và sửa sau không đắt.
  file: `src/modules/listings/add-listing.ts`
  severity: medium
  Đề xuất: known-limits

- **Unit search swallows every server error without logging**
  Người dùng thấy gì: Khi tìm căn gặp lỗi, người dùng chỉ thấy tìm không được và Thử lại; không ai ở phía máy chủ biết đã có lỗi.
  Căn cứ: Không mất dữ liệu, người dùng tự thử lại được; chỉ làm chậm việc tìm nguyên nhân khi lỗi lặp lại.
  file: `src/modules/listings/unit-search.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo CHỈ DẪN thay vì ĐẦU RA): cổng của E19 quyết «hàng 15 đã vào» bằng cách tìm một câu chú thích trong mã nguồn**
  Người dùng thấy gì: Người dùng không thấy gì; nhưng bài kiểm phần «Sẵn sàng bán» có thể báo xanh «chờ nối» dù phần này đã được nối, nên lỗi ở đó có thể lọt qua.
  Căn cứ: Không ảnh hưởng người dùng ngay, chỉ làm giảm độ tin của một bài kiểm; hàng 15 vào sẽ bộc lộ và sửa lúc đó không đắt.
  file: `tests/e2e-db/them-can.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo CHỈ DẪN thay vì ĐẦU RA): ý trang khách của E1 chỉ có bài đọc tên export trong mã nguồn, còn evals.yaml vẫn hứa đã đo dữ liệu**
  Người dùng thấy gì: Chưa có bài kiểm nào chứng minh trực tiếp rằng căn mới «Chưa đủ để rao» không lộ ra trang khách; hiện chỉ kiểm gián tiếp rằng không có đường công khai mới.
  Căn cứ: Rủi ro lộ dữ liệu nội bộ ra khách là nghiêm trọng nếu xảy ra, nhưng việc thêm căn không đụng tới đường công khai nên khả năng thấp; bổ sung phép đo sau không đắt.
  file: `_acceptance/them-can/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture VIẾT TAY đúng khuôn bên đọc) kèm hình dạng 1: DOM của hồ sơ trong bài A-14 do người viết tay, và bằng chứng «khớp sản phẩm» chỉ là regex trên mã nguồn**
  Người dùng thấy gì: Một bài kiểm nút «…» trong hồ sơ có thể vẫn xanh dù nút thật trên màn hình đã đổi, nên lỗi lệch nút có thể không bị bắt.
  Căn cứ: Không ảnh hưởng người dùng hiện tại; chỉ làm bài kiểm kém nhạy, và bài kiểm trên trình duyệt thật vẫn còn.
  file: `tests/may-giu-nut-ban-do.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt» trong khi lời hứa là QUAN HỆ): cam kết savepoint chỉ được kiểm bằng sự có mặt của câu lệnh, không kiểm thứ tự so với lệnh insert**
  Người dùng thấy gì: Bài kiểm chưa bắt được trường hợp thứ tự các bước lưu căn chờ bị đảo, nên một lỗi như vậy có thể làm hai người thêm cùng mã cùng lúc bị lỗi mà không ai hay trước.
  Căn cứ: Không có lỗi thật hiện tại, chỉ là lưới an toàn thưa; sửa thêm vài dòng kiểm sau rất rẻ.
  file: `src/modules/listings/add-listing.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): «chua co lan chao» kiểm sự vắng mặt của lệnh «Gắn sang căn khác» mà không có đối chứng dương, và phần chính có thể bị bỏ qua lặng lẽ**
  Người dùng thấy gì: Bài kiểm có thể xanh dù không thật sự kiểm được việc lệnh «Gắn sang căn khác» bị ẩn ở căn chưa có lần chào.
  Căn cứ: Chỉ làm giảm độ tin của bài kiểm, người dùng không mất gì; sửa sau không đắt.
  file: `tests/e2e-db/them-can.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp): câu ghim của ca phá trong E4 không có ở đâu trong bài**
  Người dùng thấy gì: Chưa có bài kiểm chứng minh việc chặn thêm lần chào thứ hai cho căn đã có tin mở thật sự bắt được lỗi khi bị gỡ; người dùng vẫn bị chặn đúng như hiện tại.
  Căn cứ: Hiện chặn vẫn hoạt động và đã có kiểm trạng thái 409; chỉ thiếu bằng chứng phụ, bổ sung sau không đắt.
  file: `_acceptance/them-can/evals.yaml`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 4/14 lỗi rơi vào file không bộ đo nào phủ (db/migrations/025_gan_tin_can_cho_sang_can.sql, _acceptance/them-can/evals.yaml, tests/may-giu-nut-ban-do.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
