# NT-C — Nạp tệp đọc đúng giá trị: kế hoạch thi công

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps
> use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Giá, ngày và số viết kiểu Việt đọc đúng; ô máy không chắc, ô có số điện thoại hay địa chỉ và mã căn trùng mang
dấu «Cần người» kèm lý do, không chặn cả tệp.

**Architecture:** Luật đọc ô và luật dò dữ liệu người là hàm thuần, chạy giống nhau ở trình duyệt và máy chủ. Sự thật của cả
tệp (đơn vị giá, giá ở giữa, dòng trùng, ngày đọc) tính một lần ở `markTable`, ghim vào `import_runs.columns` đã có, và mọi
lô 200 dòng ghi theo bản ghim. Không migration, không AI, không đổi khuôn cửa `/api/v1/imports`.

**Tech Stack:** TypeScript, Next.js 16, React 19, Vitest (jsdom và Postgres của dãy), Playwright.

**Spec:** `docs/superpowers/specs/2026-12-17-nap-tep-doc-dung-gia-tri-design.md` · hợp đồng
`_acceptance/nap-tep-doc-dung-gia-tri/contract.md` (duyệt 17/12) · phép đo `_acceptance/nap-tep-doc-dung-gia-tri/evals.yaml`.

**Gốc mã:** `a2c25e29b`. `origin/main` (`bf6e948ac`) chỉ hơn ở tài liệu lộ trình. Chưa viết mã trước khi cổng kế hoạch được duyệt.

## Global Constraints

- Không migration. Không sửa `imports-http.ts` (dãy A giữ), `suggest.ts`, `redact.ts`, `src/modules/listings/edit-rules.ts`.
- Vùng được phép là `ranh_gioi` của hàng. Ba tệp mới trong `src/modules/imports/` (`cell-readers.ts`, `personal-cell.ts`,
  `column-facts.ts`) nằm ngoài vùng: xin giám sát trước Task 2. Lý do tách: `mark.ts` đã 780 dòng, trần kho là 800.
- Ngưỡng: số trần 1–100 là tỷ khi quá nửa số ô có chữ là bằng chứng; hỏi khi giá > 5 lần hoặc < 1/5 giá ở giữa, cột có từ 5 giá.
- Chữ trên màn nằm ở `ui/copy.ts`, khái niệm lấy qua `label()`. Chú thích và tên bài trong `src/` viết tiếng Anh, không chứa chữ nhãn.
- Dữ liệu thử: `[Tên]`, `0900 000 0xx`, số bàn 02 toàn số 0. Không người thật.
- Tệp không có ô thuộc luật mới: bảng xem trước giống từng byte trước khi sửa.
- Postgres của dãy: `make db-up DB_LANE=l DB_PORT=5585`, `PORT=3485`. Khi dãy khác giữ khoá `s4`: chỉ chạy kiểm hẹp từng tệp,
  không cơ sở dữ liệu, không e2e, không trọn `make check`. Việc nặng xin lượt.
- Mỗi bài mới có lượt đỏ trên mã trước khi sửa, ghi vào `evidence/do-truoc-khi-sua.txt` (bài trình duyệt:
  `evidence/e2e-do-truoc-khi-sua.txt`) với thông điệp ghim trong `evals.yaml`.

## Review Focus

1. **Người gõ câu trả lời kiểu Việt** («4,6 tỷ», «4,6», «1.250,5»): hôm nay ô giá thành `NaN`. Phải đọc bằng chính luật của
   cột; không đọc được thì câu hỏi còn nguyên. Bài ở Task 4.
2. **Ô có cả số điện thoại lẫn địa chỉ:** lý do ghi số điện thoại, nhưng chữ giữ lại không được còn địa chỉ. Bài ở Task 3.
3. **Cột tên lạ mà ô nào cũng là số điện thoại** («LH»): không được coi là cột trống rồi bỏ lặng lẽ. Bài ở Task 5.
4. **Chữ không phải mã lặp hàng trăm lần trong cột mã** («đã bán»): một câu hỏi, tối đa 9 nút, không vỡ màn. Bài ở Task 5 và 7.
5. **Số điện thoại nằm ở cột toà của một mã mới:** không được theo chữ toà vào căn chờ khớp. Bài ở Task 6.

## Bản đồ tệp

| Tệp                                                    | Việc                                                                               |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| `src/modules/imports/cell-readers.ts` (mới)            | đọc ngày, số, tầng, ô Excel đổi thành ngày; `mark.ts` xuất lại các tên cũ          |
| `src/modules/imports/personal-cell.ts` (mới)           | dò số điện thoại, địa chỉ; chữ được giữ sau khi che                                |
| `src/modules/imports/column-facts.ts` (mới)            | đơn vị giá, giá ở giữa, ngày đọc, dòng không lấy; đổi vị trí theo lô               |
| `mark.ts`, `table.ts`, `guess.ts`, `store.ts`          | dùng ba tệp trên                                                                   |
| `ui/value-questions.tsx`, `ui/asked-reasons.tsx` (mới) | bước Giá trị và mã; dòng tổng lý do. `import-wizard.tsx` đã 1.049 dòng, chỉ bớt đi |

---

### Task 1 — Bộ tệp thử và đáp án viết tay

**Files:** Create `tests/fixtures/nhap-excel/gia-tri/{nhieu-lo.xlsx,viet.csv,sach.csv,dap-an.json,NGUON.md}`; Modify
`tests/fixtures/nhap-excel/xlsx-sinh.ts` (ô kiểu ngày thật), `evals.yaml` (`paths` thêm ba tệp mới).
**Phục vụ:** E6, E7, E8 · **independent:** false

**Produces:** `dap-an.json`: `{ [tệp]: { cells: { row, col, mark, value, why }[], reasons: { why, cells, rows }[] } }`, `row` đếm từ 0.

- [ ] `nhieu-lo.xlsx` 260 dòng: 250 dòng đầu quá nửa giá trần 1–100, lô cuối riêng nó thì không; một ô giá là ngày thật của
      Excel; hai giá lệch xa; một ô ở dòng thứ 60 có số điện thoại; mã trùng ở dòng 3 và 10, 5 và 250 (viết khác nhau), 7 và 255.
- [ ] `viet.csv`: mọi cách viết ngày và số của AC-4. `sach.csv`: không ô nào thuộc luật mới, có đủ cột giá, ngày, số và ≥ 5 giá.
- [ ] Viết `dap-an.json` bằng tay từ hợp đồng, trước khi có mã; không sinh từ `markTable`.
- [ ] Sổ quyết định: một dòng «thêm ba tệp mới vào `paths`» (thước chặt hơn, luật 44).
- [ ] Commit `test: add the value-reading fixtures with a hand-written key`.

### Task 2 — Đọc ngày, số và ô Excel đổi thành ngày

**Files:** Create `src/modules/imports/cell-readers.ts`; Modify `mark.ts` (chuyển `readDate`, `readNumber`, `readFloor` sang, xuất
lại). Test: `tests/nhap-tep-gia-tri.test.ts`. **Phục vụ:** E1 (AC-3, AC-4) · **independent:** false

**Produces:**

- `readDate(raw: string, at?: { readOn: string; notFuture: boolean }): string | null`; thiếu `at` thì chữ thiếu năm trả `null` như hôm nay.
- `isShortDate(raw: string): boolean`
- `readNumberText(raw: string): { kind: "value"; value: number } | { kind: "two-ways" } | null`; `readNumber(raw): number | null` giữ tên, là `value` hoặc `null`.
- `isExcelDate(raw: string): boolean`

- [ ] Ma trận viết trước, ngày đọc 2026-12-17:

  | Chữ                                                       | Kết quả                                           |
  | --------------------------------------------------------- | ------------------------------------------------- |
  | «07/05», «7-5», «07.05»                                   | 2026-05-07                                        |
  | «17/12» · «25/12» ở ngày không được ở tương lai           | 2026-12-17 · 2025-12-25                           |
  | «25/12» ở trường riêng kiểu ngày                          | 2026-12-25                                        |
  | «07/05/26»                                                | 2026-05-07                                        |
  | «13/25», «31/02», «29/02» (2026 không nhuận)              | `null`                                            |
  | «8,5», «1.250,5 m²», «1.250.000», «0.125»                 | 8.5 · 1250.5 · 1250000 · 0.125                    |
  | «1.250», «9.500», «10.500», «75.125»                      | `two-ways`                                        |
  | «1,250,000»                                               | `null`                                            |
  | ngày Excel: «2026-05-08», «08/05/2026», «8-May», «May-08» | `true`; «8,5», «07/05», «01.05-0812.06» → `false` |

- [ ] Chạy thấy đỏ trên mã cũ («short date left unread»), ghi nhật ký; viết mã; `bash _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh E1` xanh phần này.
- [ ] Commit `feat(imports): read short dates and grouped numbers`.

### Task 3 — Dò số điện thoại và địa chỉ

**Files:** Create `src/modules/imports/personal-cell.ts`. Test: `tests/nhap-tep-gia-tri-dong.test.ts`.
**Phục vụ:** E2, E4 (AC-5) · **independent:** false

**Produces:**

- `type PersonalKind = "phone-in-cell" | "address-in-cell"`
- `personalIn(raw: string, at: { header: string; price: boolean; folded?: boolean }): PersonalKind[]` (số điện thoại đứng trước)
- `keptText(raw: string, kinds: readonly PersonalKind[]): string`

Luật: chữ qua NFKC trước. Số điện thoại là 10 chữ số đầu 03/05/07/08/09, 10–11 chữ số đầu 02, hoặc `+84`; giữa hai nhóm chỉ có
khoảng trắng, chấm, gạch, ngoặc; liền sau không phải chữ số. Nhóm đầu hai chữ số chỉ nhận khi có tối đa ba nhóm, hoặc đúng
năm nhóm hai chữ số cùng một dấu ngăn, để «03.05.2026 10» và «05, 12, 18» không bị dò. Cả ô chín chữ số đầu 3/5/7/8/9 cũng
tính, trừ cột giá chia hết cho 1.000. Địa chỉ: chữ loại (kể cả «P.», «Q.», «TP.») phải đứng trước một tên viết hoa, một số hay
`[`; cần hai loại khác nhau, hoặc số nhà mở đầu rồi ngõ, hẻm, đường, phố và tên. Tên cột có địa chỉ, vị trí, đường, phố thì
không xét địa chỉ. `folded: true` bỏ đòi hỏi viết hoa, chỉ dùng khi lọc từ điển (khoá lựa chọn đã mất dấu và chữ hoa).
`keptText`: có địa chỉ → `[địa chỉ]`, kèm `[SĐT]` phía trước nếu có cả hai; chỉ có số → `redactCell(raw)`.

- [ ] Ca dương và đối chứng âm đúng danh sách của E2, thêm: «０９００ 000 001», «0900 000 001 12/5», «Ngày 03.05.2026 10h» (không),
      «nhà ở xã hội» (không), và ô có cả hai loại → `keptText` là `[SĐT] [địa chỉ]`.
- [ ] Bất biến: với mọi ca dương, `personalIn(keptText(...))` rỗng.
- [ ] Đỏ, viết mã, xanh; commit `feat(imports): find phones and addresses inside cells`.

### Task 4 — Sự thật của cột: đơn vị giá, giá lệch xa, ngày đọc

**Files:** Create `src/modules/imports/column-facts.ts`; Modify `mark.ts` (`ColumnMatch`, `readValue`), `table.ts` (`markTable`). Test:
`tests/nhap-tep-gia-tri.test.ts`. **Phục vụ:** E1 (AC-1, AC-2, AC-3, AC-4) · **independent:** false (cần Task 2, 3)

**Produces:**

- `interface ColumnFacts { priceUnit?: "billion"; priceMedian?: number; readOn?: string; leftRows?: number[] }`, đặt ở `ColumnMatch.facts?`.
- `factsOf(columns, rows, today): ColumnMatch[]` (chưa có `leftRows`; Task 5 thêm)
- `markCell(col: ColumnMatch, raw: string, ctx: ValueContext): CellMark` ở `mark.ts`: cửa duy nhất đọc một ô giá trị, cho `markTable` và `learnAtEnd`.
- Lý do mới: `price-billion` (fixed), `price-far`, `excel-date`, `number-two-ways`, `phone-in-cell`, `address-in-cell` (ask).

Quyết định:

- Thứ tự: lỗi công thức → dữ liệu người → câu trả lời → Excel đổi thành ngày → đọc theo kiểu → lệch xa. Ô có dữ liệu người bỏ qua mọi câu trả lời.
- Câu trả lời đọc bằng chính luật của cột (giá kèm đơn vị của cột, số, ngày, có/không), lý do `chosen`. Không đọc được, hoặc chứa
  dữ liệu người, thì ô giữ lý do cũ.
- Sự thật tính trên mọi dòng, kể cả dòng người đã bỏ, và không tính câu trả lời: bỏ một dòng hay trả lời một câu không làm ô khác đổi nghĩa.
- Mẫu số của «quá nửa» là ô có chữ, trừ ô lỗi công thức. Giá ở giữa của cột chẵn là trung bình hai giá giữa.
- **Chỉ ghim khi có ô cần:** `priceUnit` khi có số trần được đọc, `priceMedian` khi có giá lệch xa, `readOn` khi có ngày thiếu năm hay
  ngày sau hôm nay. Nhờ vậy tệp sạch không đổi byte nào.
- Có `ctx.columns` (lô ghi) thì dùng nguyên bản ghim, không tính lại.

- [ ] Ma trận E1 trọn: ranh 1/100/0,9/101/450/4650, đúng nửa và quá nửa, bốn tên cột loại trừ, «4.650» hai loại cột, đúng 5 lần và
      quá 5 lần hai phía, cột 4 giá. Thêm: câu trả lời «4,6 tỷ», «4,6», «không rõ»; cột nửa 2 tỷ nửa 9 tỷ không hỏi ô nào;
      bỏ một dòng không đổi dấu của dòng khác; bảng sạch không cột nào có `facts`.
- [ ] Đỏ trên mã cũ («bare price left unread», «far price accepted», «excel date has no reason»); viết mã; E1 xanh trọn.
- [ ] Commit `feat(imports): read a price column by the unit most cells show`.

### Task 5 — Dữ liệu người và mã trùng trong bảng

**Files:** Modify `table.ts`, `guess.ts`, `mark.ts` (`matchColumns`), `column-facts.ts`, `ui/paste-add-plan.ts` (chỉ khi bài đòi), `ui/copy.ts`
(lời hộp dán). Test: `tests/nhap-tep-gia-tri-dong.test.ts`. **Phục vụ:** E2, E9 (AC-5, AC-6) · **independent:** false (cần Task 4)

**Produces:**

- `Question` thêm `{ kind: "personal"; column: number; why: PersonalKind; cells: number }` và
  `{ kind: "unit-repeated"; key: string; code: string; rows: number[]; picked: number }` (`rows` đếm từ 0).
- `ASKED_REASONS` (sáu lý do có dòng tổng, gồm `duplicate-unit`) và `askedReasonsOf(table): { why: string; cells: number; rows: number[] }[]`, `rows` tối đa năm.
- `ColumnFacts.leftRows` trên cột mã căn.

Quyết định:

- Dòng không lấy: ô mã `ask duplicate-unit`, số phận `blocked`, không ô `block`; `keptCellsOf` giữ mọi ô như đường sẵn có.
  `notCreatedCount` chỉ còn đếm mã trỏ nhiều căn, vì câu chữ của nó nói đúng việc ấy.
- Nhóm trùng tính trên dòng chưa bỏ và đã ra một căn. Căn đã có tin đang mở xét trước, mọi dòng `already-listed`.
- Câu trả lời: `choices.values[valueKey(cột mã, mã ở dòng đầu nhóm)].value` là số dòng đếm từ 1, `remember: false`. Trỏ ra ngoài nhóm thì lấy dòng đầu.
- Trong một lô mà hai dòng vẫn ra cùng căn ngoài bản ghim (căn chờ vừa được khớp): dòng sau cũng `duplicate-unit`, không lỗi 500.
- Dấu dữ liệu người không bị `already-listed`, `field-overflow`, `close-field` hay `status-needs` ghi đè, kể cả cột chưa có chỗ đi.
- Ô mã tra ra căn, hoặc đọc được bằng `readUnitCode`, thì không dò. Mã ghép từ ba cột thì dò ba ô nguồn.
- Đoán nghĩa cột và lựa chọn của trường mới không thấy ô có dữ liệu người; lựa chọn do lời gọi gửi lên cũng bị lọc, hết lựa chọn thì
  thành kiểu chữ. Cột mà mọi ô đều bị lọc giữ câu hỏi «máy chưa biết cột này», không thành cột trống.
- Giá trị của dòng trùng không lấy thì không sinh câu hỏi.
- Hộp dán: cùng luật đọc với nạp tệp (AC-5 của `them-can-tren-luoi`), thêm lời cho năm lý do mới.

- [ ] Hai ma trận E2, thêm: cột «LH» toàn số; «đã bán» 200 dòng → một câu, một căn chờ; `pasteVerdicts` vẫn trả `duplicate-unit`.
- [ ] Đỏ («phone became a value», «repeated code blocks the file»); viết mã; E2 và E9 xanh. Ca cũ phải đổi ghi vào `evidence/bai-cu-da-doi.md`.
- [ ] Commit `feat(imports): keep personal data out and ask which repeated row to take`.

### Task 6 — Ghi theo bản ghim, che trước khi giữ

**Files:** Modify `store.ts`, `column-facts.ts` (`factsAt`). Test: `tests/db/nhap-tep-gia-tri.db.test.ts`, và sửa `tests/db/nhap-excel.db.test.ts` (hai
dòng đòi `block:duplicate-unit`), `tests/fixtures/nhap-excel/ap-giong-truoc.json`.
**Phục vụ:** E4, E5, E6 (AC-5, AC-6, AC-7) · **independent:** false (cần Task 1, 5; cần lượt Postgres)

**Produces:** `factsAt(columns: readonly ColumnMatch[], rowOffset: number, count: number): ColumnMatch[]` (đổi `leftRows` về vị trí trong lô).

Quyết định:

- `writeBatch` đưa `factsAt(run.columns, …)` vào xem trước của lô; `learnAtEnd` đọc ô qua `markCell` nên cột mới tạo theo cùng `readOn` và cùng luật dò.
- Chữ giữ lại của ô có dữ liệu người đi qua `keptText`. Chữ toà chỉ sang căn chờ khi ô toà không bị hỏi.
- Từ điển: bỏ lựa chọn trên cột mã căn và lựa chọn có `personalIn(…, folded: true)`, kể cả khi lời gọi gửi `remember: true`.

- [ ] Viết ba ca tên đúng `rang/chay.sh`. E4 quét mọi cột chữ và json của mọi bảng có `company_id` lấy từ `information_schema`, kèm đối chứng dương, thêm ô toà có số.
      E6 tiêm đồng hồ 23:50 → 00:10 bằng `vi.setSystemTime`.
- [ ] Lượt đỏ và bản ghi tệp sạch lấy trên mã gốc: commit xong thì `git checkout a2c25e29b -- src/modules/imports`, chạy, rồi
      `git checkout HEAD -- src/modules/imports`. Không dùng stash, không tạo worktree.
- [ ] Viết mã; E4, E5, E6 xanh; hai chiều đỏ của E6 (sửa sai một đáp án, bỏ bản ghim) chạy và ghi lại.
- [ ] Ghi lại `ap-giong-truoc.json` và liệt từng ô đổi. Dự kiến hai nhóm: dòng trùng mã, và giá 1–1,3 tỷ giữa cột quanh 7 tỷ nay bị hỏi lệch xa.
      Nhóm thứ hai thiết kế chưa nêu; ngoài hai nhóm ấy mà có ô đổi thì là lỗi.
- [ ] Commit `feat(imports): write every batch by the facts of the whole file`.

### Task 7 — Màn: lý do, câu chọn dòng, dòng tổng

**Files:** Create `ui/value-questions.tsx`, `ui/asked-reasons.tsx`; Modify `ui/import-wizard.tsx`, `ui/copy.ts`. Test:
`tests/nhap-tep-gia-tri-man.test.tsx`. **Phục vụ:** E3, E10 (AC-2, AC-3, AC-5, AC-6) · **independent:** false (cần Task 5)

Trước khi làm: nạp skill `inventory-ui`, chạy `/design-assembly:brief nhap-tep`.

Quyết định:

- Câu hỏi nào cũng có một dòng lý do (E8); dòng tổng ở bước Xem trước chỉ đếm lý do mới. Câu `price-far` nêu giá ở giữa lấy từ `facts.priceMedian`.
- Câu trả lời cho ba lý do mới của ô giá trị gửi `remember: false`: nó sửa một ô của tệp này, không phải cách viết của sàn.
- Mã trùng: nút «Dòng n» có `aria-pressed`; quá 8 dòng thì hiện 8 dòng đầu cùng dòng đang chọn, rồi nói còn bao nhiêu. Tiêu điểm ở lại nút vừa bấm sau khi xem trước lại.
- Số dòng đếm từ dòng ngay dưới tiêu đề, như nút «Bỏ dòng»; bước có số dòng thì nói câu ấy một lần.
- Dòng tổng `[data-slot=o-can-nguoi]` dưới bốn huy hiệu; ô vàng có lý do ở `title` và chữ cho trình đọc màn.

- [ ] Ca của E3, thêm: 200 dòng trùng → tối đa 9 nút; tiêu điểm còn trên nút sau khi bấm. Đỏ («no reason shown for an asked cell»), viết mã, xanh.
- [ ] `make design-assembly` và E10 xanh. Commit `feat(imports): say why a cell asks and pick the repeated row`.

### Task 8 — Trình duyệt và ảnh

**Files:** Create `tests/e2e-db/nhap-tep-gia-tri.spec.ts`. **Phục vụ:** E7, E8 · **independent:** false (cần Task 1, 6, 7; cần lượt)

- [ ] Ca E7 ở 1024 và 1440; ảnh chỉ chụp khi `GIA_TRI_ANH=1`, bốn tên theo E8. `VITEST=true npx playwright test --list` liệt được bài.
- [ ] Đỏ trên mã gốc theo cách của Task 6, rồi xanh. Gửi ảnh 1024 và 1440 cho chủ kho trước lượt chấm (Hỏi-5).
- [ ] Commit `test(e2e): import a file with doubtful values`.

### Task 9 — Ontology, wiki, kiểm trọn

**Files:** Modify `ontology/entities/ImportRun.yaml`, `wiki/entities/import-run.md`, `_acceptance/nap-tep-doc-dung-gia-tri/chung-minh-man.md`; Create một mảnh
`wiki/log/`. **Phục vụ:** E9, E11 · **independent:** false (cuối)

- [ ] Bốn luật mới của `ImportRun`: `price-unit-from-column`, `doubtful-value-asks`, `personal-data-stays-out`, `repeated-code-one-listing`, mỗi luật
      trỏ `implemented_in`; mô tả `columns` nói thêm về sự thật của cột. Gộp `origin/main` trước khi sửa vì NT-K2 cũng chạm tệp này.
- [ ] Wiki: luật và lịch sử; sửa câu mã trùng chặn cả tệp. `make log`.
- [ ] `chung-minh-man.md`: ma trận trạng thái và khối, trỏ bài đã có. `python3 tools/proof_gate/check.py --root .` xanh.
- [ ] Có lượt: `make check`, rồi `make e2e` một mình, rồi chạy thử trọn E1–E10 trước khi xin `s4`.
- [ ] Commit `docs(ontology): name the value rules of an import`.

## Thứ tự

1 → 2 → 3 → 4 → 5 → 7 không cần cơ sở dữ liệu, làm được khi dãy khác giữ khoá. 6 và 8 chờ lượt. 9 cuối. Làm tuần tự trong một
phiên, mọi việc `independent: false`: năm việc giữa cùng sửa `mark.ts` và `table.ts`, và dãy này không được tạo worktree khác để
chạy song song.

## Không làm

- «1,250» (một dấu phẩy, ba chữ số) vẫn là 1,25 như hôm nay: hợp đồng chỉ coi nhóm **chấm** là hai nghĩa.
- Không dạy máy đoán kiểu cột mới từ «07/05» hay «1.250,5»: cột tên lạ vẫn thành trường chữ, giữ nguyên chữ.
- Công cụ đọc lại lần nhập cũ (`reread.ts`) không sửa; số «75.125» nó chưa đọc thì nay để lại thay vì đọc 75,125.
