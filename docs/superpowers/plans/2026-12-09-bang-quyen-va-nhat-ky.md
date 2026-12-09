# Bảng quyền và nhật ký quản trị (hàng 19a) — kế hoạch thi công

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.
> Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Hai trang chỉ đọc trong nhóm «Sàn» của Cài đặt — «Bảng quyền» dựng thẳng từ bảng quyền sinh, «Nhật ký quản
trị» đọc bảng mới `admin_events` do trigger của cơ sở dữ liệu ghi (mời người, đổi vai, đổi cấu hình, mở số).

**Architecture:** Bảng quyền là hàm thuần trong mô-đun `identity` gọi `allowedScope` cho từng vai, trang chỉ vẽ kết quả.
Nhật ký là migration `032` (bảng chỉ thêm, RLS cưỡng bức, trigger trên bảng nguồn gọi một hàm ghi đặc quyền), một cửa
`GET /api/v1/admin-log` qua `actionDoor("viewAdminLog")`, và một trang Cài đặt lối A (nhóm theo ngày, «Xem thêm»).

**Tech Stack:** Next.js 16 (App Router, server components), PostgreSQL (RLS, trigger plpgsql), Vitest, Playwright.

**Spec:** `_acceptance/bang-quyen-va-nhat-ky/design.md`, hợp đồng `_acceptance/bang-quyen-va-nhat-ky/contract.md`
(duyệt 09/12, sổ `d-20261209T072711Z-35`), phép chấm `_acceptance/bang-quyen-va-nhat-ky/evals.yaml`.

## Global Constraints

- Ô quyền theo lời chủ kho: `viewPermissionTable` và `viewAdminLog` chỉ `CompanyAdmin: company` (Hỏi-1, Hỏi-2).
- Không ai thêm tay, sửa hay xoá dòng nhật ký, kể cả Quản trị sàn; chỉ trigger ghi (Hỏi-5).
- Dòng mở số: không tên liên hệ; mở từ hồ sơ căn thì kèm mã căn (Hỏi-3). Không cột nào giữ số hay tên.
- Tên người làm đọc lúc xem từ hồ sơ người của identity, còn sau khi rời sàn; dòng không người ghi «Hệ thống» (Hỏi-6).
- Hai trang là trang riêng của Cài đặt, chỉ đọc, khuôn trang cài đặt, lối A (Hỏi-4, Hỏi-7); mục nằm ngay sau «Thành
  viên» trong nhóm «Sàn», cùng kiểu mục, không số đếm.
- Nhãn chỉ thêm, từ `ontology/labels.yaml`; không chữ nào viết tay trong `src/`.
- Tệp sinh (`src/generated/**`, `design/component-registry.json`) chỉ sinh lại bằng `make gen`.
- `tests/db/cach-ly.db.test.ts`: chỉ thêm một ca ở cuối tệp, không sắp lại tệp (điều kiện của G, I-0912-2).
- Bài IA và bài sổ màn: chỉ thêm câu kiểm.
- Migration mới là `032` (031 là của hàng 14 ở Mac Studio, #251); migration đã commit không sửa.
- Dữ liệu mẫu dùng `[Tên]` và `0900 000 0xx`.

## Review Focus

- Lưu lại đúng bộ vai cũ (hay cùng bộ vai khác thứ tự) phải không ghi dòng — so tập vai đã chuẩn hoá, không so mảng thô.
- Một lệnh đổi bị từ chối giữa giao dịch không để dòng — trigger `after`, cùng giao dịch; bài đếm trước, sau.
- Trang kế khi hai dòng cùng giây: con trỏ phải là cặp `(at, id)`, không chỉ `at`, nếu không «Xem thêm» lặp hay sót dòng.
- `?loai=` lạ hay rỗng trên địa chỉ trang: trang về «Tất cả», API trả 400 — không vỡ trang.
- Người làm đã bị gỡ khỏi `company_members`: vẫn hiện tên từ hồ sơ người, không «undefined», không lộ email.

---

## Điểm cần lời chủ kho trước S3 (Hỏi-8, khó đảo)

Khó đảo: hai hàm nằm trong migration `032`, mà migration đã commit thì không sửa — gỡ là một migration mới; và câu chạm
luật «các sàn cách ly nhau» (SP-1). Bộ cách ly giữ một danh sách viết các hàm chạy bằng quyền cao hơn người gọi (ca 19
của `db/tests/cach-ly.sql`): 14 hàm, hàm thứ 15 cần lời chủ kho. Hàng này cần hai.

1. `app.admin_event_record()` — hàm trigger, đường duy nhất ghi nhật ký.
   - Làm được: thêm đúng một dòng nhật ký khi có người mời, đổi vai, đổi cấu hình hay mở số; sàn của dòng lấy từ chính
     dòng vừa đổi, không từ biến phiên.
   - Không làm được: không ai gọi thẳng nó (chỉ trigger gọi); không sửa, không xoá dòng nào; không đọc gì ra ngoài.
   - Chủ: `quy_hang_identity` — vai không đăng nhập được, chỉ có quyền được cấp (ở đây: thêm dòng vào `admin_events`,
     đọc vai của người làm). Chủ bảng (vai chạy migration) có mọi quyền trên mọi bảng nên rộng hơn.
     `quy_hang_identity` vượt RLS, nên migration vẫn ghi một luật thêm dòng chỉ cho vai ấy. Vai API không có luật thêm
     dòng nào, cũng không có quyền `insert`.
   - Không có nó: vai API phải được quyền thêm dòng thẳng vào nhật ký, trái Hỏi-5.
2. `app.admin_log_people(uuid[])` — trả tên những người có trong nhật ký của sàn đang mở, kể cả người đã rời sàn.
   - Làm được: trả cặp (mã người, tên) cho người có ô `viewAdminLog`.
   - Không làm được: không trả email hay số; mã của người chỉ thuộc sàn khác → rỗng; người không có ô → rỗng; quyền gọi
     thu khỏi `public`, chỉ vai API gọi được.
   - Chủ: `quy_hang_identity`, vì tên nằm ở hồ sơ người (`identity.users`) mà chỉ vai ấy đọc được.
   - Không có nó: người đã rời sàn hiện «Người đã rời sàn», lật Hỏi-6.

Cả hai ghim `search_path = pg_catalog, pg_temp` đúng khuôn 14 hàm đã duyệt, và có dòng trong danh sách trỏ dòng sổ ghi lời
chủ kho. Lối máy khuyên: cho cả hai. Lối khác: chỉ cho hàm ghi (giá: lật Hỏi-6); không cho hàm nào (giá: lật Hỏi-5 và
Hỏi-6, nhật ký phải để vai API tự ghi).

---

### Task 1: Hàm dựng bảng quyền và bài «không lệch»

**Files:**

- Create: `src/modules/identity/permission-page.ts`, `src/modules/identity/permission-page.test.ts`
- Modify: `src/modules/identity/index.ts` (xuất hàm), `ontology/labels.yaml` chỉ khi bài nêu nhãn còn thiếu

**Interfaces:**

- Produces: `permissionGroups(table = ACTIONS): PermissionGroup[]` với
  `PermissionGroup = { entity: string; title: string; rows: PermissionRow[] }`,
  `PermissionRow = { action: ActionName; title: string; cells: Record<Role, Scope | null> }`;
  `ROLE_ORDER: readonly Role[] = ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"]`;
  `actionTitle(action: ActionName): string` (ném lỗi `missing label for action <name>`).

- [ ] Viết `permission-page.test.ts`, khối `describe("trang quyền")`: tập `action` của mọi dòng bằng tập `LIVE_ACTIONS`;
      mỗi ô bằng `allowedScope([vai], thao tác)`; ma trận viết trước sáu dòng mẫu của E1 (`viewOwnerPhone`: own, null,
      company, null; `listMembers`: null, null, null, company; `updateListing`; `viewListings`; `readOwnRoles`;
      `setFeeSchedule`); tiêu đề nhóm là nhãn thực thể. Khối `describe("không lệch")`: bảng giả có thao tác live
      `probeAction` không nhãn → ném lỗi chứa `probeAction`; `removeListing`, `eraseContactPersonalData` không có dòng.
- [ ] Chạy `npx vitest run src/modules/identity/permission-page.test.ts` → đỏ (chưa có tệp).
- [ ] Viết `permission-page.ts`: nâng `permissionGroups`, `ACTION_LABEL_KEY`, `scopeWord` từ
      `src/app/(app)/proto/[slug]/bang-quyen-va-nhat-ky-data.ts` sang; nhóm theo `entity` của `ActionSpec`, thứ tự nhóm theo
      thứ tự thực thể trong `ACTIONS`. Sửa chú thích ở `ontology/labels.yaml:1051` trỏ đúng tệp này.
- [ ] Phá thử: đảo own/company trong hàm dựng → bài đỏ với `cell differs from allowedScope`; hoàn lại → xanh.
- [ ] Commit `feat(identity): build the permission table page from the generated actions (row 19a)`.

### Task 2: Migration 032 — bảng `admin_events`, trigger, ô quyền

Theo `/new-migration`. Mẫu gần nhất: `db/migrations/030_lich_su_tin_rao.sql`.

**Files:**

- Create: `db/migrations/032_nhat_ky_quan_tri.sql`, `db/tests/pha-thu/nhat-ky-khong-dieu-kien-san.sql`,
  `tests/db/nhat-ky-quan-tri.db.test.ts`
- Modify: `db/tests/cach-ly.sql` (dòng `luat_thu_hep` của `admin_events`, hai dòng `ham_cho_phep` — chỉ sau Hỏi-8),
  `db/scripts/cach-ly.sh` (tệp phá thử và dòng HỎNG ghim), `tests/db/bang-quyen.db.test.ts` (ca
  `table admin_events select`, `DB_CELLS` theo số ô mới), `tests/db/cach-ly.db.test.ts` (một ca ở cuối tệp)

**Interfaces:**

- Produces: bảng `admin_events` đúng cột của design (`id bigint identity, company_id, at, actor, actor_roles, kind,
subject_user, roles_before, roles_after, part, change, item, reveal_from, listing_id, contact_id`); `kind` ∈
  `member-invited | member-roles | config | phone-reveal`; `part` ∈ `fees | labels | fields | aliases | templates`;
  `change` ∈ `add | edit | retire | set`; `reveal_from` ∈ `unit-record | contacts`; `item` ≤ 80 ký tự.
- Produces: `app.admin_log_people(p_ids uuid[]) returns table (user_id uuid, name text)`.

- [ ] Viết `nhat-ky-quan-tri.db.test.ts` với các khối mà `rang/chay.sh` gọi: «ai mở trang quyền», «vai», «cấu hình»,
      «mở số», «đọc nhật ký» (phần cơ sở dữ liệu), «ai đọc nhật ký», «chỉ thêm», «sàn khác», «không số» — giá trị đúng
      `expected` của E3–E9; mời qua `POST /api/v1/members`, đổi vai qua `PUT …/roles`, cấu hình qua lệnh API của lớp riêng
      và `PUT /api/v1/company/fee-schedule`, mở số qua hai `POST …/reveal`; thêm ca «cùng bộ vai khác thứ tự không ghi dòng».
      Khối «hai hàm» (G-0912-25): vai API thêm, sửa, xoá thẳng `admin_events` đều bị từ chối và số dòng không đổi;
      `admin_log_people` với mã người chỉ thuộc sàn khác trả rỗng; thiếu `viewAdminLog` trả rỗng; kết quả chỉ có hai cột
      `user_id`, `name` và `has_function_privilege('public', …, 'EXECUTE')` là false; `company_id` của dòng bằng
      `company_id` của dòng nguồn khi `app.company_id` của phiên đặt sàn khác.
- [ ] Chạy `bash _acceptance/bang-quyen-va-nhat-ky/rang/chay.sh E4` → đỏ (bảng chưa có).
- [ ] Viết `032_nhat_ky_quan_tri.sql`:
  - bảng, check gắn cột với loại, chỉ mục `(company_id, at desc, id desc)`;
  - trigger chặn `update`/`truncate`/`delete` (mẫu `app.listing_events_append_only`), RLS bật và cưỡng bức, luật theo
    sàn, luật thu hẹp `admin_events_read_by_permission` = `app.allowed('viewAdminLog') is not null`;
  - `revoke all … from public`; `grant select on admin_events to quy_hang_app`; không `insert/update/delete`;
  - `app.admin_event_record()` security definer, chủ `quy_hang_identity`, `set search_path = pg_catalog, pg_temp`, tên
    bảng viết đủ schema; rẽ theo `TG_TABLE_NAME`; `company_id` lấy từ `NEW`. `grant insert on admin_events to
quy_hang_identity` cùng luật thêm dòng `to quy_hang_identity`.
    - `company_members`: insert → `member-invited`; update có tập vai khác → `member-roles`.
    - Bốn bảng lớp riêng: insert → `add`; `retired_at` từ null sang có → `retire`; còn lại → `edit`.
    - `company_fee_schedule_versions`: chỉ khi `valid_from` có → `set`.
    - Hai bảng dấu mở số: actor là `NEW.user_id`.
    - Mọi nơi khác: actor từ `nullif(current_setting('app.user_id', true), '')`; `actor_roles` đọc từ `company_members`
      lúc ghi.
  - `item`: mã nhãn là `concept`, trường là `code`, cách viết là `field`, khuôn là `id`, Thuế phí là `valid_from`.
  - Trigger `after` trên bảy bảng nguồn.
  - Chép dấu mở số cũ, chép lại không nhân đôi (`where not exists` trên actor, at, nguồn).
  - `app.admin_log_people` security definer, chủ `quy_hang_identity`, cùng khuôn `search_path`, `revoke execute … from
public`, `grant execute … to quy_hang_app`, trả rỗng khi `app.allowed('viewAdminLog') is null`, chỉ người có dòng
    trong nhật ký của sàn hiện tại.
  - Hai dòng `app.permissions` (`CompanyAdmin`, `company`).
- [ ] Thêm dòng cách ly, tệp phá thử bỏ điều kiện sàn ở luật đọc (ghim `HỎNG` nêu `admin_events`), ca cuối tệp
      `cach-ly.db.test.ts`; `bash db/scripts/cach-ly.sh` → các ca «ok».
- [ ] Chạy `chay.sh E4`, `E5`, `E6`, `E8`, `E9` (phần cơ sở dữ liệu) → xanh. Phá thử từng chiều đỏ của evals (bỏ trigger
      `company_members`, `company_fields`, `contact_phone_reveals`; `grant update` cho vai API) → đỏ đúng thông điệp ghim.
- [ ] Commit `feat(db): append-only admin log written by triggers (migration 032, row 19a)`.

### Task 3: Đọc nhật ký — câu dòng và cửa API

**Files:**

- Create: `src/modules/identity/admin-log.ts` (thuần), `src/modules/identity/admin-log.test.ts`,
  `src/modules/identity/admin-log-http.ts`, `src/app/api/v1/admin-log/route.ts`
- Modify: `src/modules/identity/server.ts`, `src/modules/identity/runtime.ts`, `src/modules/identity/index.ts`

**Interfaces:**

- Produces (thuần): `LOG_FILTERS = ["tat-ca", "vai", "cau-hinh", "mo-so"] as const`, `type LogFilter`;
  `parseLogFilter(raw: unknown): LogFilter | null`; `logSentence(e: AdminLogEntry, names: ReadonlyMap<string, string>):
string`; `encodeCursor({at, id}) / decodeCursor(s): {at: string; id: number} | null`; `LOG_PAGE = 50`.
- Produces (máy chủ): `readAdminLog(client: DbClient, q: {filter: LogFilter; cursor: Cursor | null}):
Promise<{entries: AdminLogView[]; next: string | null}>`; `createAdminLogHandlers({door, withCompany})` → `GET`.
- `AdminLogView = { id: number; at: string; actorName: string; sentence: string }` — không trường số hay tên khách.

- [ ] Viết `admin-log.test.ts` «đọc nhật ký»: câu viết trước cho đổi vai («Đổi vai [Tên] Mới 01: Đầu khách → Đầu
      khách, Trưởng nhóm»), thêm nhãn riêng, mở số ở hồ sơ căn kèm mã căn, người đã rời sàn, «Hệ thống»; handler trả 400
      với `loai=x`, 403 khi cửa từ chối, `next` là con trỏ của dòng thứ 50; hai dòng cùng `at` ở ranh trang không lặp, không sót; người đã rời sàn không lộ email.
- [ ] Chạy → đỏ. Viết code: truy vấn `withCompany`, `order by at desc, id desc limit 51`, lọc `kind` theo bộ lọc,
      tên qua `app.admin_log_people`, giờ Việt Nam theo `design/behaviors.md`. Mẫu lỗi và mã trạng thái theo
      `src/modules/listings/events-http.ts`.
- [ ] Chạy `chay.sh E7` phần đơn vị và cơ sở dữ liệu → xanh; phá thử xếp cũ trước → `oldest first`.
- [ ] Commit `feat(identity): read the admin log through GET /api/v1/admin-log (row 19a)`.

### Task 4: Hai trang Cài đặt, lối A

**Files:**

- Create: `src/app/(app)/settings/roles/page.tsx`, `src/app/(app)/settings/admin-log/page.tsx`,
  `src/modules/identity/ui/permission-table.tsx`, `src/modules/identity/ui/admin-log-list.tsx` (client: lọc, «Xem
  thêm»), `tests/bang-quyen-va-nhat-ky.test.tsx`
- Modify: `src/app/(app)/settings/routes.ts` (`ROLES_HREF`, `ADMIN_LOG_HREF`), `src/app/(app)/nav.ts` (hai mục ngay
  sau `MEMBERS_HREF`, `action: "viewPermissionTable"` / `"viewAdminLog"`), `src/modules/identity/ui/index.ts`,
  `src/app/(app)/proto/[slug]/bang-quyen-va-nhat-ky.tsx` (trang mẫu vẽ bằng hai thành phần thật trên dữ liệu mẫu,
  `?state=` cho từng trạng thái)

**Interfaces:**

- Consumes: `permissionGroups`, `ROLE_ORDER` (Task 1); `readAdminLog`, `LogFilter`, `AdminLogView` (Task 3).
- Produces: `<PermissionTable groups={PermissionGroup[]} />`; `<AdminLogList initial={AdminLogView[]} next={string |
null} filter={LogFilter} />`.

- [ ] Viết `bang-quyen-va-nhat-ky.test.tsx` «trang quyền»: tiêu đề cột bốn vai theo `ROLE_ORDER`, ô chữ «Toàn sàn» /
      «Của tôi», ô trống có tên truy cập «Không», không `button`/`input` trong bảng.
- [ ] Chạy → đỏ. Viết hai trang theo mẫu `settings/members/page.tsx`: phiên, `allowedScope` → `PageState
kind="forbidden"`. Lối A: `SettingsGroup` + `SettingsRow` + `SettingsValue`; ở 360 bảng cuộn ngang, cột tên ghim.
      Nhật ký: nhóm theo ngày, ô chọn loại trên danh sách ghi `?loai=`, «Xem thêm» gửi một GET, các câu trống và lỗi của
      bảng trạng thái.
- [ ] Chạy `make test` → xanh; `make check` → xanh trừ những gì Task 5 còn giữ.
- [ ] Commit `feat(settings): read-only permission table and admin log pages (row 19a)`.

### Task 5: Mô hình, sổ màn, e2e và tài liệu

**Files:**

- Modify: `ontology/actions.yaml` (`viewPermissionTable`, `viewAdminLog` → `live`, cửa `api` và `db`),
  `ontology/entities/AdminEvent.yaml` (`xem: { co: viewAdminLog }` thay ô `hang: "19a"`), `design/screens/roles.yaml`,
  `design/screens/admin-log.yaml` (`built`), `tests/e2e-db/screens.spec.ts` (`MEASURED`), các bài ghim của sổ màn và
  vai × màn (chỉ thêm), `architecture/modules.yaml` (đã có dòng `owns`), `wiki/entities/admin-event.md`
- Create: `tests/e2e/bang-quyen-va-nhat-ky.spec.ts` («trang quyền», «đọc nhật ký», «bốn khổ», «axe», «ảnh cổng»),
  `tests/e2e-db/bang-quyen-va-nhat-ky.spec.ts` («ai mở trang quyền», «ghi đổi vai», «đọc nhật ký», «ai đọc nhật ký»),
  `_acceptance/bang-quyen-va-nhat-ky/rang/pha-thu-trang-quyen.mjs`
- Generated: `make gen`

- [ ] Đổi hai thao tác sang `live`, `make gen`, `make ontology` → xanh; chạy `chay.sh E11` → xanh; phá thử để
      `viewAdminLog` planned → `viewAdminLog not live`.
- [ ] Viết `pha-thu-trang-quyen.mjs` (bản chép của kho: đổi ô `BuyerAgent` của `viewContacts`, thêm `probeAction`, đổi
      `updateListing` sang planned; `rg` trên `src/app/(app)/settings/roles` không thấy tên thao tác hay chữ
      `company`/`own`); `chay.sh E2` → xanh.
- [ ] Viết hai tệp e2e theo `expected` của E1, E3, E4, E7, E8, E10; `chay.sh E1`, `E10` → xanh tại máy. Bộ e2e-db chạy
      ở S4 dưới khoá.
- [ ] Hoàn `chung-minh-man.md` (ma trận trạng thái, khối, vùng), `python3 tools/proof_gate/check.py --root .` → xanh.
- [ ] Wiki: `admin-event.md` theo hành vi thật; `make log m="..."`.
- [ ] `make check` → xanh. Commit `feat(identity): turn on the permission table and admin log actions (row 19a)`.

## Thứ tự

Tuần tự 1 → 2 → 3 → 4 → 5: Task 3 đọc bảng của Task 2, Task 4 dùng hàm của Task 1 và 3, Task 5 bật thao tác khi mọi
cửa đã có. Không task nào bắt đầu trước khi chủ kho duyệt kế hoạch và trả lời Hỏi-8 (G-0912-25).
Trước S4: lấy main về (IA-3 #249 chạm `nav.ts`; #251 lấy migration 031).
