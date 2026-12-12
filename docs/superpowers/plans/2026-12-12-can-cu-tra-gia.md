# Kế hoạch — can-cu-tra-gia (hàng 14b)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (native, main loop) to implement this plan
> task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đầu chủ đang gọi chủ nhà mở tab «So giá» trong trạng thái Gọi, thấy về tay căn này, giá đáy chủ từng nói và
dải về tay của căn cùng loại trong toà, rồi ghi giá đáy mới cùng lần «Lưu cuộc gọi».

**Architecture:** Hai cửa đọc mới dưới `/api/v1/listings/{id}/`: `comparables` (module `listings`, quyền `viewListings`)
và `floor-prices` (module `contacts`, ô `viewOwnerPhone`, `Cache-Control: no-store`). Khái niệm mới `OwnerFloorPrice`
thuộc `contacts`, nằm cạnh số chủ nhà. Bảng `owner_floor_prices` có luật hàng thu hẹp theo `viewOwnerPhone`; vai ứng
dụng chỉ đọc và thêm. Giá đáy mới đi trong thay đổi kiểu `call` của 14a: một trường `floorPrice` thêm vào nhánh `call`,
ghi trong cùng `withCompany` ngay sau `recordOwnerCall`. Luật chọn căn so, dải và phần trăm là hàm thuần ở
`listings/comparables.ts`. Tab và bản gọn ở `ui/record-parts/compare-*.tsx` và `floor-*.tsx`, chuyển từ bố cục gọn của
bản mẫu.

**Tech Stack:** Next.js 16, React 19, TypeScript, Postgres (RLS), zod, Vitest, Playwright, axe. Nút, ô, tab, `Badge`,
`Tooltip`, `Field`, `InputGroup` của kho.

**Spec:** `docs/superpowers/specs/2026-12-12-can-cu-tra-gia-design.md` · hợp đồng `_acceptance/can-cu-tra-gia/contract.md`
(duyệt 2026-12-12) · tiêu chí `_acceptance/can-cu-tra-gia/evals.yaml` · bản mẫu `src/app/(app)/proto/can-cu-tra-gia/`
(`so-gia-gon.tsx` là bố cục chủ kho chọn, `so-gia-proto.tsx` giữ các hàm dùng chung).

## Gốc và điều kiện vào dựng

- Gốc của nhánh dựng là `main` **sau khi #292 (14a) gộp**. Không neo vào commit nào của `claude/ghi-cuoc-goi-l14a`.
  Mọi số dòng của 14a dưới đây đọc trên nhánh ấy lúc viết kế hoạch: task 0 đọc lại trên `main` rồi mới dùng.
- Chỉ bắt đầu khi chủ kho duyệt kế hoạch này **và** giám sát G báo «14a đã gộp, tới lượt». Tới lúc đó: không dựng, không
  đo đường nền, không chạm `design/screens/inventory.yaml` (PR #288).
- Cổng và cơ sở dữ liệu: dev 3489, Postgres lane `b14`/5589; lượt nặng `--db b14n:5590`. Hỏi G «máy rảnh?» trước lượt
  nặng trên Studio. Không dùng 3481/5581/5582.

## Global Constraints

- Chỉ căn của chính sàn: mọi câu SQL qua `withCompany` dưới vai ứng dụng (SP-1). Không dữ liệu thị trường, không
  OneHub Invest, không giá chốt căn Đã bán (Out of scope).
- Về tay = `netToSeller(listPrice, feeInclusion, feeVersionAt(versions, priceSetAt).items, "sale")` từ
  `@/modules/company-config`: đúng số với cột «Về tay» của Bảng hàng (`withFees`, `src/app/(app)/inventory-fees.ts:68`).
  Không bao giờ so thẳng giá chào bao phí với giá chào không bao phí.
- Dải: thấp = nhỏ nhất, cao = lớn nhất, giữa = trung vị; số căn chẵn thì giữa = `Math.floor((a + b) / 2)`. Từ 2 căn
  có về tay mới thành dải.
- Phần trăm: `|giá trị − gốc| / gốc × 100`, một chữ số thập phân, dấu phẩy, số không mang dấu, chữ nói chiều. Gốc của
  nhãn dưới «Mức giữa cùng loại» là mức giữa. Gốc của nhãn giá đáy (cả nhãn dưới ô) là về tay căn này.
- Giá đáy: số nguyên đồng từ `1_000_000` tới `1_000_000_000_000`, kiểm ở zod, ở màn và ở `check` của bảng. Ngày nói =
  `vnDay(calledAt)` (`src/modules/listings/today-queue.ts:13`) của dòng cuộc gọi vừa thêm, không theo múi giờ của máy.
- Cửa đọc căn so trả tối đa 200 căn, không phân trang.
- Không gợi ý mức giá ở bất kỳ đâu: không «Dải đề xuất», không «Tính với giá giữa», không nút đặt giá từ dải.
- Giá đáy không vào `localStorage`, `sessionStorage`, `IndexedDB`, Cache API. `fetch` của hai cửa đọc dùng
  `cache: "no-store"`, cửa giá đáy trả `Cache-Control: no-store`.
- Nhãn khái niệm qua `label()` từ `ontology/labels.yaml`. Câu của tab ở `ui/record-parts/compare-copy.ts`, theo nếp
  `call-mode-copy.ts` của 14a. Chữ đúng như hợp đồng: «So giá», «Về tay căn này», «Giá đáy chủ nói», «Mức giữa cùng loại»,
  «Giá đáy mới», đuôi «về tay», «= <giá> · nói hôm nay», «Lưu cùng cuộc gọi.», «Trước: 4,25 tỷ (21/11) · 4,3 tỷ (02/11)»,
  «chủ chưa nói», «Cùng loại trong toà», «Cả toà · n căn», «chưa thành dải», «1 căn — chưa thành dải», «chưa có căn so»,
  «Toà này chưa có căn cùng loại đang chào giá», «chưa tính», «Chưa tính được — thiếu điều kiện phí», «Căn này chưa có số
  phòng ngủ nên liệt cả toà», «Đang bán và Đang giao dịch · chỉ căn của sàn · tính theo về tay», «Chưa tải được các căn
  cùng loại. Thử lại sau ít giây.», «Thử lại», «Không nghe máy — không ghi giá đáy.».
- Mọi ca mà một cặp phá thử nhắm tới in đúng thông điệp ghim ở đầu `evals.yaml`, nguyên văn, kể cả các thông điệp kế
  hoạch này không chép lại («dai-12-o: giữa không phải trung vị», «dai-12-o: dải không tính trên về tay»,
  «chon-can-so-30-o: có căn Đã bán trong tập so», «chon-can-so-30-o: thấy căn của sàn khác», «gia-day-10-o: người không
  được xem số chủ nhà đọc được giá đáy», «gia-day-cach-ly: thấy dòng của sàn khác», «tu-choi-khong-ghi-day: còn dòng giá
  đáy sau khi bị từ chối», «xoa-can-co-gia-day: gỡ lần nhập xoá căn đã có giá đáy», «chon-can-so-30-o: so theo tên toà,
  không theo khoá toà», «chon-can-so-30-o: dùng số phòng ngủ danh mục khi sàn đã có giá trị riêng»).
- Dữ liệu mẫu: `[Tên]`, `0900 000 0xx`. Tên lần chuyển và chú thích đầu tệp viết tiếng Việt như các lần trước.
- Không sửa `src/components/ui`, `src/components/reui`, `src/generated/` bằng tay, `PRODUCT-MAP.md`, `LO-TRINH.html`,
  `docs/plan/lo-trinh.json`, hay tệp nào dưới `_acceptance/ghi-cuoc-goi/`.
- Lệnh shell không chứa chuỗi ` -n`. Commit trước, đẩy bằng lệnh riêng.

## Vùng ngoài hàng phải xin G nới (luật 31)

Gửi G danh sách này ở task 0, trước khi chạm:

- Năm chỗ kê cứng sổ màn mà trang mẫu `proto/can-cu-tra-gia` đụng, đúng như 14a đã đụng:
  - `design/screens/proto-can-cu-tra-gia.yaml`
  - dòng «bo qua» ở `tools/e2e_templates/e2e-templates.test.ts`
  - `tests/coverage-matrix.test.ts`
  - `tests/vai-man-nut-sinh.test.ts`
  - `tests/vai-man-so-man.test.ts`
  - `design/waiting/chosen-proto-*.json` do design-assembly sinh
- Các tệp G đã nhận 12/12 (§5 bản thiết kế): hai `route.ts` mới, `design/patterns/ho-so-can.md`, `design/intake.yaml`,
  `tests/can-cu-tra-gia-*`, hai spec Playwright, `wiki/entities/owner-floor-price.md`, một trang `wiki/decisions/`.
- `architecture/modules.yaml`: một chữ `OwnerFloorPrice` thêm vào `owns` của `contacts`. Không thêm phụ thuộc mới:
  `listings` đã phụ thuộc `contacts`.
- `design/screens/inventory.yaml`: chỉ sau khi G báo #288 đã gộp.

## Review Focus

1. Gõ giá đáy rồi đổi kết quả sang «Không nghe máy»: ô khoá, chữ đã gõ vẫn đứng trên màn nhưng không gửi. Đổi lại một
   kết quả khác thì chữ ấy gửi đi như cũ. Ca `doi-ket-qua-khoa-roi-mo` ở task 8.
2. Căn đang gọi chưa tính được về tay (không giá chào, hay bao phí mà không đọc được mức thuế phí): «Về tay căn này» là
   «—», không nhãn lệch nào chia cho số rỗng hay 0. Ca `goc-rong-khong-phan-tram` ở task 3, ca màn ở task 7.
3. Mọi căn so cùng một về tay (thấp = giữa = cao): thanh dải vẽ được, không chia cho 0, nhãn «căn này bằng mức giữa» khi
   căn đang gọi cũng bằng. Ca `dai-phang` ở task 3 và task 7.
4. Bấm «Lưu cuộc gọi» hai lần nhanh khi có giá đáy: chỉ một yêu cầu bay và chỉ một dòng giá đáy. Ca
   `luu-hai-lan-mot-dong-day` ở task 8, dựa trên khoá nút của 14a.
5. Người giữ căn bị đổi giữa cuộc gọi: lần lưu bị từ chối 403, không dòng cuộc gọi nào, không dòng giá đáy nào. Khối giá
   đáy lần đọc sau trả 403 và ẩn số. Ca `doi-nguoi-giu-giua-cuoc-goi` ở task 6.

---

## Bảng việc

| #   | Việc                                                                 | Tệp chính                                                                                                        | Kiểm từng việc                                 | Phục vụ      | Độc lập |
| --- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------ | ------- |
| 0   | Gộp gốc, nới vùng, lệnh chạy nhóm                                    | `_acceptance/can-cu-tra-gia/rang/chay.sh`, năm chỗ kê cứng sổ màn                                                | `chay.sh --list` in 10 nhóm, `make check` xanh | mọi eval máy | không   |
| 1   | Khái niệm `OwnerFloorPrice`, nhãn, chủ module                        | `ontology/entities/OwnerFloorPrice.yaml`, `ontology/labels.yaml`, `ontology/relations.yaml`, `modules.yaml`      | `chay.sh mo-hinh`                              | E8c          | sau 0   |
| 2   | Lần chuyển giá đáy, ca cách ly, đọc và thêm ở `contacts`             | `db/migrations/0NN_gia_day_chu_noi.sql`, `db/tests/cach-ly.sql`, `src/modules/contacts/floor-prices.ts`          | `chay.sh db`, `chay.sh cach-ly`                | E5, E8, E8b  | sau 1   |
| 3   | Luật thuần: chọn căn so, dải, phần trăm, hàng tab                    | `src/modules/listings/comparables.ts`, `ui/record-parts/call-mode-rules.ts`                                      | `chay.sh luat`                                 | E2, E3       | có      |
| 4   | Cửa đọc căn so                                                       | `src/modules/listings/comparables-read.ts`, `src/app/api/v1/listings/[id]/comparables/route.ts`                  | `chay.sh db`                                   | E2b          | sau 3   |
| 5   | Cửa đọc giá đáy                                                      | `src/modules/contacts/floor-prices-http.ts`, `src/app/api/v1/listings/[id]/floor-prices/route.ts`                | `chay.sh db`                                   | E5           | sau 2   |
| 6   | Ghi giá đáy cùng cuộc gọi, một giao dịch, 400 và 403                 | `listings-http.ts`, `save-door.ts`, `owner-calls.ts`, `src/modules/listings/floor-price-write.ts`                | `chay.sh db`                                   | E6           | sau 2   |
| 7   | Tab So giá: dải ba số, khối căn so, tải, lỗi, bản gọn ở Tính giá     | `ui/record-parts/compare-tab.tsx`, `compare-compact.tsx`, `compare-band.tsx`, `compare-load.ts`, `call-mode.tsx` | `chay.sh man`                                  | E1, E4, E7   | sau 3–5 |
| 8   | Ô Giá đáy mới: đọc giá, khoá, giữ qua đổi tab, gửi cùng cuộc gọi     | `ui/record-parts/floor-field.tsx`, `call-mode-rules.ts`, `call-mode.tsx`                                         | `chay.sh man`                                  | E6b, E7      | sau 6–7 |
| 9   | Không ra ngoài sàn, không lưu trên máy, không ở Xem hay Lịch sử      | `tests/can-cu-tra-gia-ra-ngoai.test.ts`                                                                          | `chay.sh ra-ngoai`                             | E9           | sau 8   |
| 10  | Bài trình duyệt: hai khổ, sáng tối, axe, đường thật có cơ sở dữ liệu | `tests/e2e/can-cu-tra-gia.spec.ts`, `tests/e2e-db/can-cu-tra-gia.spec.ts`                                        | `chay.sh e2e`, `chay.sh axe`, `chay.sh e2e-db` | E1A, E9b     | sau 9   |
| 11  | Khuôn hồ sơ, sổ nhận, chứng minh màn, wiki                           | `design/patterns/ho-so-can.md`, `design/intake.yaml`, `_acceptance/can-cu-tra-gia/chung-minh-man.md`, wiki       | `make check`, `proof_gate`                     | E1K, E1F     | sau 10  |
| 12  | Hai mươi mốt cặp phá thử                                             | `_acceptance/can-cu-tra-gia/rang/pha-thu.mjs`                                                                    | `chay.sh pha-thu` đủ 21 đỏ đúng thông điệp     | E11          | cuối    |

Thứ tự chạy: 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12 → `make check`, đẩy nhánh, hợp đồng
`implemented`, S4. Task 3 không cần task nào trước nó ngoài task 0, nhưng nhỏ: chạy tuần tự trong vòng chính, không gom
Workflow song song.

Các eval `ui-check` (E1U, E2U, E3U, E4U, E5U, E6U, E7U) được chấm ở S4 trên bản đang chạy. Task 7, 8 và 10 làm cho mọi
trạng thái `ho-so-goi-so-gia-*` mở được trên sàn mẫu để lượt chấm tới được.

---

### Task 0: Gộp gốc, nới vùng, lệnh chạy nhóm

**Files:** Create `_acceptance/can-cu-tra-gia/rang/chay.sh`. Modify (sau khi G nới) năm chỗ kê cứng sổ màn ở mục «Vùng
ngoài hàng».

**Interfaces:** Produces `bash _acceptance/can-cu-tra-gia/rang/chay.sh <nhóm>` với đúng 10 nhóm ở đầu `evals.yaml`:
`luat`, `man`, `db`, `e2e`, `axe`, `e2e-db`, `ra-ngoai`, `mo-hinh`, `cach-ly`, `pha-thu`. `--list` in tên nhóm. Nhóm
`db`, `cach-ly`, `e2e-db`, `pha-thu` đọc `DB_LANE`/`DB_PORT`, mặc định `b14`/`5589`. Không đọc giá trị `.env`. `luat`
chạy hai lần, lần hai với `TZ=America/Los_Angeles`, theo khuôn `chay.sh` của 14a.

- [ ] Step 1: gửi G danh sách vùng ở mục trên; chờ lời nới.
- [ ] Step 2: gộp `origin/main` vào nhánh, giải xung đột ở năm chỗ kê cứng, thêm `proto-can-cu-tra-gia` đúng như 14a thêm
      `proto-ghi-cuoc-goi`. Đọc lại các số dòng 14a của kế hoạch này trên `main`.
- [ ] Step 3: viết `chay.sh`; nhóm lạ thoát 2 kèm «nhóm không có: <tên>».
- [ ] Step 4: `chay.sh --list` in 10 dòng; `chay.sh khong-co` thoát 2; `make check` xanh trên gốc đã gộp.
- [ ] Step 5: commit `test(can-cu-tra-gia): group runner for the round's evals`.

### Task 1: Khái niệm `OwnerFloorPrice`

Theo `/ontology-add`. Tên hiện «Giá đáy chủ nói», riêng của sàn (không RESO). Thuộc tính: `netAmount` (số nguyên đồng),
`statedOn` (ngày), `recordedBy`, `recordedAt`, `companyId` bắt buộc. Quan hệ: thuộc `Listing`; ghi bởi một `OwnerCall`.
Luật: `net-amount-range`, `stated-on-call-day`, `read-by-owner-phone`, `insert-with-call-only`, `no-update`. Chủ:
module `contacts` (thêm vào `owns` trong `architecture/modules.yaml`), vì giá đáy đọc theo cùng ô quyền với số chủ nhà.
`ontology/actions.yaml`: ghi hai cửa đọc dưới `viewListings` (căn so) và `viewOwnerPhone` (giá đáy). Không thêm hàng
nào vào bảng quyền. Dòng từ điển bằng `python3 tools/ledgers.py add-term OwnerFloorPrice --definition "…"`.

**Files:** Create `ontology/entities/OwnerFloorPrice.yaml`, `ontology/glossary/OwnerFloorPrice.md`; Modify
`ontology/labels.yaml`, `ontology/relations.yaml`, `ontology/actions.yaml`, `architecture/modules.yaml`; `make gen`.
Test: `tests/can-cu-tra-gia-mo-hinh.test.ts`.

**Interfaces:** Produces kiểu `OwnerFloorPrice` trong `src/generated/ontology.ts`, mã nhãn `OwnerFloorPrice` trong
`src/generated/labels.ts`.

- [ ] Step 1: test `khai-niem-gia-day`: `label("OwnerFloorPrice")` là «Giá đáy chủ nói»; `OwnerFloorPrice` có trong
      `owns` của `contacts`. Thông điệp khi thiếu: «khai-niem-gia-day: thiếu nhãn của khái niệm».
- [ ] Step 2: `chay.sh mo-hinh` đỏ.
- [ ] Step 3: thêm khái niệm, nhãn, quan hệ, dòng từ điển; `make gen`.
- [ ] Step 4: `chay.sh mo-hinh` xanh (gồm `make ontology`).
- [ ] Step 5: commit `feat(ontology): OwnerFloorPrice, owned by contacts`. Mô tả PR sẽ nói «mô hình nghiệp vụ đổi».

### Task 2: Lần chuyển giá đáy, ca cách ly, đọc và thêm ở `contacts`

Theo `/new-migration`. Lấy số kế tiếp trên `origin/main` lúc tạo tệp (035 nếu 034 của 14a là số cuối).

**Files:** Create `db/migrations/0NN_gia_day_chu_noi.sql`, `src/modules/contacts/floor-prices.ts`; Modify
`db/tests/cach-ly.sql` (chỉ thêm ca của mình), `db/scripts/cach-ly.sh` (số ca mong đợi +1, tên ca vào `CA_SQL`),
`src/modules/contacts/server.ts`. Test: `tests/db/can-cu-tra-gia.db.test.ts`, dựng như `tests/db/ghi-cuoc-goi.db.test.ts`
(`world`/`dropWorld`/`asPerson`, `migrate`, `vi.mock("server-only")`).

**Interfaces:**

- Bảng `owner_floor_prices`:
  - `id uuid pk`, `company_id uuid not null`, `listing_id uuid not null`, `owner_call_id uuid not null`
  - `net_amount bigint not null check (net_amount between 1000000 and 1000000000000)`
  - `stated_on date not null`, `recorded_by uuid not null`, `recorded_at timestamptz not null default now()`
  - Khoá ngoài `(listing_id, company_id) → listings(id, company_id) on delete cascade`. Khoá ngoài `(owner_call_id,
company_id) → owner_calls(id, company_id) on delete cascade` (thêm ràng buộc duy nhất `(id, company_id)` vào
    `owner_calls` trong cùng lần chuyển nếu chưa có).
  - Chỉ mục `(listing_id, stated_on desc, recorded_at desc)`.
- RLS bật và ép, theo khuôn của `owner_calls` (034):
  - Đọc: luật cho phép theo sàn; luật hạn chế `app.allowed('viewOwnerPhone') = 'company' or (app.allowed('viewOwnerPhone')
= 'own' and app.listing_kept_by_me(listing_id))`.
  - Thêm: luật cho phép theo sàn; luật hạn chế `recorded_by = app.user_id`, `'ListAgent' = any(app.member_roles())`,
    `app.listing_kept_by_me(listing_id)`.
- `revoke all on owner_floor_prices from public; grant select, insert on owner_floor_prices to quy_hang_app`.
- `recordFloorPrice(c: Queryable, row: {listingId: string; ownerCallId: string; netAmount: number; statedOn: string}):
Promise<void>` ở `contacts/floor-prices.ts`, xuất qua `contacts/server.ts`. `recorded_by` lấy từ `app.user_id` trong
  câu SQL.
- `readFloorPrices(c: Queryable, listingId: string, limit: number): Promise<FloorPriceView[]>` với
  `FloorPriceView = {netAmount: number; statedOn: string}`, mới nhất trước (`stated_on desc, recorded_at desc`).
- Không câu SQL nào ngoài `contacts/floor-prices.ts` nhắc tên bảng.

- [ ] Step 1: test db, ma trận viết trước:
  - `gia-day-10-o`: 5 vai × có và không giá đáy. Vai là Đầu chủ giữ căn, Trưởng nhóm, Đầu chủ không giữ căn, Đầu khách
    và Quản trị sàn. Câu đọc thẳng bảng dưới vai ứng dụng chỉ trả dòng cho hai vai đầu. Thông điệp: «gia-day-db: câu đọc
    thẳng bảng trả giá đáy cho người không có quyền».
  - `gia-day-cach-ly`: sàn A không đọc, không thêm được dòng mang khoá sàn B; chủ bảng cũng bị ép.
  - `quyen-toi-thieu`: vai ứng dụng chỉ có select, insert; không update, delete. Ngoài vai ứng dụng và chủ bảng không vai
    nào có select (đọc `information_schema.role_table_grants`).
  - `bien-gia-day`: 999.999 và 1.000 tỷ + 1 đồng bị `check` từ chối; 1.000.000 và 1.000 tỷ qua.
  - `xoa-can-co-gia-day`: xoá căn xoá theo giá đáy; xoá căn không có giá đáy chạy như trước;
    `removeImportListings` giữ căn đã có cuộc gọi kèm giá đáy, dòng giá đáy còn.
  - `0NN-ap-sach`: lần chuyển áp sạch trên cơ sở trống và trên cơ sở đã có dữ liệu mẫu.
- [ ] Step 2: `chay.sh db` đỏ.
- [ ] Step 3: viết lần chuyển, hai hàm, ca cách ly `gia-day-theo-san` theo khuôn ca «39» của 14a (`dung_hai_san`,
      `phai_loi`), hai dòng luật thu hẹp vào danh sách `luat_thu_hep`.
- [ ] Step 4: `chay.sh db` và `chay.sh cach-ly` xanh.
- [ ] Step 5: commit `feat(db): owner_floor_prices table with owner-phone row rule`.

### Task 3: Luật thuần

**Files:** Create `src/modules/listings/comparables.ts`, xuất qua `src/modules/listings/index.ts`; Modify
`src/modules/listings/ui/record-parts/call-mode-rules.ts`. Test: `tests/can-cu-tra-gia-luat.test.ts`.

**Interfaces:**

- `ComparableCandidate = {listingId: string; unitCode: string; livingArea: number | null; listPrice: number | null;
feeInclusion: FeeInclusion | null; transaction: "sale" | "lease"; status: StandardStatus; ownBedrooms: number | null;
catalogBedrooms: number | null; net: number | null}`.
- `ComparableSubject = {listingId: string; ownBedrooms: number | null; catalogBedrooms: number | null}`.
- `pickComparables(subject: ComparableSubject, sameBuilding: readonly ComparableCandidate[]): {scope: "same-bedrooms" |
"whole-building"; items: ComparableCandidate[]}`. Số phòng ngủ là `ownBedrooms ?? catalogBedrooms`. Lấy căn
  `Active`/`Pending`, `sale`, có `listPrice` và `feeInclusion`, khác `subject.listingId`. Căn đang gọi chưa có số phòng ngủ
  → `whole-building`. Kết quả xếp theo về tay tăng dần, `net` rỗng cuối. Cắt ở 200.
- `bandOf(nets: readonly (number | null)[]): Band | null` với `Band = {low: number; mid: number; high: number; count:
number}`. Bỏ số rỗng. Dưới 2 số → `null`.
- `percentOff(value: number | null, base: number | null): {direction: "above" | "below" | "equal"; percent: string} |
null`. Gốc rỗng hay 0, hay giá trị rỗng → `null`. `percent` dạng `"7,5"`.
- `callTabs(transaction: "sale" | "lease"): readonly CallTab[]` với `CallTab = "price" | "missing" | "history" |
"compare"`. Căn bán trả đủ bốn, «So giá» (`compare`) cuối; căn cho thuê trả ba.
- `COMPARE_SIDE_MIN = 640` và `compareSide(panelWidth: number): boolean`: ngăn đủ hai cột, mỗi cột từ 320.

- [ ] Step 1: test, ma trận viết trước:
  - `chon-can-so-30-o`: toà cùng và khác × phòng ngủ bằng, khác, căn gọi chưa có × sáu trạng thái, gộp thành 30 ô có kỳ
    vọng riêng (bán và thuê, có và không giá, giá trị riêng và danh mục). Kèm ca `pha-thu-phong-ngu-danh-muc-truoc`:
    căn so có giá trị riêng khác danh mục.
  - `dai-12-o`: 0 · 1 · 2 · 3 · 4 căn × có và không căn lệch xa (trung vị ≠ trung bình); cộng bao phí lẫn không bao phí;
    cộng căn không đọc được mức thuế phí. Vị trí dưới, bằng, trên giữa. Có ca `dai-phang`.
  - `ve-tay-nhu-bang-hang`: cùng dữ liệu, `net` của mọi căn bằng ô «Về tay» `withFees` trả, kể cả khi mức thuế phí đổi
    giữa các lần đặt giá.
  - `goc-rong-khong-phan-tram`: `percentOff(x, null)` và `percentOff(x, 0)` là `null`.
  - `phan-tram`: (4,2 tỷ; 4,0 tỷ) → `above`, `"5,0"`; (3,7; 4,0) → `below`, `"7,5"`; bằng → `equal`.
  - `hang-tab-8-o`: ngăn một cột và hai cột × căn bán và cho thuê × trước và sau khi đổi tab. Thông điệp «hang-tab-8-o:
    So giá không đứng cuối».
  - `khong-goi-y`: không hàm nào của `comparables.ts` trả một mức giá đề xuất. Quét chữ của `compare-copy.ts`: không có
    «đề xuất», «Tính với giá giữa». Thông điệp «khong-goi-y: có gợi ý mức giá».
- [ ] Step 2: `chay.sh luat` đỏ.
- [ ] Step 3: viết hàm. Chuyển `pct`, `bandOf` của `so-gia-proto.tsx` sang đây; bản mẫu nhập lại từ module.
- [ ] Step 4: `chay.sh luat` xanh, cả lần `TZ=America/Los_Angeles`.
- [ ] Step 5: commit `feat(listings): comparable units, band and percent rules`.

### Task 4: Cửa đọc căn so

**Files:** Create `src/modules/listings/comparables-read.ts`, `src/app/api/v1/listings/[id]/comparables/route.ts`;
Modify `src/modules/listings/server.ts`. Test: `tests/db/can-cu-tra-gia.db.test.ts`.

**Interfaces:**

- `createComparablesHandlers(deps: {door: ActionDoor; withCompany: WithCompany}): {read(req: Request, id: string):
Promise<Response>}`, xuất qua `server.ts` thành `comparablesHandlers()`. Mẫu là `events-http.ts`:
  `deps.door(req, "viewListings")`, `DoorError` → `STATUS`.
- Route: `GET(req, ctx: {params: Promise<{id: string}>})` trả `comparablesHandlers().read(req, id)`.
- Thân trả về: `ComparablesView = {subjectNet: number | null; scope: "same-bedrooms" | "whole-building"; buildingName:
string | null; bedrooms: number | null; items: ComparableView[]}`. `ComparableView` gồm `listingId`, `unitCode`,
  `livingArea`, `listPrice`, `feeInclusion`, `net`, `status`.
- Câu SQL: căn đang gọi → `listing_units.upi` → `catalog_units.building_key`. Các căn cùng `building_key` qua
  `listing_units` ⨝ `catalog_units`, dưới `withCompany`. Không bao giờ so bằng `building_name`.
- `listings.bedrooms_total` là giá trị riêng; `catalog_units.bedrooms_total` là của danh mục.
- Mức thuế phí đọc bằng `readFeeSchedule` của cửa máy chủ `company-config` (đã dùng cho Bảng hàng). Về tay tính bằng
  `netToSeller` + `feeVersionAt(versions, priceSetAt)`.
- Căn chưa gắn danh mục: không vào tập so; chính nó đang gọi thì `items` rỗng và `scope` `same-bedrooms`.

- [ ] Step 1: test db `chon-can-so-db`: sàn có căn ở hai toà, ba số phòng ngủ, sáu trạng thái; sàn B có căn cùng
      `building_key`. Cửa trả đúng tập của `pickComparables` và không căn nào của sàn B.
      `pha-thu-so-theo-ten-toa`: hai toà khác khoá mà cùng tên → không trộn. `subjectNet` bằng ô «Về tay» của Bảng hàng.
      Quá 200 căn → trả 200. Đầu khách gọi được (có `viewListings`).
- [ ] Step 2: đỏ. Step 3: viết. Step 4: `chay.sh db` xanh.
- [ ] Step 5: commit `feat(listings): comparables read door`.

### Task 5: Cửa đọc giá đáy

**Files:** Create `src/modules/contacts/floor-prices-http.ts`, `src/app/api/v1/listings/[id]/floor-prices/route.ts`;
Modify `src/modules/contacts/server.ts`. Test: `tests/db/can-cu-tra-gia.db.test.ts`.

**Interfaces:**

- `createFloorPricesHandlers(deps): {read(req: Request, listingId: string): Promise<Response>}`, xuất qua `server.ts`
  thành `floorPricesHandlers()`. Mẫu là `guarded(req, "viewOwnerPhone", listingId, …)` của `contacts/owners-http.ts`.
- Thân `{items: FloorPriceView[]}`, gọi `readFloorPrices(c, listingId, 3)`: mới nhất và hai lần trước.
- Mọi trả lời mang `Cache-Control: no-store`. Người ngoài ô: 403, thân `{error: "forbidden"}`, không giá trị nào.

- [ ] Step 1: test db `gia-day-cua-doc-10-o`: 5 vai × có và không giá đáy, đúng Vai × Màn của hợp đồng. Hai vai được đọc
      nhận mới nhất trước, tối đa 3. Ba vai kia nhận 403 và thân không có số nào. Mọi trả lời có `no-store`.
- [ ] Step 2: đỏ. Step 3: viết. Step 4: `chay.sh db` xanh.
- [ ] Step 5: commit `feat(contacts): floor prices read door`.

### Task 6: Ghi giá đáy cùng cuộc gọi

**Files:** Create `src/modules/listings/floor-price-write.ts`; Modify `src/modules/listings/listings-http.ts` (nhánh
`call` của `Change`, handler `change`), `src/modules/listings/save-door.ts` (`CallChange`),
`src/modules/listings/owner-calls.ts` (`recordOwnerCall`). Test: `tests/db/can-cu-tra-gia.db.test.ts`.

**Interfaces:**

- `CallChange` thêm `floorPrice?: number`. Zod nhánh `call` thêm `floorPrice: z.number().int().min(1_000_000)
.max(1_000_000_000_000).optional()`, vẫn `.strict()`.
- `recordOwnerCall` đổi kiểu trả về thành `Promise<{id: string; calledAt: string}>` (`returning id, called_at`). Mọi chỗ
  gọi của 14a giữ nguyên hành vi.
- `writeFloorPrice(c: Queryable, input: {listingId: string; call: {id: string; calledAt: string}; netAmount: number}):
Promise<void>`: gọi `recordFloorPrice` của `contacts` với `statedOn = vnDay(call.calledAt)`.
- Trong `change`, trong cùng `deps.withCompany`:
  - `outcome === "NoAnswer"` kèm `floorPrice` → 400 `{error: "floor-with-no-answer"}` trước mọi câu ghi.
  - Ngược lại, có `floorPrice` → gọi `writeFloorPrice` ngay sau `recordOwnerCall`.
  - Câu ghi nào hỏng → cả giao dịch lùi.
  - Giá đáy không chạm `UPDATE listings`, `recordListingEvents` hay `version`.

- [ ] Step 1: test db, ma trận viết trước:
  - `ghi-gia-day-18-o`: 6 kết quả × có giá đáy hợp lệ, chữ không đọc được (thân gửi chuỗi → 400), không giá đáy. Mỗi ô
    đối chiếu số dòng ở cả bốn bảng (căn, sổ việc, cuộc gọi, giá đáy) và `version`. Thông điệp: «ghi-gia-day-18-o: ghi
    giá đáy kèm Không nghe máy», «ghi-gia-day-18-o: giá đáy đổi căn».
  - Biên 999.999, 1.000.000, 1.000 tỷ, 1.000 tỷ + 1 đồng.
  - `ngay-noi-17h-utc`: cuộc gọi lúc 16:59:59Z và 17:00:00Z cho hai ngày nói khác nhau. Thông điệp «ghi-gia-day-18-o:
    ngày nói theo múi giờ của máy».
  - `tu-choi-khong-ghi-day`: 409 phiên bản lệch, 403 không giữ căn, lỗi giả ở câu ghi giá đáy → 0 dòng giá đáy, 0 dòng
    cuộc gọi.
  - `doi-nguoi-giu-giua-cuoc-goi` (Review Focus 5).
  - `lan-goi-sau-thay-moi-nhat`: sau lần lưu, `readFloorPrices` trả giá ấy đầu tiên.
- [ ] Step 2: `chay.sh db` đỏ.
- [ ] Step 3: viết.
- [ ] Step 4: `chay.sh db` xanh; bộ db của 14a (`tests/db/ghi-cuoc-goi.db.test.ts`) vẫn xanh.
- [ ] Step 5: commit `feat(listings): floor price saved with the owner call`.

### Task 7: Tab So giá

Chuyển `SoGiaTabGon`, `SoGiaCompactGon` và `BandBar` của bản mẫu thành component của module, đọc dữ liệu thật. Hình,
khoảng cách và chữ giữ đúng bố cục gọn chủ kho chọn 12/12.

**Files:** Create `src/modules/listings/ui/record-parts/compare-tab.tsx` (`CompareTab`), `compare-compact.tsx`
(`CompareCompact`), `compare-band.tsx` (`BandBar`, kèm `useMidNeedsOwnRow`), `compare-load.ts`, `compare-copy.ts`; Modify
`call-mode.tsx` (thêm `TabsTrigger`/`TabsContent` `compare` theo `callTabs`, `keepMounted`; bản gọn cạnh `CallCalc` khi
`compareSide(width)`). Test: `tests/can-cu-tra-gia-man.test.tsx`.

**Interfaces:**

- `useComparables(listingId: string): Load<ComparablesView>` và `useFloorPrices(listingId: string): Load<{items:
FloorPriceView[]}>`. Kiểu `Load<T>` là một trong:
  - `{state: "loading"}`
  - `{state: "error"; retry: () => void}`
  - `{state: "forbidden"}`
  - `{state: "ready"; data: T}`
- Hai hook ở `compare-load.ts`, `fetch(url, {cache: "no-store"})`. Đọc một lần khi vào Gọi, dùng chung cho tab và bản gọn.
- `CompareTab` và `CompareCompact` nhận cùng props `{listingId: string; floorDraft: string}`. Tab nhận thêm
  `onFloorDraft: (v: string) => void` và `locked: boolean`.
- `call-mode.tsx`: hàng tab từ `callTabs(listing.transaction)`; mở sẵn `price` như 14a.
- Khối giá đáy `forbidden`: không hiện số, không hiện ô; màn không dựa vào việc ẩn để giữ bí mật (cửa đã trả 403).

- [ ] Step 1: test màn, ma trận viết trước:
  - `hang-tab-8-o` trên màn thật.
  - Thứ tự khối: dải ba số, ô Giá đáy mới, «Cùng loại trong toà».
  - Bản gọn có ở 768, không có ở 464.
  - Mỗi dòng căn so đủ năm cột, xếp tăng dần, «chưa tính» cuối kèm tooltip.
  - Đủ các trạng thái 0 căn, 1 căn, cả toà, dải phẳng, gốc rỗng.
  - `loi-doc-4-o`: khối căn so · khối giá đáy × mất mạng · lỗi máy chủ (4 ô). Khối hỏng nói câu lỗi kèm «Thử lại»; bấm
    «Thử lại» đọc lại. Khối kia, các tab khác và ô Giá đáy mới vẫn dùng được. Thông điệp «loi-doc-4-o: một khối lỗi chặn
    cả trạng thái Gọi».
  - Đang tải: khung chờ đúng chỗ từng khối.
  - `khong-goi-y` trên màn: không nút hay chữ gợi ý giá.
- [ ] Step 2: `chay.sh man` đỏ.
- [ ] Step 3: viết.
- [ ] Step 4: `chay.sh man` xanh; `tests/ghi-cuoc-goi-man.test.tsx` vẫn xanh.
- [ ] Step 5: commit `feat(record): So gia tab in the call mode`.

### Task 8: Ô Giá đáy mới

**Files:** Create `src/modules/listings/ui/record-parts/floor-field.tsx` (`FloorField`); Modify `call-mode-rules.ts`
(`CallDraft`, `buildCall`, `CallProblem`), `call-mode.tsx`. Test: `tests/can-cu-tra-gia-man.test.tsx`.

**Interfaces:**

- `CallDraft` thêm `floor: string` (mặc định `""`). Ô sống trong `draft` của `CallMode` nên đổi tab không mất.
- `buildCall`:
  - kết quả `no-answer` → không gửi `floorPrice`, bất kể chữ trong ô;
  - ô trống → không gửi;
  - `readPrice(floor)` hỏng → `{ok: false, problem: "floor-unreadable"}`;
  - ngoài biên → `{ok: false, problem: "floor-range"}`;
  - hợp lệ → `change.floorPrice = value`.
- `FloorField`: `Field` + `InputGroup`, đuôi «về tay», `#call-floor-new`.
  - Chữ dưới ô (`role="status"`) theo hợp đồng: «= … · nói hôm nay» kèm nhãn lệch so với về tay căn này, «Lưu cùng cuộc
    gọi.», «Không nghe máy — không ghi giá đáy.».
  - Lỗi dưới ô bằng `FieldError`.
  - Phím H G B K không bắt khi con trỏ ở ô (luật «ô chữ» của 14a); ô không tự giành con trỏ.

- [ ] Step 1: test màn:
  - `ghi-gia-day-18-o` phía màn: 6 kết quả × hợp lệ, không đọc được, trống. Đúng một `PATCH` mang `floorPrice` khi hợp
    lệ; không `PATCH` nào khi lỗi.
  - Biên 999.999 / 1.000.000 / 1.000 tỷ / 1.000 tỷ + 1.
  - `doi-ket-qua-khoa-roi-mo` (Review Focus 1).
  - `luu-hai-lan-mot-dong-day` (Review Focus 4).
  - `doi-tab-giu-gia-day`: gõ, sang «Tính giá», về lại → chữ còn.
  - Lưu hỏng (409, 500, mất mạng) → ô giữ nguyên giá trị.
  - `khong-luu-tren-may`: sau khi đọc và lưu, bốn chỗ lưu của trình duyệt trống chữ giá đáy. Thông điệp
    «khong-luu-tren-may: có ghi vào bộ nhớ của trình duyệt».
- [ ] Step 2: đỏ. Step 3: viết. Step 4: `chay.sh man` xanh.
- [ ] Step 5: commit `feat(record): new floor price field saved with the call`.

### Task 9: Không ra ngoài sàn, không ở Xem hay Lịch sử

**Files:** Create `tests/can-cu-tra-gia-ra-ngoai.test.ts`.

- [ ] Step 1: test theo phép đi nhập bắc cầu của `tests/ghi-cuoc-goi-ra-ngoai.test.ts`:
  - Từ `src/modules/sharing/**` và mọi đường dựng chữ ra ngoài sàn, không tới `contacts/floor-prices.ts` hay
    `listings/comparables-read.ts`.
  - Từ `compare-tab.tsx`, đi theo nhập thì tới được hai cửa ấy (qua `fetch` tới route: kiểm route → handler).
  - Một tệp giả trong `sharing` nhập `readFloorPrices` thì bị bắt. Thông điệp «ra-ngoai: thư mục ra ngoài tới được giá
    đáy».
  - Không tệp nào của Xem (`listing-record-full.tsx` phần Chủ nhà) hay `history.tsx` nhập `floor-*` hay `compare-*`.
- [ ] Step 2: `chay.sh ra-ngoai` xanh. Thử bằng tay tệp giả → đỏ đúng thông điệp, rồi xoá tệp giả.
- [ ] Step 3: commit `test(can-cu-tra-gia): floor prices never reach outward paths`.

### Task 10: Bài trình duyệt

**Files:** Create `tests/e2e/can-cu-tra-gia.spec.ts` (mẫu `tests/e2e/ghi-cuoc-goi.spec.ts`:
`/inventory?role=ListAgent&record=<căn mẫu giữ>`, stub `fee-schedule`, cookie `app_shell_cot2`, bấm
`[data-slot="record-call-open"]`), `tests/e2e-db/can-cu-tra-gia.spec.ts` (mẫu `tests/e2e-db/ghi-cuoc-goi.spec.ts`). Stub
hai cửa đọc mới ở e2e sàn mẫu.

- [ ] Step 1: e2e ở 1024 và 1440, sáng và tối:
  - Bốn tab đúng thứ tự.
  - Tab So giá đủ khối; bản gọn chỉ ở 1440.
  - `khong-cuon-ngang` (`scrollWidth <= clientWidth` của trang); không chữ bị cắt trong tab So giá.
  - axe WCAG 2.2 AA trên tab So giá, kèm đối chứng mảnh chữ xám nhạt phải bị báo.
- [ ] Step 2: e2e-db, đăng nhập Đầu chủ giữ căn:
  - Gõ «2,6 tỷ», chọn «Giữ giá», lưu.
  - Mở Gọi lần nữa: «Giá đáy chủ nói» là 2,6 tỷ kèm ngày.
  - `khong-o-xem` (E9b), sau khi đã thấy số trên tab So giá: trạng thái Xem và tab «Lịch sử» không có số ấy ở dạng thô
    (`2600000000`) hay đã định dạng («2,6 tỷ»). Thông điệp «khong-o-xem: giá đáy hiện ở Lịch sử hay Xem».
  - Đầu khách gọi thẳng cửa giá đáy → 403.
- [ ] Step 3: `chay.sh e2e`, `chay.sh axe`, `chay.sh e2e-db` xanh. Lượt nặng: hỏi G «máy rảnh?», dùng `--db b14n:5590`.
- [ ] Step 4: commit `test(can-cu-tra-gia): browser checks at two widths, axe and the real save`.

### Task 11: Khuôn hồ sơ, sổ nhận, chứng minh màn, wiki

**Files:**

- Modify:
  - `design/patterns/ho-so-can.md`: tab thứ tư của trạng thái Gọi, sáu trạng thái `ho-so-goi-so-gia-*`.
  - `design/intake.yaml`: một dòng cho thanh dải và danh sách căn so, `ho_so: can-cu-tra-gia`.
  - `design/screens/inventory.yaml`: chỉ khi G báo #288 đã gộp. Chưa thì để các dòng đỏ ấy và nêu trong PR.
- Create:
  - `_acceptance/can-cu-tra-gia/chung-minh-man.md`, đủ mục của mức `implemented`.
  - `wiki/entities/owner-floor-price.md`.
  - `wiki/decisions/NNNN-gia-day-bang-rieng-thuoc-contacts.md`: bảng riêng, luật hàng theo `viewOwnerPhone`, chủ là
    `contacts`.
- `make log m=…`; phụ lục «Số sau khi bật» của bản thiết kế, một câu đọc thước «số giá đáy ghi mỗi tuần».

- [ ] Step 1: viết.
- [ ] Step 2: `python3 tools/proof_gate/check.py --root .` xanh; `make check` xanh trừ đúng các dòng chờ #288 đã nêu.
- [ ] Step 3: commit `docs(can-cu-tra-gia): record template, intake line, proof and wiki`.

### Task 12: Hai mươi mốt cặp phá thử

**Files:** Create `_acceptance/can-cu-tra-gia/rang/pha-thu.mjs`.

**Interfaces:**

- Hằng `PAIRS` có đúng 21 cặp, tên và thông điệp đúng ở đầu `evals.yaml`. Đỏ khi `PAIRS.length !== 21`.
- Mỗi cặp:
  - dựng worktree tạm ở `.acceptance-runs/can-cu-tra-gia/pha-thu-<lượt>/` từ HEAD;
  - sửa một tệp;
  - chạy lệnh hẹp của phép đo;
  - đòi exit ≠ 0 và stdout chứa thông điệp;
  - trả tệp.
- Cặp nhóm db dùng một cơ sở dữ liệu riêng, tạo rồi xoá trong Postgres của lane.
- Cây đang chấm không đổi byte nào (so `git status --porcelain` trước và sau).

- [ ] Step 1: viết.
- [ ] Step 2: `chay.sh pha-thu` in 21 dòng «đỏ đúng» và thoát 0. Bỏ một cặp → thoát khác 0.
- [ ] Step 3: commit `test(can-cu-tra-gia): twenty-one break pairs`.

### Cuối S3

- [ ] `make check` xanh (trừ dòng chờ #288 nếu G chưa cho). Chạy sàn thiết kế S3 (`design-floor-s3.mjs`).
- [ ] Đẩy nhánh bằng lệnh riêng; hợp đồng `status: implemented`; xin khoá `s4` qua G; S4.
- [ ] Hạ lane: `make db-down` cho `b14`, dừng dev 3489.
