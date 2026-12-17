# Kế hoạch — nap-tep-ai-gioi-han-goi (hàng NT-K)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (native, main loop) to implement this plan
> task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tiền AI khi nạp tệp có trần cho mỗi sàn mỗi ngày, sàn hết lượt vẫn nạp được tệp, và chủ kho có lệnh để đặt khoá AI.

**Architecture:** Bảng `import_ai_call_days` giữ số lượt của một sàn trong một ngày. Cửa `POST /api/v1/imports/suggest` lấy
một lượt bằng một câu lệnh, trong một giao dịch ngắn đóng trước khi gọi Claude. Hai ngưỡng đọc từ biến môi trường ở
`src/modules/imports/suggest.ts`. `make dat-khoa` hỏi thêm khoá AI, `make deploy` đẩy bốn biến không bắt buộc sang Vercel.

**Tech Stack:** TypeScript, Next.js 16, Postgres (luật theo dòng), `@anthropic-ai/sdk` 1.6, zod, Vitest, Playwright, Node cho
công cụ đưa bản lên.

**Spec:** `docs/superpowers/specs/2026-12-17-nap-tep-ai-gioi-han-goi-design.md` · hợp đồng
`_acceptance/nap-tep-ai-gioi-han-goi/contract.md` (chủ kho duyệt 2026-12-17: Hỏi-1 không đo lại, Hỏi-2 50 lần và 40 cột) ·
phép đo `evals.yaml` và `rang/chay.sh` cùng thư mục.

## Global Constraints

- `IMPORT_AI_CALLS_PER_DAY` mặc định 50, `0` là tắt AI. `IMPORT_AI_MAX_COLUMNS` mặc định 40, nhỏ nhất 1. Giá trị trống hay
  sai trở về mặc định, không bao giờ thành không giới hạn.
- Ngày tính theo giờ Việt Nam: ngày mới bắt đầu lúc 17:00:00Z.
- Hết lượt: 429 `rate-limited`, không lời gọi nào ra ngoài. Không đếm được: 500, không gọi Claude.
- Một lượt gửi nhiều nhất một yêu cầu. Lời gọi hỏng, quá giờ hay bị từ chối vẫn tính một lượt.
- Không tính lượt khi không có cột để hỏi, dòng tiêu đề chưa chắc, không có khoá, hay trần là 0.
- Chỉ `src/modules/imports/suggest.ts` được nhập `src/ai` trong mô-đun nạp tệp.
- Migration là `db/migrations/052_dem_luot_goi_ai.sql`; tên và chú thích tiếng Việt. Vai ứng dụng không xoá dòng nào.
- Không sửa màn, không thêm nhãn. Không gọi API thật; mọi lệnh kiểm để trống `ANTHROPIC_API_KEY`.
- Giá trị khoá không hiện ở dòng in nào. Khoá thử trong bài kiểm ghép từ hai đoạn chữ, để bộ quét khoá không đọc nhầm.
- Dãy U giữ khoá `s4` thì trên Studio chỉ chạy bài hẹp từng tệp, không bài cơ sở dữ liệu. Bài ấy chờ khoá nhả hoặc chạy trên
  Mac mini qua kit. Dãy A dùng `DB_LANE=a DB_PORT=5583`, `PORT=3483`.

## Review Focus

1. Ngưỡng gõ quá lớn (`99999999999`): về mặc định, không làm cửa trả 500 vì tràn số của Postgres (task 2).
2. Ngưỡng có khoảng trắng: `20` là 20; chỉ khoảng trắng thì là trống (task 2, và task 7 khi đẩy sang Vercel).
3. Chủ kho hạ trần giữa ngày xuống dưới số đã dùng: 429 ngay, số đếm giữ nguyên (task 3).
4. Claude trả lời chậm: lời gọi đang chờ không giữ kết nối cơ sở dữ liệu, người khác vẫn dùng được (task 3).
5. Người không có quyền nạp tệp gọi cửa: 403, và sàn không mất lượt nào (task 3).

## Thứ tự và tệp phải chờ

| Nhóm        | Task | Chờ gì                                                      |
| ----------- | ---- | ----------------------------------------------------------- |
| A, làm ngay | 1–5  | Task 3 và 4 chờ giám sát cho chạm tệp và chờ lượt chạy      |
| B, sau 337  | 6–7  | PR 337 của NT-G gộp, nhánh đã lấy `main` mới, giám sát nhắn |
| C, kết      | 8    | Task 1–7 xong                                               |

Từ task 3 tới hết task 6, bộ cách ly trên nhánh đỏ vì bảng mới chưa được khai. Điều này biết trước; PR vẫn là nháp, và chưa
xin lượt chấm khi nó còn đỏ.

---

### Task 1: Đếm mỗi cột một lần vào trần 20 trường

Phục vụ E1 (AC-6) · `independent: false` (cùng tệp với task 2)

**Files:**

- Modify: `src/modules/imports/suggest.ts` (`customOf`, `guardSuggestions`)
- Test: `tests/nap-tep-ai-de-xuat.test.ts` (khối `describe("the limit of twenty fields")` mới)

**Interfaces:**

- Produces: `guardSuggestions(raw, ctx)` giữ nguyên chữ ký.

- [ ] **Step 1: Viết bài đỏ.** Đọc 54 tệp CSV của `evals/nap-tep-ai` và `tests/fixtures/nhap-excel/ghep-cot/dang-that.xlsx`.
      Với mỗi số trường sẵn có `n` trong `[0, 5, 8, 10, 12, 19]`, tính cột bằng `matchColumns(headers, layerWith(n), choices,
rows)`, `choices` lấy từ `asPersonMeetsIt`. Mỗi cột được hỏi nhận một trường riêng tên mới `Đề xuất <index>`. Số mong
      đợi bài tự tính, không gọi hàm nào của `suggest.ts` ngoài `requestOf`:

```ts
const isNew = (c: ColumnMatch) => !!c.target && "newField" in c.target && c.why !== "field-refused";
const settled = asked.filter((a) => isNew(columns[a.index]!)).length;
const free = Math.max(0, 20 - n - columns.filter(isNew).length);
const want = settled + Math.min(asked.length - settled, free);
expect(kept.length, `${file} · ${n} trường`).toBe(want);
expect(n + fieldsAfter(columns, kept)).toBeLessThanOrEqual(20);
```

      Bài in `đọc 55 tệp, 0 tệp không đọc được`. Thêm ba ca tính tay: sàn 10 trường, 8 cột đều đã định thành trường mới thì
      giữ 8; sàn 19 trường, 5 cột khác thì giữ 1; cột A đã nhận đề xuất, cột B lấy đúng tên cũ của A thì B bị bỏ.

- [ ] **Step 2: Chạy, thấy đỏ.** `bash _acceptance/nap-tep-ai-gioi-han-goi/rang/chay.sh E1`. Số đề xuất thiếu phải khớp mốc
      của thiết kế: 13, 71, 142, 182, 191, 0. Lệch mốc thì dừng và tìm nguyên nhân trước khi sửa mã. Lưu đầu ra vào
      `_acceptance/nap-tep-ai-gioi-han-goi/evidence/do-truoc-e1.txt`.
- [ ] **Step 3: Sửa.** Cột đã nhận đề xuất trường riêng rời danh sách trường đếm. Tên cũ của nó đi vào `labels` của
      `checkFieldDraft`, nơi tên bị chặn trùng mà không tính vào trần. Cột nhận đề xuất trường chuẩn vẫn giữ chỗ, vì người
      dùng có thể từ chối đề xuất ấy. Không sửa `company-config`.
- [ ] **Step 4: Chạy lại E1.** Xanh, gồm ca cũ «drops the twenty-first custom field».
- [ ] **Step 5: Commit** `fix(imports): count each column once against the twenty-field limit`.

### Task 2: Trần số cột, hai ngưỡng cấu hình, một lượt một yêu cầu

Phục vụ E1 (AC-2, AC-4, AC-5) · `independent: false`

**Files:**

- Modify: `src/modules/imports/suggest.ts`, `src/ai/column-meaning.ts`, `.env.example`
- Test: `tests/nap-tep-ai-cot-day.test.ts`, `tests/nap-tep-ai-de-xuat.test.ts`

**Interfaces:**

- Produces, trong `suggest.ts`:
  - `export const DEFAULT_CALLS_PER_DAY = 50; export const DEFAULT_MAX_COLUMNS = 40;`
  - `export function limitOf(raw: string | undefined, min: number, fallback: number): number`
  - `AskDeps` thêm `callsPerDay?: number; maxColumns?: number; now?: () => Date`. Thiếu thì dùng mặc định, vì các bài kiểm
    ngoài vùng của hàng tự dựng `AskDeps`.
  - `suggestFrom(read, rows, deps, beforeCall?: () => Promise<void>): Promise<Suggestion[]>`

- [ ] **Step 1: Viết bài đỏ.**

```ts
for (const [open, sent] of [
  [39, 39],
  [40, 40],
  [41, 40],
  [60, 40],
])
  expect(await indexesSent(open)).toEqual(openIndexes(open).slice(0, sent));
expect(await keptFor(41, { answerAt: 41 })).toEqual([]); // the 41st open column was never sent
for (const raw of [undefined, "", "  ", "nhiều", "-1", "2.5", "99999999999"])
  expect(limitOf(raw, 0, 50)).toBe(50);
expect([limitOf("0", 0, 50), limitOf(" 20 ", 0, 50), limitOf("0", 1, 40)]).toEqual([0, 20, 40]);
expect([await suggestFrom(read, rows, { ...deps, callsPerDay: 0 }), calls]).toEqual([[], 0]);
```

      Một lượt một yêu cầu: khách thật `new Anthropic({ apiKey: "made-up", fetch })`, để nguyên số lần gửi lại mặc định. Với
      `fetch` trả 500, trả 429, và treo quá `timeoutMs`, `fetch` được gọi đúng 1 lần. Đối chứng: gọi thẳng khách ấy, không
      qua `askColumnMeaning`, với 500 thì `fetch` được gọi 3 lần.

- [ ] **Step 2: Chạy E1, thấy đỏ** ở từng nhóm trên.
- [ ] **Step 3: Viết mã.** `limitOf` nhận chuỗi chỉ gồm chữ số sau khi cắt khoảng trắng, từ `min` tới 2 147 483 647.
      `suggestFrom` cắt danh sách sau `requestOf` và đưa danh sách đã cắt cho rào kết quả. Thứ tự trong hàm: trần 0 → cột →
      khách → `beforeCall` → gọi. `beforeCall` nằm ngoài khối `try`, nên lỗi của nó không bị ghi thành lỗi của Claude.
      `askColumnMeaning` truyền `{ signal, maxRetries: 0 }`. Ca cũ so `options` với `{ signal }` sửa theo.
- [ ] **Step 4: `.env.example`** thêm hai dòng chú thích `# IMPORT_AI_CALLS_PER_DAY=50`, `# IMPORT_AI_MAX_COLUMNS=40`, kèm nghĩa
      của `0`.
- [ ] **Step 5: Kiểm hẹp** `npx vitest run --coverage.enabled=false tests/nap-tep-ai-*.test.ts` và `make typecheck`: xanh.
- [ ] **Step 6: Commit** `feat(imports): cap the columns of one guess and send one request per call`.

### Task 3: Bảng đếm lượt và 429 ở cửa

Phục vụ E2 (AC-1, AC-2, AC-5) · `independent: false` · cần lượt chạy cơ sở dữ liệu

**Files:**

- Create: `db/migrations/052_dem_luot_goi_ai.sql`, `src/modules/imports/call-days.ts`
- Modify: `src/modules/imports/imports-http.ts`, `src/app/api/v1/imports/suggest/route.ts` (chỉ chú thích: cửa nay ghi số đếm)
- Test: `tests/db/nap-tep-ai-de-xuat.db.test.ts`

**Interfaces:**

- Consumes: `suggestFrom(..., beforeCall)`, `AskDeps.callsPerDay`, `AskDeps.now`.
- Produces: `export async function takeCall(c: DbClient, limit: number, now: Date): Promise<boolean>` và
  `export class CallsUsedUpError extends Error` trong `call-days.ts`.

- [ ] **Step 1: Migration.**

```sql
create table import_ai_call_days (
  company_id uuid not null references companies (id),
  day        date not null,
  calls      integer not null check (calls > 0),
  primary key (company_id, day)
);
```

      Bật và ép luật theo dòng. Ba luật theo sàn cho đọc, thêm, sửa: `company_id = app.current_company_id()`; luật sửa có cả
      `using` và `with check`. Ba luật thu hẹp tên `import_ai_call_days_{read,insert,update}_by_permission`:
      `app.allowed('importListings') is not null`. Quyền của `quy_hang_app`: `select, insert`, `update (calls)`, không `delete`.

- [ ] **Step 2: Viết bài đỏ** trong khối `describe("NT-K E2")`, khách giả đếm lời gọi, đồng hồ do bài đặt:
  - Trần 3: mã trả về `[200, 200, 200, 429]`, thân lời thứ tư là `{ error: "rate-limited" }`, khách đếm 3; sàn B trả 200.
  - `16:59:59Z` trả 429, `17:00:00Z` trả 200; bảng có hai `day` khác nhau.
  - Cùng lúc: gieo `calls = 2`, trần 3, 10 lời từ hai bộ cửa và hai pool: một 200, chín 429, khách đếm 1.
  - Lỗi, quá giờ, từ chối: mỗi lời tăng 1. Không cột, tiêu đề chưa chắc, không khoá, trần 0: trả 200, không có dòng nào.
  - Câu đếm hỏng (chủ bảng đổi tên bảng trong bài): 500, khách đếm 0.
  - Hạ trần: gieo `calls = 5`, trần 3: 429, `calls` vẫn 5.
  - Người BA và CA: 403, không có dòng nào.
  - Pool một kết nối, khách treo: một `withCompany` khác trên cùng pool vẫn xong trước khi khách trả lời.
  - Chiều đỏ giữ trong bài: hàm chạy đua và hàm đổi ngày nhận cách lấy lượt làm đối số. `takeCall` cho đúng kết quả; bản đọc
    rồi ghi có rào chắn cho hơn 1 lời được; bản lấy ngày theo UTC hỏng ca đổi ngày.
- [ ] **Step 3: Chạy E2, thấy đỏ** vì chưa có `call-days.ts`.
- [ ] **Step 4: Viết mã.** `takeCall` là một câu lệnh, trả `rowCount === 1`:

```sql
insert into import_ai_call_days as d (company_id, day, calls)
values (app.current_company_id(), ($1::timestamptz at time zone 'Asia/Ho_Chi_Minh')::date, 1)
on conflict (company_id, day) do update set calls = d.calls + 1 where d.calls < $2
returning calls
```

      Trần 0 không tới câu này vì `suggestFrom` đã dừng trước. Cửa truyền `beforeCall` mở `withCompany` riêng, ném
      `CallsUsedUpError` khi hết lượt; khối bắt lỗi của cửa đổi lỗi ấy thành 429 và không ghi `console.error`.

- [ ] **Step 5: Chạy lại E2.** Xanh, gồm các khối (a)–(i) của NT-E và bảng quyền của mọi cửa.
- [ ] **Step 6: Commit** `feat(imports): limit the column guesses of a company per day`.

### Task 4: Trình duyệt, sàn hết lượt vẫn nạp được tệp

Phục vụ E4 (AC-1, AC-3) · `independent: false` · cần lượt chạy cơ sở dữ liệu

**Files:**

- Create: `tests/e2e-db/nap-tep-ai-gioi-han.spec.ts`

- [ ] **Step 1: Viết bài** theo khuôn `tests/e2e-db/nap-tep-ai.spec.ts`, sàn và người riêng, khổ 1440. Tệp một có các cột của
      `evals/nap-tep-ai/gia-man.json`. Tệp hai có mã căn thật của danh mục mẫu và ít nhất một cột để ngỏ.
  - Tệp một: lời đáp của cửa có mã 200, thấy «Máy đoán».
  - Tệp hai: mã 429, 0 dấu «Máy đoán», 0 dải báo lỗi; trả lời các câu, đi hết các bước, bấm Áp; Bảng hàng có căn của tệp.
  - Đối chứng dải báo lỗi: bước xem trước bị ép trả 500 thì cùng bộ chọn ấy thấy dải.
  - Có `NAP_TEP_AI_GIA` thì lời đáp phải đến từ máy chủ. Không có nó, như trong `make ci-db`, bài tự đáp 200 rồi 429 ở trình
    duyệt, và tên ca nói rõ chỉ kiểm màn. Nhờ vậy CI chung không đỏ vì thiếu biến.
- [ ] **Step 2: Chạy E4, xanh.** Rồi chạy với `IMPORT_AI_CALLS_PER_DAY=2`: đỏ vì không thấy 429. Lưu dòng đỏ vào `evidence/`.
- [ ] **Step 3: Commit** `test(imports): a company out of guesses still imports a file`.

### Task 5: `make dat-khoa` hỏi khoá AI

Phục vụ E5 (AC-7) · `independent: true`

**Files:**

- Modify: `tools/deploy/dat-khoa.mjs`, `tools/deploy/kiem-nhanh.mjs` (`SECRET_NAMES`), `docs/van-hanh/README.md` (việc 8)
- Test: `tools/deploy/dat-khoa.test.ts`

**Interfaces:**

- Produces: `ANTHROPIC_API_KEY` đứng sau `VERCEL_AUTOMATION_BYPASS_SECRET` trong `OPTIONAL`, và là câu hỏi cuối của mỗi môi
  trường.

- [ ] **Step 1: Viết bài đỏ.** Khoá thử là `sk-ant-` ghép với `moc-bi-mat-ANTHROPIC_API_KEY`.
  - Hai môi trường: khoá tới `gh secret set` qua đường nhập chuẩn, in `đặt ANTHROPIC_API_KEY`.
  - Để trống: lệnh thoát 0, khoá không được đặt; đã có sẵn thì in `giữ ANTHROPIC_API_KEY`.
  - Sai dạng: `ANTHROPIC_API_KEY: không bắt đầu bằng sk-ant-`, và chưa khoá nào được đặt.
  - Không dòng in nào có chuỗi thử, kể cả khi `gh` hỏng. `redact` che được khoá ấy.
- [ ] **Step 2: Chạy, thấy đỏ** `npx vitest run --coverage.enabled=false tools/deploy/dat-khoa.test.ts`.
- [ ] **Step 3: Viết mã và sửa việc 8 của sổ tay:** lệnh hỏi thêm khoá AI, lấy ở Claude Console, để trống được.
- [ ] **Step 4: Chạy** `dat-khoa.test.ts`, `dat-khoa-ask.test.ts`, `tests/van-hanh.test.ts`: xanh.
- [ ] **Step 5: Commit** `feat(deploy): ask for the AI key in make dat-khoa`.

### Task 6: Bộ cách ly và bảng quyền biết bảng mới (chờ PR 337)

Phục vụ E3 (AC-2) · `independent: false` · cần lượt chạy cơ sở dữ liệu

**Files:**

- Modify: `db/tests/cach-ly.sql`, `db/scripts/cach-ly.sh`, `ontology/actions.yaml`, `src/generated/**` (chỉ `make gen`),
  `tests/db/bang-quyen.db.test.ts`
- Create: `db/tests/pha-thu/luot-goi-ai-khong-ep.sql`, `db/tests/pha-thu/luot-goi-ai-doc-mo.sql`

- [ ] **Step 1: Lấy `main` mới** vào nhánh sau khi 337 gộp. `make derived`, `make gen`, cây sạch.
- [ ] **Step 2: Ca `luot-goi-ai-theo-san`.** Gieo một dòng cho A và một dòng cho B. Người của A đọc đúng 1 dòng là dòng của A;
      thêm dòng mang `company_id` của B bị `row-level security` chặn; câu sửa của A để dòng của B nguyên giá trị; người
      không có `importListings` không ghi được; `delete` bị `permission denied`; phiên chưa chọn sàn thấy 0 dòng.
- [ ] **Step 3: Khai ba luật thu hẹp** vào `luat_thu_hep`, tên ca vào `CA_SQL`, sửa các con số đếm ca trong chú thích.
- [ ] **Step 4: Hai tệp phá thử.** Bỏ ép luật: `HỎNG moi-bang-cong-ty-ep-luat-theo-dong: import_ai_call_days`. Điều kiện đọc
      thành `true`: `HỎNG luat-doc-ghi-theo-san: import_ai_call_days` và `HỎNG luot-goi-ai-theo-san`.
- [ ] **Step 5: `ontology/actions.yaml`**, hành động `importListings`, thêm ba cửa `table import_ai_call_days select`, `insert`,
      `update`; `make gen`. Bài `bang-quyen.db.test.ts` thêm ba cửa, `DB_CELLS` tăng 12.
- [ ] **Step 6: Chạy E3, `tests/db/cach-ly.db.test.ts`, `tests/db/bang-quyen.db.test.ts`, `tests/db/du-lieu-thu.db.test.ts`,
      `make ontology`:** xanh.
- [ ] **Step 7: Commit** `test(db): hold the guess counter to the company isolation suite`.

### Task 7: `make deploy` đẩy bốn biến, sổ tay (chờ PR 337)

Phục vụ E5 (AC-7) · `independent: false`

**Files:**

- Modify: `tools/deploy/len-ban.mjs`, `docs/van-hanh/README.md`, `docs/van-hanh/xoay-khoa.md`, `docs/van-hanh/dua-ban-len.md`
- Test: `tools/deploy/deploy.test.ts`, `tools/deploy/so-tay-khop.test.ts`, `tests/van-hanh.test.ts`

**Interfaces:**

- Produces: `export const OPTIONAL_VERCEL_VARS = [["ANTHROPIC_API_KEY", "encrypted"], ["CLAUDE_MODEL", "plain"],
["IMPORT_AI_CALLS_PER_DAY", "plain"], ["IMPORT_AI_MAX_COLUMNS", "plain"]]` trong `len-ban.mjs`.

- [ ] **Step 1: Viết bài đỏ**, ở cả hai môi trường:
  - Đủ giá trị: thân gửi Vercel có tám biến cũ và bốn biến mới, đúng kiểu.
  - Trống, hay chỉ khoảng trắng: thân chỉ có tám biến cũ, lệnh thoát 0. Đường ra lỗi có một dòng cho mỗi biến:
    `bỏ qua biến <TÊN> (trống) — Vercel chưa có giá trị`, hoặc `bỏ qua biến <TÊN> (trống) — giá trị cũ trên Vercel còn nguyên`.
    Đường ra chuẩn vẫn đúng một dòng mỗi bước.
  - Vercel từ chối hay không xác nhận một biến đã gửi: bước `bien` đỏ, gọi tên biến ấy.
  - Khoá thử không có trong dòng in nào.
  - `so-tay-khop`: khối `deploy.yml` của sổ tay có đủ bốn biến ở cả hai việc. Bỏ một tên khỏi bản sao thì bài gọi đúng tên ấy.
  - `van-hanh`: bảng biến có bốn biến; `xoay-khoa.md` có khoá AI; sổ tay có `IMPORT_AI_CALLS_PER_DAY=0` để tắt, câu gõ `50` để
    về mặc định, và câu nói khoá chỉ tới bản chạy sau khi PR sửa `deploy.yml` đã gộp.
- [ ] **Step 2: Chạy E5, thấy đỏ.**
- [ ] **Step 3: Viết mã và sổ tay.** Xác nhận và từ chối xét trên đúng các biến đã gửi.
- [ ] **Step 4: Chạy lại E5:** xanh.
- [ ] **Step 5: Commit** `feat(deploy): push the AI key and its limits to Vercel`.

### Task 8: Quyết định, nhật ký, chạy thử mọi phép đo

Phục vụ mọi tiêu chí · `independent: false`

**Files:**

- Create: `wiki/decisions/0084-gioi-han-goi-ai-khi-nap-tep.md`, một mục `wiki/log/` bằng `make log`
- Modify: `_acceptance/nap-tep-ai-gioi-han-goi/**`

- [ ] **Step 1: Trang 0084:** đếm theo ngày trong Postgres, hai ngưỡng, căn cứ và bốn lối đã bỏ của thiết kế. Nối từ 0082.
- [ ] **Step 2: Đường nền** qua lượt của đợt, nếu tới đây vẫn chưa có.
- [ ] **Step 3: Chạy E1–E5 trên đúng đỉnh nhánh**, rồi `make check`. Báo giám sát một dòng kết quả (luật 42).
- [ ] **Step 4: Rà mã** bằng người rà tươi: mã, cơ sở dữ liệu, bảo mật. Sửa lỗi nặng rồi chạy lại phép đo liên quan.
- [ ] **Step 5: Xin lượt `s4`**, không trước 03:00 ngày 18/12 và sau NT-G.

## Ngoài kế hoạch này

- PR riêng sửa `.github/workflows/deploy.yml` để truyền bốn biến: máy mở sau task 7, chủ kho gộp. Trước khi PR ấy gộp, AI vẫn
  tắt ở bản thử và bản chính thức.
- Ghim lại hồ sơ NT-E đã ký, vì `src/modules/imports/**` đổi: xin lượt ghim lại ở bước gộp.
