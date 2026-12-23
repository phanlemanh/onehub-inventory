# Nhận căn và đổi người giữ (18d) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đầu chủ nhận một căn chưa ai giữ bằng nút ở đáy hồ sơ; Trưởng nhóm đổi người giữ một căn qua «…»; mười quyền
«của tôi» đi theo người giữ mới; mỗi việc ghi một dòng Lịch sử.

**Architecture:** Hai hàm đặc quyền trong cơ sở dữ liệu (`app.claim_listing`, `app.change_list_agent`, migration 054)
làm việc ghi, một trigger chặn vai API sửa thẳng người giữ. Hai cửa `/api/v1` mỏng trong module `listings`
(`keeper.ts`) mở cửa chung theo quyền, gọi hàm và ghi Lịch sử trong cùng giao dịch. Màn thêm một nút ở đáy hồ sơ và một
mục trong «…» mở hộp chọn Đầu chủ.

**Tech Stack:** Postgres (plpgsql, RLS), Next.js 16 route handlers, React 19, Vitest, Playwright.

**Spec:** `_acceptance/nhan-can-va-doi-nguoi-giu/design.md` · hợp đồng `contract.md` · phép đo `evals.yaml` (E1–E17).

## Global Constraints

- Migration số **054**, tên `db/migrations/054_nhan_can_doi_nguoi_giu.sql`, dòng đầu và chú thích bằng tiếng Việt; chỉ
  thêm, không sửa migration đã commit.
- Hai hàm theo năm điều của giám sát (như `app.remove_listing`, 044): sàn lấy từ phiên; `set search_path = pg_catalog,
  pg_temp`, tên bảng đủ schema; chủ hàm `quy_hang_identity`, `grant execute` chỉ cho `quy_hang_app`; gọi chéo sàn không
  đổi gì; không SQL động.
- Thứ tự khoá trong cả hai hàm: dòng `company_members` (`for share`) trước, dòng `listings` (`for update`) sau — cùng thứ
  tự với bàn giao 18a.
- «Căn đóng» (Hỏi-6) = `standard_status in ('Closed','Withdrawn')`.
- Mã người, không tên, trong `listing_events.change` (quyết định 0057).
- Chữ người dùng thấy lấy từ `ontology/labels.yaml` qua `label(...)`; không chữ cứng trong `src/`. Câu chữ đúng nguyên
  văn của bảng trạng thái trong `design.md` §3.
- Tệp chung (`labels.yaml`, `actions.yaml`, `design/patterns/ho-so-can.md`, `design/behaviors.md`,
  `design/screens/inventory.yaml`, `wiki/entities/listing.md`): chỉ thêm dòng, không sửa dòng có sẵn (chồng với DT-7).
- Dữ liệu thử dùng `[Tên]`, `0900 000 0xx`.
- Không sửa kỳ vọng bài kiểm cũ nào ngoài ca `dang-ban-chi-nguoi-giu` của `tests/e2e-db/bang-hang-that.spec.ts` (E15).
- Sửa `src/modules/listings/ui/record-parts/history.tsx` → báo giám sát một dòng (bài E8 `hoi-dau-chu-bao-sai` của hàng
  khác đọc tệp này).

## Review Focus

1. Căn đã xoá (`removed_at` có) mà ai đó nhận hay đổi → `not-found`, không dòng nào đổi — ca `nhan-can` và
   `doi-nguoi-giu` của Task 2 mỗi ca thêm một assert cho căn đã xoá.
2. Đầu chủ đã bị khoá bấm «Nhận căn» từ trang còn mở → `forbidden`, không đổi — ca `ai-lam-duoc` (Task 2) có dòng R × X.
3. Đổi sang đúng người đang giữ → `ok`, không tăng `version`, không việc lịch sử — ca `doi-nguoi-giu` (Task 2) và
   `keeper.test.ts` (Task 3).
4. Đổi về «Chưa ai giữ» rồi Đầu chủ mở lại hồ sơ → thấy ngay nút «Nhận căn», không cần tải lại tay — ca
   `doi-nguoi-giu-tren-man` (Task 6) thêm bước P mở Y sau khi T đổi về «Chưa ai giữ».
5. Thân yêu cầu sai (`from` không phải uuid, thừa khoá, thiếu `to`) hay `id` không phải uuid → 400 / 404, cửa đã mở
   trước nên người không quyền vẫn nghe 401/403 — `keeper.test.ts` (Task 3).

---

### Task 1: Ontology, nhãn và mã sinh

**Files:**
- Modify: `ontology/actions.yaml` (thêm hai thao tác), `ontology/entities/Listing.yaml` (hai ô `rieng.nhan`,
  `rieng.doi_nguoi_giu`), `ontology/entities/ListingEvent.yaml` (giá trị `KeeperChanged`), `ontology/labels.yaml`
- Regenerate: `src/generated/**` bằng `make gen`
- Test: `tests/vong-doi-thao-tac.test.ts` (hai ô)

**Interfaces:**
- Produces: `ActionName` có `"claimListing"`, `"changeListAgent"`; `ListingEventKind` có `"KeeperChanged"`; nhãn
  `ClaimListing` «Nhận căn», `ChangeListAgent` «Đổi người giữ», `NoListAgent` «Chưa ai giữ», `KeepingNow` «đang giữ».

- [ ] **Step 1:** Trong `tests/vong-doi-thao-tac.test.ts` thêm assert: ô `rieng.nhan` của `Listing` là `{ co: claimListing }`,
  ô `rieng.doi_nguoi_giu` là `{ co: changeListAgent }`. Chạy `npx vitest run tests/vong-doi-thao-tac.test.ts
  --coverage.enabled=false` → FAIL (ô còn trỏ hàng 18c).
- [ ] **Step 2:** `actions.yaml` thêm (cạnh `activateListing`):
  `claimListing` — kind command, status live, `scope: { ListAgent: own }`, doors api `["POST /api/v1/listings/[id]/claim"]`,
  mô tả «Take a listing nobody keeps (own scope: for oneself, a unit nobody keeps yet)»;
  `changeListAgent` — kind command, status live, `scope: { TeamLead: company }`, doors api
  `["PATCH /api/v1/listings/[id]/list-agent"]`. Cả hai `agent: forbidden`. Hai ô vòng đời trỏ hai thao tác.
  `ListingEvent.kind` thêm `KeeperChanged`. Nhãn bốn khái niệm trên (mỗi `pref` ≤ 17 ký tự, không trùng `pref` có sẵn).
- [ ] **Step 3:** `make gen && make ontology` → xanh; Step 1 chạy lại → PASS. `npx vitest run tests/language.test.ts
  src/modules/identity/permission-table.test.ts tests/vai-man-nut-sinh.test.ts --coverage.enabled=false` → PASS.
- [ ] **Step 4:** Commit `feat: claimListing and changeListAgent in the ontology`.

### Task 2: Migration 054 và bài cơ sở dữ liệu

**Files:**
- Create: `db/migrations/054_nhan_can_doi_nguoi_giu.sql`, `tests/db/nhan-can-doi-nguoi-giu.db.test.ts`,
  `tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts`
- Modify: `tests/db/bang-quyen.db.test.ts` (hai dòng sống mới, chỉ thêm)

**Interfaces:**
- Consumes: tên thao tác của Task 1.
- Produces: `app.claim_listing(p_id uuid) returns table (code text, keeper_name text)`;
  `app.change_list_agent(p_id uuid, p_from uuid, p_to uuid) returns table (code text, keeper_name text)`; trigger
  `listing_keeper_guard` (hàm `app.listing_keeper_guard()`); `listing_events.kind` nhận `'KeeperChanged'`.

Mã trả về — claim: `ok | taken | closed | not-found | forbidden`; change: `ok | changed | closed | not-found | forbidden |
recipient-locked | recipient-not-list-agent | not-member`. `keeper_name` = tên người giữ hiện tại khi `taken`/`changed`,
tên người giữ mới khi `ok`, rỗng khi khác.

- [ ] **Step 1:** Viết `tests/db/nhan-can-doi-nguoi-giu.db.test.ts`, mỗi ca một `it` mang đúng tên của khối chú thích đầu
  `evals.yaml`: `nhan-can · hai-nguoi-cung-nhan · doi-nguoi-giu · doi-tu-ban-cu · quyen-theo-nguoi-giu · ai-lam-duoc ·
  chan-sua-thang · lich-su-nguoi-giu · hoan-tac-giu-can-da-doi · cach-ly-nguoi-giu`. Fixture rút từ bên ghi thật (người qua
  `app.member_invite`, căn qua cửa thêm căn; căn chưa ai giữ tạo bằng `change_list_agent(..., null)`). Kỳ vọng từng ca chép
  từ `expected` của E1, E3, E5, E7, E8, E10. Hai ma trận viết trước: `quyen-theo-nguoi-giu` đọc 10 thao tác từ `ACTIONS`
  (dòng `ListAgent: own` mô tả «the unit one keeps»), in số assert = 2 × 2 × 10, đỏ khi số thao tác ≠ 10;
  `ai-lam-duoc` 7 người × 2 việc × 3 căn × (API, vai API), kết cục ghi trước từng ô. Ca `lich-su-nguoi-giu` và
  `hoan-tac-giu-can-da-doi` chạy qua cửa HTTP của Task 3 — để `it.todo` tới Task 3.
- [ ] **Step 2:** Viết `tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts` theo khuôn `khoa-ban-giao-pha` (18a): mỗi ca dựng
  một cơ sở riêng, thay đúng một thứ bằng bản hỏng định sẵn, chạy ca tương ứng và đòi đỏ với thông điệp ghim — năm ca và
  năm thông điệp ở khối chú thích đầu `evals.yaml` (`pha-thu-khong-khoa-dong`: đọc người giữ không khoá,
  `pg_sleep(0.2)`, rồi update không điều kiện).
- [ ] **Step 3:** `make db-up DB_LANE=ntg DB_PORT=5591` rồi `bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E3` →
  FAIL (hàm chưa có).
- [ ] **Step 4:** Viết migration 054: (1) `alter table listing_events` thay check của `kind` thêm `'KeeperChanged'`;
  (2) hai hàm theo Global Constraints và `design.md` «Nhận căn», «Đổi người giữ» — tên người giữ đọc từ cùng cột tên thành
  viên mà `app.member_hand_over` (048) ghi vào `list_agent_full_name`; mỗi lần `ok` có đổi: `version + 1`, `updated_at =
  now()`; (3) `app.listing_keeper_guard()` từ chối `42501` khi `current_user = 'quy_hang_app'` và một trong hai cột người
  giữ đổi, trigger `before update of list_agent_user_id, list_agent_full_name on listings`; (4) `insert into
  app.permissions` hai dòng (`claimListing`,`ListAgent`,`own`), (`changeListAgent`,`TeamLead`,`company`) `on conflict do
  nothing`; (5) `grant` cột tối thiểu cho `quy_hang_identity` như 044.
- [ ] **Step 5:** `bash .../rang/chay.sh E3`, `E7`, `E8`, `E12`, `E13` → PASS; `E1`, `E5` phần DB → PASS. Chạy migration
  hai lần: lần hai không áp gì.
- [ ] **Step 6:** Commit `feat: claim and change-keeper functions with a keeper guard (migration 054)`.

### Task 3: Hai cửa /api/v1 và ghi Lịch sử

**Files:**
- Create: `src/modules/listings/keeper.ts`, `src/modules/listings/keeper.test.ts`,
  `src/app/api/v1/listings/[id]/claim/route.ts`, `src/app/api/v1/listings/[id]/list-agent/route.ts`
- Modify: `src/modules/listings/server.ts` (hai handler), `src/modules/listings/events.ts` (kiểu draft `KeeperChanged`)

**Interfaces:**
- Consumes: hai hàm của Task 2; `recordListingEvents(c, listingId, drafts)` (`record-events.ts`).
- Produces:
  `type KeeperCode = "ok" | "taken" | "changed" | "closed" | "not-found" | "forbidden" | "recipient-locked" |
  "recipient-not-list-agent" | "not-member"`;
  `claimListing(db: DbClient, id: string): Promise<{ code: KeeperCode; keeperName: string | null }>`;
  `changeListAgent(db: DbClient, input: { id: string; from: string | null; to: string | null }): Promise<{ code:
  KeeperCode; keeperName: string | null }>`;
  `createClaimHandler(deps)`, `createChangeListAgentHandler(deps)` cùng khuôn deps của `createRemoveListingHandler`;
  `server.ts` xuất `claimListingHandler()`, `changeListAgentHandler()`.
  HTTP: `ok` → 200 `{ keeper: { userId, name } | null }`; `taken`, `changed` → 409 `{ error, keeper: { name } }`;
  `closed`, `recipient-*`, `not-member` → 409 `{ error }`; `not-found` 404; `forbidden` 403; thân sai 400.
  Draft lịch sử: `{ kind: "KeeperChanged", change: { from: string | null, to: string | null, via: "claim" | "change" } }`,
  chỉ ghi khi `ok` và người giữ thật đổi.

- [ ] **Step 1:** `keeper.test.ts` với hai `describe` tên `nhan-can` và `doi-nguoi-giu`: bảng mã → trạng thái HTTP (mọi mã
  của `KeeperCode`), mã lạ → ném lỗi; cửa đóng → 401/403 bất kể thân; `id` không uuid → 404; thân `{from:"x"}`, thừa khoá,
  thiếu `to` → 400; `ok` gọi `recordListingEvents` đúng một lần với draft trên; `ok` không đổi người giữ → không gọi;
  mỗi đường ra in đúng một dòng `[bang-hang] <action> user=… listing=… result=…`.
- [ ] **Step 2:** `npx vitest run src/modules/listings/keeper.test.ts --coverage.enabled=false` → FAIL.
- [ ] **Step 3:** Viết `keeper.ts`, hai route (mỏng như `[id]/route.ts` gọi `removeListingHandler`), nối `server.ts`,
  thêm draft vào `events.ts`.
- [ ] **Step 4:** Step 2 → PASS. Bỏ `it.todo` của `lich-su-nguoi-giu`, `hoan-tac-giu-can-da-doi` (Task 2), viết theo E10;
  `bash .../rang/chay.sh E1`, `E5`, `E10` (phần DB) → PASS.
- [ ] **Step 5:** Commit `feat: claim and change-keeper doors under /api/v1`.

### Task 4: Nút «Nhận căn» ở đáy hồ sơ và dòng Lịch sử

**Files:**
- Create: `src/modules/listings/ui/record-parts/claim.tsx`, `src/modules/listings/ui/record-parts/keeper-copy.ts`
- Modify: `src/modules/listings/ui/listing-record.tsx` (nhánh đáy), `src/modules/listings/ui/history-copy.ts`,
  `src/modules/listings/ui/record-parts/history.tsx` (báo giám sát), `src/modules/listings/ui/history-copy.test.ts`

**Interfaces:**
- Consumes: `POST /api/v1/listings/[id]/claim` (Task 3); nhãn của Task 1.
- Produces: `<ClaimFooter listing={{ id, unitNumber, buildingName }} onClaimed={() => void} />`; `KEEPER_COPY` với các câu
  của bảng trạng thái `design.md` §3 (nhận xong, nhận trễ, năm câu từ chối của hộp đổi, sàn hết Đầu chủ, mất mạng, lỗi máy
  chủ).

- [ ] **Step 1:** `history-copy.test.ts` thêm ca tên chứa `KeeperChanged`: `via = claim` → «Nhận căn», `via = change` →
  «Đổi người giữ», dòng dưới là vai và lúc làm, không chuỗi tên nào. Chạy → FAIL.
- [ ] **Step 2:** Viết `keeper-copy.ts`, `claim.tsx` (nút chính ở khe đáy của `record-footer`; gửi xong → thông báo,
  `router.refresh()`; đang gửi: nút tắt, đọc «Đang lưu…»; ngoại tuyến không gửi); nhánh trong `listing-record.tsx`: người
  giữ rỗng ∧ căn đang mở ∧ `permitted("claimListing")` → `ClaimFooter`, còn lại giữ `AskListAgent` như hôm nay. Thêm
  `KeeperChanged` vào `history-copy.ts` / `history.tsx`; gửi giám sát một dòng «đã sửa history.tsx».
- [ ] **Step 3:** Step 1 → PASS; `npx vitest run src/modules/listings --coverage.enabled=false` → PASS;
  `node tools/typecheck_own.mjs` → 0 lỗi.
- [ ] **Step 4:** Commit `feat: claim button at the foot of a listing's record`.

### Task 5: Hộp «Đổi người giữ» trong «…»

**Files:**
- Create: `src/modules/listings/ui/record-parts/keeper-change.tsx`
- Modify: `src/modules/listings/ui/record-parts/more.tsx` (mục mới trước mục xoá), `src/modules/listings/ui/record-parts/more.test.ts`

**Interfaces:**
- Consumes: `PATCH /api/v1/listings/[id]/list-agent` (Task 3); `GET /api/v1/imports/list-agents` (sẵn có, trả Đầu chủ chưa
  khoá); `KEEPER_COPY` (Task 4).
- Produces: `changeListAgentAction(props, deps): RecordMenuItem | null` (null khi căn đóng hay thiếu `version`, giống
  `removeListingAction`), `permission: "changeListAgent"`.

- [ ] **Step 1:** `more.test.ts` thêm: căn đang mở → mục «Đổi người giữ…» đứng ngay trước «Xoá căn»; căn `Closed` hay
  `Withdrawn` → không có mục. Chạy → FAIL.
- [ ] **Step 2:** Viết `keeper-change.tsx` theo «Hành vi» của `design.md` §4: khung hộp sẵn có + `Select` Đầu chủ (người
  đang giữ đánh dấu bằng nhãn `KeepingNow`), mục cuối «Chưa ai giữ»; tiêu điểm vào ô chọn; Esc là «Thôi»; nút «Đổi người
  giữ» tắt khi chọn đúng người đang giữ; trên 360 là ngăn dưới đáy; mỗi mã từ chối hiện đúng câu của bảng trạng thái trong
  hộp, hộp vẫn mở; danh sách rỗng → chỉ «Chưa ai giữ» và dòng «Sàn chưa có Đầu chủ nào đang làm.».
- [ ] **Step 3:** Step 1 → PASS; `node tools/typecheck_own.mjs` → 0 lỗi.
- [ ] **Step 4:** Commit `feat: change who keeps a listing from the record's menu`.

### Task 6: Bài trình duyệt, bước soát kỳ vọng, thiết kế và wiki

**Files:**
- Create: `tests/e2e-db/nhan-can-doi-nguoi-giu.spec.ts`, `tests/e2e/nhan-can-doi-nguoi-giu.spec.ts`,
  `_acceptance/nhan-can-va-doi-nguoi-giu/rang/chi-mot-ky-vong.mjs`
- Modify: `tests/e2e-db/bang-hang-that.spec.ts` (đúng một kỳ vọng của ca `dang-ban-chi-nguoi-giu`, vai Đầu chủ),
  `design/screens/inventory.yaml` (sáu trạng thái mới), `design/patterns/ho-so-can.md`, `design/behaviors.md`,
  `wiki/entities/listing.md`, `wiki/log/` (một tệp qua `make log`)

**Interfaces:**
- Consumes: mọi thứ của Task 1–5.

- [ ] **Step 1:** Spec có cơ sở dữ liệu, bốn khổ 360 · 414 · 1024 · 1440, mỗi ca một `test` đúng tên:
  `nhan-can-tren-man · nhan-can-tre · doi-nguoi-giu-tren-man · doi-nguoi-giu-xung-dot · doi-nguoi-giu-tu-choi ·
  het-dau-chu · nut-theo-vai · lich-su-tren-man`; kỳ vọng chép từ `expected` của E2, E4, E6, E9, E10 (đối chứng K, T, S
  chạy TRƯỚC lần nhận; vế dương «Ghi cuộc gọi» sau khi nhận và sau tải lại; Review Focus 4).
  Spec bảng mẫu: `bon-kho-sang-toi` (sáu trạng thái × bốn khổ × sáng tối, câu đúng bảng trạng thái, không tràn chữ) và
  `axe`.
- [ ] **Step 2:** `chi-mot-ky-vong.mjs`: đọc `git diff $(git merge-base HEAD origin/main)` của mọi tệp `tests/**` có sẵn
  trước hàng; ca cũ đổi một dòng `expect` hay bị xoá mà không phải ca `dang-ban-chi-nguoi-giu` của
  `bang-hang-that.spec.ts` → thoát 1, in `chi-mot-ky-vong: <tệp> › <ca> đổi ngoài hợp đồng`. Đường dẫn suy từ vị trí
  script. Đối chứng dương trong cùng tệp: bản sửa thử một `expect` ở `tests/e2e-db/so-chu-nha.spec.ts` (cây tạm) → đỏ đúng
  thông điệp.
- [ ] **Step 3:** Sửa kỳ vọng `dang-ban-chi-nguoi-giu` với vai Đầu chủ (căn chưa ai giữ: nút «Nhận căn» thay dòng chữ
  nhạt); vai khác giữ nguyên. Thêm dòng (không sửa dòng cũ) vào ba tệp `design/` và `wiki/entities/listing.md`;
  `make log m="18d nhan-can-va-doi-nguoi-giu: claim a listing and change who keeps it"`.
- [ ] **Step 4:** `bash .../rang/chay.sh E2`, `E4`, `E6`, `E9`, `E10`, `E11`, `E15`; `make check`; `npm run build` → xanh.
  Bộ e2e trọn (E14) chạy trên mini qua khe phụ.
- [ ] **Step 5:** Commit `test: browser and one-expectation checks for claiming and changing keepers`; hạ contract
  `status: implemented`.

## Thứ tự và độc lập

Task 1 → 2 → 3 nối nhau (tên, rồi hàm, rồi cửa). Task 4 và 5 cùng dựa Task 3, chạm tệp khác nhau (`independent: true`
giữa hai task, trừ `keeper-copy.ts` do Task 4 tạo — Task 5 làm sau Task 4). Task 6 sau cùng.

| Task | Phục vụ eval | independent |
|---|---|---|
| 1 | E13 | false |
| 2 | E1, E3, E5, E7, E8, E12 | false |
| 3 | E1, E5, E10 | false |
| 4 | E2, E4, E10, E11, E16, E17 | false |
| 5 | E6, E9, E11, E16, E17 | false |
| 6 | E2, E4, E6, E9, E10, E11, E14, E15 | false |
