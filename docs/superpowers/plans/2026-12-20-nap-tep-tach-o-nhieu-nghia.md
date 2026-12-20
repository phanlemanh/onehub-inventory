# NT-C3 · nap-tep-tach-o-nhieu-nghia — kế hoạch thi công (nháp S2)

> Nháp ngoài hồ sơ, dãy C soạn 20/12 trong lúc DT-3 chờ DT-2. Đọc trên nhánh NT-C2
> `origin/claude/nt-c2-gia-tri-theo-nhom` @ `7e7f79e61` (#362, đang chấm vòng 3) và `origin/main` @ `260847a7c` (NT-K2 #375
> đã gộp). Khi hàng mở (S0 qua kit, sau khi NT-C2 gộp), tệp này chép vào
> `docs/superpowers/plans/<ngày>-nap-tep-tach-o-nhieu-nghia.md` trên nhánh của hàng. Hạng T3: Cổng 1.5 duyệt kế hoạch này
> trước S3 (thẻ: `the-cong-1-5-nhap.md` cùng thư mục). Tên hàm của NT-C2 dưới đây là tên ở `7e7f79e61`; NT-C2 đổi gì ở
> vòng 3 thì chốt lại lúc mở hàng.

**Goal:** Ở bản xem trước của Nạp tệp, một ô viết lẫn nhiều nghĩa («Sổ hồng, chủ k nghe máy, đã bán») được tách: phần đọc
ra vào trường chuẩn, phần còn lại vào trường riêng chữ «Ghi chú» của sàn, «đã bán» thành một đề xuất «Ngừng hẳn · Chủ bán
nơi khác» mà Đầu chủ nhận hay bỏ theo nhóm. Không chữ nào mất, không trạng thái nào đổi khi người chưa nhận.

**Architecture:** Tách là một bước **trước** khoá nhóm của NT-C2, trong cùng cửa đọc ô (`markValue` qua `markTable`), nên
bản xem trước, mỗi lô ghi và ô của trường riêng mới đọc ô theo một luật. Một ô tách được vẫn cho **một** `CellMark` (giá
trị của cột, đọc từ phần đọc ra) và thêm phần `split` (phần ghi chú, tín hiệu). `MarkedTable` có thêm hai cột theo dòng:
ghi chú của dòng (gộp các ô tách của dòng theo thứ tự cột) và đề xuất trạng thái của dòng. Câu đề xuất đi chung danh sách
`questions`, câu trả lời đi trong `choices` như câu trả lời giá trị của NT-C2, nên `tableHash` và lần Áp đọc đúng câu ấy.
Ghi chỉ ở `writeBatch`: ghi chú vào trường riêng «Ghi chú» (sàn đã có thì ghi từng lô; chưa có thì lần nhập tạo ở lô
cuối, như một cột thành trường riêng mới), trạng thái chỉ khi người đã nhận. Hoàn tác không đổi luật: trường do lần nhập
tạo bị gỡ như hôm nay (`retireLearned`).

**Tech Stack:** TypeScript, Next.js 16, Postgres (không migration), Vitest, Playwright.

**Spec:** `nhap-ntc3/_acceptance/nap-tep-tach-o-nhieu-nghia/contract.md` (Cổng Phạm vi «Duyệt cả hai», 19/12 00:00Z,
h-163; Hỏi-1 b, Hỏi-2, Hỏi-3, Hỏi-4 như câu điền sẵn) và thiết kế
`nhap-ntc3/docs/superpowers/specs/2026-12-18-nap-tep-tach-o-nhieu-nghia-design.md`.

## Global Constraints

- Không migration, không đổi ontology thực thể (Hỏi-1 b). Một nhãn mới ở `ontology/labels.yaml` cho tên trường «Ghi chú»
  (luật kho: không nhãn viết cứng trong `src/`), `make gen` sinh lại `src/generated/labels.ts`. Nhãn ≤ 17 ký tự, chạy bài
  ngôn ngữ.
- Luật trạng thái của hàng 4 giữ nguyên: lần nhập chỉ đặt `Incomplete`, `Active`, `Hold`, `Withdrawn`
  (`STATUS_NEXT.Incomplete`). Xem «Chỗ trái nhau» bên dưới về «đã cọc».
- Luật dữ liệu người của NT-C và NT-C2 giữ nguyên: ô mà `redactCell` đổi chữ (`holdsPersonalData` của `table.ts`) không
  tách, giữ câu của ô như hôm nay; ô có lý do hỏi của NT-C (`isAskedReason`) cũng không tách.
- Không tách theo «+» và theo «-» dính chữ; khoá nhóm `groupKey` không đổi (NT-C2 giữ).
- Đề xuất trạng thái không vào từ điển của sàn (`learnAtEnd` không đọc nó).
- Chỉ sửa `writeBatch` trong `store.ts` (và một nhánh nhỏ của `learnAtEnd` để tạo trường «Ghi chú» khi sàn chưa có);
  `undoImport` không đổi.
- Chữ trên màn ở `ui/copy.ts` và `labels.yaml`; soát bằng `design:ux-copy`; màn khai danh sách tự chọn
  (`design/waiting/chosen-nhap-tep-<n>.json`) với một lựa chọn có căn cứ `decision:plug-content`.

## Chỗ trái nhau phải hỏi (Cổng 1.5)

**«Đã cọc» → «Đang giao dịch» không ghi được ở lần nhập.** Câu trả lời đã duyệt của Hỏi-2 cho «đã cọc» thành đề xuất
«Đang giao dịch» (`Pending`). Mã hàng 4 (`src/modules/listings/edit-rules.ts:97`) chỉ cho tin mới đi từ `Incomplete` sang
`Active`, `Hold`, `Withdrawn`; `importableStatus("Pending")` là sai, và cột trạng thái của tệp ghi «Đang giao dịch» hôm nay
đã bị hỏi `status-not-reachable`. Một đề xuất «Đang giao dịch» nhận rồi cũng không ghi được. Máy khuyên: «đã cọc» không
thành đề xuất; phần ấy vào ghi chú nguyên chữ và bản xem trước đếm số ô có nó («N ô có “đã cọc”: vào ghi chú, trạng thái
không đổi»). Lối khác: mở `Incomplete → Pending` riêng cho lần nhập (đổi `STATUS_NEXT` của hàng 4 trong
`src/modules/listings`, ngoài vùng; tin mới bỏ qua `Active`; không kịp mốc). Thẻ hỏi chủ kho, vì đây là đổi một câu trả lời đã duyệt.

## Review Focus

1. Thứ tự: tách chạy trước `groupKey`; «Sổ hồng - đã bán» không được gộp thành một nhóm «so hong da ban».
2. Không chữ mất: mỗi ký tự không phải dấu phân cách của ô ở đúng một nơi — giá trị cột, ghi chú, hay tín hiệu — theo thứ
   tự (bộ đếm độc lập, không gọi hàm tách).
3. Dữ liệu người: ô có số điện thoại hay tên không tách, không có phần nào của nó vào ghi chú của tin.
4. Lô và cả tệp đọc như nhau: một ô ở lô 3 tách giống ở bản xem trước; trường «Ghi chú» mới nhận giá trị của mọi lô ở lô
   cuối, một câu lệnh, không vòng truy vấn theo ô (bài học NT-B E7).
5. Trạng thái: chưa nhận → tin ghi như khi không có tín hiệu; nhận → `Withdrawn` + `sold_elsewhere`; cột trạng thái của
   cùng dòng nói ngược → hiện cả hai, không tự chọn.

---

### Task 1: Tệp thử và đáp án viết tay

**Files:** `tests/fixtures/nhap-excel/o-nhieu-nghia/o-nhieu-nghia.xlsx`, `dap-an.json` (viết tay), `NGUON.md`, `tao.ts`
(theo mẫu `gia-tri-nhom/` của NT-C2).

Cột: «Pháp lý» lẫn tình trạng liên lạc và bán («Sổ hồng, chủ k nghe máy, đã bán»), «Tình trạng căn» (hoàn thiện lẫn «Đã
bán», thành trường riêng chọn một), «Loại căn» (tập đóng, «Căn hộ / view sông»), «Ghi chú» (có sẵn), «Trạng thái» (có dòng
«Đang bán» ngược với «đã bán» trong ô). Đối chứng không tách: «2+1 PN», «Sổ-hồng», «> 2 tỷ», ô có `0900 000 0xx`, ô chỉ một
phần lạ. Chỉ `[Tên]`, `0900 000 0xx`.

- [ ] Viết `dap-an.json` bằng tay trước khi có mã: mỗi ô của cột lẫn nghĩa → giá trị cột, phần ghi chú, tín hiệu.
- [ ] Bài đỏ E8 (db, ca `split thresholds`): trên mã NT-C2 in «tách đúng 0/N», đỏ.
- [ ] Commit `test: a real-shaped file of cells that mean several things, and its hand answers`.

### Task 2: Hàm tách thuần

**Files:** `src/modules/imports/split-cell.ts` (mới), `tests/nhap-tep-tach-o.test.ts` (mới).

**Produces:**

- `splitCell(raw: string): SplitPart[]` — `{ text, start, end }` theo dấu «,» «;» «/» «-» có cách hai bên, xuống dòng,
  chữ «và» đứng riêng; không «+», không «-» dính chữ; phần rỗng bỏ.
- `saleSignalOf(part: string): "sold" | "deposit" | null` theo `fold`: «đã bán», «bán rồi», «đã bán T…», «sold» → `sold`;
  «đã cọc», «cọc rồi» → `deposit` (dùng theo câu trả lời Cổng 1.5).

- [ ] Bài đỏ E1 phần hàm: ma trận dấu × vị trí × đối chứng không tách; chiều đỏ 'split on +', 'split inside Sổ-hồng'.
- [ ] Bài đỏ E2: bộ đếm ký tự độc lập (đếm theo chữ gốc, không gọi `splitCell`) cho mọi ô của ma trận và của tệp thử;
      chiều đỏ 'a character lost' và 'a character in two places'.
- [ ] Viết `split-cell.ts`; bài xanh.
- [ ] Commit `feat(imports): split a cell that means several things, losing no character`.

### Task 3: Đọc từng phần trong cửa đọc ô

**Files:** `src/modules/imports/mark.ts` (`markValue`: phần `split`; `CellMark.split?`), `src/modules/imports/table.ts`
(`markTable`: `notes` và `proposals` theo dòng; `keptCellsOf` thêm hai lý do), `src/modules/imports/column-facts.ts`
(khoá nhóm của các ô trọn vẹn của cột chữ tự do, ghim theo cột như `spellingOf`).

Luật đọc (Hỏi-4):

- Cột tập đóng (`VALUE_CONCEPTS`, hướng, chọn một của sàn): mỗi phần qua `closedValue`; ô tách khi có **đúng một** phần đọc
  ra và ít nhất một phần không đọc ra hay một tín hiệu. Hai phần đọc ra → không tách, câu giá trị của NT-C2 như hôm nay.
- Cột chữ tự do Pháp lý, Tài chính: một phần đọc ra khi `groupKey` của nó bằng khoá của một ô trọn vẹn khác của cột hay
  một cách viết sàn đã nhớ; rồi đi tiếp luật `group-spelling` của NT-C2.
- Cột thành trường riêng (có sẵn hay mới): chỉ rút tín hiệu; phần còn lại là giá trị của trường như hôm nay.
- Không tách: ô trống, ô một phần, ô `holdsPersonalData`, ô có lý do hỏi của NT-C, cột bỏ, cột mã căn.
- Ghi chú của dòng: các phần không đọc ra của mọi ô tách, theo thứ tự cột, nối bằng «, ». Dài quá `TEXT_VALUE_LIMIT`
  (500) → ô không tách, hỏi `note-too-long`; sàn đủ 20 trường riêng mà chưa có «Ghi chú» → ô không tách, giữ chữ gốc lý do
  `note-no-field`.

- [ ] Bài đỏ E1 phần bảng: `markTable` thật, ma trận loại cột × phần × tín hiệu; chiều đỏ 'grouped before splitting',
      'a doubt cell was split', 'a phone reached the note'.
- [ ] Bài đỏ: lô 3 của tệp 1 500 dòng tách giống bản xem trước (cùng `columns` ghim).
- [ ] Viết; bài xanh; bài cũ `tests/nhap-tep-gia-tri-nhom.test.ts`, `tests/nhap-excel-gia-tri.test.ts` xanh không sửa.
- [ ] Commit `feat(imports): a split cell gives its column one value, a note and a signal`.

### Task 4: Câu đề xuất theo nhóm

**Files:** `src/modules/imports/table.ts` (`questionsOf`: câu `status-proposal`), `src/modules/imports/mark.ts`
(`Choices.proposals`), `src/modules/imports/imports-http.ts` (lược đồ `choices` nhận `proposals`, vẫn `strict`).

**Produces:** `{ kind: "status-proposal"; signal: "sold"; rows: number[]; cells: number; against: number[] }` — một câu
cho mọi dòng cùng tín hiệu, `against` là các dòng mà cột trạng thái nói khác; `choices.proposals.sold: boolean`.

- [ ] Bài đỏ E3/E4 phần luật: chưa trả lời → không dòng nào đổi trạng thái; nhận → `Withdrawn` + `sold_elsewhere` ở mọi
      dòng của nhóm, cột trạng thái ngược vẫn hiện câu riêng; bỏ → như chưa trả lời; câu trả lời không vào
      `learned`; chiều đỏ 'status changed before anyone said yes', 'a proposal reached the dictionary'.
- [ ] Viết; bài xanh.
- [ ] Commit `feat(imports): one question for every row that says the unit is sold`.

### Task 5: Ghi ghi chú và trạng thái đã nhận

**Files:** `src/modules/imports/store.ts` (`writeBatch`; nhánh tạo trường «Ghi chú» ở `learnAtEnd`),
`src/modules/imports/ui/import-wizard.tsx` (gửi ô của cột tách trong `allNewFieldCells` khi trường «Ghi chú» là mới),
`ontology/labels.yaml` (nhãn tên trường), `src/generated/labels.ts`, `tests/db/nhap-tep-tach-o.db.test.ts` (mới).

- Sàn đã có trường riêng chữ tên «Ghi chú» (so bằng `groupKey`): mỗi lô ghi `customFields[code]`; dòng có sẵn ô «Ghi chú»
  vào cùng trường thì nối ô ấy và ghi chú tách bằng « · », ô gốc đứng trước.
- Sàn chưa có: lần nhập tạo trường ở lô cuối như cột thành trường mới; giá trị cả tệp đọc lại từ `allNewFieldCells`, một
  câu `update … from unnest` như NT-B.

- [ ] Bài đỏ E5 (db, qua `/api/v1/imports`, vai không sở hữu bảng, hai sàn): Áp rồi hoàn tác → SQL so với trước lần nhập
      không còn tin, trường «Ghi chú» do lần nhập tạo đã gỡ, tin người đã sửa giữ nguyên; chiều đỏ 'note field left after
      undo'.
- [ ] Bài đỏ E8 (db): tệp thử Áp thật, mọi ô của cột lẫn nghĩa đúng đáp án, 0 ký tự mất; `sach.csv`, `dang-that.xlsx`
      đọc ra giống bản chụp trước khi sửa (0 ô khác).
- [ ] Viết; bài xanh; `tests/db/nhap-excel.db.test.ts`, `tests/db/nhap-tep-gia-tri-nhom.db.test.ts` xanh không sửa.
- [ ] Commit `feat(imports): write the split note and an accepted status`.

### Task 6: Trang khách và cách ly

**Files:** `tests/chep-cho-khach-luat-an.test.ts` (một ca), `db/scripts/cach-ly.sh` (chạy, không sửa).

- [ ] Bài đỏ E6: tin có ghi chú tách → dữ liệu trang khách không có chữ ghi chú (dựng từ `PUBLIC_UNIT_FIELDS`); sàn B
      không đọc trường «Ghi chú» của sàn A; chiều đỏ 'note on the customer page'.
- [ ] Xanh (không đổi mã che: trường riêng không nằm trong danh sách đóng); commit `test: the split note stays inside the company`.

### Task 7: Màn — khối cách tách và nút nhận / bỏ

**Files:** `src/modules/imports/ui/value-questions.tsx` (`SplitBox`, `ProposalBox` cạnh `ValueBox`),
`src/modules/imports/ui/copy.ts`, `design/screens/nhap-tep.yaml` (nếu màn khai trạng thái mới),
`design/waiting/chosen-nhap-tep-<n>.json`, `tests/nhap-tep-tach-o-man.test.tsx` (mới), `tests/e2e-db/nhap-tep-tach-o.spec.ts`
(mới).

- [ ] `/design-assembly:brief nhap-tep` trước khi vẽ; bản bấm được (`design-pass`) ở 360, 414, 1024, 1440, sáng và tối
      trên `ValueBox` của NT-C2 đã gộp, gửi gói cho chủ kho xem không đồng bộ.
- [ ] Bài đỏ E3 (jsdom, `ImportWizard` thật): mỗi nhóm ô hiện phần nào vào trường nào, phần nào vào ghi chú; câu đề xuất
      có số dòng, dấu «cần người», hai nút; dòng ngược hiện cả hai.
- [ ] Bài đỏ E7 (e2e-db, bốn khổ, sáng/tối): bàn phím đủ, không chữ tràn, axe không lỗi nặng mới.
- [ ] Soát chữ bằng `design:ux-copy`; khai danh sách tự chọn; `node tools/design-assembly/check.mjs` xanh.
- [ ] Commit `feat(imports): the preview shows how a cell is split and asks about sold units`.

### Task 8: Bài cũ, kiểm toàn bộ

**Files:** bảng Notes của hợp đồng (cặp cũ → mới nếu một dòng bài cũ phải đổi).

- [ ] Bài của NT-A, NT-B, NT-C, NT-C2, NT-K2 và hàng 11 xanh; dòng nào đổi có cặp cũ → mới ở Notes.
- [ ] `make check`; thử trọn trên mini (mọi bộ của `suite_keys` và mọi phép đo ở đúng đỉnh) rồi mới `xin s4`.
- [ ] Commit `test: NT-C3 old suites and pictures`.

## Thứ tự và giờ

Task 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8, mỗi task một commit. Task 6 chỉ cần Task 5; Task 7 cần Task 4. Ước: S3 khoảng 7–8 giờ
máy, thử trọn trên mini khoảng 1 giờ, mỗi lượt chấm khoảng 60′.

## Rủi ro đã thấy

- NT-C2 đang chấm vòng 3: tên `closedValue`, `questionsOf`, `ValueBox`, `ColumnFacts.spellingOf` có thể đổi; mở hàng trên
  main đã có NT-C2 rồi chốt lại tên, không viết trên nhánh NT-C2.
- Nhãn mới chạm `ontology/labels.yaml` và `src/generated/labels.ts`, vùng của DT-2, 18d, DT-5: G xếp thứ tự gộp.
- Hợp đồng nháp viết `isAskedReason` là luật dữ liệu người; mã thật giữ số và tên bằng `redactCell` (`holdsPersonalData`),
  còn `isAskedReason` chỉ là bốn lý do hỏi của NT-C. Hợp đồng sửa ở S1 cho đúng mã (không đổi ý nghĩa: ô có dữ liệu người
  không tách). Tệp `personal-cell.ts` mà nháp nhắc không có trong kho.
- Ô có số điện thoại không tách, nên «Sổ hồng, chủ [Tên] 0900 000 001, đã bán» không ra tín hiệu bán: đúng luật dữ liệu
  người, Đầu chủ tự xử ô ấy như hôm nay.
- Trường «Ghi chú» chiếm một trong 20 chỗ trường riêng của sàn (giá đã nêu ở Hỏi-1 b).
