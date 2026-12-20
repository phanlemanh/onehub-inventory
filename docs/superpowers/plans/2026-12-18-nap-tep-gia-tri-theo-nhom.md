# Nạp tệp: hỏi mỗi nhóm giá trị một lần (NT-C2) — kế hoạch thi công

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Nạp tệp gộp các cách viết của một giá trị thành một nhóm, hỏi mỗi nhóm một lần bằng nút, nhớ câu trả lời vào từ
điển của sàn, để lần nạp sau cùng dạng không hỏi lại.

**Architecture:** Một hàm thuần `groupKey` cạnh `fold` trong `company-config/rules.ts` là khoá nhóm duy nhất. `mark.ts`
đọc ô theo khoá ấy (từ chuẩn, từ điển ngắn, từ điển của sàn), `table.ts` gom câu theo khoá ấy, `ValueBox` trả lời bằng
nút cho mọi cách viết của nhóm, `store.ts` nhớ từng cách viết. Từ điển vẫn lưu từng cách viết, không migration.

**Tech Stack:** TypeScript, Next.js 16, React 19, Vitest (jsdom), Playwright, Postgres của dãy (`make db-up`).

**Spec:** `docs/superpowers/specs/2026-12-18-nap-tep-gia-tri-theo-nhom-design.md` · hợp đồng
`_acceptance/nap-tep-gia-tri-theo-nhom/contract.md` (đã duyệt 18/12) · evals `_acceptance/nap-tep-gia-tri-theo-nhom/evals.yaml`.

## Global Constraints

- Hạng T3 (`risk_tier: T3`): kế hoạch này chờ Cổng 1.5 trước S3.
- Khoá nhóm: `fold` rồi mọi ký tự Unicode `P` và `S` thành dấu cách, TRỪ `? < > + ~ ≤ ≥ % =`; gộp dấu cách, cắt hai đầu.
  Không bỏ từ nào (Hỏi-1).
- Câu nghi ngờ của NT-C (`isAskedReason`: `price-far`, `excel-date`, `number-two-ways`, `duplicate-unit`) không vào nhóm,
  giữ ô nhập và `remember: false`.
- Câu nhóm hiện cách viết nhiều ô nhất (hoà thì cách viết gặp trước), tối đa ba cách viết khác, tổng ô.
- Từ điển của sàn: mỗi cách viết ≤ 40 ký tự (`NAME_LIMIT`), không mang dữ liệu người (`redactCell(raw) === raw`).
- «Giữ chữ gốc» (`IMPORT_COPY.keepAsWritten`) ghi `value: null, remember: false`, không vào từ điển.
- Bốn trường tập đóng thêm vào nhớ: `Unit.propertySubType`, `Listing.feeInclusion`, `Listing.furnished`,
  `Listing.occupantType` (Hỏi-3).
- Chữ tự do có đích chuẩn `Listing.legalStatus`, `Listing.financing`: ô ghi cách viết nhiều ô nhất của nhóm, dấu
  `fixed`, lý do `group-spelling`, không hỏi (Hỏi-2).
- Chữ người thấy lấy từ `ontology/labels.yaml` hay `imports/ui/copy.ts`; nhãn ≤ 17 ký tự; không chữ nhãn trong chú thích
  mã và tên bài.
- Không đổi `db/`, không migration. Mọi ghi qua `/api/v1`. Không gọi AI.
- Vùng: chỉ các tệp liệt ở «File Structure». Giám sát đã mở thêm ba tệp (luật 31, 18/12): `imports/guess.ts`,
  `imports/column-facts.ts`, và `company-config/index.ts` — ở tệp sau CHỈ thêm một dòng xuất `groupKey`, đặt xa `label()`
  và `LabelOptions` (DT-7 đang sửa chỗ ấy, gộp trước NT-C2; NT-C2 gộp main lại theo luật 21). Tệp khác phải hỏi giám sát.
- Trong đợt: bài cơ sở dữ liệu, e2e và trọn bộ kiểm chạy trên máy phụ qua kit (`xin s4` / khe `phu`), không trên Studio
  khi dãy khác đang chấm. Trên Studio chỉ chạy vitest từng tệp và `node tools/typecheck_own.mjs`.

## Review Focus

- Cách viết chỉ là dấu («-», «.», «?»): `groupKey` ra chuỗi rỗng — ô ấy không được vào một nhóm chung với ô trống, phải
  rơi về `fold` (Task 1 có ca).
- Hai nhóm khác nhau cùng ra một cách viết đầu sau `trim` («LK » và «LK»): cách viết đầu lấy từ ô gốc đã `trim`, không
  sinh hai nút cùng chữ (Task 3 có ca).
- Câu trả lời một nhóm không lan sang cột khác có cùng chữ (cột Loại căn và cột trường riêng cùng viết «LK») (Task 3, 4).
- Trường riêng chọn một đã có từ trước (sàn B, «Hoàn thiện» bốn lựa chọn): cách viết lạ hỏi bằng nút bốn lựa chọn của
  trường, không tạo lựa chọn mới (Task 6, E4).
- Hoàn tác lần nhập gỡ đúng các cách viết lần ấy thêm, kể cả cách viết phụ của trường tạo mới (Task 5, 6, E3).

## File Structure

| Tệp                                                  | Trách nhiệm                                                                        |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `src/modules/company-config/rules.ts`                | `groupKey`; `STANDARD_VALUE_SETS` thêm bốn trường                                  |
| `src/modules/company-config/index.ts`                | xuất `groupKey`                                                                    |
| `src/modules/company-config/rules.test.ts`           | ca của `groupKey`, `valueSetOf`                                                    |
| `src/modules/imports/mark.ts`                        | `closedValue` so theo `groupKey`; chữ tự do chuẩn theo nhóm                        |
| `src/modules/imports/column-facts.ts`                | `ColumnFacts.spellingOf` cho cột chữ tự do chuẩn                                   |
| `src/modules/imports/table.ts`                       | `ValueQuestion` mang nhóm; `questionsOf` gom theo nhóm                             |
| `src/modules/imports/guess.ts`                       | lựa chọn của trường mới tạo theo nhóm                                              |
| `src/modules/imports/store.ts`                       | `learnAtEnd`: nhớ bốn trường, cách viết phụ của trường mới tạo, chặn dữ liệu người |
| `src/modules/imports/ui/value-questions.tsx`         | `ValueBox` trả lời bằng nút                                                        |
| `src/modules/imports/ui/copy.ts`                     | chữ «Cũng viết: …»                                                                 |
| `tests/nhap-tep-gia-tri-nhom.test.ts`                | E1                                                                                 |
| `tests/nhap-tep-gia-tri-nhom-man.test.tsx`           | E2                                                                                 |
| `tests/db/nhap-tep-gia-tri-nhom.db.test.ts`          | E3, E4                                                                             |
| `tests/e2e-db/nhap-tep-gia-tri-nhom.spec.ts`         | E5                                                                                 |
| `tests/fixtures/nhap-excel/gia-tri-nhom/`            | `phap-ly-hoan-thien.xlsx`, `nguon.csv`, `dap-an.json`, `NGUON.md`                  |
| `tests/db/nhap-excel.db.test.ts`                     | bài cũ đổi (E7)                                                                    |
| `_acceptance/nap-tep-gia-tri-theo-nhom/rang/chay.sh` | lối chạy E1–E5, E7                                                                 |
| `wiki/entities/company-value-alias.md`               | bốn trường mới được nhớ; đọc theo khoá nhóm                                        |

---

### Task 1: Khoá nhóm `groupKey`

**Files:** Modify `src/modules/company-config/rules.ts` (cạnh `fold`, dòng 38), `src/modules/company-config/index.ts`;
Test `src/modules/company-config/rules.test.ts`.

**Interfaces:**

- Produces: `export function groupKey(text: string): string` (xuất qua `@/modules/company-config`).

- [ ] **Step 1: Viết ca đỏ** trong `rules.test.ts`, `describe("groupKey")`:
  - `groupKey("Sổ hồng") === groupKey("SỔ HỒNG") === groupKey("sổ  hồng.") === groupKey("Sổ-hồng") === "so hong"`;
  - `groupKey("LK-XK") === "lk xk"`, khác `groupKey("LK")`; `groupKey("Thô") !== groupKey("Bàn giao thô")`;
  - `groupKey("Sổ hồng?") === "so hong?"`; `groupKey("> 2 tỷ") !== groupKey("< 2 tỷ")`; `groupKey("50%") === "50%"`;
  - chỉ dấu: `groupKey("-") === fold("-")` và `groupKey(".") === fold(".")` (không rơi về chuỗi rỗng).
- [ ] **Step 2:** `npx vitest run src/modules/company-config/rules.test.ts` → FAIL «groupKey is not a function».
- [ ] **Step 3:** Viết `groupKey`: `const k = fold(text).replace(/[\p{P}\p{S}]/gu, (ch) => (KEEP.has(ch) ? ch : " "))
.replace(/\s+/g, " ").trim(); return k === "" ? fold(text) : k;` với `KEEP = new Set("?<>+~≤≥%=")`. Xuất ở `index.ts`.
- [ ] **Step 4:** chạy lại → PASS; `node tools/typecheck_own.mjs` sạch.
- [ ] **Step 5:** commit `feat(company-config): group key for spellings of one value`.

### Task 2: Đọc ô theo khoá nhóm

**Files:** Modify `src/modules/imports/mark.ts` (`closedValue`, dòng 584); Test `tests/nhap-tep-gia-tri-nhom.test.ts`.

**Interfaces:**

- Consumes: `groupKey` (Task 1).
- Produces: `closedValue` nhận ô khớp từ chuẩn, từ điển ngắn và từ điển của sàn theo `groupKey`; lý do giữ nguyên
  (`standard-folded`, `short-spelling`, `company-alias`).

- [ ] **Step 1: Ca đỏ** (dựng `markTable` thật trên bảng trong bài, sàn có alias `{field:"Unit.propertySubType", raw:"LK",
value:"Townhouse"}`): ô «LK.» và «Lk-» đọc `fixed`/`company-alias`/`Townhouse`; ô «LK GÓC» vẫn `ask`/`unknown-value`; từ
      chuẩn viết «Liền-kề.» đọc `standard-folded`.
- [ ] **Step 2:** chạy → FAIL (ô «LK.» đang `ask`).
- [ ] **Step 3:** trong `closedValue` thay `fold(...) === f` bằng so `groupKey`; từ điển ngắn `dictionary` tra bằng
      `fold(raw)` trước, rồi bằng `groupKey(raw)` trên khoá đã `groupKey` (dựng một lần mỗi lời gọi).
- [ ] **Step 4:** chạy bài mới và `tests/nhap-excel*.test.ts` → PASS.
- [ ] **Step 5:** commit `feat(imports): read a cell by the group of its spelling`.

### Task 3: Câu nhóm

**Files:** Modify `src/modules/imports/table.ts` (`ValueQuestion` dòng 29, `questionsOf` dòng 321); Test
`tests/nhap-tep-gia-tri-nhom.test.ts`.

**Interfaces:**

- Consumes: `groupKey`, `valueKey` (`mark.ts:140`, không đổi: một khoá mỗi cách viết).
- Produces:

  ```ts
  export interface ValueQuestion {
    kind: "value";
    key: string;
    column: number;
    raw: string;
    cells: number;
    why: string;
    /** Every spelling of the group, the leading one first: its own answer key and its cells. */
    spellings: { raw: string; key: string; cells: number }[];
    /** The values a button may give, in the column's order; empty for a free column or a doubt. */
    options: { value: string; label: string }[];
  }
  ```

  `raw` = cách viết đầu, `key` = khoá của cách viết đầu, `cells` = tổng ô của nhóm.

- [ ] **Step 1: Ca đỏ** — ma trận viết trước (cách viết × loại cột: tập đóng chuẩn, trường riêng chọn một có sẵn, trường
      tạo mới, chữ tự do chuẩn), số assert bằng tích các trục:
  - «Sổ hồng» ×3, «SỔ HỒNG» ×1, «sổ hồng.» ×1, «Sổ-hồng» ×2 ở cột tập đóng → MỘT câu, `raw:"Sổ hồng"`, `cells:7`,
    `spellings.length === 4`;
  - «Thô»/«Bàn giao thô» hai câu; «LK»/«LK GÓC» hai câu; «Sổ hồng?» câu riêng;
  - hoà số ô → cách viết gặp trước đứng đầu; «LK » và «LK» cùng nhóm, một nút một chữ;
  - cùng chữ «LK» ở hai cột → hai câu;
  - ô `excel-date`, `price-far`, `number-two-ways` giữ câu riêng một cách viết, `options: []`;
  - nhóm sáu cách viết → `spellings.length === 6` (màn chỉ hiện bốn, Task 4).
- [ ] **Step 2:** chạy → FAIL.
- [ ] **Step 3:** gom theo `${j}|${groupKey(raw)}` cho câu không nghi ngờ; câu nghi ngờ giữ khoá `${j}|${fold(raw)}` như nay.
      `options` lấy từ tập giá trị của cột: `VALUE_CONCEPTS[target]` với nhãn `label(concept)`, hay `options` của trường riêng
      chọn một; cột khác `[]`. Sắp `spellings` theo số ô giảm dần, hoà giữ thứ tự gặp.
- [ ] **Step 4:** chạy → PASS; bài cũ `tests/nhap-tep*.test.ts` chạy, ghi ca đổi vào danh sách E7 (Task 8).
- [ ] **Step 5:** commit `feat(imports): one question for each group of spellings`.

### Task 4: Trả lời bằng nút

**Files:** Modify `src/modules/imports/ui/value-questions.tsx` (`ValueBox`, dòng 131), `src/modules/imports/ui/copy.ts`;
Test `tests/nhap-tep-gia-tri-nhom-man.test.tsx`.

**Interfaces:**

- Consumes: `ValueQuestion.spellings`, `.options` (Task 3); `IMPORT_COPY.keepAsWritten`.
- Produces: `IMPORT_COPY.alsoWritten(spellings: string[]): string` → «Cũng viết: a, b, c».

- [ ] **Step 1: Ca đỏ** — dựng `ImportWizard` thật (jsdom, fetch giả trả bảng do `markTable` tính, vai ListAgent):
  - câu nhóm có tiêu đề cách viết đầu, «Cũng viết:» với tối đa ba cách viết, số ô; một nút mỗi `option` và nút «Giữ chữ
    gốc»; KHÔNG có `textbox` trong khung câu nhóm (thông điệp 'typed answer box');
  - nhóm sáu cách viết: bấm nút «Liền kề» → thân lời gọi xem trước kế tiếp có đúng sáu khoá, mỗi khoá
    `{ value: "Townhouse", remember: true }` (thiếu khoá thì 'hidden spelling unanswered'); nút ấy `aria-pressed="true"`;
  - bấm «Giữ chữ gốc» → sáu khoá `{ value: null, remember: false }`;
  - câu nghi ngờ (`excel-date`) vẫn có ô nhập.
- [ ] **Step 2:** chạy → FAIL.
- [ ] **Step 3:** `ValueBox`: `doubt` hay `options.length === 0` → giữ `Input` như nay; còn lại vẽ `Button` (ui) mỗi option,
      `variant` `secondary` khi đang chọn (đọc `choices.values[q.key]`), `aria-pressed`; `onClick` ghi mọi `spellings[].key`
      trong MỘT lời `choose`. Nút xuống dòng (`flex flex-wrap gap-2`), không mã màu mới.
- [ ] **Step 4:** chạy → PASS; `tests/language.test.ts` PASS (chữ mới ≤ 17 ký tự cho nhãn).
- [ ] **Step 5:** commit `feat(imports): answer a group of spellings with one button`.

### Task 5: Nhớ bốn trường và chặn dữ liệu người

**Files:** Modify `src/modules/company-config/rules.ts` (`STANDARD_VALUE_SETS`, dòng 157), `src/modules/imports/store.ts`
(`learnAtEnd`, dòng 549); Test `src/modules/company-config/rules.test.ts`, `tests/db/nhap-tep-gia-tri-nhom.db.test.ts`.

**Interfaces:**

- Consumes: kiểu sinh `ListingPropertySubType`, `ListingFeeInclusion`, `ListingFurnished`, `ListingOccupantType`
  (`src/generated/ontology.ts`); `redactCell` (`imports/redact.ts`).
- Produces: `valueSetOf("Unit.propertySubType" | "Listing.feeInclusion" | "Listing.furnished" | "Listing.occupantType", …)`
  trả tập giá trị của kiểu sinh.

- [ ] **Step 1: Ca đỏ**: `valueSetOf` cho bốn trường khác `null` (đơn vị); bài DB (qua `/api/v1/imports` thật, vai không
      sở hữu bảng): Áp tệp có một nhóm ở mỗi cột tập đóng (trạng thái, loại căn, phí, nội thất, người ở) → SQL đọc
      `company_value_aliases` có đúng mỗi cách viết, đúng sàn; «Giữ chữ gốc» không dòng; cách viết > 40 ký tự hay có số điện
      thoại `0900 000 012` không dòng; hoàn tác gỡ đúng các dòng lần ấy thêm; nạp lần hai → 0 câu giá trị; «LK.» khi từ điển
      có «LK» → 0 câu nhóm ấy; sàn khác hỏi lại đủ.
- [ ] **Step 2:** chạy đơn vị → FAIL; bài DB chạy trên máy phụ (Task 8) → FAIL.
- [ ] **Step 3:** thêm bốn tập (mẫu `as const satisfies readonly X[]` như `LISTING_STATUSES`); trong `learnAtEnd` bộ lọc
      cho qua `Unit.propertySubType`; bỏ alias khi `raw.length > NAME_LIMIT` hay `redactCell(raw) !== raw` (thay cho cắt
      `slice(0, 40)` âm thầm).
- [ ] **Step 4:** chạy → PASS.
- [ ] **Step 5:** commit `feat(imports): remember answers of four more closed fields`.

### Task 6: Trường riêng chọn một tạo từ tệp

**Files:** Modify `src/modules/imports/guess.ts` (`distinctOf`, dòng 85), `src/modules/imports/store.ts`
(vòng «Aliases of single choice fields», sau dòng 610); Test `tests/nhap-tep-gia-tri-nhom.test.ts`, bài DB.

**Interfaces:**

- Consumes: `groupKey`.
- Produces: `choicesOf(cells)` trả một lựa chọn mỗi nhóm, mang cách viết nhiều ô nhất (hoà: gặp trước).

- [ ] **Step 1: Ca đỏ**: cột 26 cách viết thành 4 nhóm → `choicesOf` 4 lựa chọn; mọi ô đọc lựa chọn của nhóm mình
      (`standard-folded`); bài DB: sau Áp, SQL đọc từng ô (số assert bằng số ô) và mỗi cách viết phụ có một dòng
      `company_value_aliases` trỏ mã trường mới; hoàn tác gỡ chúng.
- [ ] **Step 2:** chạy → FAIL.
- [ ] **Step 3:** `distinctOf` gom theo `groupKey`, đếm ô, giữ cách viết nhiều ô nhất. `learnAtEnd`: sau khi trường mới có
      mã, với mỗi ô có chữ của cột ấy mà `raw.trim()` khác lựa chọn của nhóm, thêm alias `{ field: code, raw, value: option }`
      một lần mỗi cách viết (cùng giới hạn 40 ký tự và dữ liệu người của Task 5).
- [ ] **Step 4:** chạy → PASS.
- [ ] **Step 5:** commit `feat(imports): a new choice field takes one option per group`.

### Task 7: Chữ tự do có đích chuẩn

**Files:** Modify `src/modules/imports/column-facts.ts` (`ColumnFacts`, `factsAt`), `src/modules/imports/mark.ts`
(`readValue`, nhánh `why: "text"`); Test `tests/nhap-tep-gia-tri-nhom.test.ts`.

**Interfaces:**

- Produces: `ColumnFacts.spellingOf?: Record<string, string>` (khoá nhóm → cách viết nhiều ô nhất), chỉ dựng cho cột
  `Listing.legalStatus`, `Listing.financing`.

- [ ] **Step 1: Ca đỏ**: cột Pháp lý «Sổ hồng» ×5, «sổ hồng.» ×1, «Sổ-hồng» ×1, «Sổ hồng?» ×1, «HĐMB» ×1 → ba ô đầu ghi
      «Sổ hồng», hai ô phụ `fixed`/`group-spelling`; «Sổ hồng?» giữ nguyên `keep`; «HĐMB» `keep`; không câu nào.
- [ ] **Step 2:** chạy → FAIL.
- [ ] **Step 3:** `factsAt` dựng `spellingOf` cho hai đích ấy; `readValue` trả `{ mark: "fixed", value: lead, why:
"group-spelling" }` khi `lead !== raw.trim()`, còn lại như nay. `group-spelling` được `unreadWhy`/bản tóm tắt đọc như
      một lý do «Máy sửa» (thêm chữ vào `copy.ts` nếu bảng lý do đòi).
- [ ] **Step 4:** chạy → PASS.
- [ ] **Step 5:** commit `feat(imports): free text of a standard field takes its group's spelling`.

### Task 8: Lối chạy, tệp thử, ngưỡng và bài cũ

**Files:** Create `_acceptance/nap-tep-gia-tri-theo-nhom/rang/chay.sh`, `tests/fixtures/nhap-excel/gia-tri-nhom/*`,
`tests/e2e-db/nhap-tep-gia-tri-nhom.spec.ts`; Modify `tests/db/nhap-excel.db.test.ts`, `wiki/entities/company-value-alias.md`.

- [ ] **Step 1:** `chay.sh <E1|E2|E3|E4|E5|E7>` theo mẫu `rang/chay.sh` của hồ sơ NT-C (mỗi nhánh một lệnh vitest hay
      playwright; E3/E4/E5 cần `DATABASE_URL` của dãy).
- [ ] **Step 2:** tệp thử viết tay: `nguon.csv` gõ tay (53 cách viết pháp lý, 26 cách viết hoàn thiện, tên `[Tên]`, số
      `0900 000 0xx`), đổi một lần sang `phap-ly-hoan-thien.xlsx`; `dap-an.json` gõ tay (nhóm và cách viết đầu, không sinh
      từ mã); `NGUON.md` nói nguồn và cách đổi.
- [ ] **Step 3:** ca «group thresholds» trong bài DB: `dang-that.xlsx` và tệp mới, qua cửa xem trước rồi Áp hai lần ở sàn
      A (trống) và sàn B (trường «Hoàn thiện» bốn lựa chọn dựng qua `/api/v1`); in bảng thước và assert từng ô bằng bảng
      Đường đo của hợp đồng (Loại căn lần hai 0; Hoàn thiện lần đầu ≤ 9, lần hai 0; pháp lý 52 → số nhóm của `dap-an.json`;
      0 ô mất).
- [ ] **Step 4:** E5 spec 1024 và 1440, sáng và tối, axe; trả lời bằng bàn phím.
- [ ] **Step 5:** bài cũ đổi đúng hai loại ca (câu giá trị gõ tay → nút; «NOT_REMEMBERED» bớt bốn cột), liệt ở
      `evidence/bai-cu-da-doi.md` trước khi sửa.
- [ ] **Step 6:** wiki trang thực thể; `make log m="…"`.
- [ ] **Step 7:** xin khe máy phụ, chạy `chay.sh` E1–E7 và `make check` trên mini; xanh rồi commit
      `test(imports): grouped value questions — fixtures, thresholds and old cases`.

## Thứ tự và phụ thuộc

Task 1 → 2 → 3 → 4; Task 5, 6, 7 chỉ cần Task 1–2 và chạy được song song nhau về tệp (5: `rules.ts`, `store.ts`; 6:
`guess.ts`, `store.ts` — chung `store.ts` nên làm 5 rồi 6; 7: `column-facts.ts`, `mark.ts`). Task 8 cuối. Một phiên thi công,
làm tuần tự.
