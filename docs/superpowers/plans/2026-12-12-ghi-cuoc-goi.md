# Kế hoạch — ghi-cuoc-goi (hàng 14a)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (native, main loop) to implement this plan
> task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đầu chủ ghi một cuộc gọi chủ nhà ngay trong hồ sơ căn (trạng thái Gọi, bố cục B) và lưu một lần vào căn, sổ việc
và bảng mới `owner_calls`.

**Architecture:** Khái niệm mới `OwnerCall` thuộc module `listings`, bảng `owner_calls` (lần chuyển 034, khoá sàn, vai ứng
dụng chỉ đọc và thêm). Lưu là một thay đổi kiểu `call` trên đường `PATCH /api/v1/listings/{id}` đã có, áp bằng đúng các
luật sửa của `save-door.ts` rồi thêm một dòng cuộc gọi trong cùng giao dịch. Trạng thái Gọi là chế độ thứ ba của hồ sơ
(`data-record-mode="call"`), cạnh Xem và Sửa; độ rộng của ngăn do một luật thuần ở `record-pin.ts`.

**Tech Stack:** Next.js 16, React 19, TypeScript, Postgres (RLS), zod, Vitest, Playwright, axe; nút và tab của kho
(`src/components/ui`, ReUI `c-tabs-1`).

**Spec:** `docs/superpowers/specs/2026-12-11-ghi-cuoc-goi-design.md` · hợp đồng `_acceptance/ghi-cuoc-goi/contract.md`
(duyệt 2026-12-12) · tiêu chí `_acceptance/ghi-cuoc-goi/evals.yaml` · bản mẫu `src/app/(app)/proto/ghi-cuoc-goi/`.

## Global Constraints

- Mọi câu SQL của `owner_calls` đi qua `withCompany`; không câu nào ngoài `src/modules/listings/owner-calls.ts` nhắc tên
  bảng (SP-1, E8d).
- Không nhãn viết cứng trong `src/`: chữ người đọc lấy từ `ontology/labels.yaml` qua `label()` (`make check`).
- Không ghi gì vào `localStorage`, `sessionStorage`, `IndexedDB`, Cache API (AC-9, luật trước MVP).
- Ghi chú: tối đa 500 ký tự, ở zod và ở `check` của bảng. Pháp lý, tài chính: 200 (`DETAILS_TEXT_LIMIT`).
- Độ rộng ngăn Gọi = `max(320, min(768, 0.6 × vùng, vùng − 480))`; Gọi chỉ mở khi vùng ≥ 800; bốn nút một hàng khi
  ngăn ≥ 672.
- Số ngày đếm theo lịch UTC+7 bằng hàm ngày đã có của kho, không theo múi giờ của máy.
- Tính ngược: giá nhỏ nhất, làm tròn **lên** một triệu, mà `netToSeller` của nó ≥ số đã gõ (Hỏi-4).
- Sáu kết quả lưu ở `outcome`: `PriceLowered`, `PriceKept`, `Deposited`, `SoldHere`, `SoldElsewhere`, `NoAnswer`
  (tên chốt ở task 1 theo `/ontology-add`; mọi task sau dùng đúng tên ấy).
- Ghi chú chỉ trả về khi `app.allowed('viewOwnerPhone') = 'company'` hoặc `= 'own'` và `app.listing_kept_by_me(listing_id)`
  — lọc ở câu đọc, không ở giao diện (Hỏi-3).
- Gỡ một lần nhập giữ lại căn phiên bản 1 đã có cuộc gọi và nêu tên nó; cuộc gọi còn nguyên (Hỏi-8).
- Dữ liệu mẫu: `[Tên]`, `0900 000 0xx`. Tên lần chuyển và chú thích đầu tệp viết tiếng Việt như các lần trước.
- Không sửa `src/components/ui`, `src/components/reui`, `src/generated/`, `PRODUCT-MAP.md`, `LO-TRINH.html`,
  `design/component-registry.json`. `tests/e2e/frame.spec.ts`: chỉ thêm ca Gọi sáng và tối.
- `design/screens/inventory.yaml` chờ #288 và lời G; tới lúc đó phép so bảng trạng thái với sổ màn đỏ sáu dòng là đúng.

## Review Focus

1. Mạng chập chờn khi bấm «Lưu cuộc gọi» hai lần nhanh: chỉ một yêu cầu bay, nút khoá tới khi có trả lời; lần bấm sau
   khi có mạng lại lưu đúng một dòng (ca thêm vào task 9).
2. Căn đổi giữa lúc đang Gọi (người khác sửa, phiên bản lệch): 409 giữ mọi ô, không ghi dòng cuộc gọi nào (task 5, ca
   «phiên bản lệch không thêm dòng cuộc gọi»).
3. Giá mới gõ «2,7» không đơn vị hay «0»: `readPrice` từ chối, lỗi dưới ô, không gửi (task 8, ca trong `phim-ket-qua`).
4. Vùng làm việc co dưới 800 khi đang Gọi (kéo thanh bên): ngăn giữ 320, bảng hẹp lại, không đóng Gọi (task 6).
5. Ghi chú có xuống dòng và ký tự tổ hợp tiếng Việt: đếm 500 theo ký tự người thấy ở cả màn và máy chủ — dùng
   `char_length` ở Postgres và `[...s].length` ở màn, ca 500 «ệ» tổ hợp sẵn qua, 501 bị từ chối (task 2 và task 9).

---

## Bảng việc

| #   | Việc                                                                   | Tệp chính                                                                                                 | Kiểm từng việc                                 | Phục vụ           | Độc lập  |
| --- | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ----------------- | -------- |
| 0   | Lệnh chạy nhóm của hồ sơ                                               | `_acceptance/ghi-cuoc-goi/rang/chay.sh`                                                                   | `bash rang/chay.sh --list` in 11 nhóm          | mọi eval máy      | có       |
| 1   | Khái niệm `OwnerCall`, tập sáu kết quả, nhãn                           | `ontology/entities/OwnerCall.yaml`, `ontology/labels.yaml`, `ontology/glossary/OwnerCall.md`              | `chay.sh mo-hinh`                              | E8c               | không    |
| 2   | Lần chuyển 034 + ca cách ly + gỡ lần nhập giữ căn có cuộc gọi          | `db/migrations/034_cuoc_goi_chu_nha.sql`, `db/tests/cach-ly.sql`, `src/modules/listings/create.ts`        | `chay.sh db`, `chay.sh cach-ly`                | E8, E8b           | sau 1    |
| 3   | Tính ngược giá chủ báo                                                 | `src/modules/company-config/fee-schedule.ts`, `index.ts`                                                  | `chay.sh tinh-gia`                             | E4                | có       |
| 4   | Luật thuần: độ rộng, số cột kết quả, năm dữ kiện, dòng gọi lần trước   | `src/components/candidate/record-pin.ts`, `src/modules/listings/ui/record-parts/call-mode-rules.ts`       | `chay.sh luat`                                 | E1, E3            | có       |
| 5   | Thay đổi kiểu `call` ở máy chủ, một giao dịch, 403/400                 | `save-door.ts`, `listings-http.ts`, `events.ts`, `owner-calls.ts`                                         | `chay.sh db`                                   | E7, E10b          | sau 1, 2 |
| 6   | Lịch sử đọc cuộc gọi, lọc ghi chú theo quyền; SP-4 đi theo đồ thị nhập | `events-http.ts`, `owner-calls.ts`, `ui/record-parts/history.tsx`, `tests/ghi-cuoc-goi-ra-ngoai.test.ts`  | `chay.sh db`, `chay.sh ra-ngoai`               | E3, E8, E8d, E10c | sau 5    |
| 7   | Ngăn đổi độ rộng khi vào Gọi; vào, rời, hỏi «Bỏ thay đổi?»             | `record-panel.tsx`, `call-footer.tsx`, `listing-record-full.tsx`, `record-parts/call-mode.tsx`            | `chay.sh man`                                  | E1, E10           | sau 4    |
| 8   | Đầu ngăn, nhóm kết quả, hàng tab, ghi chú ở đáy, tab Tính giá          | `record-parts/call-mode.tsx`, `call-calc.tsx`                                                             | `chay.sh man`                                  | E2, E3, E4b, E5   | sau 3, 7 |
| 9   | Tab Còn thiếu; lưu một lần; lỗi và mất mạng                            | `record-parts/call-missing.tsx`, `call-mode.tsx`, `http-save-door.ts`                                     | `chay.sh man`                                  | E6, E7, E9        | sau 5, 8 |
| 10  | Bài trình duyệt: bốn khổ, axe sáng tối, đường thật có cơ sở dữ liệu    | `tests/e2e/ghi-cuoc-goi.spec.ts`, `tests/e2e-db/ghi-cuoc-goi.spec.ts`, `tests/e2e/frame.spec.ts` (ca Gọi) | `chay.sh e2e`, `chay.sh axe`, `chay.sh e2e-db` | E1, E2, E2A, E7b  | sau 9    |
| 11  | Khuôn, hành vi, sổ nhận, dòng độ rộng, chứng minh màn, wiki            | `design/patterns/ho-so-can.md`, `design/behaviors.md`, `design/intake.yaml`, `design/decisions.yaml`, …   | `make check`, `proof_gate`                     | E1K, E1P, E2F     | sau 10   |
| 12  | Hai mươi cặp phá thử                                                   | `_acceptance/ghi-cuoc-goi/rang/pha-thu.mjs`                                                               | `chay.sh pha-thu` đủ 20 đỏ đúng thông điệp     | E11               | cuối     |

Thứ tự chạy: 0 → 1 → (2, 3, 4 song song được) → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12 → `make check`, đẩy nhánh, hợp đồng
`implemented`, S4. Các task «có» chạy tuần tự trong vòng chính — ba task nhỏ, gom Workflow song song không đáng chi phí.

---

### Task 0: Lệnh chạy nhóm của hồ sơ

**Files:** Create `_acceptance/ghi-cuoc-goi/rang/chay.sh`

**Interfaces:** Produces `bash _acceptance/ghi-cuoc-goi/rang/chay.sh <nhóm>` với 11 nhóm đúng bảng đầu `evals.yaml`
(`luat`, `tinh-gia`, `man`, `db`, `e2e`, `axe`, `e2e-db`, `ra-ngoai`, `mo-hinh`, `cach-ly`, `pha-thu`); `--list` in tên
nhóm. Nhóm `db`, `cach-ly`, `e2e-db` đọc `DB_LANE`/`DB_PORT` (mặc định `l`/`5585`), không đọc giá trị `.env`.

- [ ] Step 1: viết tệp; nhóm lạ thoát 2 kèm «nhóm không có: <tên>».
- [ ] Step 2: `bash _acceptance/ghi-cuoc-goi/rang/chay.sh --list` in 11 dòng; `… khong-co` thoát 2.
- [ ] Step 3: commit `test(ghi-cuoc-goi): group runner for the round's evals`.

### Task 1: Khái niệm `OwnerCall` và nhãn

Theo `/ontology-add`. Thuộc tính như bảng §3.8 của bản thiết kế; quan hệ: một `Listing` có nhiều `OwnerCall`. Tập giá
trị `OwnerCallOutcome` sáu giá trị ở Global Constraints. Nhãn: tên khái niệm «Cuộc gọi chủ nhà», sáu kết quả, dòng lịch
sử «Gọi chủ nhà», và các chữ của trạng thái Gọi chưa có trong `labels.yaml` (Tính giá, Còn thiếu, Lịch sử của tab, Giá
chủ báo, Về tay, Môi giới %, Bao phí, Không bao phí, Gọi lần trước, Chưa gọi lần nào, Đã đủ năm mục, Gõ khác…, Lưu cuộc
gọi, Ghi chú cuộc gọi, Không nghe máy — không ghi mục nào, câu hỏi lại quá 20 %, câu chọn kết quả) — câu nào hàng 14 đã có
trong `call-copy.ts` thì dùng lại, không thêm bản thứ hai. Dòng từ điển bằng `tools/ledgers.py add-term OwnerCall`.

**Files:** Create `ontology/entities/OwnerCall.yaml`, `ontology/glossary/OwnerCall.md`; Modify `ontology/labels.yaml`,
`ontology/relations*` theo khuôn của kho; regenerate `src/generated/` bằng `make gen`. Test:
`tests/ghi-cuoc-goi-mo-hinh.test.ts`.

**Interfaces:** Produces `OwnerCall`, `OwnerCallOutcome` (union sáu chuỗi) và `OWNER_CALL_OUTCOMES` trong
`src/generated/ontology.ts`; mã nhãn `OwnerCall`, `OwnerCallOutcome.<giá trị>` trong `src/generated/labels.ts`.

- [ ] Step 1: test `khai-niem-cuoc-goi`: `OWNER_CALL_OUTCOMES` có đúng sáu giá trị trên; mỗi giá trị có nhãn khác rỗng
      (`label("OwnerCallOutcome.NoAnswer")` …); thông điệp khi thiếu: «khai-niem-cuoc-goi: thiếu nhãn của kết quả <giá trị>».
- [ ] Step 2: `chay.sh mo-hinh` đỏ (chưa có khái niệm).
- [ ] Step 3: thêm khái niệm, nhãn, dòng từ điển; `make gen`.
- [ ] Step 4: `chay.sh mo-hinh` xanh (gồm `make ontology`).
- [ ] Step 5: commit `feat(ontology): OwnerCall and its six outcomes` — mô tả PR sẽ nói «mô hình nghiệp vụ đổi».

### Task 2: Lần chuyển 034, ca cách ly, gỡ lần nhập

Theo `/new-migration`. Lấy lại số kế trên `origin/main` lúc tạo tệp (đang là 034).

**Files:** Create `db/migrations/034_cuoc_goi_chu_nha.sql`; Modify `db/tests/cach-ly.sql` (chỉ thêm ca `owner_calls`),
`src/modules/listings/create.ts:168-186`; Test `tests/db/ghi-cuoc-goi.db.test.ts`.

**Interfaces:** Bảng `owner_calls(id uuid pk, company_id uuid not null, listing_id uuid not null, outcome text check in
sáu giá trị, note text null check (char_length(note) between 1 and 500), caller_user_id uuid not null, caller_roles text[]
not null check như listing_events, called_at timestamptz not null default now())`; khoá ngoài `(listing_id, company_id)
→ listings(id, company_id) on delete cascade`; chỉ mục `(listing_id, called_at desc)`; RLS bật và ép; luật đọc theo sàn
và `app.allowed('viewListings') = 'company'`; luật thêm theo sàn và hạn chế: `caller_user_id = app.user_id`,
`'ListAgent' = any(app.member_roles())`, `app.listing_kept_by_me(listing_id)`; `revoke all … from public; grant select,
insert … to quy_hang_app`. Không trigger chỉ-thêm (đường xoá dữ liệu cá nhân ở tầng quản trị). `removeImportListings`
giữ chữ ký, thêm điều kiện `not exists (select 1 from owner_calls oc where oc.listing_id = listings.id)` vào câu xoá.

- [ ] Step 1: test db: `cuoc-goi-cach-ly` (sàn A không đọc, không thêm được dòng mang khoá sàn B; chủ bảng cũng bị ép);
      `quyen-toi-thieu` (vai ứng dụng: select, insert; không update, delete; ngoài vai ứng dụng và chủ bảng không vai nào có
      select — đọc `information_schema.role_table_grants`); `ghi-chu-500` (500 ký tự qua, 501 bị từ chối, cả ca «ệ» tổ hợp
      sẵn); `go-nhap-giu-can-co-cuoc-goi` (căn phiên bản 1 có một dòng `NoAnswer`: `removeImportListings` trả nó trong
      `kept`/`keptCodes`, dòng cuộc gọi còn); `034-ap-sach` (áp trên cơ sở trống và trên cơ sở đã có dữ liệu mẫu).
- [ ] Step 2: `chay.sh db` đỏ.
- [ ] Step 3: viết lần chuyển, ca cách ly, câu xoá mới.
- [ ] Step 4: `chay.sh db` và `chay.sh cach-ly` xanh.
- [ ] Step 5: commit `feat(db): owner_calls table, migration 034`.

### Task 3: Tính ngược giá chủ báo

**Files:** Modify `src/modules/company-config/fee-schedule.ts` (cạnh `netToSeller`), `src/modules/company-config/index.ts`
(xuất ra); Test `tests/ghi-cuoc-goi-tinh-gia.test.ts`.

**Interfaces:** Produces `grossForNet(net: number, inclusion: FeeInclusion, items: readonly Pick<FeeItemValue,
"rateBasisPoints" | "included">[]): number | null` — `Excluded` trả đúng `net`; `Included`: nhỏ nhất bội của 1 000 000
mà `netToSeller(g, "Included", items) >= net`; `null` khi `net` không phải số nguyên dương an toàn. Produces
`withBrokerRate(items, basisPoints: number): FeeItemValue[]` — bản sao, khoản riêng mặc định (`DEFAULT_OWN_ITEM`) mang tỉ
lệ mới; `basisPoints` từ 0 tới 500, bước 10 (= 0–5 %, bước 0,1).

- [ ] Step 1: test `tinh-nguoc-24-o`: bao phí · không bao phí × môi giới 0 · mặc định · 5 % × giá 1 triệu · 950 triệu ·
      2,75 tỷ · 120 tỷ; mỗi ô: `g % 1_000_000 === 0`, `netToSeller(g) >= net`, `netToSeller(g − 1_000_000) < net` (khi `g >
1_000_000`); thông điệp «tinh-nguoc-24-o: về tay dưới số đã gõ». Ca `tinh-gia-khong-ghi`: hai hàm không đổi mảng đầu
      vào (`Object.freeze`).
- [ ] Step 2: `chay.sh tinh-gia` đỏ. Step 3: viết hai hàm. Step 4: xanh.
- [ ] Step 5: commit `feat(fees): price for a wanted net, rounded up to a million`.

### Task 4: Luật thuần của trạng thái Gọi

**Files:** Modify `src/components/candidate/record-pin.ts`; Create
`src/modules/listings/ui/record-parts/call-mode-rules.ts`; Test `tests/ghi-cuoc-goi-luat.test.ts`.

**Interfaces:** Produces in `record-pin.ts`: `CALL_MAX_WIDTH = 768`, `CALL_MIN_AREA = 800`, `CALL_GRID_FLOOR = 480`,
`callWidth(area: number): number`, `callAvailable(area: number): boolean`. Produces in `call-mode-rules.ts`:
`RESULT_ROW_MIN = 672`, `resultColumns(panelWidth: number): 2 | 4`, `callHead(listing: CallHeadListing, now: Date):
CallHeadFacts` (`{ askingPrice, feeInclusion, daysOnBoard, priceChangedDays: number | null, confirmedDays: number |
null, completeness: { done: number; missing: CompletenessPart[] } }`, ngày theo hàm UTC+7 của kho mà `confirmationAge`
dùng), `lastCallLine(call: LastCall | null, now: Date): { kind: "none" } | { kind: "call"; days: number; outcome:
OwnerCallOutcome; note: string | null }`.

- [ ] Step 1: test `do-rong-15-o` (vùng 800 · 976 · 1184 · 1392 × trước đó nổi · ghim · ghim rộng nhất = 12 ô Gọi, mỗi ô:
      rộng ≤ 768, ≥ 320, vùng − rộng ≥ 480; vùng 688 · 700 · 799 → `callAvailable` false); thông điệp «do-rong-12-o: ngăn
      rộng quá 768», «do-rong-12-o: bảng còn dưới 480». `ket-qua-tu-672`: 671 → 2, 672 → 4, 464 → 2, 768 → 4, thông điệp
      «ket-qua-tu-672: bốn nút một hàng ở ngăn hẹp hơn 672». `dau-ngan-10-o` (năm dữ kiện × có mốc · không có mốc) và ca ranh
      giới 16:59/17:00 UTC; thông điệp «dau-ngan-10-o: ngày đếm theo múi giờ của máy» (chạy dưới `TZ=America/Los_Angeles`).
      `goi-lan-truoc-3-o`.
- [ ] Step 2: đỏ. Step 3: viết. Step 4: `chay.sh luat` xanh.
- [ ] Step 5: commit `feat(record): width and head rules of the call mode`.

### Task 5: Thay đổi kiểu `call` ở máy chủ

**Files:** Modify `src/modules/listings/save-door.ts`, `src/modules/listings/listings-http.ts`,
`src/modules/listings/events.ts`; Create `src/modules/listings/owner-calls.ts`; Test `tests/db/ghi-cuoc-goi.db.test.ts`.

**Interfaces:**

- `save-door.ts`: `CallChange = { field: "call"; outcome: OwnerCallOutcome; listPrice?: number; closePrice?: number;
closeDate?: string; details?: Omit<DetailsChange, "field">; note?: string }` vào `ListingChange`; `Invalid` thêm `{ rule:
"call" }` (kết quả và phần đi kèm không khớp). `applyChange` cho `call`: `NoAnswer` có `listPrice`/`details` → `{ rule:
"call" }`; `NoAnswer` → căn nguyên vẹn (không tăng phiên bản, không đổi `lastConfirmedAt`); các kết quả khác áp phần đổi
  giá hay trạng thái (đúng `callChange` của `call-rules.ts`) rồi `details`, một lần tăng phiên bản, như `applyRecord`.
  `sampleSaveDoor` theo cùng luật.
- `events.ts`: `eventsOf` với `call` + `PriceKept` thêm `{ kind: "OwnerConfirmed" }`; phần còn lại theo phép so trước–sau
  đã có.
- `owner-calls.ts`: `recordOwnerCall(c: Queryable, listingId: string, call: { outcome: OwnerCallOutcome; note: string |
null }): Promise<void>` — `insert` dưới `app.current_company_id()`, `app.user_id`, `app.member_roles()`.
- `listings-http.ts`: zod nhánh `call` (`note` ≤ 500 ký tự sau trim, rỗng thành `null`); với `call`: đọc dòng khoá như cũ,
  rồi `forbidden` khi người gửi không phải người giữ căn, căn không `Active`, hay không có vai `ListAgent`
  (`app.member_roles()`); `NoAnswer` bỏ qua `update listings` và sổ việc; mọi kết quả gọi `recordOwnerCall` sau sổ việc,
  trong cùng `withCompany`.

- [ ] Step 1: test db `luu-mot-lan-24-o` (sáu kết quả × có · không mục thông tin × có · không ghi chú; 22 ô: phiên bản
      +1 trừ `NoAnswer`, đúng việc trong sổ việc, đúng một dòng `owner_calls` mang kết quả, ghi chú, người gọi, vai; 2 ô
      `NoAnswer` × có mục → 400, 0 dòng ở cả ba bảng); `tu-choi-khong-ghi` (ngày bán thiếu, giá chốt sai, 409 phiên bản lệch →
      0 dòng ở ba bảng); `khong-nghe-doi-can`; `nut-api-403` (bốn vai × giữ · không giữ × sáu trạng thái gửi thẳng `call`:
      chỉ Đầu chủ giữ căn `Active` được, còn lại 403 và 0 dòng). Thông điệp đúng các chuỗi đỏ đã ghim ở đầu `evals.yaml`.
- [ ] Step 2: đỏ. Step 3: viết. Step 4: `chay.sh db` xanh; `npx vitest run src/modules/listings` xanh.
- [ ] Step 5: commit `feat(listings): save a call to the owner in one transaction`.

### Task 6: Lịch sử đọc cuộc gọi; SP-4

**Files:** Modify `src/modules/listings/events-http.ts`, `src/modules/listings/owner-calls.ts`,
`src/modules/listings/ui/record-parts/history.tsx`, `src/modules/listings/ui/history-copy.ts`; Test
`tests/db/ghi-cuoc-goi.db.test.ts`, `src/modules/listings/ui/record-parts/history.test.tsx`,
`tests/ghi-cuoc-goi-ra-ngoai.test.ts`.

**Interfaces:** `owner-calls.ts` `readOwnerCalls(c, listingIds: string[], limit: number): Promise<CallView[]>`, `CallView =
{ outcome: OwnerCallOutcome; note: string | null; actorRoles: string[]; isMe: boolean; calledAt: string; listingNumber:
number }`, ghi chú lọc trong câu SQL theo Global Constraints. `HistoryBody` thêm `calls: CallView[]` (cùng giới hạn
`HISTORY_LIMIT`). `history.tsx` trộn việc và cuộc gọi theo thời gian, mới nhất trước; dòng cuộc gọi đọc «Gọi chủ nhà ·
<nhãn kết quả>», ghi chú dưới dòng khi có. Trạng thái Gọi dùng cùng `useHistory` cho tab Lịch sử và dòng gọi lần trước.

- [ ] Step 1: test db `ghi-chu-theo-quyen` (người giữ và Trưởng nhóm nhận `note`; Đầu khách, Đầu chủ không giữ, Quản trị
      sàn nhận `null`; thông điệp «ghi-chu-theo-quyen: người không được xem số chủ nhà đọc được ghi chú»); test
      `history.test.tsx` dòng «Gọi chủ nhà · Giữ giá» đứng đúng chỗ theo thời gian. Test `ra-ngoai`: tập tệp có SQL nhắc
      `owner_calls` suy từ mã; từ mọi tệp `src/modules/sharing/**` và các bộ dựng chữ chép, tin Zalo đi theo nhập bắc cầu
      không tới tập ấy («ra-ngoai: thư mục ra ngoài tới được dữ liệu cuộc gọi»); đối chứng: từ `events-http.ts` tới được; một
      tệp giả trong `sharing` nhập `readOwnerCalls` bị bắt.
- [ ] Step 2: đỏ. Step 3: viết. Step 4: `chay.sh db`, `chay.sh ra-ngoai`, `make test` (gồm `one-door.test.ts`) xanh.
- [ ] Step 5: commit `feat(listings): calls in the record history, note by owner-phone permission`.

### Task 7: Ngăn đổi độ rộng; vào và rời Gọi

**Files:** Modify `src/components/candidate/record-panel.tsx`, `src/modules/listings/ui/record-parts/call-footer.tsx`,
`src/modules/listings/ui/listing-record-full.tsx`; Create `src/modules/listings/ui/record-parts/call-mode.tsx`; Test
`tests/ghi-cuoc-goi-man.test.tsx`.

**Interfaces:** `record-panel.tsx` xuất `useRecordWidthHold(): { hold(width: number): void; release(): void }` — một kho
ngoài React như `useRecordPin`; đang giữ thì cột dùng số giữ (cột nổi lẫn ghim), `release` trả về đúng độ rộng trước, không
ghi cookie ghim. `call-footer.tsx`: nút «Ghi cuộc gọi» giữ luật `callFooterShown`; vùng ≥ `CALL_MIN_AREA` lúc bấm thì gọi
`onCall()` của hồ sơ, hẹp hơn thì mở `CallResultPanel` của hàng 14 như cũ. `listing-record-full.tsx`: trạng thái `mode:
"view" | "edit" | "call"`, `data-record-mode="call"`, Gọi và Sửa không cùng lúc. `call-mode.tsx` xuất `CallMode({
listing, history, onLeave, door })`; vào thì con trỏ ở nhóm kết quả; «Thôi»/Esc chưa nhập gì về Xem ngay, đã nhập thì hỏi
«Bỏ thay đổi?» qua `useLeaveAsk`; về Xem thì con trỏ về nút «Ghi cuộc gọi».

- [ ] Step 1: test `man` `vao-roi-goi` (ngăn giữ `callWidth(area)`, rời về độ rộng cũ nổi và ghim; Esc khi đã gõ ghi chú hỏi
      lại); `nut-48-o` (bốn vai × giữ · không giữ × sáu trạng thái: chỉ Đầu chủ giữ căn `Active` thấy nút; «nut-48-o: người
      không giữ thấy nút»); vùng 799 → ngăn kết quả hàng 14; vùng co dưới 800 khi đang Gọi giữ Gọi, ngăn 320.
- [ ] Step 2: đỏ. Step 3: viết. Step 4: `chay.sh man` xanh; `npx vitest run src/components/candidate` xanh.
- [ ] Step 5: commit `feat(record): the call mode of the unit record`.

### Task 8: Đầu ngăn, kết quả, hàng tab, ghi chú, Tính giá

Bố cục B đúng bản mẫu `layouts-proto.tsx#LayoutB` và §3.3 bản thiết kế; tab So giá KHÔNG có ở hàng này.

**Files:** Modify `record-parts/call-mode.tsx`; Create `record-parts/call-calc.tsx`; Test `tests/ghi-cuoc-goi-man.test.tsx`.

**Interfaces:** `CallMode` giữ một trạng thái biểu mẫu `CallDraft = { outcome: CallChoice | null; deal?: DealPath;
price: string; closePrice: string; closeDate: string; answers: Partial<Record<DetailField, string>>; note: string;
calc: { inclusion: FeeInclusion; brokerBasisPoints: number; net: string } }` — một chỗ cho giá mới và «Giá chủ báo»
(`price`), nên đổi tab không mất gì và hai ô là một số. `CallCalc({ draft, items, onChange })` dùng `netToSeller`,
`grossForNet`, `withBrokerRate`; Alt+1/Alt+2 đổi `calc.inclusion`; căn cho thuê không dựng khối; «Giá chủ báo» và «Về
tay» đứng cạnh nhau khi ngăn ≥ 672 (điểm Nhóm 2 của `design-pass.md`), chồng lên nhau khi hẹp hơn. Phím H G B K qua
`CALL_KEYS` khi con trỏ không ở ô chữ; 1–3 qua `DEAL_KEYS` khi con trỏ ở nhóm kết quả. Giá qua `readPrice`, dòng «Hiểu là
… · trước … · ±x%» theo `priceSwing`. Tab dùng `Tabs` của kho, `TabsList variant="line"`, nhãn tab Còn thiếu mang `Badge`
số mục khi > 0. Nhóm kết quả `grid-cols-4` khi `resultColumns(rộng) === 4`, không thì `grid-cols-2`.

- [ ] Step 1: test `ket-qua-va-tab`, `doi-tab-giu-gia-tri`, `mot-so-gia` (mở H mang sẵn «Giá chủ báo»; gõ một ô ô kia đổi),
      `phim-ket-qua-16-o` (bốn chữ × nhóm kết quả · dòng còn thiếu · ô chữ · ngoài; «phim-ket-qua-16-o: chữ trong ô chữ chọn
      kết quả»), `tinh-gia-khong-ghi` (gõ giá, đổi Alt+1/2, sửa môi giới: 0 yêu cầu ghi — đếm `fetch` không phải GET), giá
      «2,7» không đơn vị → lỗi dưới ô, `goi-lan-truoc-3-o` trên màn.
- [ ] Step 2: đỏ. Step 3: viết. Step 4: `chay.sh man` xanh.
- [ ] Step 5: commit `feat(record): call mode layout B with the price calculator`.

### Task 9: Còn thiếu; lưu một lần; lỗi

**Files:** Create `record-parts/call-missing.tsx`; Modify `record-parts/call-mode.tsx`, `ui/http-save-door.ts` (nếu cần
đọc 400 của `call`); Test `tests/ghi-cuoc-goi-man.test.tsx`.

**Interfaces:** `CallMissing({ missing: DetailField[], answers, locked: boolean, onAnswer })` — mỗi mục một dòng
`role="group"`, câu trả lời đánh số; pháp lý «Sổ hồng», «Đang chờ sổ», «Hợp đồng mua bán»; tài chính «Không vay»,
«Đang vay ngân hàng» (Hỏi-7), cộng «Gõ khác…»; Delete bỏ; số chỉ chạy trong một dòng; `locked` khi `NoAnswer`. `buildCall(draft):
CallChange | { problem: "no-outcome" | "price" | "close-price" }` (thuần, trong `call-mode-rules.ts`) — `NoAnswer` không
mang `details`. Lưu: `door.save({ id, version, change, at })` đúng một lần, nút khoá khi đang gửi; quá 20 % hỏi lại bằng
`priceAsksAgain`; Ctrl/⌘+Enter lưu; kết cục theo §3.10 với chữ của `CALL_COPY`.

- [ ] Step 1: test `con-thieu-16-o` (16 tổ hợp có/thiếu; «con-thieu-16-o: phím số ngoài nhóm chọn câu trả lời»),
      `k-bo-muc-thong-tin` («k-bo-muc-thong-tin: gửi mục thông tin kèm Không nghe máy»), `loi-luu-6-o` (mất mạng · 409 · 403 ·
      phiên hết · 400 · lỗi máy chủ: ở lại Gọi, ô giữ nguyên, đúng câu báo, không câu «đã lưu», 0 khoá trong `localStorage`,
      `sessionStorage`, `indexedDB.databases()`, `caches.keys()`), bấm lưu hai lần nhanh → một yêu cầu, ghi chú 501 ký tự
      không gửi, thiếu kết quả → «Chọn kết quả cuộc gọi».
- [ ] Step 2: đỏ. Step 3: viết. Step 4: `chay.sh man` xanh.
- [ ] Step 5: commit `feat(record): missing details and one save of the call`.

### Task 10: Bài trình duyệt

**Files:** Create `tests/e2e/ghi-cuoc-goi.spec.ts`, `tests/e2e-db/ghi-cuoc-goi.spec.ts`; Modify `tests/e2e/frame.spec.ts`
(chỉ ca Gọi sáng và tối).

- [ ] Step 1: e2e trên sàn mẫu, khổ 360 · 414 · 768 · 1024 · 1440: 1024 và 1440 mở Gọi (ngăn 464 và 768), 768 mở ngăn kết
      quả hàng 14; `khong-cuon-ngang` (`scrollWidth <= clientWidth`), không chữ bị cắt; axe WCAG 2.2 AA trên trạng thái Gọi,
      sáng và tối, ba tab, kèm đối chứng mảnh chữ xám nhạt phải bị báo. e2e-db: đăng nhập Đầu chủ giữ căn, lưu «Giữ giá» kèm
      ghi chú, «Lịch sử» có dòng; lưu «Không nghe máy», phiên bản không đổi.
- [ ] Step 2: `chay.sh e2e`, `chay.sh axe`, `chay.sh e2e-db` xanh (lượt nặng xin máy qua G, `may-phu.mjs --db ln:5586`).
- [ ] Step 3: commit `test(ghi-cuoc-goi): browser checks at four widths and axe`.

### Task 11: Khuôn, sổ thiết kế, chứng minh màn, wiki

**Files:** Modify `design/patterns/ho-so-can.md` (trạng thái Gọi), `design/behaviors.md` (phím của Gọi), `design/intake.yaml`
(hai dòng: khối Tính giá, khối Còn thiếu, `ho_so: ghi-cuoc-goi`), `design/decisions.yaml` (dòng độ rộng Gọi qua lối
design-assembly, dẫn «Chọn A» 11/12), `_acceptance/ghi-cuoc-goi/chung-minh-man.md` (đủ mục của mức `implemented`);
Create `wiki/entities/owner-call.md`, `wiki/decisions/NNNN-cuoc-goi-chu-nha-bang-rieng.md`; `make log m=…`; phụ lục «Số
sau khi bật» của bản thiết kế. `design/screens/inventory.yaml`: hỏi G trước (chờ #288); chưa được thì để sáu dòng đỏ và
ghi rõ trong PR.

- [ ] Step 1: viết. Step 2: `python3 tools/proof_gate/check.py --root .` xanh; `make check` xanh trừ đúng các dòng chờ
      #288 đã nêu.
- [ ] Step 3: commit `docs(ghi-cuoc-goi): record template, design ledgers and wiki for the call mode`.

### Task 12: Hai mươi cặp phá thử

**Files:** Create `_acceptance/ghi-cuoc-goi/rang/pha-thu.mjs`.

**Interfaces:** Hằng `PAIRS` đúng 20 cặp và đúng thông điệp ở đầu `evals.yaml`; đỏ khi `PAIRS.length !== 20`. Mỗi cặp:
dựng worktree tạm ở `.acceptance-runs/ghi-cuoc-goi/pha-thu-<lượt>/` từ HEAD, sửa một tệp, chạy lệnh hẹp của phép đo,
đòi exit ≠ 0 và stdout chứa thông điệp, trả tệp; cặp nhóm db dùng cơ sở dữ liệu riêng tạo rồi xoá trong Postgres của dãy.
Cây đang chấm không đổi byte nào (so `git status --porcelain` trước và sau).

- [ ] Step 1: viết. Step 2: `chay.sh pha-thu` in 20 dòng «đỏ đúng» và thoát 0; thử bỏ một cặp → thoát khác 0.
- [ ] Step 3: commit `test(ghi-cuoc-goi): twenty break pairs`.

### Cuối S3

- [ ] `make check` xanh (trừ dòng chờ #288 nếu G chưa cho). Sàn thiết kế S3 (`design-floor-s3.mjs`).
- [ ] Đẩy nhánh (người gác trước-đẩy cho qua khi hợp đồng đã duyệt); hợp đồng `status: implemented`; xin khoá `s4`; S4.
