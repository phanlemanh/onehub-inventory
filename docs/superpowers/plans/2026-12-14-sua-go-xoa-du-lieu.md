# Kế hoạch — sua-go-xoa-du-lieu (hàng 18b)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (native, main loop) to implement this plan
> task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trưởng nhóm xoá tên và số của một người theo yêu cầu mà lịch sử căn vẫn đúng; Đầu chủ xoá căn mình tạo nhầm; ai
có quyền sửa liên hệ thì sửa được tên, số chủ nhà ngay trong hồ sơ căn.

**Architecture:** Hai thao tác nháp của bảng quyền thành `live`, mỗi thao tác đi qua đúng một hàm đặc quyền trong lần chuyển
044 (`app.erase_contact`, `app.remove_listing`) vì luật đọc mới của `listings` (ẩn căn đã xoá) và khoá dòng đã gỡ của
`contacts` không cho vai API tự ghi dấu xoá. Hai lệnh mới (`POST /api/v1/contacts/[id]/erase`, `DELETE
/api/v1/listings/[id]`) gọi hai hàm ấy qua `withCompany` ở hai tệp mới `src/modules/contacts/erase.ts` và
`src/modules/listings/remove.ts`. Sửa chủ nhà từ hồ sơ căn dùng lại lệnh PATCH liên hệ của hàng 13a.

**Tech Stack:** Next.js 16, React 19, TypeScript, Postgres (RLS, hàm `security definer`), zod, Vitest, Playwright, axe; bộ
nút theo quyền (`src/components/candidate/row-actions.tsx`), hộp `FormDialog`.

**Spec:** `_acceptance/sua-go-xoa-du-lieu/design.md` · hợp đồng `_acceptance/sua-go-xoa-du-lieu/contract.md` (duyệt
2026-12-14, mọi Hỏi theo lối khuyên) · tiêu chí `_acceptance/sua-go-xoa-du-lieu/evals.yaml` · lệnh chấm
`_acceptance/sua-go-xoa-du-lieu/rang/chay.sh`.

## Global Constraints

- Lần chuyển là `db/migrations/044_sua_go_xoa_du_lieu.sql` (G 14/12: 037 của 14b, 038 của 18a; G dời 18b sang 040, 039 về bản sửa bảo mật của 18a; G 15/12: 18a gộp trước với 038, 039, 042, 043, nên 18b đổi tên thành 044 và 045). Thứ tự gộp đổi thì đánh số
  lại trước khi gộp; tệp đã vào `main` không bao giờ sửa. Tên tệp và chú thích đầu tệp viết tiếng Việt như 036.
- Mọi câu SQL đi qua `withCompany` dưới vai không sở hữu bảng. Hai hàm đặc quyền tự lọc `company_id =
app.current_company_id()` và tự đọc `app.allowed(...)`; vai API không có đường nào khác để đặt `erased_at` của `contacts`
  hay `removed_at` của `listings` (trigger từ chối 42501).
- «Rỗng» là `null`: `full_name`, `phones`, `phone_key`, `email`, `notes` của dòng đã xoá đều `null`; một ràng buộc mới bảo
  đảm dòng có `erased_at` thì năm cột ấy `null`, dòng không có `erased_at` thì ba cột tên, số không `null` như trước (Hỏi-1).
  Giữ `lead_source`, loại liên hệ, `owner_member`, `merged_into` và mọi dòng trỏ mã (Hỏi-1, Hỏi-8).
- Xoá tên và số cũng đặt `removed_at`, `removed_by` khi chúng còn trống, để luật sẵn có tự áp: rời lưới (Hỏi-4), không tra
  ra theo số, chỉ mục số duy nhất trả số lại, khoá sửa. Dòng đã gỡ từ trước (Hỏi-10) và dòng đã gộp giữ `removed_by` cũ.
- Cả chuỗi gộp (`merged_into` trỏ về, mọi tầng) làm rỗng trong cùng giao dịch của `app.erase_contact` (Hỏi-8).
- `erase_requested_on` là `date`, không sau hôm nay theo giờ Việt Nam (UTC+7), kiểm ở zod, ở hàm và ở ô ngày của hộp.
- Căn bị chặn xoá (Hỏi-5): `standard_status = 'Closed'` (Đã bán và Đã cho thuê) hoặc có dòng `share_link_listing`. Mọi
  trạng thái khác xoá được. Xoá đặt `listing_units.open = false` và `listing_pending_units.open = false` của căn.
- Luật đọc `listings` cho vai API thêm `removed_at is null` (Hỏi-9); `app.contact_phones` thêm cùng điều kiện;
  `app.listing_kept_by_me` đọc theo luật đọc của người gọi nên tự theo. Không sửa `listings-http.ts`, `inventory-read.ts`,
  `today-read.ts`, `unit-search*.ts`, `src/modules/identity/**`, `src/modules/sharing/**`.
- Mã lỗi mới: `erased` (409) ở `ContactsErrorCode`; `blocked` (409, kèm `reason: "closed" | "shared"`) ở lệnh xoá căn.
  PATCH, `…/reveal`, `…/merge`, `…/erase` trên liên hệ đã xoá trả 409 `erased` trước mọi kiểm khác trừ 404 của sàn khác.
- Chữ người đọc lấy từ `ontology/labels.yaml` qua `label()`; nhãn mới `ErasedOnRequest` («Xoá theo yêu cầu»). Câu
  của hộp ở `contacts-copy.ts`, `owner-copy.ts` theo nếp sẵn có, dựng từ nhãn.
- Không câu trả lời, dòng nhật ký máy chủ hay cột nào mang tên, số, email, ghi chú cũ (AC-5); lệnh xoá không ghi giá trị
  cũ vào `admin_events` hay `console`.
- Dữ liệu mẫu: `[Tên] Chủ 01`, `0900 000 011` … như hợp đồng. Không sửa `src/components/ui`, `src/components/reui`,
  `src/generated/` (chỉ `make gen`), `PRODUCT-MAP.md`, `LO-TRINH.html`.
- Tệp chung với 18a (`ontology/actions.yaml`, `tests/db/bang-quyen.db.test.ts`): chỉ thêm, không sửa mục của người khác.
- Lượt nặng (vitest toàn bộ, e2e, playwright) không chạy trên Studio khi dãy C còn giữ khoá s4 (lời G 14/12): kiểm từng
  việc dùng lệnh hẹp của `rang/chay.sh`; bài trình duyệt chạy trên mini hoặc sau khi khoá nhả.

## Review Focus

1. Bấm «Xoá tên và số» hai lần nhanh: một POST bay, nút khoá tới khi có trả lời; lần gọi thứ hai (nếu tới) trả 409
   `erased`, màn chỉ báo xong một lần (ca ở task 4 và task 7).
2. Người khác đang mở hộp sửa L khi T xoá: lần lưu của họ nhận 409 `erased`, hộp nói liên hệ đã bị xoá theo yêu cầu,
   không phải câu «vừa sửa» chung (ca ở task 4, câu ở task 7).
3. Ô lọc số có khoảng trắng («0900 000 011») tìm được liên hệ đã gỡ cho Trưởng nhóm; số thiếu chữ số hay số của người
   khác không làm lộ dòng đã gỡ nào (Hỏi-10, ca ở task 4).
4. Lúc 23:30 giờ Việt Nam (16:30 UTC), «hôm nay» của ô ngày và của máy chủ là ngày Việt Nam: ngày ấy qua, ngày sau bị từ
   chối ở cả hai phía (ca giờ giả ở task 4 và task 7).
5. Căn bị xoá trong lúc người khác đang mở hồ sơ hay lưới: lần lưu kế của họ nhận 404, hồ sơ hiện trạng thái không tìm
   thấy, không 500 (ca ở task 6).

---

## Bảng việc

| #   | Việc                                                                      | Tệp chính                                                                                                                | Kiểm từng việc                                         | Phục vụ            | Độc lập  |
| --- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ | ------------------ | -------- |
| 1   | Mô hình: thuộc tính mới, hai thao tác `live`, nhãn mới, ô vòng đời        | `ontology/entities/{Contact,Listing,ListingOwner}.yaml`, `ontology/actions.yaml`, `ontology/labels.yaml`                 | `chay.sh E13` (phần mô hình)                           | E4, E9, E13        | không    |
| 2   | Lần chuyển 044 phần liên hệ: cột, ràng buộc, trigger, `app.erase_contact` | `db/migrations/044_sua_go_xoa_du_lieu.sql`, `db/tests/cach-ly.sql`, `tests/db/sua-go-xoa-du-lieu.db.test.ts`             | `chay.sh E3`, `bash db/scripts/cach-ly.sh`             | E3, E4, E12        | sau 1    |
| 3   | Lần chuyển 044 phần căn: cột, luật đọc, `app.remove_listing`, bảng quyền  | cùng tệp 040, `db/tests/cach-ly.sql`, `tests/db/bang-quyen.db.test.ts`                                                   | `chay.sh E12`, `chay.sh E13` (phần db)                 | E8, E9, E12, E13   | sau 2    |
| 4   | Lệnh xoá tên và số; khoá 409 `erased`; lọc số gồm dòng đã gỡ              | `src/modules/contacts/erase.ts`, `contacts-http.ts`, `src/app/api/v1/contacts/[id]/erase/route.ts`                       | `chay.sh E1` (vitest + db), `chay.sh E5` (vitest + db) | E1, E3, E5         | sau 2    |
| 5   | Chủ nhà đã xoá đọc «Xoá theo yêu cầu»; không số, không «…»                | `src/modules/contacts/owners-http.ts`, `owners.ts`                                                                       | `chay.sh E2` (phần db)                                 | E2                 | sau 4    |
| 6   | Lệnh xoá căn; căn đã xoá vắng ở mọi bên đọc                               | `src/modules/listings/remove.ts`, `src/app/api/v1/listings/[id]/route.ts`                                                | `chay.sh E7`, `chay.sh E8`, `chay.sh E9` (vitest + db) | E7, E8, E9         | sau 3    |
| 7   | Màn Liên hệ: mục «Xoá tên và số», hộp có ô ngày, dòng đã gỡ mờ            | `src/modules/contacts/ui/{contacts-grid.tsx,erase-dialog.tsx,contacts-copy.ts,contacts-door.ts}`                         | vitest của tệp, `chay.sh E14`                          | E1, E4, E10        | sau 4    |
| 8   | Hồ sơ căn: «Xoá căn» ở «…» đầu hồ sơ; «Sửa» chủ nhà; chủ nhà đã xoá       | `src/modules/listings/ui/record-parts/more.tsx`, `src/modules/contacts/ui/{owner-part.tsx,owner-door.tsx,owner-copy.ts}` | vitest của tệp, `chay.sh E11`                          | E2, E6, E7, E10    | sau 5, 6 |
| 9   | Bài trình duyệt: luồng, bốn khổ, axe; đường thật có cơ sở dữ liệu         | `tests/e2e/sua-go-xoa-du-lieu.spec.ts`, `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts`                                        | `chay.sh E1`…`E10` (trên mini)                         | E1–E10             | sau 7, 8 |
| 10  | Sổ màn, khuôn, chứng minh màn, wiki                                       | `design/screens/{contacts,inventory}.yaml`, `design/patterns/ho-so-can.md`, `_acceptance/…/chung-minh-man.md`, `wiki/**` | `make check`, `proof_gate`                             | E10, E11, E13, E14 | sau 9    |
| 11  | Cặp phá thử cho mọi eval máy                                              | `_acceptance/sua-go-xoa-du-lieu/rang/pha-thu.mjs`                                                                        | `node rang/pha-thu.mjs` — mỗi cặp đỏ đúng thông điệp   | E1–E14             | cuối     |

Thứ tự chạy: 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 → `make check`, đẩy nhánh, hợp đồng `implemented`, S4 khi G
cho dãy. Mọi task chạy tuần tự trong vòng chính: các task đều nối vào lần chuyển 044 hay vào giao diện của task trước,
không có cặp nào gom song song được mà không đụng cùng tệp.

---

### Task 1: Mô hình

**Files:**

- Modify: `ontology/entities/Contact.yaml` (thuộc tính `erasedAt`, `erasedBy`, `eraseRequestedOn`; ô
  `xoa_du_lieu_ca_nhan: { co: eraseContactPersonalData }` bỏ `hang`), `ontology/entities/Listing.yaml` (`removedAt`,
  `removedBy`; ô `go: { co: removeListing }`), `ontology/entities/ListingOwner.yaml` (ô `sua: { co: updateContact }`, câu
  lý do đổi thành «sửa qua liên hệ, ngay từ hồ sơ căn»).
- Modify: `ontology/actions.yaml:550-555` (`removeListing` → `live`, `doors.api: ["DELETE /api/v1/listings/[id]"]`,
  `doors.db: ["function app.remove_listing"]`), `:638-643` (`eraseContactPersonalData` → `live`,
  `doors.api: ["POST /api/v1/contacts/[id]/erase"]`, `doors.db: ["function app.erase_contact"]`). Ô quyền giữ nguyên.
- Modify: `ontology/labels.yaml` — khái niệm `ErasedOnRequest` (`kind: state`, `pref: Xoá theo yêu cầu`, `en: Erased
on request`); câu nhắc ghi chú cuộc gọi (Hỏi-2) là khái niệm `EraseCallNotesReminder` nếu kho xếp câu dài ở labels,
  không thì ở `contacts-copy.ts`.
- Create: `tests/sua-go-xoa-du-lieu-mo-hinh.test.ts`.
- Modify: `tests/vong-doi-thao-tac.test.ts:735,747,762`, `tests/lien-he-mo-hinh.test.ts:2,38,51`,
  `tests/vai-man-so-man.test.ts:69` (xem bước 4).

Dùng `/ontology-add` cho mọi thay đổi ở `ontology/`, rồi `make gen`.

- [ ] **Step 1: Test mô hình đỏ.** `tests/sua-go-xoa-du-lieu-mo-hinh.test.ts`: ca «eraseContactPersonalData live với hai
      cửa» (status `live`, `doors.api` và `doors.db` đúng như trên, scope `{ TeamLead: company }`); ca «removeListing live với
      hai cửa» (scope `{ ListAgent: own, TeamLead: company }`); ca «không ô nào còn trỏ hàng 18b» (đọc ba tệp thực thể, không
      chuỗi `hang: "18b"`); ca «nhãn ErasedOnRequest» (`label("ErasedOnRequest") === "Xoá theo yêu cầu"`).
- [ ] **Step 2:** `npx vitest run tests/sua-go-xoa-du-lieu-mo-hinh.test.ts` — đỏ ở cả bốn ca.
- [ ] **Step 3:** Sửa `ontology/` qua `/ontology-add`, `make gen`.
- [ ] **Step 4: Ba test cũ theo mô hình mới.** Bảng đã duyệt của `vong-doi-thao-tac.test.ts` đổi `removeListing·18b` →
      `removeListing`, `hang 18b` → `updateContact`, `eraseContactPersonalData·18b` → `eraseContactPersonalData`, mỗi chỗ một
      dòng chú thích «Row 18b built …». `lien-he-mo-hinh.test.ts`: ca planned đổi thành «erasing personal data is live with its
      two doors». `vai-man-so-man.test.ts`: sau hàng này bảng quyền hết thao tác `planned`; ca «built screen gated by a
      planned action» giữ nguyên thông điệp ghim nhưng dựng thao tác planned trên bản sao bảng quyền (thêm tham số bản sao
      bảng quyền cho `buttonTable` nếu chưa có) — không bỏ ca.
- [ ] **Step 5:** `bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E13` phần `make ontology` và năm tệp vitest xanh (phần
      `tests/db` xanh sau task 3).
- [ ] **Step 6: Commit** `feat(ontology): erasing personal data and removing a listing go live (row 18b)`.

### Task 2: Lần chuyển 044 — phần liên hệ

**Files:**

- Create: `db/migrations/044_sua_go_xoa_du_lieu.sql` (dùng `/new-migration`), mục 1–4.
- Modify: `db/tests/cach-ly.sql` (ca liên hệ đã xoá, sàn khác).
- Create: `tests/db/sua-go-xoa-du-lieu.db.test.ts` (dựng thế giới bằng `world()` của `tests/db/bang-quyen-world.ts`).

**Interfaces — Produces:**

- `app.erase_contact(p_id uuid, p_version int, p_requested_on date) returns table(code text, version int)` — `code` là
  `'ok' | 'not-found' | 'conflict' | 'erased' | 'forbidden' | 'invalid'`; hàm đặc quyền theo năm điều dưới.
- Cột `contacts.erased_at timestamptz`, `erased_by uuid`, `erase_requested_on date`.

**Năm điều của hai hàm đặc quyền** (`app.erase_contact` ở task này, `app.remove_listing` ở task 3). Hàm đặc quyền đi
vòng qua forced RLS nên chạm thẳng SP-1; lời G 14/12, mỗi điều có bài đỏ trước ở bước 1, điều nào không làm được thì ghi
vào Known limits:

- **Khuôn có sẵn, không tự chế:** theo đúng khuôn `app.contact_phones` (`db/migrations/028_lien_he_tren_luoi.sql:55-134`)
  và quyết định 0052 — `language plpgsql volatile security definer`, chủ hàm là vai danh tính `quy_hang_identity` (đổi chủ
  bằng cặp `grant create on schema app` / `revoke create` như 028), vai ấy chỉ được cấp đúng các cột hàm đọc và ghi
  (`grant select (…)`, `grant update (…)` theo cột), không cấp cả bảng.
- **(1) Sàn lấy từ phiên:** `v_company := app.current_company_id()`, người từ `identity.session_user_id()`; `null` thì trả
  `forbidden`. Không tham số nào mang sàn; mọi câu `select`, `update`, `with recursive` trong hàm có `company_id =
v_company`.
- **(2) `set search_path = pg_catalog, pg_temp`** như khuôn 028, và mọi bảng gọi đủ schema (`public.contacts`,
  `public.listings`, `public.listing_units`, `public.listing_pending_units`, `public.share_link_listing`).
- **(3) `revoke all on function … from public`**, rồi chỉ `grant execute … to quy_hang_app`; không cấp cho vai nào khác.
- **(4) Gọi chéo sàn:** người sàn A gọi với mã của sàn B → `not-found`, không dòng nào của sàn B đổi (so băm dòng trước,
  sau). Một ca trong `db/tests/cach-ly.sql` cho mỗi hàm, và hai ca trong `tests/db/bang-quyen.db.test.ts` (một ca mỗi cửa
  db mới, gồm ca chéo sàn).
- **(5) Một việc hẹp:** tham số chỉ là mã (`uuid`), `version` (`int`), ngày (`date`); không `execute`, không `format()`,
  không chuỗi nào thành SQL động. Hàm chỉ ghi dấu xoá và làm rỗng các trường cá nhân (hay đóng chỗ của căn), không đọc hay
  trả lại dữ liệu cá nhân.
- **Trigger không tin cờ phiên:** nhánh cho phép đặt `erased_at` (hay `removed_at` của `listings`) xét `current_user =
'quy_hang_identity'` (người gọi là hàm), không xét một cờ `set_config` — vai API tự đặt được cờ phiên, nên cờ là đường
  vòng. Ca đỏ: vai API `select set_config('app.erasing','on',true)` rồi sửa thẳng → vẫn 42501.

Nội dung lần chuyển, phần liên hệ:

1. Ba cột mới; bỏ `not null` của `full_name`, `phones`, `phone_key`; ràng buộc `contacts_erased_empty` (xem Global
   Constraints) và `contacts_erased_with_whom` (`(erased_at is null) = (erased_by is null)` và cùng với
   `erase_requested_on`).
2. `app.contact_change_guard`: nhánh đầu — dòng cũ có `erased_at` thì mọi cập nhật bị từ chối (42501, thông điệp
   `contact erased`); `erased_at` đổi mà `current_user` không phải chủ hàm thì từ chối (42501). Khoá dòng đã gỡ
   (`028:179`) chừa đúng nhánh xoá ấy, để chuỗi gộp làm rỗng được.
3. `app.erase_contact`: kiểm `app.allowed('eraseContactPersonalData') = 'company'` (không thì `forbidden`); dòng thuộc sàn
   hiện tại (không thì `not-found`); `erased_at` có thì `erased`; `version` lệch thì `conflict`; ngày sau hôm nay giờ Việt
   Nam thì `invalid`; rồi trong một câu `with recursive` làm rỗng dòng ấy và mọi dòng gộp về nó, đặt `erased_*`,
   `removed_at`/`removed_by` khi trống, `version + 1`, `updated_by`.
4. `app.contact_phones` và `app.contact_for_phone` bỏ qua dòng có `erased_at` (số `null` đã đủ, viết điều kiện cho rõ).

- [ ] **Step 1: Test db đỏ** trong `tests/db/sua-go-xoa-du-lieu.db.test.ts`, khối `describe("chuỗi gộp")` và
      `describe("khoá sau khi xoá")`:
  - «chuỗi gộp: L và M rỗng trong một giao dịch» — sau `select * from app.erase_contact(L, v, hôm qua)` dưới vai TL: hai
    dòng có `erased_at`, năm cột `null`; quét mọi cột chữ của `contacts` của sàn không còn «[Tên] Chủ 01», «[Tên] Chủ 02»,
    «000011», «000012», «000013» (chuẩn hoá bỏ khoảng trắng); đối chứng dương: trước khi xoá phép quét thấy cả năm chuỗi.
  - «khoá sau khi xoá: sửa thẳng bị từ chối» — dưới vai API, `update contacts set full_name = 'x'` trên L và M → 42501;
    `update contacts set erased_at = now()` trên một liên hệ khác → 42501.
  - «hỏng giữa chừng không đổi dòng nào» — gây lỗi ở dòng M (ràng buộc giả trong giao dịch thử) → L còn nguyên.
  - «ai xoá được tên và số (lớp db)» — LA, BA, CA gọi hàm → `forbidden`, không dòng nào đổi; TL → `ok`.
  - «sàn khác» — người sàn B gọi với mã L → `not-found`, dòng L và M không đổi (so băm trước, sau).
  - «hàm đặc quyền đúng khuôn» — đọc `pg_proc`: `prosecdef`, `proconfig` có `search_path=pg_catalog, pg_temp`, chủ là
    `quy_hang_identity`; `has_function_privilege` của `public` và của mọi vai trừ `quy_hang_app` là false; mã nguồn hàm
    (`prosrc`) không chứa `execute` hay `format(`.
  - «cờ phiên không mở khoá» — vai API đặt `set_config('app.erasing','on',true)` rồi `update contacts set erased_at =
now()` → 42501.
  - «số được trả lại» — sau xoá, `insert` liên hệ mới với `0900 000 011` qua được chỉ mục số duy nhất.
- [ ] **Step 2:** `make db-up DB_LANE=xb DB_PORT=5599` rồi `npx vitest run -c vitest.db.config.ts
tests/db/sua-go-xoa-du-lieu.db.test.ts -t "chuỗi gộp|khoá sau khi xoá|sàn khác"` — đỏ (hàm chưa có).
- [ ] **Step 3:** Viết mục 1–4 của lần chuyển; thêm vào `db/tests/cach-ly.sql` một ca «liên hệ đã xoá: vai API không
      đọc được tên, không sửa được, sàn B không thấy», cập nhật số ca ở dòng đầu tệp.
- [ ] **Step 4:** Lệnh ở bước 2 xanh; `bash db/scripts/cach-ly.sh` xanh.
- [ ] **Step 5: Commit** `feat(db): erase a contact's name and number in place, with its merge chain (044)`.

### Task 3: Lần chuyển 044 — phần căn và bảng quyền

**Files:**

- Modify: `db/migrations/044_sua_go_xoa_du_lieu.sql` (mục 5–8, tệp chưa vào `main` nên sửa được),
  `db/tests/cach-ly.sql` (chuỗi luật của `listings` trong danh sách luật mong đợi, `:129` và chỗ tương ứng),
  `tests/db/bang-quyen.db.test.ts` (`DB_CELLS` và chú thích; một ca cho mỗi cửa db mới), `tests/db/bang-quyen-api.db.test.ts`
  (hai cửa API mới), `tests/db/sua-go-xoa-du-lieu.db.test.ts`.

**Interfaces — Produces:**

- `app.remove_listing(p_id uuid, p_version int) returns table(code text, reason text)` — `code` là `'ok' | 'not-found' |
'conflict' | 'forbidden' | 'blocked'`, `reason` là `'closed' | 'shared' | null`; `security definer`.
- Cột `listings.removed_at timestamptz`, `removed_by uuid`.

Hàm `app.remove_listing` theo đúng năm điều ở đầu task 2. Nội dung, phần căn:

5. Hai cột, ràng buộc `listings_removed_with_whom`; trigger chặn đặt `removed_at` (42501) khi `current_user` không phải chủ
   hàm.
6. Luật đọc: luật restrictive mới `listings_read_not_removed ... for select using (removed_at is null)` (giữ nguyên
   `listings_read_by_permission`); `app.contact_phones` thêm `l.removed_at is null` khi đọc căn.
7. `app.remove_listing`: `allowed('removeListing')` là `company`, hoặc `own` và `list_agent_user_id` là người gọi (không thì
   `forbidden`); căn của sàn và chưa xoá (không thì `not-found`); `version` lệch thì `conflict`; `Closed` thì `blocked/closed`;
   có `share_link_listing` thì `blocked/shared`; rồi đặt `removed_at`, `removed_by`, `version + 1`, `open = false` ở
   `listing_units` và `listing_pending_units` của căn.
8. `insert into app.permissions` các ô của hai thao tác theo `ontology/actions.yaml` (chép đúng ô; kiểm `ban-chep-khop-bang`).

- [ ] **Step 1: Test db đỏ:** `describe("căn đã xoá")` — «vai API đọc listings không thấy X2» (0 dòng), «ảnh, lịch sử, chủ
      nhà của X2 còn trong bảng» (đọc bằng vai chủ bảng), «R hết là chủ nhà căn đang dùng»; `describe("ai xoá được căn")` — ma
      trận LA (căn mình, căn người khác), BA, CA, TL viết trước thành bảng `[người, căn, code]`; `describe("căn nào xoá được")`
      — mỗi trạng thái trong `Incomplete, Active, Pending, Hold, Withdrawn` → `ok`, `Closed` → `blocked/closed`, căn đã gửi bằng
      lệnh gửi link thật của `src/modules/sharing` → `blocked/shared` (đối chứng dương: cùng căn trước khi gửi → `ok`);
      «đặt removed_at dưới vai API bị từ chối» → 42501, kể cả sau `set_config('app.removing','on',true)`; «sàn khác» →
      `not-found`, căn sàn B không đổi; «hàm đặc quyền đúng khuôn» cho `app.remove_listing` như ca cùng tên ở task 2.
- [ ] **Step 2:** Chạy `-t "căn đã xoá|ai xoá được căn|căn nào xoá được"` — đỏ.
- [ ] **Step 3:** Viết mục 5–8; nâng `DB_CELLS` đúng bằng số ô mới đếm từ bảng (hai cửa db × bốn vai), chú thích một dòng
      «18b: …»; sửa chuỗi luật mong đợi ở `cach-ly.sql`.
- [ ] **Step 4:** `chay.sh E12` và phần `tests/db` của `chay.sh E13` xanh.
- [ ] **Step 5: Commit** `feat(db): remove a listing created by mistake, hidden by the read rule (044)`.

### Task 4: Lệnh xoá tên và số

**Files:**

- Create: `src/modules/contacts/erase.ts`, `src/modules/contacts/erase.test.ts`,
  `src/app/api/v1/contacts/[id]/erase/route.ts`.
- Modify: `src/modules/contacts/contacts-http.ts` (mã `erased`; nhánh 409 `erased` ở `update`, `reveal`, `merge`; tên đọc
  nhãn khi `erased_at`; danh sách nhận lọc số đủ gồm dòng đã gỡ chưa xoá cho người có `eraseContactPersonalData =
company`, trả cờ `removed: true`), `contacts-http.test.ts`, `src/modules/contacts/server.ts` (xuất).

**Interfaces:**

- Consumes: `app.erase_contact` (task 2).
- Produces: `eraseContact(db, input: { id: string; version: number; requestedOn: string }): Promise<EraseResult>` với
  `EraseResult = { ok: true; version: number } | { ok: false; code: "not-found" | "conflict" | "erased" | "forbidden" |
"invalid" }`; `ContactsHandlers.erase(req, [id])`; body `EraseBody = { version: int ≥ 1, requestedOn: "YYYY-MM-DD" }`;
  `ContactItem.removed?: true`, `ContactItem.erased?: true`; `vnToday(now: Date): string`.

- [ ] **Step 1: Test đỏ** (`erase.test.ts`, khách giả): «xoá tên và số gửi đúng tham số và trả version mới»; «ngày sau hôm
      nay trả invalid mà không gọi cơ sở dữ liệu» với giờ giả `2026-12-14T16:30:00Z` (23:30 giờ Việt Nam): `2026-12-14` qua,
      `2026-12-15` bị từ chối; «dấu vết: câu trả lời và nhật ký không mang tên, số» (chặn `console.*`, kiểm chuỗi).
      `contacts-http.test.ts`: «đã xoá: PATCH, reveal, merge, erase lần hai trả 409 erased»; «lọc số đủ có khoảng trắng gồm
      dòng đã gỡ cho Trưởng nhóm, không cho người khác, không với số thiếu chữ số».
- [ ] **Step 2:** `npx vitest run src/modules/contacts/erase.test.ts src/modules/contacts/contacts-http.test.ts` — đỏ.
- [ ] **Step 3:** Viết `erase.ts`, handler, route (`POST`), các nhánh 409 và lọc số.
- [ ] **Step 4: Test db:** `describe("xoá tên và số")` (qua handler thật: 200, dòng như AC-1, L2 đã gỡ cũng xoá được),
      `describe("dấu vết")` (đủ ai, lúc nào, ngày nhận; không cột nào mang chữ cũ). `chay.sh` phần vitest và db của E1, E3, E5
      xanh.
- [ ] **Step 5: Commit** `feat(contacts): erase a person's name and number on request`.

### Task 5: Chủ nhà đã xoá ở hồ sơ căn

**Files:** Modify `src/modules/contacts/owners-http.ts:162-173,238-240`, `owners.ts`, `owners-http.test.ts`.

**Interfaces — Produces:** `OwnerItem.erased?: true`; với chủ nhà đã xoá: `fullName = label("ErasedOnRequest")`,
`phoneTail = null`, không cho lệnh hiện số (`app.contact_phones` trả rỗng).

- [ ] **Step 1: Test đỏ:** `owners-http.test.ts` «chủ nhà đã xoá đọc nhãn, không số»; db `describe("lịch sử vẫn đúng")` —
      số dòng `listing_owners`, `listing_events`, `owner_calls`, `owner_phone_reveals`, `contact_phone_reveals` của X và L
      không đổi, từng dòng giữ người và lúc; `lookup` «0900 000 011» không trả L; thêm chủ nhà mới với số ấy cho X được.
- [ ] **Step 2:** chạy — đỏ. **Step 3:** sửa hai câu đọc. **Step 4:** phần db của `chay.sh E2` xanh.
- [ ] **Step 5: Commit** `feat(contacts): an erased owner reads «Xoá theo yêu cầu» on the listing record`.

### Task 6: Lệnh xoá căn

**Files:** Create `src/modules/listings/remove.ts`, `src/modules/listings/remove.test.ts`; Modify
`src/app/api/v1/listings/[id]/route.ts` (thêm `DELETE`), `src/modules/listings/server.ts` (xuất).

**Interfaces:** Consumes `app.remove_listing` (task 3). Produces `removeListing(db, { id, version }): Promise<RemoveResult>`
(`{ ok: true } | { ok: false; code: "not-found" | "conflict" | "forbidden" | "blocked"; reason?: "closed" | "shared" }`);
`listingRemoveHandler(req, [id])` → 204 / 404 / 409 (`conflict` có `latest`, `blocked` có `reason`) / 403.

- [ ] **Step 1: Test đỏ** (`remove.test.ts`): «xoá căn trả 204»; «căn nào xoá được: Closed → 409 blocked closed, đã gửi →
      409 blocked shared»; «xoá lần hai → 404»; «căn bị xoá khi người khác đang mở: PATCH kế trả 404» (Review Focus 5).
- [ ] **Step 2:** chạy — đỏ. **Step 3:** viết `remove.ts`, `DELETE`.
- [ ] **Step 4: Test db** `describe("xoá căn")` qua handler thật (dòng ở lại, `open` false, thêm căn mới trên U được) và
      phần «căn đã xoá» qua các handler đọc (Bảng hàng, Hôm nay, tìm căn theo mã, chọn căn để gửi, hồ sơ, ảnh, lịch sử, chủ
      nhà) — không handler nào trả X2. `chay.sh` phần vitest và db của E7, E8, E9 xanh.
- [ ] **Step 5: Commit** `feat(listings): remove a listing created by mistake`.

### Task 7: Màn Liên hệ

**Files:** Create `src/modules/contacts/ui/erase-dialog.tsx`, `erase-dialog.test.tsx`; Modify `contacts-grid.tsx`
(`actionsOf`: mục `eraseContactPersonalData` cuối, chữ đỏ; dòng `removed` hiện mờ với đúng một mục ấy), `contacts-copy.ts`,
`contacts-door.ts` (`erase(id, version, requestedOn)`, mẫu và http).

**Interfaces:** Consumes `ContactsHandlers.erase`, `ContactItem.removed`. Produces `EraseDialog` props `{ contact:
ContactItem; onDone(): void; onClose(): void }`.

- [ ] **Step 1: Test đỏ** (`erase-dialog.test.tsx`): mở hộp thì tiêu điểm ở «Thôi»; Esc đóng không gọi cửa; hộp nêu tên, ba
      số cuối, «Việc này không hoàn tác được.», câu nhắc ghi chú cuộc gọi; ô ngày mặc định `vnToday`; ngày mai → lỗi «Ngày nhận
      yêu cầu không được sau hôm nay.» và không gọi cửa; bấm hai lần nhanh → cửa được gọi một lần; 409 `erased` → câu riêng;
      mất mạng → «Chưa gửi được — kiểm tra mạng rồi bấm lại.», hộp giữ ngày đã chọn.
- [ ] **Step 2:** chạy — đỏ. **Step 3:** viết hộp ghép `FormDialog` + ô ngày của bộ ô form; mục trong `actionsOf`.
- [ ] **Step 4:** vitest của tệp và `contacts-grid` xanh; `chay.sh E14` (khuôn lưới) xanh.
- [ ] **Step 5: Commit** `feat(contacts): «Xoá tên và số» on the contacts screen`.

### Task 8: Hồ sơ căn

**Files:** Modify `src/modules/listings/ui/record-parts/more.tsx` (mục `removeListing` cuối, chữ đỏ, `remove:` của bộ nút;
ẩn khi `standardStatus === "Closed"` hay căn đã gửi; xem `record-parts/types.ts` có nhận `remove` chưa — chưa thì thêm
trường ấy theo đúng kiểu của `row-actions.tsx`), `src/modules/contacts/ui/owner-part.tsx` (mục `updateContact` «Sửa» trước
«Gỡ khỏi căn»; chủ nhà `erased` không «…»), `owner-door.tsx` (`updateContact(id, patch)` dùng PATCH 13a),
`owner-copy.ts`, `contacts-grid.tsx` (xuất `ContactFields` để hộp sửa chủ nhà dùng lại); tests `owner-part.test.tsx`,
`more.test.tsx`.

- [ ] **Step 1: Test đỏ:** `more.test.tsx` «Xoá căn là mục cuối, chữ đỏ; không có với căn Closed hay đã gửi hay người không
      giữ căn»; xoá xong gọi `onClosed` và báo «Đã xoá căn <mã căn>.». `owner-part.test.tsx` «Sửa mở hộp tên và số; lưu gửi
      PATCH có version; 409 hiện «<tên người> vừa sửa liên hệ này.»»; «chủ nhà đã xoá: nhãn, không số, không …».
- [ ] **Step 2:** chạy — đỏ. **Step 3:** viết. **Step 4:** vitest của các tệp và `chay.sh E11` (khuôn hồ sơ căn) xanh.
- [ ] **Step 5: Commit** `feat(listings): «Xoá căn» and editing the owner from the listing record`.

### Task 9: Bài trình duyệt

**Files:** Create `tests/e2e/sua-go-xoa-du-lieu.spec.ts` (cửa mẫu), `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts` (cửa thật).

- [ ] **Step 1:** `tests/e2e`: ca «xoá tên và số», «sửa chủ nhà», «xoá căn» (luồng của Đặc tả UX, đếm đúng một yêu cầu
      mỗi lần lưu, «Thôi» không gửi); «bốn khổ» (năm trạng thái mới ở 360, 414, 1024, 1440, sáng và tối, không chữ tràn);
      «axe» (không lỗi nghiêm trọng).
- [ ] **Step 2:** `tests/e2e-db`: ca mang đúng tên các nhóm của `chay.sh` («xoá tên và số», «đã gỡ», «lịch sử vẫn đúng»,
      «ai xoá được tên và số», «dấu vết» — bắt stdout và stderr của máy chủ, chuẩn hoá số, đối chứng dương —, «sửa chủ nhà»,
      «xoá căn», «căn đã xoá», «ai xoá được căn»).
- [ ] **Step 3:** Chạy `chay.sh E1`…`E10` trên mini (hay trên Studio khi khoá s4 đã nhả) — xanh.
- [ ] **Step 4: Commit** `test(e2e): browser cases of row 18b`.

### Task 10: Sổ màn, khuôn, chứng minh màn, wiki

- [ ] **Step 1:** Năm trạng thái mới vào `design/screens/contacts.yaml`, `inventory.yaml`; một dòng khe «Xoá căn» ở
      `design/patterns/ho-so-can.md`; `so-man.cjs --kiem` hết đỏ.
- [ ] **Step 2:** `_acceptance/sua-go-xoa-du-lieu/chung-minh-man.md` (ảnh năm trạng thái), `python3 tools/proof_gate/check.py
--root .` xanh.
- [ ] **Step 3:** wiki: `wiki/entities/contact.md`, `wiki/entities/listing.md` (hành vi xoá), `make log m="…"`, thuật ngữ
      `ErasedOnRequest` nếu `/ontology-add` chưa thêm; `make check` xanh.
- [ ] **Step 4: Commit** `docs: screens, pattern and wiki for row 18b`.

### Task 11: Cặp phá thử

**Files:** Create `_acceptance/sua-go-xoa-du-lieu/rang/pha-thu.mjs`.

- [ ] **Step 1:** Mỗi eval máy một cặp trên cùng bản sao cây: vật lành → xanh; phá vật thật → đỏ với thông điệp ghim.
      Tối thiểu: bỏ làm rỗng dòng M (E3 đỏ «chuỗi gộp»); bỏ `removed_at is null` ở luật đọc (E8 đỏ «căn đã xoá»); cho
      `ListAgent` xoá tên và số (E4 đỏ «ai xoá được tên và số»); bỏ chặn `Closed` (E9 đỏ «căn nào xoá được»); ghi tên cũ vào
      `console.log` của lệnh xoá (E5 đỏ «dấu vết»); bỏ câu nhắc ghi chú (E1 đỏ); tiêu điểm vào nút xoá (E10 đỏ).
- [ ] **Step 2:** `node _acceptance/sua-go-xoa-du-lieu/rang/pha-thu.mjs` — mọi cặp đúng chiều.
- [ ] **Step 3: Commit** `test(acceptance): break-pairs for every machine eval of row 18b`.

Sau task 11: `make check` xanh, `pr-san-sang.mjs --cuoi-s3` đẩy nhánh, hợp đồng `implemented`, chờ G cho dãy C để chạy
đường nền và S4.
