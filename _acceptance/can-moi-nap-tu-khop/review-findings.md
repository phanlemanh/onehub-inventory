# Review findings: can-moi-nap-tu-khop (round 3)

## Trong hợp đồng

- **Matching a made unit in one batch makes a later batch drop a row the preview promised to create** — `src/modules/imports/store.ts:937` · medium · AC: AC-3
  placeUnits now matches the units a batch made (`setUnitProject(c, made, ...)`), so their catalog unit goes on offer before the next batch of 200 rows is written. Each batch marks its rows again through previewImport. If a later row names a waiting unit that was ALREADY matched to that same catalog unit and whose old listing is closed, that row resolved to `unitKey` and `create` at preview. Now `ctx.listed` holds the unit, so its fate becomes `listed` (src/modules/imports/table.ts:581). writeBatch then skips it with `if (outcome.fate !== "create" ...) continue`. No listing is created, and the batch still answers 200 / done.  Reproduced through the real doors on a throwaway copy of HEAD with its own Postgres (since removed): 1. The catalog has LK09-01, with a second original code GOC-1. 2. Import [LK09-01]: it is matched. Close its listing. 3. Import a 201-row file for the same project: [GOC-1, 199 filler codes, LK09-01].  Result on HEAD: the preview promises createCount 201. The batches answer 200 with created 200, then 200 with created 0. The run is `done` with created_count 200. LK09-01 gets no listing; only its price cell is kept, with why `already-listed`. GOC-1, the newer unit, takes the catalog unit.  Control: the same tree with only the new match of made units switched off (the `no-match` break of pha.json) creates all 201. LK09-01 gets its listing on the catalog unit and GOC-1 waits. So this is a regression of this change, not older behaviour.  It also departs from what AC-3 and the updated ontology and wiki say: the losing unit should keep waiting with its project and its own listing. Here the row is left out of the import, and the unit the company had first loses. Within one batch it does not happen, because all listings are written before placeUnits runs. E3's two-batch cases miss it because their later unit is always unmatched (waiting) when the file is opened, so its row still gets a listing. Decision d-29 covers which unit wins across batches, not a promised row that is not created.  Possible fixes: match made units only after the last batch, or do not match a made unit to a catalog unit that a later row of the open import already resolves to.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 4 (âm tính một mình, không đối chứng dương): ca E4 «a match the preview of the undone file made stays» chạy một lần hoàn tác không hề cầm căn đang xét**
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
