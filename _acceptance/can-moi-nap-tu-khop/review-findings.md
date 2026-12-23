# Review findings: can-moi-nap-tu-khop (round 1)

## Trong hợp đồng

- **Two spellings of one catalog unit in one file: which one is matched is random, not the first in the file** — `src/modules/imports/store.ts:934` · medium · AC: AC-3
  AC-3 says that for two spellings of one catalog unit in one file, the later unit keeps waiting ("căn đến sau vẫn chờ"; evals E3: "the later unit waits with its project"). placeUnits passes `made` in file order to setUnitProject, but matchPendingIn re-reads the units through waitingUnits (src/modules/company-config/store.ts:728) with `order by created_at, id`. Every unit made in a batch is inserted in the same transaction. `created_at` is `default now()` (migration 010), so all of them tie, and `id` is `gen_random_uuid()`. heldBack then gives the catalog unit to the first in that order, which is a random one. For a file with rows LK09-01 then GOC-1, about half the runs match GOC-1 and leave the earlier LK09-01 waiting, so the same file gives different results from run to run. The E3 case (tests/db/can-moi-nap-tu-khop.db.test.ts, 'two spellings of one catalog unit in one file') only checks that exactly one unit is matched, so it stays green either way.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Ontology rule pending-unit-matches-once was not updated for the new match moment**
  Người dùng thấy gì: Mô tả nghiệp vụ gốc chưa nói rằng căn do chính lần nạp tạo ra cũng được khớp ngay. Người dùng không thấy gì khác, nhưng người đọc mô tả để làm việc tiếp có thể hiểu sai thời điểm khớp.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu và sửa rất rẻ, nên ghi lại để cập nhật mô tả; người ký nên biết quy ước của kho đòi mô tả này đổi cùng lúc với hành vi.
  file: `ontology/entities/PendingUnit.yaml`
  severity: medium
  Đề xuất: known-limits

- **The two-import undo cases of E4 do not make the comparison that evals.yaml and AC-4 promise**
  Người dùng thấy gì: Trường hợp hoàn tác một trong hai lần nạp mới được kiểm một phần: nếu giá, tin hay dòng Bảng hàng còn lại bị sai sau khi hoàn tác thì bài kiểm không phát hiện.
  Căn cứ: Chưa thấy người dùng gặp lỗi thật, nhưng lời hứa «giống hệt khi chỉ có lần nạp còn lại» chưa được chứng minh; bổ sung phép so là việc nhỏ, người ký có thể đảo đề xuất nếu cần bằng chứng đủ.
  file: `tests/db/can-moi-nap-tu-khop.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **The subtype case of E5 has no subtype from a file, contrary to evals.yaml and AC-5**
  Người dùng thấy gì: Chưa kiểm trường hợp một tệp nạp sau ghi loại hình khác với loại hình người đã sửa. Nếu lỗi ghi đè xảy ra ở đó thì sẽ không được phát hiện trước khi phát hành.
  Căn cứ: Chưa có bằng chứng lời người bị ghi đè và bổ sung ca kiểm là rẻ, nên ghi thành hạn chế đã biết.
  file: `tests/db/can-moi-nap-tu-khop.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **E4 does not compare with a company where only the remaining import ran, although AC-4 and evals.yaml pin that**
  Người dùng thấy gì: Sau khi hoàn tác một trong hai lần nạp, chưa có gì xác nhận sàn giống hệt như chỉ nạp lần còn lại. Tin, Bảng hàng hay hồ sơ căn sai lệch có thể lọt qua.
  Căn cứ: Chưa thấy lỗi thật với người dùng nhưng một lời hứa về hoàn tác chưa được đo đủ; bổ sung rẻ, người ký có thể đảo đề xuất nếu muốn đo đủ trước khi nhận.
  file: `tests/db/can-moi-nap-tu-khop.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **E5 subtype case never gives the file a subtype, so a later file overwriting the person's subtype is not measured**
  Người dùng thấy gì: Chưa kiểm việc tệp nạp sau mang loại hình khác có đè lên loại hình người đã sửa hay không. Nếu có lỗi này, người dùng sẽ thấy lựa chọn của mình bị đổi.
  Căn cứ: Chưa có dấu hiệu lỗi xảy ra và thêm ca kiểm là rẻ, nên ghi hạn chế đã biết.
  file: `tests/db/can-moi-nap-tu-khop.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (assert giá trị điểm trong khi lời hứa là QUAN HỆ): E4 «hai lần nạp» không so với sàn chỉ có lần nạp còn lại**
  Người dùng thấy gì: Bài kiểm hoàn tác khi có hai lần nạp chỉ xem vài thông tin của căn, nên giá sai hoặc tin, dòng Bảng hàng thừa thiếu sau hoàn tác có thể không bị phát hiện.
  Căn cứ: Chưa thấy người dùng gặp lỗi, nhưng phần hứa về hoàn tác chưa được chứng minh trọn; bổ sung là việc nhỏ.
  file: `tests/db/can-moi-nap-tu-khop.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính không đối chứng dương): E8 so rỗng với rỗng ở 3 trên 4 bảng của sàn khác**
  Người dùng thấy gì: Việc sàn khác không bị đổi mới được kiểm trên căn đang chờ; sàn kia không có tin hay lần nạp nào nên phần đó chưa được chứng minh.
  Căn cứ: Đây là khoảng trống bằng chứng về cách ly giữa các sàn, chưa thấy lộ hay đổi dữ liệu; bổ sung rẻ và người ký nên cân nhắc đảo đề xuất vì cách ly sàn là điều cốt lõi.
  file: `tests/db/can-moi-nap-tu-khop.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên phủ đủ nhưng thiếu điểm trong ma trận): E5 loại hình không có giá trị của tệp**
  Người dùng thấy gì: Trường hợp tệp ghi một loại hình khác với loại hình người đã sửa chưa được thử, dù hồ sơ nói đã thử. Lỗi đè lên lời người ở đó sẽ không bị bắt.
  Căn cứ: Chưa có bằng chứng lỗi xảy ra với người dùng và bổ sung rẻ, nên ghi hạn chế đã biết.
  file: `tests/db/can-moi-nap-tu-khop.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (vi phạm viết tay đúng khuôn bên đọc): chiều đỏ của E8 phá tệp kiểm thử, không phá sản phẩm**
  Người dùng thấy gì: Chưa chứng minh được bài kiểm sẽ báo lỗi nếu chính bước khớp của sản phẩm đụng sang dữ liệu sàn khác. Người dùng không thấy khác biệt nào lúc này.
  Căn cứ: Không có lỗi sản phẩm nào được chỉ ra, chỉ là bằng chứng cho phần cách ly giữa các sàn còn yếu, nên ghi lại là đủ.
  file: `_acceptance/can-moi-nap-tu-khop/rang/pha.json`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
