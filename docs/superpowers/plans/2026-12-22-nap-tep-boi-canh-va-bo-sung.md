# NT-D · Tệp này nói về đâu, và máy bổ sung — kế hoạch thi công

> **Người thực hiện:** dùng superpowers:executing-plans, từng việc một, đánh dấu ô `- [ ]`. Hạng T3: chủ kho chốt kế hoạch này
> (Cổng 1.5) trước dòng mã đầu tiên. Đọc trên main `2973a26ac`.

**Goal:** Đầu chủ chốt một lần dự án, phân khu, loại hình, đơn vị giá của cả tệp mà máy đã đoán sẵn; trường tệp không có được máy
điền kèm nguồn; ô sàn đã ghi chỉ được đề xuất sửa.

**Architecture:** Mọi điều mới đi trong một khoá tuỳ chọn `about` của ba cửa xem trước, mở, ghi lượt; vắng khoá thì nạp tệp chạy
đúng như hôm nay. Máy chủ đoán bằng hàm thuần ở lần xem trước đầu; khi người đã chốt thì nó nhận danh sách đã chốt và không đoán
lại. Danh sách ghim ở `import_runs.contexts` lúc mở, mỗi lượt ghi đọc lại theo số dòng của mình.

**Cách chạy:** máy tự làm từng việc trong phiên này, bài kiểm trước mã; bên soát độc lập là lượt chấm S4 với bối cảnh mới.

**Tech Stack:** TypeScript, Next.js 16, React 19, PostgreSQL (migration 066), zod, Vitest, Playwright, ReUI trên Base UI.

**Spec:** `_acceptance/nap-tep-boi-canh-va-bo-sung/contract.md` (10 tiêu chí, duyệt 22/12), `design.md`, `evals.yaml` cùng thư mục.

## Global Constraints

- SP-1: `company_work_areas` có `company_id`, ép luật theo dòng; mọi truy vấn qua `withCompany`. Không quyền mới.
- Không lời gọi AI nào thêm; `about` không bao giờ vào thân `/api/v1/imports/suggest`; ba tệp thuần không nhập `src/ai`.
- Bốn dấu `keep · fixed · ask · block`, không dấu thứ năm. Trường được bổ sung chỉ gồm dự án, phân khu, loại hình, số tầng.
- Thứ hạng nguồn: máy bổ sung < theo danh mục < nhập từ tệp < sàn gõ.
- Chưa trả lời thì không ghi. Trước khi mở lần nhập, hàng này không thêm câu lệnh ghi nào (tra mã vẫn khớp căn chờ như hôm nay).
- Chữ trên màn đến từ `ontology/labels.yaml` (nhãn ≤ 17 ký tự) hoặc `ui/copy.ts`; chú thích mã không chứa chữ nhãn.
- Migration 066, trang quyết định 0092. Không sửa migration đã vào main, không chạm `khai-niem.mjs`.
- Không tệp bài cũ nào của nạp tệp đổi; phải đổi thì ghi bảng «Bài cũ đổi» trong Notes trước khi chấm.
- Tệp mẫu chỉ dùng tên hư cấu, `[Tên]`, `0900 000 0xx`.
- `import-wizard.tsx` (1003 dòng), `store.ts` (952), `table.ts` (742) chỉ thêm lời gọi; luật nằm ở tệp mới.

## Review Focus

1. Đổi dự án ở một trang hay một nhóm hẹp hơn: phân khu của dự án rộng hơn không được dính theo. → Việc 2.
2. Cột Dự án ghi một tên không ai biết: dòng ấy không được nhận dự án chung của tệp; máy hỏi theo tên. → Việc 2.
3. Đổi cột mã căn ở bước 2 sau khi đã chốt: dòng nhóm phải tính lại theo cột mới. → Việc 7.
4. Người khác nạp xong một tệp giữa lúc xem trước và áp: điều đã chốt không được đổi theo. → Việc 8.
5. «3-5 tầng», «3,5 tầng», «tầng 5»: không đọc ra số tầng nào. → Việc 3.

## Thứ tự và chỗ chờ

Mọi tệp phải chờ nằm ở cuối, nên sáu việc đầu viết được ngay khi chủ kho chốt.

| Đợt | Việc             | Tệp phải chờ                                                                                                                                  | Chờ hàng nào                       |
| --- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Một | 1, 2, 3, 4, 5, 6 | không có                                                                                                                                      | không                              |
| Hai | 7, 8             | `ImportRun.yaml`, `store.ts`, `column-facts.ts`, `cell-readers.ts`, `cell-value.ts`, `mark.ts`, `read-file.ts`, `wiki/entities/import-run.md` | `nap-tep-co-khong-giu-chu` (dãy A) |
| Ba  | 9                | `import-wizard.tsx`, `read-from-file.tsx`, `luong-nhieu-buoc.md`                                                                              | NT-P, PR #394                      |
| Bốn | 10               | `db/tests/cach-ly.sql`                                                                                                                        | PR #393                            |

Đợt hai và đợt ba đổi chỗ được cho nhau nếu #394 vào trước. Trước khi mở lượt chấm 1 thì báo giám sát, vì hàng `nap-tep-loi-excel-moi` chỉ được gộp trước mốc ấy.
Trong đợt một, việc 2 đến 5 không phụ thuộc nhau sau khi việc 1 xong.

## Kiểu dùng chung (`src/modules/imports/file-context.ts`)

```ts
export type PriceUnit = "Billion" | "Million" | "Dong" | "MillionPerSqm";
export type ContextSource =
  | "unit-codes"
  | "file-name"
  | "sheet-name"
  | "title-row"
  | "column"
  | "group-row"
  | "values"
  | "work-area"
  | "person";
/** Một bối cảnh và tầm áp. from ≤ dòng < to, đếm trong bảng đã đọc. */
export interface ImportContext {
  scope: "file" | "sheet" | "column" | "group";
  from?: number;
  to?: number; // sheet, group
  column?: number;
  text?: string; // column: khoá nhóm của chữ trong ô
  project?: { choice: ProjectChoice; name: string } | null; // null: ô nói một tên không ai biết
  complexName?: string;
  propertySubType?: ListingPropertySubType;
  priceUnit?: PriceUnit;
  source: ContextSource;
}
/** Bằng chứng trình duyệt gửi; không lưu. */
export interface FileOrigin {
  fileName: string;
  sheets: { name: string | null; from: number; to: number; titleRows: string[] }[];
}
export interface SupplementAnswers {
  blank?: SuppliedField[]; // «Để trống»
  kinds?: Record<string, "keep" | "change">; // khoá nhóm chữ Loại hình của sàn
  stories?: "take" | "blank";
}
export interface FileAbout {
  origin: FileOrigin;
  contexts?: ImportContext[]; // vắng = xin máy đoán; có = đã chốt, không đoán lại
  notes?: "not-units" | "rows"; // câu chung cho dòng chữ lạ
  supplement?: SupplementAnswers;
}
```

---

### Việc 1: Khái niệm, migration, quyền, tệp mẫu và bàn đo

**Files:** Create `db/migrations/066_boi_canh_va_vung_lam_viec.sql`, `tests/fixtures/nhap-excel/boi-canh/**`,
`_acceptance/…/rang/{chay.sh,hai-chieu.mjs}`, `tests/db/nap-tep-boi-canh.db.test.ts`. Modify `ontology/entities/{CompanyWorkArea,PendingUnit,Listing}.yaml`,
`ontology/{actions,labels}.yaml` (chỉ thêm dòng), từ điển của `ImportContext` qua `tools/ledgers.py`, `src/generated/**` (qua `make gen`), `tests/db/bang-quyen.db.test.ts` (chỉ thêm ca của bảng mới).
**Phục vụ:** E11, nền cho E3, E4, E6, E9, E17. **independent:** false (mọi việc sau cần nó).

**Produces:**

- `company_work_areas(id, company_id, subdivision_key → catalog_nodes, pending_subdivision_id cặp (id, company_id), subdivision_name ≤200,
complex_name ≤200, complex_key not null default '', property_sub_type, price_unit, created_at, last_used_at)`; đúng một trong hai
  khoá dự án; duy nhất theo `(company_id, coalesce(subdivision_key, pending_subdivision_id::text), complex_key)`.
- `listings.stories integer ≥ 1`, `stories_source in ('Typed','File')`, có cả hai hoặc không; `property_sub_type_source` nhận thêm `Supplemented`.
- `company_pending_units.complex_name ≤200, project_source, complex_source in ('Typed','File','Supplemented')`; nguồn chỉ có khi có giá trị.
- Quyền: đọc theo `importListings`, thêm và sửa theo `continueImport`, gỡ theo `undoImport`; mỗi luật hỏi quyền một lần cho cả câu lệnh.

- [ ] Viết ca «AC-10 · two companies»: bảng ép luật (`company_work_areas: row security not forced`); sàn B đọc, thêm, sửa, gỡ dòng của A đều 0 dòng;
      Đầu khách và Quản trị sàn bị từ chối. Chạy, thấy đỏ vì thiếu bảng.
- [ ] Viết ontology, nhãn, `make gen`, migration 066 theo khuôn 061; `CompanyWorkArea.propertyType` đổi thành `propertySubType`. Chạy migration
      hai lần: lần hai không đổi gì.
- [ ] Viết tệp mẫu bằng tay: tệp 450 dòng, tệp hai trang hai dự án, tệp có cột dự án, tệp có dòng nhóm ở dòng 190, tệp không nói dự án;
      `dap-an.json` viết trước khi có mã.
- [ ] `chay.sh E1…E12, E16, E17, anh`: thiếu tệp bài thì thoát 4, không ca nào chạy thì thoát 3, `DATABASE_URL=` và `ANTHROPIC_API_KEY=` rỗng, dãy `ntg` cổng 5640.
      `hai-chieu.mjs` chạy ở một bản sao của cây: với mỗi chiều đỏ của `evals.yaml` thay đúng một chỗ trong mã, chạy phép đo, đòi đúng câu ghim, rồi chạy lại bản gốc đòi xanh.
- [ ] `npm run typecheck`, `make ontology`, ca «AC-10» xanh. Commit `feat(db): work areas, pinned contexts and value sources for imports`.

### Việc 2: Đoán bối cảnh

**Files:** Create `src/modules/imports/file-context.ts`, `tests/nap-tep-boi-canh.test.ts`. **Phục vụ:** E1. **independent:** true.

**Produces:**

```ts
export interface ContextNames {
  projects: readonly ProjectOption[];
  complexes: readonly { subdivisionKey: string; name: string }[];
  areas: readonly WorkArea[];
}
export interface AboutLine {
  id: string;
  field: "project" | "complex" | "kind" | "priceUnit";
  at?: string; // at: tên trang hay tên cột
  context: ImportContext | null;
  example: string;
  mark: Mark;
  source?: ContextSource;
  also?: { source: ContextSource; name: string };
  why: AboutWhy; // initials | two-places | few-codes | two-areas | unknown-name | sure | none
}
export function guessContexts(i: {
  origin: FileOrigin;
  columns: readonly ColumnMatch[];
  rows: readonly (readonly string[])[];
  unitProjects: readonly { subdivisionKey: string; count: number }[];
  codeRows: number;
  names: ContextNames;
}): AboutLine[];
export function settledOf(lines: readonly AboutLine[]): ImportContext[]; // bỏ mọi dòng ask
export function contextAt(
  all: readonly ImportContext[],
  row: number,
  cells: readonly string[],
): RowContext; // từng điều: nhóm → cột → trang → tệp
```

Luật: thứ tự cùng tầm là mã căn, tên tệp, dòng trên tiêu đề. Mã căn chắc khi mọi căn tìm thấy cùng một dự án và chiếm ít nhất nửa số dòng có mã; ít hơn thì hỏi.
Tên khớp theo từ trọn vẹn đã bỏ dấu, tên dài thắng. Viết tắt là cụm chữ hoa từ hai chữ trở lên. Phân khu ở tầm tệp hay trang bị bỏ khi dự án đến từ tầm hẹp hơn.
Cột Dự án nhận `du an, ten du an`; cột Khu nhận `khu, phan khu`; đích của cột trong bảng ghép không đổi.

- [ ] Bài «file context guess» chạy ma trận của `dap-an.json`, sáu câu đỏ của E1, và: `contextAt` với trang B trong tệp A phân khu «Bến Thuyền» → B, không phân khu;
      cột ghi tên lạ → `project` null và một dòng hỏi `unknown-name`; hơn mười tên lạ → mười dòng hỏi và một câu đếm phần còn lại. Thấy đỏ, viết mã, thấy xanh. Commit `feat(imports): guess what a file is about`.

### Việc 3: Dòng nhóm và luật bổ sung

**Files:** Create `src/modules/imports/{group-rows,supplement}.ts`, `tests/nap-tep-boi-canh-nhom.test.ts`, `tests/nap-tep-boi-canh-bo-sung.test.ts`.
**Phục vụ:** E5, phần đơn vị của E8. **independent:** true.

**Produces:**

```ts
export function readTextRows(
  rows,
  unitAt: number,
  names: ContextNames,
): { textRows: number[]; groups: ImportContext[]; notes: number[] };
export type SuppliedField = "project" | "complex" | "kind" | "stories";
export function storiesIn(text: string): number | null;
export interface Fill {
  field: SuppliedField;
  value: string | number;
  cells: number;
  mark: Mark;
  source: ContextSource | "File";
  ask?: "change" | "take";
  raw?: string;
}
export function supplementRow(
  ctx: RowContext,
  cell: { kind?: CellMark; finish?: string },
  a: SupplementAnswers,
): {
  kind?: { value: ListingPropertySubType; source: "Supplemented" | "Typed" };
  stories?: { value: number; source: "File" };
};
export function fillsOf(
  marked: MarkedTable,
  rows,
  all: readonly ImportContext[],
  a: SupplementAnswers,
): Fill[];
```

Dòng nhóm: đúng một ô có chữ, ô ấy không đọc được là mã căn, không phải số, và ô mã căn trống (hoặc chính nó là ô chữ). Dự án mới bỏ phân khu trước;
dòng không khớp điều gì vào `notes` và không cắt nhóm. Ô lỗi công thức không phải ô trống. Số tầng là số nguyên đứng ngay trước «tầng», không đọc khoảng hay số lẻ.

- [ ] Bài «group rows» và «supplement rules» theo đáp án viết trước, năm câu đỏ của E5, bốn câu đỏ của E8, và: `storiesIn` với «3-5 tầng», «3,5 tầng», «tầng 5», «Thô» → null;
      «Thô 5 tầng», «hoàn thiện 4 tầng», «5 tầng 1 tum» → 5, 4, 5. Đỏ, viết mã, xanh. Commit `feat(imports): group rows and the three supplement rules`.

### Việc 4: Nguồn «Máy bổ sung» và số tầng trên tin

**Files:** Modify `src/modules/listings/{unit-attributes,create,save-door,listings-http,inventory-read,load-sql}.ts`, `src/modules/listings/ui/attribute-cells.ts`,
`src/app/(app)/unit-attribute-words.ts`; Test `tests/nap-tep-boi-canh-nguon.test.ts`. **Phục vụ:** E9. **independent:** true.

**Produces:** `AttributeSource = "Supplemented" | "File" | "Typed"`, `RANK {Supplemented:0, File:1, Typed:2}`;
`effectiveAttributes` chọn giá trị danh mục khi nguồn riêng là `Supplemented` và danh mục có giá trị (`source: "Catalog"`, `differs: false`);
`effectiveStories(own: Pick<Listing,"stories"|"storiesSource">, catalog: number | null | undefined): EffectiveAttribute<number>`;
`NewListing.settled?: { propertySubType?: { value; source: "Supplemented" | "Typed" }; stories?: { value: number; source: "File" } }`.

- [ ] Bài: hạng nguồn trên ma trận (ba nguồn × danh mục có, trùng, vắng); người sửa ô `Supplemented` → `Typed`, bấm hoàn tác ô ấy → về `Supplemented`;
      dữ liệu trang khách không chứa nguồn nào. Đỏ, viết mã, xanh; bài cũ của `listings`, `sharing` xanh. Commit `feat(listings): a value the machine supplied, below the catalog`.

### Việc 5: Căn chờ khớp và vùng làm việc

**Files:** Create `src/modules/company-config/work-areas.ts`. Modify `src/modules/company-config/{store,import-learn,server}.ts`. Test trong `tests/db/nap-tep-boi-canh.db.test.ts`.
**Phục vụ:** E4, E6. **independent:** true.

**Produces:**

```ts
export interface WorkArea { project: ResolvedProject; subdivisionName: string; complexName?: string; propertySubType?: string; priceUnit?: string; lastUsedAt: string }
export function readContextNames(run: RunAs): Promise<ContextNames>;               // vùng trỏ tới dự án không còn dùng thì bỏ
export function rememberWorkAreas(run: RunAs, used: readonly WorkArea[]): Promise<void>; // ghi theo thứ tự khoá, để hai người áp cùng lúc không khoá chéo
export function forgetWorkAreas(run: RunAs, pairs: readonly WorkArea[], stillUsed: readonly WorkArea[]): Promise<void>;
export interface UnitPlace { project?: ResolvedProject; projectSource?: AttributeSource; complexName?: string; complexSource?: AttributeSource }
addPendingUnit(run, { rawCode, buildingText?, unitText?, place?: UnitPlace })
setUnitProject(c, ids, project, { onlyWithout?, source?: AttributeSource })         // mặc định Typed
lookupManyInCompany → { source: "pending"; pendingId; unitKey; project: ResolvedProject | null }
```

- [ ] Ca cửa: thêm căn kèm chỗ và nguồn; `onlyWithout` không đổi căn đã có dự án; người đổi dự án thì nguồn thành `Typed`; hai mươi lần ghi đồng thời cùng cặp → một dòng, không lỗi;
      `forgetWorkAreas` với một lần khác còn dùng → dòng còn, theo lần ấy. Đỏ, viết mã, xanh; `du-an-cho-khop` cũ xanh. Commit `feat(company-config): work areas and the place of a waiting unit`.

### Việc 6: Hai khối màn và hồ sơ căn

**Files:** Create `src/modules/imports/ui/{file-context,supplement}.tsx`, `tests/nap-tep-boi-canh-khoi.test.tsx`. Modify `src/modules/imports/ui/copy.ts`,
`src/modules/listings/{record,inventory-read}.ts`, `src/modules/listings/ui/{listing-record-full.tsx,unit-fields.ts}`. **Phục vụ:** E8, E9, phần khối của E2. **independent:** false.

**Consumes:** việc 2, 3, 4, 5. **Produces:** `<FileContextBlock lines onAnswer(id, answer) groupRows noteRows notes onNotes />`: bốn dòng, dự án dùng `ProjectField`, ba điều kia dùng `Select` có «Để trống»;
`<SupplementBlock fills answers onAnswer />`; `WaitingUnitRead` có `complexName`, `projectSource`, `complexSource`; hồ sơ căn hiện nguồn dưới Dự án, Phân khu, Loại hình, Số tầng.

- [ ] Bài jsdom trên từng khối: bốn dòng đúng thứ tự, «Đúng» bớt một câu, «Dự án khác» xoá ô và giữ con trỏ; số ô và dấu bằng đáp án; «Giữ của sàn», «Đổi thành …», «Lấy», «Để trống» trả đúng
      `SupplementAnswers`; hồ sơ đọc «Máy bổ sung». Đỏ, viết mã, xanh. Commit `feat(imports): the two blocks a person answers once`.

### Việc 7: Bảng xem trước biết bối cảnh và đơn vị giá

**Files:** Modify `src/modules/imports/{shape,read-file,mark,cell-value,cell-readers,column-facts,table,store,imports-http,index}.ts`, `ontology/entities/ImportRun.yaml`; Test `tests/nap-tep-boi-canh-gia.test.ts`, `tests/nap-tep-boi-canh-bang.test.ts`.
**Phục vụ:** E7, E10, phần xem trước của E3 và E6. **independent:** false.

**Consumes:** việc 2, 3, 5. **Produces:**

- `import_runs.contexts jsonb not null default '[]'` thêm vào 066 cùng lúc với thuộc tính `ImportRun.contexts`: ca «mo hinh khop bang that» đòi hai bên cùng một tập, và `ImportRun.yaml`
  phải chờ dãy A. Nhánh chưa đẩy trước việc này, nên 066 ra khỏi máy chỉ một lần.
- `tableOfShape` và `ReadTable` có thêm `origin: Omit<FileOrigin, "fileName">`; tối đa mười dòng trên tiêu đề, mỗi dòng 200 ký tự.
- `PREVIEW`, `OPEN`, `BATCH` nhận `about?` (`.strict()`, tối đa 2.000 bối cảnh, `from < to`, dự án qua `isProjectChoice`); `SUGGEST` không nhận.
- `markTable(input, ctx, choices)` với `ctx.contexts?`: vắng thì không đổi gì. `ColumnFacts.textRows?: number[]` ghim ở cột mã căn và dịch theo lượt như `leftRows`.
- `RowOutcome.context?: RowContext`, `RowOutcome.settled?` (kết quả `supplementRow`); lý do ô mới `other-project`, `context-differs`; `context-differs` ghi chữ của sàn như `proposal-against`.
- `keptCellsOf` giữ nguyên chữ của mỗi dòng nhóm và dòng chữ lạ với lý do `context-row`; các dòng ấy không vào `createCount`.
- `MarkedTable.about?: { lines: AboutLine[]; groupRows: number; noteRows: number; fills: Fill[] }`.
- `ColumnFacts.priceUnit?: "billion" | "million" | "dong" | "per-sqm"`: số trần dưới một triệu đọc theo đơn vị đã chọn, từ một triệu trở lên là đồng; `dong` thì số trần dưới một triệu là hỏi;
  `per-sqm` thì mọi số trần là hỏi; ô tự ghi đơn vị theo ô.

- [ ] Bài «price unit of the file» trên ma trận của E7; bài bảng: đổi cột mã căn → `textRows` tính lại; căn chờ khớp ở dự án khác → `ask`, `other-project`, không tạo tin;
      không có `about` → kết quả bằng từng byte trên mọi tệp mẫu cũ. Bài «no new model call»: thân gửi đi giống nhau khi có và không có bối cảnh. Đỏ, viết mã, xanh. Commit `feat(imports): the preview reads each row in its context`.

### Việc 8: Mở, ghi lượt, hoàn tác

**Files:** Modify `src/modules/imports/{store,imports-http}.ts`; Test `tests/db/nap-tep-boi-canh.db.test.ts`. **Phục vụ:** E3, E4, E6, E9, E17. **independent:** false.

**Consumes:** việc 1, 4, 5, 7. **Produces:** `tableHash(headers, choices, about?)` (vắng `about` thì cùng dấu vân tay như hôm nay); `openImport` tạo dự án mới một lần rồi ghim bối cảnh đã phân giải, gồm
các nhóm; `writeBatch` đọc bối cảnh ghim, tạo căn chờ khớp kèm `place`, gọi `setUnitProject(…, { onlyWithout: true, source })` cho căn có sẵn; lượt cuối gọi `rememberWorkAreas`
và ghi `learned.workAreas`; `undoImport` gọi `forgetWorkAreas` với các lần còn sống. Nguồn của dự án là `File` khi đến từ ô của chính dòng, còn lại `Supplemented`.

- [ ] Ca AC-2, AC-3, AC-5, AC-6, AC-7 của `evals.yaml` qua cửa thật, đọc lại bằng SQL với vai chủ bảng, thêm ca: người khác áp một dự án khác giữa xem trước và mở → lần này vẫn ghi điều đã chốt.
      Thấy đỏ trên mã của việc 7, viết mã, thấy xanh. Commit `feat(imports): every batch writes the context it was opened with`.

### Việc 9: Nối hai khối vào màn Nạp tệp

**Files:** Modify `src/modules/imports/ui/{import-wizard,read-from-file,column-mapping}.tsx`, `design/patterns/luong-nhieu-buoc.md` (hai ngoại lệ khuôn); Create `tests/nap-tep-boi-canh-man.test.tsx`.
**Phục vụ:** E2, E8, E14. **independent:** false.

**Consumes:** việc 6, 7, 8. **Produces:** wizard giữ `about` cạnh `choices`; «Tiếp» ở bước 1 gửi `settledOf` cộng câu đã trả lời rồi mới sang bước 2; đổi trang hay hàng tiêu đề thì bỏ câu trả lời và đoán lại;
khối bổ sung nằm dưới bảng ghép; bước Xem trước có thêm cột cho mỗi trường được điền mà tệp không có cột.

- [ ] Bài jsdom «what is this file about» trên `ImportWizard` thật theo E2, gồm đếm lời gọi ghi bằng 0. Đỏ, viết mã, xanh. Commit `feat(imports): ask once what the file is about`.

### Việc 10: Trình duyệt, cách ly, khuôn, tri thức

**Files:** Create `tests/e2e-db/nap-tep-boi-canh.spec.ts`, `wiki/decisions/0092-boi-canh-lan-nhap-va-may-bo-sung.md`. Modify `db/tests/cach-ly.sql`,
`design/screens/nhap-tep.yaml`, `architecture/modules.yaml` (khi cần), `wiki/entities/{company-work-area,import-run,pending-unit}.md`, `wiki/log/`. **Phục vụ:** E11–E16. **independent:** false.

- [ ] Bài trình duyệt theo E12 ở 1024, 1440 và 360, sáng và tối, bằng bàn phím, có axe; `chay.sh anh` chụp năm ảnh của E13.
- [ ] Ca A/B của `company_work_areas` trong `cach-ly.sql`.
- [ ] `hai-chieu.mjs`: mọi chiều đỏ của E1–E12, E16, E17 ra đúng câu ghim, bản gốc xanh. Kết quả vào `evidence/hai-chieu.md`.
- [ ] Trọn `tests/db`, `make check`, `make e2e` trên Mini M6, từng cái một. Sàn thiết kế, trang quyết định, nhật ký. Đẩy nhánh, mở PR, vào chấm.

## Giá phải trả đã biết

- Đơn vị giá đã chọn chỉ áp cho số trần dưới một triệu; từ một triệu trở lên máy luôn đọc là đồng, vì «12.500.000.000 tỷ» không phải giá nhà.
- Dự án mới người tạo khi áp vẫn còn sau hoàn tác, như dự án tạo ở Thêm căn hôm nay: vai ứng dụng không có quyền gỡ dự án sàn tự tạo.
- Trong lúc chờ PR sửa câu `on1`, ghim lại hồ sơ `nap-tep-khai-niem-moi` sẽ đỏ ở đúng câu ấy.
