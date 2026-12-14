# Khoá người nghỉ và bàn giao — kế hoạch thi công (hàng 18a)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Quản trị sàn khoá và mở khoá một thành viên; Trưởng nhóm bàn giao trọn căn và khách của người đã khoá cho
người đang làm trong một lần, và hoàn tác được.

**Architecture:** Khoá là hai cột trên `company_members`, được giữ ở cơ sở dữ liệu. Có hai chỗ kiểm:
`app.member_roles()` trả rỗng cho dòng bị khoá, và `app.current_company_id()` trả null cho người của phiên bị khoá ở sàn
ấy. Vì vậy mọi `app.allowed` và mọi luật theo dòng đều chặn họ, không phải sửa từng luật. Bàn giao và hoàn tác là hai
hàm hẹp `security definer` của vai danh tính, mỗi hàm một giao dịch, ghi sự kiện vào `member_handovers` và
`member_handover_items`. Màn hình nằm ở hai chỗ: màn Thành viên có thêm việc trên dòng, và màn mới Cài đặt › Bàn giao
theo họ `list-frame`.

**Tech Stack:** Postgres (migration SQL, RLS), Next.js 16 route handlers, React 19, zod, Vitest (db), Playwright
(e2e-db).

**Spec:** `docs/superpowers/specs/2026-12-14-khoa-nguoi-ban-giao-design.md`. Hợp đồng đã duyệt:
`_acceptance/khoa-nguoi-ban-giao/contract.md`. Bộ kiểm: `_acceptance/khoa-nguoi-ban-giao/evals.yaml`.

## Global Constraints

- Migration mới là `db/migrations/038_khoa_nguoi_ban_giao.sql` (037 là của 14b, #306; 18b dùng 039; thứ tự gộp đổi thì
  đánh số lại trước khi gộp, lời G). Tên tệp và chú thích đầu tệp viết tiếng Việt như các
  tệp trước. Một tệp đã commit không bao giờ sửa: mọi thay đổi cơ sở dữ liệu của vòng nằm trong 038, và chỉ commit 038
  khi Task 2 xong.
- Mọi bảng của sàn có `company_id`, bật và ép RLS, có một ca trong bộ cách ly (SP-1). Mọi truy vấn đi qua `withCompany`.
- Không mã nào trong `src/modules/listings/` hay `src/modules/contacts/`. Các hàm chọn người của hai module ấy được định
  nghĩa lại trong 038 (Hỏi-4).
- Chữ người dùng thấy lấy từ `ontology/labels.yaml` qua `label()`. Không gõ cứng nhãn nào trong `src/`.
- Dữ liệu thử dùng `[Tên]` và `0900 000 0xx`.
- Mã lỗi cố định của máy chủ: `self`, `last-admin`, `not-member`, `forbidden`, `not-locked`, `recipient-locked`,
  `recipient-not-list-agent`, `already-locked`, `not-handed-over`.
- Bốn dòng quyền: `lockMember`, `unlockMember` (CompanyAdmin, company); `handOverMember`, `undoHandover` (TeamLead,
  company).
- Bốn loại nhật ký: `member-locked`, `member-unlocked`, `handover`, `handover-undone`.
- Không sửa `src/modules/identity/permissions.test.ts` trước khi #306 gộp. Khi #306 đã gộp: gộp `origin/main` vào nhánh
  rồi mới sửa tệp ấy (lời G).
- Không chạy Playwright, `make e2e` hay vitest nặng trên Studio khi C còn giữ `s4`. Chỉ chạy tệp db của vòng
  (`npx vitest run tests/db/khoa-ban-giao.db.test.ts`) trên Postgres của dãy A.
- Không đẩy nhánh lên #315 khi một bài kiểm đơn vị đang đỏ biết trước (Task 1 tới Task 1 bước 6).

## Review Focus

- Người bị khoá còn một phiên đang mở và gọi API giữa chừng. Mong đợi: lời gọi kế trả `unauthenticated` hay
  `forbidden`, không ghi được gì. Ca `nguoi-khoa-bi-chan-moi-cua`, chiều cửa thật (Task 2).
- Hai Trưởng nhóm bấm «Bàn giao» cùng lúc cho cùng một người. Mong đợi: một lần thắng, lần kia thấy 0 căn, 0 khách và
  nhận `not-handed-over` hay một lần bàn giao rỗng bị từ chối. Ca `ban-giao-tron`, vế «gọi hai lần» (Task 2).
- Người nhận bị khoá giữa lúc mở hộp và lúc bấm. Mong đợi: `recipient-locked`, hộp báo đúng người ấy, không dòng nào
  đổi. Ca `nguoi-nhan-hop-le` (Task 2) và hộp ở Task 5.
- Quản trị sàn tự bỏ vai Quản trị sàn của mình khi người còn lại duy nhất đã bị khoá. Mong đợi: `last-admin`. Ca
  `bien-khoa` (Task 2).
- `app.current_company_id()` chậm đi khi luật theo dòng gọi nó trên mỗi dòng. Mong đợi: thêm một phép đo thời gian
  trên 2 000 căn, không quá gấp đôi mốc trước 038. Ca `current-company-mot-lan` (Task 2, bước 7).

## Thứ tự

T1 → T2 → T3 → (T4 ‖ T5) → T6 → T7. T4 và T5 độc lập với nhau (`independent: true`). Mọi task khác dựa trên task trước
(`independent: false`). Bản bấm được của Hỏi-5 dựng trước T1 và trình ở Gate 1.5. Nó dùng dữ liệu giả và không phải
một task của kế hoạch.

---

### Task 1: Mô hình nghiệp vụ — bốn thao tác, thực thể MemberHandover, ô vòng đời

Phục vụ E14, E19. `independent: false`.

**Files:**

- Modify: `ontology/actions.yaml`: bốn dòng sau `changeMemberRoles`.
- Create: `ontology/entities/MemberHandover.yaml`
- Modify: `ontology/entities/Member.yaml`: hai trường `lockedAt`, `lockedBy`; ô `vong_doi.go` tách làm hai.
- Modify: `ontology/entities/Listing.yaml`: ô `vong_doi.rieng.nhan` và `vong_doi.rieng.doi_nguoi_giu` trỏ `hang: "18c"`.
- Modify: `ontology/labels.yaml`: nhãn của bốn thao tác, của trạng thái «Đã khoá», của thực thể MemberHandover và chữ
  hai màn (xem Task 4, Task 5).
- Modify: `architecture/modules.yaml`: `MemberHandover` thuộc `identity`.
- Regenerate: `make gen` (không sửa tay tệp sinh).
- Modify (chờ #306): `src/modules/identity/permissions.test.ts`: ma trận ô viết tay thêm bốn dòng.
- Create: `wiki/entities/member-handover.md`; Modify: `wiki/entities/member.md`.
- Glossary: `python3 tools/ledgers.py add-term MemberHandover --definition "Một lần Trưởng nhóm chuyển trọn căn và khách của một người đã khoá cho người đang làm; hoàn tác được."`

**Interfaces:**

- Produces: `ActionName` có `lockMember | unlockMember | handOverMember | undoHandover`. Mỗi dòng có
  `doors.api`/`doors.db` đúng như dưới, để `tests/db/bang-quyen.db.test.ts` tìm được cửa.
  - `lockMember`: api `POST /api/v1/members/[id]/lock`, db `function app.member_lock(uuid)`
  - `unlockMember`: api `POST /api/v1/members/[id]/unlock`, db `function app.member_unlock(uuid)`
  - `handOverMember`: api `GET /api/v1/handovers`, `POST /api/v1/handovers`; db `function app.handover_list()`,
    `function app.handover_recipients()`, `function app.member_hand_over(uuid, uuid, uuid)`
  - `undoHandover`: api `POST /api/v1/handovers/[id]/undo`, db `function app.member_hand_over_undo(uuid)`
- Ô vòng đời sau task: `Member.vong_doi.go` thành `{ khoa: { co: lockMember }, go: { hang: "18c", ly_do: … } }`, theo
  khuôn ô mà `tools/coverage_matrix/lifecycle.py` đọc được. Bước 1 đọc khuôn trước khi viết.

- [ ] **Bước 1:** Đọc `tools/coverage_matrix/lifecycle.py` để biết một ô `go` có được mang hai vế hay không. Không được
      thì giữ `go: { hang: "18c" }` và thêm ô riêng `khoa: { co: lockMember }` trong `rieng`. Chép lối đã chọn vào mô tả
      commit.
- [ ] **Bước 2:** Viết bốn dòng `actions.yaml`, tệp thực thể, các nhãn, các ô vòng đời. Chạy `make gen`.
- [ ] **Bước 3:** Viết `_acceptance/khoa-nguoi-ban-giao/rang/e19.mjs`: đọc `docs/plan/lo-trinh.json`,
      `ontology/entities/{Listing,Member}.yaml` và in `E19: ô <ô> còn trỏ 18a` cho mỗi ô của việc vòng này không làm.
      Chạy `node _acceptance/khoa-nguoi-ban-giao/rang/e19.mjs`. Mong đợi: exit 0. Phá thử bằng tay một ô về 18a, mong đợi
      dòng ghim, rồi trả lại.
- [ ] **Bước 4:** `make ontology` và `python3 -m tools.coverage_matrix.lifecycle --check`. Mong đợi: xanh.
- [ ] **Bước 5:** Commit `feat(ontology): lock, unlock, hand over and undo as permission rows (row 18a)`. Không đẩy:
      `permissions.test.ts` đỏ biết trước tới bước 6.
- [ ] **Bước 6 (chờ #306 gộp):** `git merge origin/main`, thêm bốn dòng vào ma trận viết tay của
      `src/modules/identity/permissions.test.ts`. Chạy `npx vitest run src/modules/identity/permissions.test.ts`, mong đợi
      xanh. Commit `test(identity): four new rows in the hand-written permission matrix`. Từ đây đẩy được.

### Task 2: Cơ sở dữ liệu — migration 038 và bài kiểm db

Phục vụ E1 (phần db), E3, E4, E5, E7 (phần db), E8, E10, E11, E13, E14. `independent: false` (cần tên thao tác của
Task 1).

**Files:**

- Create: `db/migrations/038_khoa_nguoi_ban_giao.sql`
- Create: `tests/db/khoa-ban-giao.db.test.ts`
- Create: `tests/db/khoa-ban-giao-pha/*.sql`: bảy bản phá, mỗi bản một tệp, tên đúng tên ca phá thử của
  `evals.yaml`.
- Modify: `tests/db/bang-quyen.db.test.ts`: cửa của bốn thao tác trong ma trận cửa (tệp chung với 18b, gộp theo thứ tự).
- Modify: `_acceptance/khoa-nguoi-ban-giao/evals.yaml`: `paths` của các eval đang ghi `db/migrations/037_*.sql` đổi sang
  `038_*.sql` (037 nay là tệp của 14b). Thêm một dòng sổ `S3` nói rõ chỉ đổi phần mang kết quả sang lượt sau,
  phép đo giữ nguyên, và một gạch trong Known limits ở `## Notes` của hợp đồng cho người chấm S4 (lời G).
- Modify: bộ cách ly (`make cach-ly-dich` đọc nó): một ca cho `member_handovers` và một ca cho
  `member_handover_items`.

**Interfaces:**

- Consumes: bốn dòng quyền của Task 1.
- Produces (SQL, mọi hàm `security definer`, chủ `quy_hang_identity`, chỉ `quy_hang_app` được gọi):
  - `company_members.locked_at timestamptz`, `company_members.locked_by uuid`
  - `app.member_lock(p_user_id uuid) returns text`: `ok | self | last-admin | not-member | already-locked | forbidden`
  - `app.member_unlock(p_user_id uuid) returns text`: `ok | not-member | not-locked | forbidden`
  - `app.member_list()` trả thêm cột `locked_at timestamptz`
  - `app.handover_list() returns table (user_id uuid, name text, listings int, contacts int, handover_id uuid,
handed_over_at timestamptz, listings_to_name text, contacts_to_name text, undone_at timestamptz)`
  - `app.handover_recipients() returns table (user_id uuid, name text, is_list_agent boolean)`: chỉ người đang làm
  - `app.member_hand_over(p_from uuid, p_listings_to uuid, p_contacts_to uuid) returns table (status text,
handover_id uuid, listings int, contacts int)`. Tham số người nhận được null khi loại ấy không có gì để chuyển.
  - `app.member_hand_over_undo(p_handover uuid) returns table (status text, restored_listings int,
restored_contacts int, kept int)`
  - `admin_events.kind` thêm bốn loại. Dòng `handover` và `handover-undone` mang `subject_user` (người cũ),
    `handover_id`, `listings_count`, `contacts_count`.

- [ ] **Bước 1: Viết bài kiểm trước**, mỗi ca một `it` mang đúng tên ở đầu `evals.yaml`:
  - `khoa-ghi-dong`, `khoa-day-khoi-phien`, `nguoi-khoa-bi-chan-moi-cua`, `bien-khoa`, `mo-khoa-vao-lai`;
  - `ban-giao-tron`, `nguoi-nhan-hop-le`, `danh-sach-chon-bo-nguoi-khoa`, `hoan-tac-chi-dong-chua-doi`;
  - `nhat-ky-bon-dong`, `cach-ly-ban-giao`.

  Thế giới thử dựng bằng `world()` của `tests/db/bang-quyen-world.ts`. Người, căn và khách tạo qua
  `app.member_invite`, cửa thêm căn và cửa thêm liên hệ, không insert tay.

  Ca `nguoi-khoa-bi-chan-moi-cua` có hai chiều:
  - danh sách cửa viết tay trong tệp, một dòng mỗi thao tác sống mà vai Đầu chủ có ô;
  - chiều cửa thật gồm `select count(*)` trên `listings`, `contacts`, `company_members`.

  In số assert, và đỏ khi số ấy là 0.

  Bảy ca phá thử gọi `world(suffix, breakFile)` với tệp của `tests/db/khoa-ban-giao-pha/` và kiểm đúng thông điệp ghim
  của `evals.yaml`.

- [ ] **Bước 2:** Dựng Postgres của dãy A (`make db-up` với `DB_LANE`/`DB_PORT` của dãy) rồi chạy
      `npx vitest run tests/db/khoa-ban-giao.db.test.ts`. Mong đợi: FAIL, vì `app.member_lock` chưa có.
- [ ] **Bước 3: Phần khoá của 038.**
  - Thêm hai cột. `member_lock` và `member_unlock` theo khuôn `member_set_roles` (006:112): khoá ổ
    `thanh-vien:<company>`, kiểm `app.allowed('lockMember')`, `for update` dòng đích.
  - `app.member_roles()` trả `'{}'` khi dòng có `locked_at`.
  - `app.current_company_id()` trả null khi người của phiên có dòng bị khoá ở sàn đặt trong `app.company_id`. Người của
    phiên trống thì trả nguyên giá trị đặt. Đọc qua một hàm `identity.member_active(uuid, uuid) returns boolean`
    `security definer`, `stable`.
  - Năm hàm phiên và đăng nhập của 002 lọc `locked_at is null`.
  - Luật «còn ít nhất một Quản trị sàn» của `member_set_roles` đếm thêm `locked_at is null`.
  - Định nghĩa lại `app.import_list_agents()` (019) và `app.contact_members()` (028), thêm `and m.locked_at is null`.
- [ ] **Bước 4: Phần bàn giao của 038.**
  - Hai bảng, có `company_id`, ép RLS, chỉ đọc qua hàm.
  - Bốn hàm trên. `member_hand_over` chuyển mọi `listings.list_agent_user_id = p_from` (và `list_agent_full_name` theo
    tên trong sàn của người nhận) và mọi `contacts.owner_member = p_from`, ghi từng dòng vào `member_handover_items`.
  - `member_hand_over_undo` chỉ trả dòng mà người giữ hiện vẫn là người nhận. Gọi lần hai thì trả 0.
- [ ] **Bước 5: Nhật ký.** Bỏ và đặt lại ràng buộc `kind`, `admin_events_member` và thêm ràng buộc của hai loại bàn
      giao. Định nghĩa lại `app.admin_event_record()` để:
  - ghi `member-locked` hoặc `member-unlocked` khi `locked_at` đổi;
  - gắn trigger cho `member_handovers`: insert ghi `handover`, cập nhật `undone_at` ghi `handover-undone`.
- [ ] **Bước 6:** Chạy lại `npx vitest run tests/db/khoa-ban-giao.db.test.ts tests/db/bang-quyen.db.test.ts`. Mong đợi:
      PASS, bảy ca phá thử đỏ đúng thông điệp ghim.
- [ ] **Bước 7:** Thêm ca `current-company-mot-lan`: 2 000 căn của A, đo `select count(*) from listings` dưới vai API
      trước và sau 038 (dựng thế giới bằng `upTo: 37`). Mong đợi: không quá gấp đôi. Đỏ thì đổi cách kiểm ở bước 3 sang
      một luật thu hẹp riêng cho ba bảng và ghi dòng sổ `S3` nêu lý do.
- [ ] **Bước 8:** `make cach-ly-dich`. Mong đợi: hai ca mới xanh.
- [ ] **Bước 9:** Commit `feat(db): lock a member and hand over their units and contacts (row 18a)`.

### Task 3: Máy chủ — lớp identity và năm đường API

Phục vụ E1, E5, E7, E8, E10, E11. `independent: false`.

**Files:**

- Modify: `src/modules/identity/members.ts`:
  - `MemberRow.locked: boolean`;
  - `lockMember(deps, ctx, userId): Promise<LockResult>`, `unlockMember(...)`.
- Create: `src/modules/identity/handover.ts`:
  - `listHandovers(deps, ctx): Promise<HandoverRow[] | "forbidden">`;
  - `handoverRecipients(deps, ctx)`;
  - `handOver(deps, ctx, input: HandOverInput): Promise<HandOverResult>`;
  - `undoHandover(deps, ctx, handoverId): Promise<UndoResult>`.
- Modify: `src/modules/identity/members-http.ts`: `lock(req, id)`, `unlock(req, id)`, mã lỗi mới.
- Create: `src/modules/identity/handover-http.ts`: `createHandoverHandlers(getDeps)` với `list`, `create`, `undo`.
- Modify: `src/modules/identity/server.ts`, `index.ts`: xuất các hàm, kiểu, và `HANDOVERS_BASE_PATH = "/api/v1/handovers"`.
- Create: `src/app/api/v1/members/[id]/lock/route.ts`, `.../unlock/route.ts`, `src/app/api/v1/handovers/route.ts`
  (GET, POST), `src/app/api/v1/handovers/[id]/undo/route.ts`. Mỗi route đúng một dòng, như `roles/route.ts`.
- Modify: `src/modules/identity/admin-log-copy.ts`: chữ cho bốn loại mới, lấy từ nhãn.
- Test: `src/modules/identity/members-http.test.ts`, `src/modules/identity/handover-http.test.ts` (mới), và các ca API
  của `tests/db/khoa-ban-giao.db.test.ts` (E1 `khoa-ghi-dong` gọi handler thật với `Request`).

**Interfaces:**

- `type LockResult = "ok" | "self" | "last-admin" | "not-member" | "already-locked" | "forbidden"`
- `type UnlockResult = "ok" | "not-member" | "not-locked" | "forbidden"`
- `interface HandoverRow`:
  - `userId: string; name: string; listings: number; contacts: number;`
  - `last: { id: string; at: string; listingsTo: string | null; contactsTo: string | null; undone: boolean } | null`
- `interface HandOverInput { from: string; listingsTo: string | null; contactsTo: string | null }`
- `type HandOverResult = { status: "ok"; handoverId: string; listings: number; contacts: number } | { status: "not-locked" | "recipient-locked" | "recipient-not-list-agent" | "not-member" | "forbidden" }`
- `type UndoResult = { status: "ok"; restored: { listings: number; contacts: number }; kept: number } | { status: "not-handed-over" | "forbidden" }`
- `GET /api/v1/handovers` trả `{ rows: HandoverRow[], recipients: { userId: string; name: string; listAgent: boolean }[] }`.
- Mã HTTP: `self`, `last-admin`, `already-locked`, `not-locked`, `recipient-*` → 409; `not-member`,
  `not-handed-over` → 404; `forbidden` → 403; body sai → 400.

- [ ] **Bước 1:** Viết ca handler trong `members-http.test.ts` và `handover-http.test.ts` với deps giả. Mỗi mã kết quả
      phải ra đúng mã HTTP và body `{ error: <mã> }`. Chạy `npx vitest run src/modules/identity/members-http.test.ts
src/modules/identity/handover-http.test.ts`. Mong đợi: FAIL.
- [ ] **Bước 2:** Viết hàm, handler và route. Mỗi handler đi qua `guarded(req, action, …)` với đúng tên thao tác.
- [ ] **Bước 3:** Chạy lại hai tệp trên và `npx vitest run tests/db/khoa-ban-giao.db.test.ts`. Mong đợi: PASS.
- [ ] **Bước 4:** `make typecheck && make lint`. Mong đợi: xanh, và `tools/boundaries.py` không báo cửa sai.
- [ ] **Bước 5:** Commit `feat(identity): lock, unlock, hand over and undo through /api/v1 (row 18a)`.

### Task 4: Màn Thành viên — Khoá, Mở khoá, nhãn «Đã khoá»

Phục vụ E2, E6, E7b, E15, E17, E18. `independent: true` (so với Task 5).

**Files:**

- Modify: `src/modules/identity/ui/members-list.tsx`: `ListedMember.locked?: boolean`, thêm Badge «Đã khoá» vào khe
  `tags` khi `locked`.
- Modify: `src/app/(app)/settings/members/members-screen.tsx`:
  - `Member.locked`;
  - việc cuối dòng có thêm «Khoá» hay «Mở khoá», cạnh «Đổi vai», trong `PermittedAction` với `lockMember` /
    `unlockMember`.
- Modify: `src/app/(app)/settings/members/member-dialogs.tsx`: `LockDialog` (FormDialog). Lời xác nhận có ba ý. Lỗi
  `self` và `last-admin` hiện câu từ nhãn, không hiện mã thô. Mở khoá là một bước, không hộp.
- Modify: `src/app/(app)/settings/members/copy.ts`, `page.tsx`: nhãn mới qua `label()`.
- Modify: `_acceptance/khoa-nguoi-ban-giao/chung-minh-man.md`: lối «Follows the reference» cho `members`, ảnh cạnh màn
  mẫu ở bốn khổ, mặt so.

- [ ] **Bước 1:** Thêm ca `khoa-tren-man-thanh-vien`, `nut-theo-vai`, `loi-khoa-tren-hop`, `mo-khoa-tren-man` vào
      `tests/e2e-db/khoa-ban-giao.spec.ts`. Không chạy tới Task 6.
- [ ] **Bước 2:** Viết giao diện. Mở `npm run dev` trên cổng của dãy A và tự bấm qua bốn ca ở 1440 và 360, sáng và tối.
- [ ] **Bước 3:** `make typecheck && make lint && python3 tools/proof_gate/check.py --root .`. Mong đợi: xanh.
- [ ] **Bước 4:** Commit `feat(members): lock and unlock a member from their row (row 18a)`.

### Task 5: Màn mới Cài đặt › Bàn giao

Phục vụ E9, E10b, E12, E15, E16, E17, E18. `independent: true` (so với Task 4).

**Files:**

- Create: `src/app/(app)/settings/handover/page.tsx`, `handover-screen.tsx`, `handover-dialog.tsx`, `copy.ts`
- Create: `src/modules/identity/ui/handover-list.tsx`: dùng `FramedList` và `ListFace`. Khe `main` là tên, `secondary`
  là «N căn · M khách» hay «Đã bàn giao cho [Tên] · ngày giờ», `control` là «Bàn giao» hay «Hoàn tác».
- Modify: `src/modules/identity/ui/index.ts`
- Modify: `src/app/(app)/settings/routes.ts`: `HANDOVER_HREF = \`${SETTINGS_ROUTE}/handover\``; mục ở cột hai của Cài
đặt, chỉ hiện khi vai có `handOverMember`.
- Modify: `design/screens.yaml`: màn `handover`, họ `list-frame`, trạng thái theo bảng trạng thái của spec.
- Modify: `_acceptance/khoa-nguoi-ban-giao/chung-minh-man.md`: màn `handover`.

**Interfaces:**

- Consumes: `HandoverRow`, `HANDOVERS_BASE_PATH`, hình đáp của GET (Task 3).
- Hộp: hai `Select`. Ô «Người nhận căn» chỉ có `recipients.filter(r => r.listAgent)`, ô «Người nhận khách» có mọi
  người. Ô nào loại ấy bằng 0 thì ẩn. Dòng xem trước: «Sẽ chuyển {listings} căn cho {A} và {contacts} khách cho {B}».
  Nút «Bàn giao» luôn bấm được, thiếu thì báo dưới ô (Hỏi-6). Đang ghi thì nút tắt.
- Sau «Hoàn tác»: `notifyResult` báo «{kept} mục đã đổi sau bàn giao, giữ nguyên» khi `kept > 0`.

- [ ] **Bước 1:** Thêm ca `ban-giao-tren-man`, `o-chon-bo-nguoi-khoa`, `hoan-tac-tren-man`, `axe-sang-toi` vào
      `tests/e2e-db/khoa-ban-giao.spec.ts`. Thêm màn vào bài axe của `tests/e2e/`, sáng và tối.
- [ ] **Bước 2:** Dựng màn từ bản bấm được đã duyệt ở Gate 1.5. Phủ đủ năm trạng thái: loading, empty, error,
      forbidden, done-row.
- [ ] **Bước 3:** `make typecheck && make lint && python3 tools/proof_gate/check.py --root .`. Mong đợi: xanh.
- [ ] **Bước 4:** Commit `feat(settings): hand over a locked member's units and contacts (row 18a)`.

### Task 6: Bộ chạy eval và bài trình duyệt

Phục vụ mọi E có `cmd: bash …/rang/chay.sh`. `independent: false`.

**Files:**

- Create: `_acceptance/khoa-nguoi-ban-giao/rang/chay.sh`: `case` E1…E19 theo khuôn của hồ sơ trước. Mỗi E lọc đúng ca
  bằng `-t '<tên ca>'` và đỏ khi lọc không ra ca nào.

- [ ] **Bước 1:** Viết `chay.sh`. Chạy `bash _acceptance/khoa-nguoi-ban-giao/rang/chay.sh E1` và E19. Mong đợi: exit 0.
- [ ] **Bước 2 (chờ C nhả s4):** `xin s4`, chạy
      `npx playwright test tests/e2e-db/khoa-ban-giao.spec.ts` ở bốn khổ trên Postgres của dãy. Mong đợi: 8 ca × 4 khổ xanh.
      Sửa thì quay về Task 4 hay Task 5.
- [ ] **Bước 3:** Commit `test(acceptance): eval runner of khoa-nguoi-ban-giao`.

### Task 7: Wiki và kiểm toàn phần

`independent: false`.

**Files:**

- Create: `wiki/decisions/NNNN-khoa-o-cua-sang-cong-ty.md`: vì sao khoá đặt ở `current_company_id` và `member_roles`
  thay vì sửa từng luật theo dòng.
- `make log m="row 18a: lock a member and hand over units and contacts — PR #315"`

- [ ] **Bước 1:** Viết trang quyết định và dòng log.
- [ ] **Bước 2 (khi C nhả s4):** `make check`. Mong đợi: xanh.
- [ ] **Bước 3:** Đổi contract sang `status: implemented`, chạy lại `make check` (lệ của VP10-3), commit
      `docs(wiki): record row 18a`.
