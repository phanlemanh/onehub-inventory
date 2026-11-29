## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **SP-1 / AGENTS invariant 1: one query runs outside withCompany as the table owner, and the owner has not decided yet (blocking)**
  Người dùng thấy gì: Một lệnh chạy một lần của người vận hành, dùng để đọc lại các lần nhập cũ, liệt kê các lần nhập của mọi sàn bằng quyền chủ cơ sở dữ liệu, không qua cách ly theo sàn. Người dùng thường không chạm tới lệnh này, nhưng đây là điểm chủ kho phải tự quyết về luật cách ly giữa các sàn.
  Căn cứ: Chủ kho quyết riêng (SP-1, G-2811-106/112): bước liệt kê chỉ đọc ba mã của lần nhập chưa đọc lại, máy chặn ghi nhầm trên kết nối ấy; không phải khoá tuyệt đối vì quyền chủ tự mở lại được chế độ ghi.
  file: `db/scripts/doc-lai-tep.ts`
  severity: high
  Giám sát: đối chiếu sau khi gộp main d14549be (G-2911-6, G-2811-123)

- **Evidence Gate card hides the SP-1 sign hit as 'machine recommends ship', and the committed card is stale**
  Người dùng thấy gì: Thẻ trình chủ kho đang xếp một điểm về cách ly giữa các sàn vào nhóm máy khuyên ký nhanh, và bản đã lưu còn là bản cũ. Chủ kho có thể ký mà không thấy điểm này cần mắt người.
  Căn cứ: Đã sửa trên chính thẻ này: mục SP-1 đứng ở phần chủ kho quyết, không ở nhóm máy khuyên; thẻ vẽ lại sau làn ghim.
  file: `_acceptance/tin-rao-giu-gia-tri-rieng/card.html`
  severity: high
  Đề xuất: wont-fix
  Giám sát: đối chiếu sau khi gộp main d14549be (G-2911-6, G-2811-123)

- **Tier and evidence: high tier, CI red or missing on the reviewed commit**
  Người dùng thấy gì: Thay đổi này thuộc tầng cao nên phải có chủ mã gộp, và bản đang chấm chưa được đẩy lên nên chưa có kết quả kiểm tự động. Người dùng chưa nhận gì cho tới khi gộp.
  Căn cứ: Đã xử lý: GitHub chạy trên đầu nhánh sau làn ghim, thẻ chỉ trình khi xanh; gộp do người giữ mã quyết.
  file: `ontology/entities/Listing.yaml`
  severity: medium
  Đề xuất: wont-fix
  Giám sát: đối chiếu sau khi gộp main d14549be (G-2911-6, G-2811-123)

- **New write privilege on listing_units.upi: the lock and version rules live only in app code, and the PR says no new permission**
  Người dùng thấy gì: Ở tầng cơ sở dữ liệu, một vai có quyền sửa tin rao có thể đổi căn mà tin trỏ tới ngay cả khi tin đã bán hoặc ngừng, nếu đi vòng qua giao diện và cổng ghi. Qua giao diện thường dùng thì luật khoá vẫn giữ, và sàn này không thấy được dữ liệu sàn khác.
  Căn cứ: Hậu quả nhẹ vì người dùng thường không đi vòng qua cổng ghi, và dữ liệu sửa nhầm vẫn nằm trong sàn mình; thêm lưới bảo vệ ở tầng dữ liệu sau này không đắt.
  file: `db/migrations/020_tin_rao_gia_tri_rieng.sql`
  severity: medium
  Đề xuất: known-limits

- **Domain: new `Catalog` concept with kind: entity in labels.yaml has no glossary or ontology entry**
  Người dùng thấy gì: Chữ «Danh mục» hiện trên màn nhưng chưa có dòng giải nghĩa trong bảng thuật ngữ nội bộ. Người dùng vẫn thấy chữ đúng, chỉ người làm tiếp có thể hiểu lẫn tên.
  Căn cứ: Không ảnh hưởng người dùng và thêm dòng giải nghĩa sau rất rẻ, không mất dữ liệu.
  file: `ontology/labels.yaml`
  severity: low
  Đề xuất: known-limits

- **Design / module boundary: imports module reaches into other modules' tables with raw SQL (r3)**
  Người dùng thấy gì: Người dùng không thấy khác biệt gì hôm nay. Rủi ro là về sau luật «căn đã có tin mở» nằm ở hai nơi và có thể lệch nhau, làm nhập tệp và sửa tin cho kết quả khác nhau.
  Căn cứ: Không sửa ở hàng này: cùng nợ ranh giới, gom vào hàng nối tiếp «siết cửa máy chủ của nhập tệp» (G-2811-106).
  file: `src/modules/imports/store.ts`
  severity: medium
  Đề xuất: wont-fix
  Giám sát: đối chiếu sau khi gộp main d14549be (G-2911-6, G-2811-123)

- **Migration numbering: numbers reused instead of highest + 1 (r3)**
  Người dùng thấy gì: Người dùng không thấy gì. Nếu sau này có tệp đặt tên chen vào giữa, thứ tự cập nhật cơ sở dữ liệu có thể đổi âm thầm và gây lỗi khi triển khai.
  Căn cứ: Hiện thứ tự đang đúng và bộ kiểm có chạy qua; rủi ro chỉ xuất hiện khi thêm tệp mới và phát hiện được ở lần triển khai thử, không chạm dữ liệu người dùng.
  file: `db/migrations/020_thu_quyen_tao_sau_nhap_excel.sql`
  severity: low
  Đề xuất: known-limits

- **SP-1 (sign hit): the reread command's owner connection is read-only only by convention (r3 · tệp đã đổi)**
  Người dùng thấy gì: Lệnh đọc lại tệp hiện chỉ liệt kê, nhưng về sau nếu ai sửa nhầm thì có thể ghi sang dữ liệu của sàn khác. Hôm nay chưa có sàn nào bị ảnh hưởng.
  Căn cứ: Đã sửa ở cd1f1007: kết nối chủ mở ở chế độ chỉ đọc, có ca kiểm lệnh ghi bị từ chối; phần còn lại thuộc quyết định SP-1 của chủ kho ở mục đầu.
  file: `db/scripts/doc-lai-tep.ts`
  severity: low
  Đề xuất: wont-fix
  Giám sát: đối chiếu sau khi gộp main d14549be (G-2911-6, G-2811-123)

- **Data integrity: the client chooses the value source ('File') in PATCH /api/v1/listings/[id] (r3)**
  Người dùng thấy gì: Một người trong sàn có quyền sửa có thể gọi thẳng để gắn nhãn «nhập từ tệp» cho giá trị tự gõ. Khi đó lần nhập lại sau này có thể ghi đè giá trị ấy.
  Căn cứ: Chỉ người đã có quyền sửa tin của chính sàn mình mới làm được, không lộ dữ liệu ra ngoài và giá trị sửa lại được; hậu quả nhẹ.
  file: `src/modules/listings/listings-http.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (a negative assertion on its own): the 'handed over, not red' cases have no counter-case that a screen still on its own page stays red (r3 · tệp đã đổi)**
  Người dùng thấy gì: Công cụ kiểm tra màn hình có thể bỏ qua một màn bị treo thật mà báo là đã chuyển sang đăng nhập. Người dùng không thấy gì, nhưng lỗi màn hình có thể lọt qua kiểm tra.
  Căn cứ: Đã sửa ở 5444e638: thêm ca đối — màn không ở trang đăng nhập mà hết giờ chờ vẫn đỏ; bỏ điều kiện thì ca đỏ.
  file: `tests/e2e/cho-trang-giua-chuyen-huong.spec.ts`
  severity: medium
  Đề xuất: wont-fix
  Giám sát: đối chiếu sau khi gộp main d14549be (G-2911-6, G-2811-123)

- **SP-1 sign hit not raised for a person at the Evidence Gate (PR 'Người cần quyết' is incomplete) (r2 · tệp đã đổi)**
  Người dùng thấy gì: Lệnh đọc lại các lần nhập cũ chạy bằng quyền chủ cơ sở dữ liệu và chủ kho chưa được nêu rõ điều này ở bước duyệt. Người dùng cuối không thấy gì khác.
  Căn cứ: Đã sửa: mục «Người cần quyết» của PR nay nêu bước liệt kê bằng quyền chủ; trên thẻ là quyết định riêng của chủ kho.
  file: `db/scripts/doc-lai-tep.ts`
  severity: medium
  Đề xuất: wont-fix
  Giám sát: đối chiếu sau khi gộp main d14549be (G-2911-6, G-2811-123)

- **Module boundary: imports writes tables owned by listings and company-config directly (r2)**
  Người dùng thấy gì: Phần nhập tệp ghi thẳng vào dữ liệu của phần khác thay vì đi qua cửa chung. Người dùng vẫn nhập được bình thường.
  Căn cứ: Không sửa ở hàng này: nợ đã ghi ở quyết định 0055, gom vào hàng nối tiếp «siết cửa máy chủ của nhập tệp» (G-2811-106).
  file: `src/modules/imports/store.ts`
  severity: low
  Đề xuất: wont-fix
  Giám sát: đối chiếu sau khi gộp main d14549be (G-2911-6, G-2811-123)

- **Module boundary: listings reads company-config's table without a declared dependency (r2)**
  Người dùng thấy gì: Phần tin rao đọc thẳng dữ liệu căn chờ khớp của phần cấu hình sàn mà chưa khai phụ thuộc. Người dùng không thấy khác biệt.
  Căn cứ: Không sửa ở hàng này: gom vào hàng nối tiếp «siết cửa máy chủ của nhập tệp» (G-2811-106); người dùng không thấy khác.
  file: `src/modules/listings/listings-http.ts`
  severity: low
  Đề xuất: wont-fix
  Giám sát: đối chiếu sau khi gộp main d14549be (G-2911-6, G-2811-123)

- **Authorization doors: the new listing_units upi write is missing from updateListing's db doors and the role x door matrix (r2)**
  Người dùng thấy gì: Việc đổi liên kết căn của một tin chưa có phép thử riêng theo từng vai, dù hiện vẫn bị chặn đúng với vai không có quyền.
  Căn cứ: Mục riêng cho chủ kho: ở cơ sở dữ liệu có một quyền ghi mới (đổi liên kết căn của tin); bảng kiểm quyền chỉ đo cửa theo cả bảng, cửa này mở theo cột; đề xuất một hàng riêng «khai cửa theo cột». Hôm nay vai không có quyền vẫn bị chặn đúng.
  file: `db/migrations/020_tin_rao_gia_tri_rieng.sql`
  severity: low
  Đề xuất: new-contract
  Giám sát: đối chiếu sau khi gộp main d14549be (G-2911-6, G-2811-123)

- **Tier: high, code-owner merge required (r2)**
  Người dùng thấy gì: Thay đổi này thuộc mức cao nên chủ kho phải tự gộp, không tự gộp được.
  Căn cứ: Không phải lỗi và không ảnh hưởng người dùng; chỉ là nhắc quy trình.
  file: `db/migrations/015_nhap_excel.sql`
  severity: low
  Đề xuất: known-limits

- **Wizard crashes when the list-agents request fails: the error body is set as the agent list (r2)**
  Người dùng thấy gì: Khi máy chủ lỗi lúc tải danh sách đầu chủ, trưởng nhóm có thể thấy màn nhập tệp sập ở bước cuối; mất mạng thì danh sách trống mà không báo gì.
  Căn cứ: Gặp ở trưởng nhóm khi mạng hoặc máy chủ trục trặc, chưa nhập xong nên không mất dữ liệu, tải lại và thử lại được; thuộc màn nhập tệp nên sửa ở hàng riêng.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: medium
  Đề xuất: new-contract

- **A file with very many rows throws RangeError before the row limit is checked; the screen stays busy and shows no message (r2)**
  Người dùng thấy gì: Một tệp có rất nhiều dòng ngắn làm màn nhập tệp kẹt ở trạng thái đang bận mà không báo quá nhiều dòng.
  Căn cứ: Hiếm gặp, không mất dữ liệu và người dùng tải lại trang là thoát; nhưng không có lời báo nên dễ khó hiểu, nên sửa ở hàng nhập tệp.
  file: `src/modules/imports/read-file.ts`
  severity: medium
  Đề xuất: new-contract

- **Shape 2 (the write is never run, no round trip through the writer): xem-truoc-bang-ghi stands in for the write with the attributeFits predicate (r2)**
  Người dùng thấy gì: Màn xem trước của lần nhập có thể hiện một giá trị mà lúc ghi thật lại bị bỏ, và bộ kiểm hiện tại sẽ không phát hiện nếu hai chỗ này lệch nhau về sau. Hôm nay hai chỗ dùng chung một luật nên người dùng chưa gặp lỗi.
  Căn cứ: Chưa có lỗi nào người dùng thấy, chỉ là lưới kiểm chưa bắt được lệch trong tương lai; nếu có lệch thì tệ nhất là một ô nhập bị bỏ và người dùng nhập lại được, còn sửa lưới kiểm thì làm sau cũng không đắt.
  file: `tests/tin-rao-gia-tri-rieng.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims a full sweep of the class but has only point cases, no matrix written before and counted): «ma tran thu tu goi» (G-2811-96) (r2)**
  Người dùng thấy gì: Phép thử thứ tự gửi các lô khi nhập tệp chưa liệt kê hết mọi thứ tự có thể xảy ra.
  Căn cứ: Không có lỗi người dùng nào được chỉ ra và thuộc phần nhập tệp; chỉ là độ phủ thử còn thiếu.
  file: `tests/db/nhap-excel.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims a sweep of the class, covers one column): the phone-number sweep reads only import_runs.kept but the claim is «anywhere on the import record» (r2)**
  Người dùng thấy gì: Phép thử chỉ kiểm số điện thoại ở một nơi lưu của lần nhập, chưa kiểm các nơi khác của cùng bản ghi.
  Căn cứ: Chưa thấy số điện thoại nào lọt ra thật; rủi ro nhỏ và chỉ nằm ở độ phủ của phép thử, bổ sung sau rẻ.
  file: `tests/db/nhap-excel.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **SP-1 / AGENTS invariant 1: writes to company tables bypass withCompany and row security (owner connection) (r1 · tệp đã đổi)**
  Người dùng thấy gì: Lệnh chạy một lần để đọc lại các lần nhập cũ ghi vào tin của mọi sàn bằng quyền chủ cơ sở dữ liệu, không qua cửa cách ly từng sàn. Hôm nay không có dữ liệu nào lẫn giữa các sàn, nhưng việc giữ cách ly dựa vào mã chứ chưa phải cơ sở dữ liệu.
  Căn cứ: Đã sửa ở lượt 1 (882fe5e7): mọi đọc và ghi của từng lần nhập chạy qua cửa chung bằng quyền người đã nhập.
  file: `db/scripts/doc-lai-tep.ts`
  severity: high
  Đề xuất: wont-fix
  Giám sát: đối chiếu sau khi gộp main d14549be (G-2911-6, G-2811-123)

- **Records: PR 'Người cần quyết' does not list the SP-1 marker hit (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bản mô tả thay đổi chưa nêu việc lệnh đọc lại dùng quyền chủ cơ sở dữ liệu, nên người ký có thể không biết để cân nhắc.
  Căn cứ: Đã sửa: PR nay nêu bước liệt kê bằng quyền chủ ở mục «Người cần quyết».
  file: `src/modules/imports/reread.ts`
  severity: medium
  Đề xuất: wont-fix
  Giám sát: đối chiếu sau khi gộp main d14549be (G-2911-6, G-2811-123)

- **Domain: new database door listing_units update (upi) is not declared in ontology/actions.yaml (r1)**
  Người dùng thấy gì: Bảng khai quyền chưa ghi việc đổi liên kết căn của tin, nên bảng quyền theo vai có thể thiếu một dòng. Người dùng không thấy khác biệt trên màn.
  Căn cứ: Cùng chuyện với mục cửa theo cột ở trên; quyết ở đó, không mở trùng.
  file: `ontology/actions.yaml`
  severity: low
  Đề xuất: wont-fix
  Giám sát: đối chiếu sau khi gộp main d14549be (G-2911-6, G-2811-123)

- **Convention: migration numbers reused (015, 020) against /new-migration 'highest number plus one' (r1)**
  Người dùng thấy gì: Hai cặp tệp cập nhật cơ sở dữ liệu dùng chung số thứ tự, thứ tự chạy dựa vào tên. Người dùng không nhận ra gì nếu mọi thứ chạy đúng thứ tự.
  Căn cứ: Không ảnh hưởng người dùng và có tiền lệ trong quyết định cũ; chỉ cần ghi vết ngoại lệ.
  file: `db/migrations/015_vai_danh_tinh_tam_quyen_tao.sql`
  severity: low
  Đề xuất: wont-fix

- **Evidence: CI not green on the reviewed commit (r1)**
  Người dùng thấy gì: Một bước kiểm tra tự động của bản này đang đỏ và vài bước chưa xong, nên chưa thể coi kết quả kiểm thử là đã qua.
  Căn cứ: Đã xử lý: GitHub chạy trên đầu nhánh sau làn ghim, thẻ chỉ trình khi xanh.
  file: `.github/workflows/deploy.yml`
  severity: low
  Đề xuất: wont-fix
  Giám sát: đối chiếu sau khi gộp main d14549be (G-2911-6, G-2811-123)

- **A living area of 0 from a file shows as a kept value in the preview, then is dropped without notice on write (r1)**
  Người dùng thấy gì: Nếu tệp nhập ghi diện tích là 0, bản xem trước báo sẽ giữ giá trị ấy nhưng khi ghi thì bỏ đi âm thầm, tin không có diện tích riêng.
  Căn cứ: Đã sửa ở 2a764050: bản xem trước và bước ghi dùng chung một luật «giá trị có vừa không»; diện tích 0 nay hỏi người ở bản xem trước.
  file: `src/modules/imports/mark.ts`
  severity: low
  Đề xuất: wont-fix
  Giám sát: đối chiếu sau khi gộp main d14549be (G-2911-6, G-2811-123)

- **Shape 3 (presence of a string where the promise is a relation), with shape 1: the markValue sweep greps the source for the token `choice:` instead of checking that the person's choice is passed (r1)**
  Người dùng thấy gì: Một bài kiểm tra chỉ dò xem chữ có mặt trong mã chứ chưa chứng minh lựa chọn của người dùng được truyền đi, nên có thể bỏ sót một lỗi sau này.
  Căn cứ: Không ảnh hưởng người dùng hôm nay; chỉ làm lưới an toàn lỏng hơn tên bài hứa, bổ sung sau không đắt.
  file: `tests/nhap-excel-noi-ghi.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 3 / shape 4: the «Khớp» column of the rebuilt carried blocks compares the new block with itself and can never show «KHÔNG» (r1)**
  Người dùng thấy gì: Bảng bằng chứng của một việc khác báo «khớp» luôn là «có», nên chủ kho có thể tin vào một phép so sánh chưa từng được làm.
  Căn cứ: Chỉ là tài liệu bằng chứng của việc khác, không chạm người dùng cuối; đáng ghi vết nhưng không đáng mở việc.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet/rang/dung-lai-mang-sang.mjs`
  severity: medium
  Đề xuất: wont-fix

- **Shape 3: the E1 surface test claims ⌘K and the place tree are built from the listing's own value, but asserts only that they are non-empty (r1)**
  Người dùng thấy gì: Bài kiểm tra nói rằng ô tìm nhanh và cây địa lý đọc giá trị riêng của sàn, nhưng chỉ kiểm tra là có kết quả, nên nếu chúng đọc nhầm danh mục thì không bị bắt.
  Căn cứ: Hai chỗ này không hiện thuộc tính căn nên rủi ro cho người dùng thấp; chỉ là lưới kiểm tra lỏng.
  file: `tests/tin-rao-gia-tri-rieng.test.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/5 lỗi rơi vào file không bộ đo nào phủ (db/scripts/doc-lai-tep.ts, _acceptance/tin-rao-giu-gia-tri-rieng/card.html) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
