# Quét lớp hình 2 và hình 3 (luật 56, phát hiện t7 và t8 vòng 3)

Hai phát hiện vòng 3 cùng một dạng lỗi của bài đo, không phải của mã:

- **t7 (AC-6, E6)** — hình 2 «đồ thử dựng tay theo đúng hình của bên đọc»: chữ chép cho khách (`customerCopies`,
  `inventorySendInput`) chỉ được đo trên một tin viết tay (`customFields: { ghi_chu: … }`), chưa bao giờ trên tin do lần
  nhập thật ghi rồi `readInventory` đọc lại.
- **t8 (AC-5, E5)** — hình 3 «kiểm có mặt / đếm, trong khi lời hứa là một quan hệ»: E5 hứa «so SQL trước lần nhập và sau
  hoàn tác» và «tin người đã sửa giữ nguyên», bài chỉ so danh sách id và đếm số trường.

Phạm vi quét: mọi bài của NT-C3 — `tests/nhap-tep-tach-o*.test.ts*`, `tests/db/nhap-tep-tach-o.db.test.ts`,
`tests/e2e-db/nhap-tep-tach-o.spec.ts`, `tests/chep-cho-khach-luat-an.test.ts` — đối với lời hứa của `evals.yaml`.
Số dòng là số dòng sau khi sửa ở cây làm việc này.

**Ca DB đã viết nhưng chưa chạy.** Máy đang chấm dãy khác nên không chạy Postgres lúc sửa; các ca mới và các vế mới ở
`tests/db/nhap-tep-tach-o.db.test.ts` chạy ở lượt thử trước chấm theo luật 42 (`rang/chay.sh E5`, `E6`, `E9`). Đã chạy:
`node tools/typecheck_own.mjs` sạch, `npx eslint` hai tệp sạch, `tests/chep-cho-khach-luat-an.test.ts` 34/34 xanh.

## Hình 2 — đồ thử dựng tay theo hình của bên đọc

| file:line | Eval hứa gì | Bài kiểm gì | Xử lý |
| --- | --- | --- | --- |
| `tests/chep-cho-khach-luat-an.test.ts:250-328` (`splitNoteListing`) | E6: chuỗi gieo vào tin «bằng cách Áp thật một tệp thử qua đường nạp», rồi dựng dữ liệu và chữ chép trang khách | `markTable` rồi tự viết `customFields` với mã trường tự chọn, đưa vào `publicUnit`, `publicUnitText`, `customerCopies`, `inventorySendInput` | **Đã sửa.** Đổi tên thành «unit control», chú thích nói phép đo là ca DB. Mã trường lấy từ hằng `NOTE_FIELD_CODE = "ghi_chu"` — mã mà lần nhập tạo từ cột «Ghi chú» trên sàn chưa có trường ấy; ca DB mới ghim đúng mã này (`UNIT_CONTROL_NOTE_CODE`), nên đồ thử đơn vị không lệch khỏi bên ghi mà không ai biết. |
| `tests/db/nhap-tep-tach-o.db.test.ts:1122` (ca mới «the copy text the page hands a customer…») | như trên | — (ca mới) | **Đã thêm.** Áp thật một tệp có giá, pháp lý, hiện trạng «Chủ đang ở», trạng thái «Đang bán» và cột «Ghi chú» qua `/api/v1/imports`; đọc lại bằng `readInventory`; chạy `publicUnit`, `customerCopies`, `inventorySendInput(a.current, rowsOf(a), catalog)` đúng như trang `inventory/page.tsx` gọi. Đối chứng dương: ghi chú nằm nguyên vẹn ở trường lần nhập tạo (`khách đã xem · <gieo>`), tin là tin cửa chép cho qua (Active, Owner, «Sổ hồng»), chữ chép của cửa và của trang **bằng** chữ của luật che cho tin ấy, có «4,65 tỷ». Rồi: chuỗi gieo và chữ ô ghi chú của tệp không có ở dữ liệu khách, chữ của cửa chép, chữ chép của trang, toàn bộ props của bảng gửi. |
| `tests/nhap-tep-tach-o-ghi.test.ts:49-56` (`newField`, `as unknown as ColumnMatch`), dùng ở `:69`, `:75`, `:83` | E11 / AC-2: ghi chú đi đúng trường | `noteHome` được đưa cột trường mới dựng tay theo hình `ColumnMatch` của bên đọc | Chỉ liệt kê. Bài đơn vị cho luật chọn nơi ghi; đường thật (cột tệp thành trường, tên đúng như tệp ghi, giá trị trong tin) đã đo ở DB «a note column headed «%s»…» (`:245`) và «written note (E11)». Muốn sửa: lấy cột từ `markTable(...).columns`. |
| `tests/nhap-tep-tach-o-man.test.tsx:84` (trả lời `/batches` giả `{ created: 1, done: true, learned: [] }`) | E3: «nhận thì ghi trạng thái đề xuất và lý do ngừng» | Màn chỉ được đo tới chỗ gửi `choices` đúng; câu trả lời lô là đồ giả theo hình bên đọc (màn đọc nó) | Chỉ liệt kê. Việc ghi trạng thái đo ở DB «proposals (E9, E10)», đọc lại bằng SQL. Bài màn không hứa ghi, chỉ hứa gửi. |
| `tests/nhap-tep-tach-o-cua.test.ts:6` (`previewImport` giả trả `{ counts: {} }`) | — (cửa: `choices.proposals` tới bản xem trước như đã gửi) | Gián điệp ghi đối số; giá trị trả về không được đo | Không phải hình 2: bài đo cái gửi vào, không đo cái đọc ra. |
| `tests/chep-cho-khach-luat-an.test.ts:75-102` (`canaryListing`) | E1/E2 của dãy 16a, không phải NT-C3 | Tin chim mồi dựng tay | Ngoài phạm vi NT-C3; ghi lại cho đủ. |

Không thấy hình 2 ở `tests/nhap-tep-tach-o.test.ts`, `-de-xuat`, `-tin-hieu`, `-du-lieu-nguoi`, `-quet-lop-khoa-cot`,
`-toc-do` (đều đi qua `markTable` thật trên hàng tệp), `tests/e2e-db/nhap-tep-tach-o.spec.ts` (tệp thật, máy chủ thật) và
các ca DB khác (đều qua cửa thật, đọc lại bằng SQL).

## Hình 3 — kiểm có mặt, trong khi lời hứa là quan hệ

| file:line | Eval hứa gì | Bài kiểm gì | Xử lý |
| --- | --- | --- | --- |
| `tests/db/nhap-tep-tach-o.db.test.ts:1002` «undo (E5)» | «so SQL trước lần nhập và sau hoàn tác: không còn dòng nào của lần nhập»; «tin người đã sửa trước hoàn tác giữ nguyên»; hoàn tác ở A để nguyên dòng của B | `left.map(id)` = `[edited]`, số trường sống bằng trước, tin B bằng trước | **Đã sửa** (giữ mọi assert cũ, thêm quan hệ). Tin được sửa chọn chủ đích: dòng 32 của tệp, có đề xuất bán đã nhận và ghi chú tách — điều kiện trước kiểm nó mang `Withdrawn`, `sold_elsewhere`, ghi chú đúng đáp án. Chụp ngay trước hoàn tác cả hàng `listings` (`to_jsonb`: giá, trạng thái, lý do, pháp lý, `custom_fields` có ghi chú, `version`…) cùng mọi dòng của `listing_units`, `listing_pending_units`, `listing_owners`, `listing_events` của tin ấy; sau hoàn tác `toEqual`. Sàn A: chụp trước lần nhập tập id tin, tập trường sống (mã và tên), tập id tin ở ba bảng nối; sau hoàn tác phải bằng trước lần nhập cộng đúng tin đã sửa và các dòng nối của nó. Sàn B: tập id tin, trường, bảng nối và dòng `import_runs` của B bằng trước hoàn tác của A. (`listing_events` của sàn không so cả sàn: bảng chỉ thêm, theo `030_lich_su_tin_rao.sql`.) |
| `tests/db/nhap-tep-tach-o.db.test.ts:1096` «customer page (E6)», đối chứng dương | Đối chứng dương: chuỗi đã tới tin của sàn A | `JSON.stringify(customFields)` `toContain(gieo)` | **Đã sửa** (giữ assert cũ): thêm giá trị đúng ở trường lần nhập tạo bằng `khách đã xem · <gieo>`. |
| `tests/db/nhap-tep-tach-o.db.test.ts:766`, `:793`, `:840` (`aliases` đếm `company_value_aliases`) | E10: «số dòng của bảng từ điển … trước và sau bằng nhau»; AC-4: nhận hay bỏ không thêm dòng nào vào từ điển | So số đếm | **Đã sửa** (giữ assert đếm): thêm `aliasRows` — các dòng từ điển (`to_jsonb`) trước và sau `toEqual`, vì một dòng bị thay bằng dòng khác vẫn giữ số đếm. |
| `tests/db/nhap-tep-tach-o.db.test.ts:655` «a file with no cell of several meanings reads as before» | E8: «sach.csv và dang-that.xlsx đọc ra giống bản chụp lấy bằng cùng bài trên mã ở gốc nhánh» | Bài chỉ kiểm không ô nào tách; so với gốc nhánh nằm ngoài bài (in dòng `E8 …` để bàn chấm diff) | Chỉ liệt kê (nằm trong describe E8 mà lượt này không đụng). Muốn sửa: chụp bản đọc trên gốc nhánh thành tệp trong `tests/fixtures/` rồi `toEqual` — cần Postgres để tạo bản chụp. |
| `tests/nhap-tep-tach-o-man.test.tsx:130`, `:289`, `:314`, `:332`, `:391`, `:403` (`length > 0/1`) | — | Chờ có lô / có bản xem trước kế tiếp, rồi mới so nội dung bằng `toEqual` | Không phải hình 3: điều kiện chờ; nội dung so bằng quan hệ ở các dòng sau. |
| `tests/nhap-tep-tach-o-ghi.test.ts:386`, `:410`; `-quet-lop-khoa-cot.test.ts:127`; `-toc-do.test.ts:154-170` (`toBeGreaterThan`) | — | Đối chứng rằng đồ thử có đủ ca | Không phải hình 3: kiểm đồ thử, không kiểm lời hứa. |

Đã đối chiếu và thấy là quan hệ, không cần sửa: E1/E2 (`tests/nhap-tep-tach-o.test.ts`, so từng ô với đáp án và bộ đếm
ký tự), E3/E4 (`-man.test.tsx`, `toEqual` trên câu trả lời đi trong `choices` và trên phần của từng nhóm so với đáp án),
E7 (`nhap-tep-tach-o.spec.ts:172` nhóm so đáp án, `:179` số dòng đề xuất từ đáp án), E8 ca đầu (`:205`, số ô đúng bằng
tổng, ghi chú từng tin `toEqual` đáp án), E9 (`statusByRow` `toEqual` từng dòng), E11 (`toEqual` đáp án, trường và giá trị
của lần 1 `toEqual` trước).
