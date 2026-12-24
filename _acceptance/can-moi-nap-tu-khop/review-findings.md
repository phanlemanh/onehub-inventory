# Review findings: can-moi-nap-tu-khop (round 2)

## Trong hợp đồng

- **"The earlier row gets it" does not hold across the groups placeUnits makes or across units of different ages, yet the ontology rule and the wiki now state it without limits** — `src/modules/imports/store.ts:928` · medium · AC: AC-3
  The fix orders candidates by file row only inside one setUnitProject call, and only among units with the same created_at. The new text of rule pending-unit-matches-once (ontology/entities/PendingUnit.yaml: "Of two units one file makes, or gives a project, that find one catalog unit, the earlier row gets it"), the matching sentence in wiki/entities/pending-unit.md, and the comment at this line ("matched in the order of the file") all promise it for the whole file. AC-3 says the same ("căn đến sau vẫn chờ"). Found by reading the code; not run against the database.  Three paths in the same code let the later row win: 1. Mixed pair. Row 1 is a new code (GOC-1, a unit the file makes). Row 2 is another spelling (LK09-01) that already waits without a project. For each group, placeUnits calls setUnitProject for `without` first and for `made` second. Row 2 is therefore matched and becomes the open offer, and heldBack then keeps row 1 waiting. 2. Two units that already waited without a project but came from different imports or batches. waitingUnits (src/modules/company-config/store.ts:733) sorts by `created_at` before `array_position`, so the older unit wins even when its row is later in the file. 3. Two rows with a different `place` (phân khu, or File versus Supplemented source). They fall into different groups by JSON.stringify(place), and groups run in order of first appearance. With rows 1(A), 2(B), 3(A), row 3 is matched before row 2.  E3 covers none of these. Its pairs are all made or all waiting, all share one place, and the waiting pairs were created by a file with the same row order. Decision 27 in decisions.jsonl leaves out only units that already had a project, so these cases are not recorded as a known limit. The repo treats ontology/ as the source of truth for business rules, so either the code should order across groups and kinds, or the ontology, wiki and comment should state the real limit.
- **A later row still wins the catalog unit when the earlier row makes its unit and the later row is a unit already waiting without a project** — `src/modules/imports/store.ts:930` · medium · AC: AC-3
  The fix for AC-3 orders units only inside each list. For each place group, placeUnits first matches `without` (units that waited with no project, lines 928-932) and only then `made` (units this import made, lines 933-937). When row 1 makes a new unit and row 2 names a unit that already waited without a project, and both codes find one catalog unit, row 2 always gets it and row 1 stays waiting. This contradicts AC-3 as this round measures it ('the earlier row is the matched one'), and the new wiki text ('Hai dong cua mot tep cung chi mot can danh muc thi dong dung truoc duoc khop').  Reproduced through the real doors on a throwaway copy and its own Postgres: LK09-01 and GOC-1 are two codes of one catalog unit. A first file with no project makes GOC-1 wait, and its listing is then closed. A second file for mau-song has rows [LK09-01, GOC-1]. Result: GOC-1 (row 2) is matched, LK09-01 (row 1) has upi null.  E3 misses this because its two variants are 'both made' and 'both waiting', never mixed. By reading only (not run): the same inversion can happen across place groups. The groups are keyed by JSON.stringify(place), which includes the phan khu and the sources, and are processed whole in order of first appearance. With rows [A: other code, B: spelling 1, A: spelling 2], row 3 is matched before row 2. A fix needs one match pass over all placed units in row order, after their projects are written. Neither case is among the limits recorded in decisions.jsonl d-26 and d-27.
- **Two waiting units that came from different earlier imports are matched by age, not by row order, against the rule added to the ontology** — `src/modules/company-config/store.ts:733` · medium · AC: AC-3
  waitingUnits sorts by `created_at` first and uses the row order (`array_position` of ids) only as a tie-break. That is enough when both units were written in one transaction. When a file gives a project to two waiting units written by different earlier imports or batches, the older unit wins wherever it stands in the file. The rule added in this same change says otherwise, without condition: 'Of two units one file makes, or gives a project, that find one catalog unit, the earlier row gets it' (ontology/entities/PendingUnit.yaml).  Reproduced through the real doors on a throwaway copy: one file with no project makes GOC-1 wait, a second one makes LK09-01 wait, and both listings are closed. A third file for mau-song has rows [LK09-01, GOC-1], two codes of one catalog unit. Result: GOC-1 (row 2) is matched and LK09-01 (row 1) keeps waiting.  E3's 'units that waited without a project' variant loads the waiting units with the same row order as the later file, so created_at and row order never disagree, and it stays green. Either the import pass must sort by the given ids before created_at, or the ontology and wiki must state the age rule.
- **Hình dạng 5 (tuyên phủ LỚP nhưng chỉ có điểm-case): E3 «dòng đứng trước được khớp» chỉ đo khi thứ tự căn sinh ra trùng thứ tự trong tệp** — `tests/db/can-moi-nap-tu-khop.db.test.ts:475` · medium · AC: AC-3
  Lời hứa là cả lớp. `ontology/entities/PendingUnit.yaml` (đổi trong vòng này) viết «Of two units one file makes, or gives a project, that find one catalog unit, the earlier row gets it». E3 trong `evals.yaml` ghi «the earlier row is the matched one in all 36», và AC-3 ghi «căn đến sau vẫn chờ».  Ca «units that waited without a project» (dòng 475-481) nạp cùng một mảng `rows` hai lần: `o.load(sheetOf(rows, null))` rồi `o.load(sheetOf(rows))`. Vì vậy thứ tự `created_at` của căn chờ luôn trùng thứ tự dòng của tệp thứ hai. 30 cặp trong một lượt có cùng `created_at`. 6 cặp vắt hai lượt có `created_at` tăng đúng chiều tệp. Assert ở dòng 490-492 (`matched[0] !== first`) do đó không phân biệt được «theo dòng của tệp» với «theo căn cũ trước».  Mã sản phẩm lại xếp theo căn cũ trước: `waitingUnits` (`src/modules/company-config/store.ts`) dùng `order by created_at, array_position(ids), id`, nên thứ tự dòng chỉ phá hoà khi cùng giờ tạo.  Hai ô của ma trận không có ca nào: (a) Hai căn chờ chưa có dự án sinh ở hai lượt hay hai lần nạp khác nhau, và tệp sau liệt kê ngược thứ tự ấy. Theo mã, căn cũ hơn được khớp dù đứng sau trong tệp. (b) Một dòng tạo căn mới đứng trước một dòng mang mã đang chờ chưa có dự án, cùng chỉ một căn danh mục. `placeUnits` (`src/modules/imports/store.ts`) gọi `setUnitProject` cho `without` trước rồi mới tới `made`, nên dòng đứng sau được khớp.  Cả hai ô đều trái câu ontology mà E3 vẫn xanh 36/36. Các chiều đỏ của E3 trong `rang/pha.json` chỉ phá thứ tự giữa các căn cùng giờ tạo, nên cũng không lộ chỗ này. Quyết định d-26 và d-27 chỉ để ngoài ngả bấm nút và ngả căn đã có dự án, không nhắc hai ô này.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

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
