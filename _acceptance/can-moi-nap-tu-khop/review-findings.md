# Review findings: can-moi-nap-tu-khop (round 5)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **pendingByCodes states the "which pending unit does a code find" rule a second time, beside PENDING_BY_CODE**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì khác. Nếu sau này chỉ một trong hai chỗ tìm căn theo mã được sửa, lần nạp có thể giữ nhầm căn và một dòng bị bỏ mà không báo.
  Căn cứ: Chưa có hậu quả nào cho người dùng và không mất hay lộ dữ liệu, chỉ là rủi ro khi có người sửa về sau, nên ghi lại để nhớ là đủ.
  file: `src/modules/company-config/store.ts`
  severity: low
  Đề xuất: known-limits

- **matchLeft drops the units it could not match, so undoing a second open import never matches them**
  Người dùng thấy gì: Khi hai tệp còn nạp dở cùng cần một căn rồi lần lượt bị hoàn tác, một căn viết bằng mã khác vẫn nằm chờ dù không còn gì giữ nó. Nó chỉ khớp khi có người bấm «Khớp với danh mục».
  Căn cứ: Không mất dữ liệu, không tạo tin trùng và người dùng tự gỡ được bằng một lần bấm trong một chuỗi thao tác hiếm; người ký nên biết rằng ghi chú hợp đồng nói hoàn tác thì căn chờ được khớp, mà ca này không được như vậy.
  file: `src/modules/imports/store.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (lone negative, no positive control): the case "the look for the rows still to come" only asserts that few rows are read; its one result check echoes the input**
  Người dùng thấy gì: Người dùng không gặp gì ngay. Nếu bước tìm các dòng sắp ghi bị hỏng hoặc chậm lại về sau, phép thử này có thể vẫn báo đạt và tệp lớn chạy chậm hoặc giữ sai căn mà không ai biết sớm.
  Căn cứ: Chỉ là độ chắc của việc kiểm thử, chưa có lỗi nào người dùng thấy và không đụng dữ liệu, nên ghi là hạn chế đã biết.
  file: `tests/db/can-moi-nap-tu-khop.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims a full class, a cell is missing): E3 in evals.yaml says every door was tried on a unit there both before and since the opening, but the matrix leaves out the "before" cell for a link of its project**
  Người dùng thấy gì: Người dùng không gặp gì ngay. Có một tình huống nối dự án cho căn đã có từ trước khi mở tệp chưa được thử, dù mô tả phép đo nói đã thử đủ.
  Căn cứ: Không có lỗi người dùng nào được chỉ ra và không đụng dữ liệu; điều người ký cần biết là lời mô tả đã thử đủ đang rộng hơn thực tế một ca.
  file: `tests/db/can-moi-nap-tu-khop.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **imports adds four new raw SQL reads on tables owned by catalog and company-config instead of going through their public doors (r4 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy gì khác hôm nay. Về sau, đổi cách hiểu «căn còn chờ» ở một nơi mà quên nơi kia thì màn nạp và kho căn có thể nói khác nhau.
  Căn cứ: Không có hành vi sai, không lộ hay mất dữ liệu, và việc dọn loại nợ này đã được ghi để làm ở một hàng riêng.
  file: `src/modules/imports/store.ts`
  severity: medium
  Đề xuất: known-limits

- **The Hold doc, the one place that defines 'taken' and 'second-offer', is now untrue for assignments and undo (r4)**
  Người dùng thấy gì: Người dùng không thấy gì. Người sửa máy sau này có thể hiểu sai khi nào một căn phải tiếp tục chờ và sửa nhầm.
  Căn cứ: Không đổi hành vi, không đụng dữ liệu, và sửa sau rất rẻ.
  file: `src/modules/company-config/match-hold.ts`
  severity: low
  Đề xuất: known-limits

- **A unit kept waiting by a second open import when the first is undone is not recorded, so undoing the second never matches it (r4 · tệp đã đổi)**
  Người dùng thấy gì: Khi hai lần nạp còn dở lần lượt giữ cùng một căn rồi cả hai được hoàn tác, căn đang chờ không tự khớp. Người dùng phải tự bấm «Khớp với danh mục».
  Căn cứ: Cảnh hiếm, không mất hay lộ dữ liệu, và người dùng tự gỡ được bằng một lần bấm.
  file: `src/modules/imports/store.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng sót phần tử): lưới «mọi câu đỏ của evals.yaml đều có phép phá» lặng lẽ bỏ qua 15 trên 27 câu (r4)**
  Người dùng thấy gì: Người dùng không thấy gì hôm nay. Nếu sau này ai gỡ một phép thử đối chứng, bộ kiểm có thể vẫn báo xanh và một lỗi nạp tệp dễ lọt hơn.
  Căn cứ: Không đụng tới sản phẩm hay dữ liệu, các phép đối chứng hiện vẫn có đủ, chỉ lưới canh chúng còn hở.
  file: `_acceptance/can-moi-nap-tu-khop/rang/hai-chieu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình, không đối chứng dương): ca E3 «undoing an import leaves the unit that waited because of another one, though it had made its own listing on it» không kiểm rằng lần nạp thứ ba đã đăng tin (r4 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy gì. Một ca kiểm về hoàn tác có thể vẫn đạt dù tình huống nó hứa kiểm không hề xảy ra.
  Căn cứ: Không có lỗi sản phẩm nào được chỉ ra, không đụng dữ liệu, và bổ sung sau rất rẻ.
  file: `tests/db/can-moi-nap-tu-khop.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc, không rút từ bên viết): cảnh «sources of the project» của E3 dùng ngữ cảnh mà màn nạp không bao giờ gửi (r4 · tệp đã đổi)**
  Người dùng thấy gì: Trường hợp tệp có cột riêng ghi dự án, cùng một nguồn dự án khác, chưa được kiểm đúng như màn nạp gửi đi. Nếu đường này có lỗi thì người nạp có thể gặp trước khi bộ kiểm phát hiện.
  Căn cứ: Chưa thấy lỗi nào ở sản phẩm, đây chỉ là chỗ chưa đo, và bổ sung ca kiểm sau không tốn nhiều.
  file: `tests/db/can-moi-nap-tu-khop.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình, không đối chứng dương): ca E4 «a match the preview of the undone file made stays» chạy một lần hoàn tác không hề cầm căn đang xét (r3 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng hiện không gặp gì khác: căn đã khớp lúc xem trước vẫn giữ khớp sau khi hoàn tác tệp sau. Có điều bài kiểm tra chưa thật sự thử tình huống này, nên nếu sau này hành vi ấy hỏng thì có thể không ai được báo.
  Căn cứ: Hiện không sai hành vi, không mất hay lộ dữ liệu; chỉ là lưới kiểm tra còn hở một ô, bổ sung sau tốn ít công.
  file: `tests/db/can-moi-nap-tu-khop.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Ontology rule pending-unit-matches-once was not updated for the new match moment (r1 · tệp đã đổi)**
  Người dùng thấy gì: Mô tả nghiệp vụ gốc chưa nói rằng căn do chính lần nạp tạo ra cũng được khớp ngay. Người dùng không thấy gì khác, nhưng người đọc mô tả để làm việc tiếp có thể hiểu sai thời điểm khớp.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu và sửa rất rẻ, nên ghi lại để cập nhật mô tả; người ký nên biết quy ước của kho đòi mô tả này đổi cùng lúc với hành vi.
  file: `ontology/entities/PendingUnit.yaml`
  severity: medium
  Đề xuất: known-limits

- **The two-import undo cases of E4 do not make the comparison that evals.yaml and AC-4 promise (r1 · tệp đã đổi)**
  Người dùng thấy gì: Trường hợp hoàn tác một trong hai lần nạp mới được kiểm một phần: nếu giá, tin hay dòng Bảng hàng còn lại bị sai sau khi hoàn tác thì bài kiểm không phát hiện.
  Căn cứ: Chưa thấy người dùng gặp lỗi thật, nhưng lời hứa «giống hệt khi chỉ có lần nạp còn lại» chưa được chứng minh; bổ sung phép so là việc nhỏ, người ký có thể đảo đề xuất nếu cần bằng chứng đủ.
  file: `tests/db/can-moi-nap-tu-khop.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **The subtype case of E5 has no subtype from a file, contrary to evals.yaml and AC-5 (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chưa kiểm trường hợp một tệp nạp sau ghi loại hình khác với loại hình người đã sửa. Nếu lỗi ghi đè xảy ra ở đó thì sẽ không được phát hiện trước khi phát hành.
  Căn cứ: Chưa có bằng chứng lời người bị ghi đè và bổ sung ca kiểm là rẻ, nên ghi thành hạn chế đã biết.
  file: `tests/db/can-moi-nap-tu-khop.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **E4 does not compare with a company where only the remaining import ran, although AC-4 and evals.yaml pin that (r1 · tệp đã đổi)**
  Người dùng thấy gì: Sau khi hoàn tác một trong hai lần nạp, chưa có gì xác nhận sàn giống hệt như chỉ nạp lần còn lại. Tin, Bảng hàng hay hồ sơ căn sai lệch có thể lọt qua.
  Căn cứ: Chưa thấy lỗi thật với người dùng nhưng một lời hứa về hoàn tác chưa được đo đủ; bổ sung rẻ, người ký có thể đảo đề xuất nếu muốn đo đủ trước khi nhận.
  file: `tests/db/can-moi-nap-tu-khop.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **E5 subtype case never gives the file a subtype, so a later file overwriting the person's subtype is not measured (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chưa kiểm việc tệp nạp sau mang loại hình khác có đè lên loại hình người đã sửa hay không. Nếu có lỗi này, người dùng sẽ thấy lựa chọn của mình bị đổi.
  Căn cứ: Chưa có dấu hiệu lỗi xảy ra và thêm ca kiểm là rẻ, nên ghi hạn chế đã biết.
  file: `tests/db/can-moi-nap-tu-khop.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (assert giá trị điểm trong khi lời hứa là QUAN HỆ): E4 «hai lần nạp» không so với sàn chỉ có lần nạp còn lại (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm hoàn tác khi có hai lần nạp chỉ xem vài thông tin của căn, nên giá sai hoặc tin, dòng Bảng hàng thừa thiếu sau hoàn tác có thể không bị phát hiện.
  Căn cứ: Chưa thấy người dùng gặp lỗi, nhưng phần hứa về hoàn tác chưa được chứng minh trọn; bổ sung là việc nhỏ.
  file: `tests/db/can-moi-nap-tu-khop.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính không đối chứng dương): E8 so rỗng với rỗng ở 3 trên 4 bảng của sàn khác (r1 · tệp đã đổi)**
  Người dùng thấy gì: Việc sàn khác không bị đổi mới được kiểm trên căn đang chờ; sàn kia không có tin hay lần nạp nào nên phần đó chưa được chứng minh.
  Căn cứ: Đây là khoảng trống bằng chứng về cách ly giữa các sàn, chưa thấy lộ hay đổi dữ liệu; bổ sung rẻ và người ký nên cân nhắc đảo đề xuất vì cách ly sàn là điều cốt lõi.
  file: `tests/db/can-moi-nap-tu-khop.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên phủ đủ nhưng thiếu điểm trong ma trận): E5 loại hình không có giá trị của tệp (r1 · tệp đã đổi)**
  Người dùng thấy gì: Trường hợp tệp ghi một loại hình khác với loại hình người đã sửa chưa được thử, dù hồ sơ nói đã thử. Lỗi đè lên lời người ở đó sẽ không bị bắt.
  Căn cứ: Chưa có bằng chứng lỗi xảy ra với người dùng và bổ sung rẻ, nên ghi hạn chế đã biết.
  file: `tests/db/can-moi-nap-tu-khop.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (vi phạm viết tay đúng khuôn bên đọc): chiều đỏ của E8 phá tệp kiểm thử, không phá sản phẩm (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chưa chứng minh được bài kiểm sẽ báo lỗi nếu chính bước khớp của sản phẩm đụng sang dữ liệu sàn khác. Người dùng không thấy khác biệt nào lúc này.
  Căn cứ: Không có lỗi sản phẩm nào được chỉ ra, chỉ là bằng chứng cho phần cách ly giữa các sàn còn yếu, nên ghi lại là đủ.
  file: `_acceptance/can-moi-nap-tu-khop/rang/pha.json`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
