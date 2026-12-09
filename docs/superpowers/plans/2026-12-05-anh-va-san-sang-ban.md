# Kế hoạch — hàng 15 anh-va-san-sang-ban (ảnh của căn và Sẵn sàng bán)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đầu chủ giữ căn và Trưởng nhóm thêm, xem, đặt bìa, chuyển ngăn, xoá ảnh trên hồ sơ căn. Mọi vai thấy căn đã sẵn
sàng bán hay còn thiếu gì. Khi đủ điều kiện, người có quyền đưa căn lên Đang bán bằng một nút.

**Architecture:** Ảnh thuộc lần chào. Dòng ảnh ở bảng `listing_photos` (cách ly sàn bằng luật theo dòng ép). Byte ảnh nằm
sau giao diện `PhotoStore`: kho tệp riêng tư của Supabase ở bản thử và bản thật, bảng `photo_bytes` ở máy dev, CI và lượt
chấm (trang quyết định 0064). Mọi lần ghi và đọc đi qua `/api/v1`. Luật Sẵn sàng bán là một hàm thuần duy nhất, xuất qua
`src/modules/listings/index.ts`.

**Tech Stack:** Next.js 16, React 19, `pg` với SQL thuần, Postgres 16 luật theo dòng, Vitest, Playwright, shadcn
(thêm `tabs`), sonner. Không thêm thư viện xử lý ảnh: trình duyệt vẽ lại bằng canvas, máy chủ gỡ thông tin ẩn bằng mã
tự viết trên byte.

**Spec:** `_acceptance/anh-va-san-sang-ban/design.md`, `contract.md` (AC-1…AC-10, duyệt 05/12/2026), `evals.yaml`
(E1…E12), `decisions.jsonl` (Hỏi-1…Hỏi-9 theo khuyến nghị).

## Global Constraints

- Ảnh thuộc lần chào (`listing_id`); ngăn `Public` (Gửi được) và `Private` (Nội bộ) theo RESO `Media.Permission`.
- Loại tệp JPEG, PNG, WebP; ≤ 20 MB trên máy; bản lớn cạnh dài 2560 px, bản nhỏ 480 px, WebP (vắng thì JPEG) chất lượng
  0,85; máy chủ nhận ≤ 4 MB mỗi bản; 30 ảnh Gửi được và 20 ảnh Nội bộ mỗi lần chào; một lần chọn tối đa 20.
- Không giữ bản gốc. Máy chủ gỡ mọi khối thông tin ẩn (EXIF, XMP, vị trí) dù trình duyệt đã vẽ lại.
- Mỗi lần chào đúng một ảnh bìa còn hiệu lực; ảnh Nội bộ không bao giờ là bìa (cơ sở dữ liệu chặn).
- Xoá ảnh làm ngay, thông báo nổi «Đã xoá ảnh» · «Hoàn tác»; byte giữ 30 ngày rồi xoá hẳn.
- Byte ảnh cả hai ngăn trả `Cache-Control: private, no-store`; không mã hay danh sách ảnh nào vào localStorage,
  sessionStorage, IndexedDB, Cache Storage.
- Quyền: thêm, đổi bìa, chuyển ngăn, xoá, xem Nội bộ = ListAgent own, TeamLead company; xem Gửi được = `viewListings`.
- Điều kiện Sẵn sàng bán theo thứ tự: mã căn, giá chào, pháp lý, hiện trạng; ảnh không chặn.
- Chữ người thấy lấy từ `ontology/labels.yaml`; không viết chữ cứng trong `src/` (`make check` đỏ).
- Không đụng lưới, khung ngăn, đầu hồ sơ, phần «Chủ nhà»; phần «Hình ảnh» dùng đầu phần chung hiện có.
- Đổi `src/` hay `tests/` thì chạy trọn `make test` trước mỗi commit.

## Review Focus

1. Hai lần bấm «Đặt làm ảnh bìa» gần nhau ở hai thẻ trình duyệt → vẫn đúng một bìa (khoá dòng lần chào, chỉ mục duy nhất
   một phần) — ca ở Task 4.
2. Xoá ảnh bìa rồi «Hoàn tác» khi đã có bìa mới → ảnh về ngăn cũ nhưng không giành bìa — ca ở Task 4.
3. Tải ảnh thứ 30 và thứ 31 cùng lúc → đúng một ảnh vào, ảnh kia đỏ «đủ 30 ảnh» — ca ở Task 4.
4. Tệp đuôi `.jpg` mà byte là PDF hay HEIC → máy chủ từ chối theo byte đầu, không theo đuôi hay kiểu khai — ca ở Task 3.
5. Đầu chủ bị đổi người giữ căn khi đang mở hồ sơ → lần ghi kế bị 403, câu «Không đủ quyền làm việc này…» — ca ở Task 8.

## Bảng việc

| #   | Việc                                                                    | Phục vụ                  | Độc lập  |
| --- | ----------------------------------------------------------------------- | ------------------------ | -------- |
| 1   | Khái niệm, quyền, nhãn trong `ontology/`                                | AC-5…AC-7, AC-10         | có       |
| 2   | Migration bảng ảnh, bảng byte, kho tệp; ca cách ly                      | E5, E6, E7, E8           | sau 1    |
| 3   | Luật ảnh thuần: loại theo byte đầu, cỡ, gỡ thông tin ẩn                 | E2, E3                   | có       |
| 4   | Máy chủ ảnh: `PhotoStore`, thêm, bìa, ngăn, xoá, hoàn tác, dọn          | E1, E2, E5, E6, E7, E8   | sau 2, 3 |
| 5   | Cửa `/api/v1` cho ảnh và đường đọc byte                                 | E1…E3, E5…E8             | sau 4    |
| 6   | Dữ liệu ảnh công khai `publicPhotos`                                    | E9                       | sau 4    |
| 7   | Luật Sẵn sàng bán và cửa ghi của nút                                    | E10                      | sau 1    |
| 8   | Giao diện: ảnh đầu hồ sơ, phần «Hình ảnh», nhãn và nút ở phần 4         | E1, E2, E4, E6, E11, E12 | sau 5, 7 |
| 9   | Hạ tầng kho tệp: biến, `make dat-khoa`, bước kiểm triển khai, PR tệp CI | trang 0064               | có       |
| 10  | Bộ chạy chấm `rang/chay.sh`, máy giữ nút, wiki                          | E1…E12                   | cuối     |

---

### Task 1: Khái niệm, quyền, nhãn

**Files:**

- Create: `ontology/entities/ListingPhoto.yaml`, `ontology/glossary/ListingPhoto.md`, `wiki/entities/listing-photo.md`
- Modify: `ontology/actions.yaml`, `ontology/labels.yaml`, `ontology/relations.yaml` (nếu kho giữ quan hệ ở đó),
  `architecture/modules.yaml` (`listings.owns` thêm `ListingPhoto`), `src/generated/*` qua `make gen`

**Interfaces:**

- Produces: kiểu sinh `ListingPhoto`, `ListingPhotoPermission = "Public" | "Private"`; hành động `manageListingPhotos`
  (ListAgent own, TeamLead company) và `viewInternalPhotos` (ListAgent own, TeamLead company); nhãn `ListingPhoto`,
  `PhotoPublic` («Gửi được»), `PhotoPrivate` («Nội bộ»), `CoverPhoto` («Bìa»), `AddPhotos` («Thêm ảnh»), `SetCoverPhoto`
  («Đặt làm ảnh bìa»), `MovePhotoToPrivate` («Chuyển sang Nội bộ»), `MovePhotoToPublic` («Chuyển sang Gửi được»),
  `RemovePhoto` («Xoá ảnh»), `PhotosSection` («Hình ảnh»); `ReadyToList` đổi sang kiểu trạng thái (pref «Sẵn sàng bán»,
  lease «Sẵn sàng cho thuê»), thêm `NotReadyToList` («Chưa sẵn sàng bán») và hành động `MoveToActive` («Đưa lên Đang
  bán», lease theo nhãn Đang bán của bên cho thuê).

- [ ] **Step 1:** Chạy `/ontology-add` cho `ListingPhoto` (RESO `Media`: MediaKey, Order, PreferredPhotoYN, MimeType,
      ImageWidth, ImageHeight, Permission), `companyId` bắt buộc, thuộc `Listing`. Ghi rõ trong mô tả PR: đây là khái niệm mới.
- [ ] **Step 2:** Thêm hai hành động và các nhãn trên; `doors.api` của hai hành động là các đường ở Task 5.
- [ ] **Step 3:** `make gen && make ontology` → xanh.
- [ ] **Step 4:** Thuật ngữ mới: `python3 tools/ledgers.py add-term ListingPhoto --definition "..."`.
- [ ] **Step 5:** `make test`, commit `feat(ontology): add ListingPhoto, photo actions and ready-to-list labels`.

### Task 2: Migration và ca cách ly

**Files:**

- Create: `db/migrations/026_anh_can.sql` (022 là của hàng 13; 024, 025 của #208, #207; số 026 lấy ở vòng cuối, phiếu #214)
- Modify: `db/tests/cach-ly.sql` (hai ca mới), `tests/db/anh-can.db.test.ts` (mới)

**Interfaces:**

- Produces: bảng `listing_photos(id uuid pk, company_id, listing_id, permission text check in ('Public','Private'),
is_cover bool, mime_type, width, height, thumb_width, thumb_height, full_bytes int, thumb_bytes int, added_by,
added_at, removed_by, removed_at, purged_at)`; bảng `photo_bytes(company_id, photo_id, variant text check in
('full','thumb'), bytes bytea, pk(photo_id, variant))`; kho tệp `anh-can` riêng tư.

- [ ] **Step 1:** Chạy `/new-migration`. Viết ca cách ly trước: `anh-can-theo-san` (sàn B không đọc, sửa, xoá dòng ảnh
      và dòng byte của sàn A, theo mã ảnh và theo mã lần chào) và `anh-noi-bo-theo-vai` (BuyerAgent và ListAgent không giữ
      căn không đọc được dòng `Private`). Chạy `make ci-db` → hai ca đỏ vì bảng chưa có.
- [ ] **Step 2:** Viết migration theo khuôn `015_nhap_excel.sql` (enable + force RLS, policy theo
      `app.current_company_id()`, `revoke all … from public`, grant cho `quy_hang_app`) và luật «của tôi» theo
      `013_bang_can_chao.sql` dòng 66–77 (trigger kiểm `app.allowed('manageListingPhotos')` với người giữ căn). Ràng buộc:
      `check (not is_cover or permission = 'Public')`; chỉ mục duy nhất một phần `(listing_id) where is_cover and removed_at
is null`. Policy đọc giới hạn: `permission = 'Public' or <viewInternalPhotos cho dòng này>`. Tạo kho tệp chỉ khi lược
      đồ `storage` có mặt (`do $$ … if exists (select from pg_namespace where nspname = 'storage') …`), riêng tư.
- [ ] **Step 3:** `make ci-db` → hai ca mới in `ok`, mọi ca cũ vẫn xanh. Phá thử: bỏ `force row level security` trên
      bản sao → ca `anh-can-theo-san` đỏ với đúng tên ca.
- [ ] **Step 4:** `make test`, commit `feat(db): listing photos with company isolation`.

### Task 3: Luật ảnh thuần

**Files:**

- Create: `src/modules/listings/photos.ts` (an toàn trình duyệt), `src/modules/listings/photo-metadata.ts`
- Test: `tests/anh-can-gioi-han.test.ts`, `tests/anh-can-thong-tin-an.test.ts`, `tests/fixtures/anh/sinh-anh.ts`

**Interfaces:**

- Produces (từ `photos.ts`, xuất qua `index.ts`): `PHOTO_LIMITS = { maxFileBytes: 20 * 1024 ** 2, maxStoredBytes:
4 * 1024 ** 2, fullEdge: 2560, thumbEdge: 480, quality: 0.85, maxPublic: 30, maxPrivate: 20, maxPerPick: 20 }`;
  `type PhotoRejectReason = "type" | "heic" | "too-large" | "too-many"`; `sniffImage(bytes: Uint8Array): { mime:
"image/jpeg" | "image/png" | "image/webp"; width: number; height: number } | null`;
  `checkPick(files: { name: string; size: number; type: string }[], counts: { Public: number; Private: number }, tab:
"Public" | "Private"): ({ ok: true } | { ok: false; reason: PhotoRejectReason })[]`.
- Produces (từ `photo-metadata.ts`, chỉ máy chủ): `stripMetadata(bytes: Uint8Array, mime: string): Uint8Array` — JPEG bỏ
  APP1…APP15 và COM; PNG bỏ `eXIf`, `tEXt`, `iTXt`, `zTXt`, `tIME`; WebP bỏ `EXIF`, `XMP ` và xoá cờ tương ứng trong `VP8X`.

- [ ] **Step 1:** `sinh-anh.ts` sinh ảnh nhỏ cho bài kiểm (không ảnh thật): JPEG có APP1 Exif chứa khối GPS, JPEG có
      XMP, PNG có `eXIf` và `tEXt`, WebP có `EXIF` và `XMP `, một PDF đuôi `.jpg`, một HEIC (hộp `ftyp heic`).
- [ ] **Step 2:** Bài đỏ trước, ma trận viết trước: mỗi tệp sinh × `stripMetadata` → đối chứng dương đọc thấy khối trước
      khi gỡ, sau gỡ không còn khối nào, ảnh vẫn giải mã được (`sniffImage` ra đúng rộng, cao). `sniffImage` trả `null` cho
      PDF và HEIC. `checkPick` cho các ca HEIC, 20 MB + 1 byte, ảnh thứ 31 Gửi được, thứ 21 Nội bộ, 21 tệp một lần chọn.
- [ ] **Step 3:** Viết `photos.ts` và `photo-metadata.ts`. Chạy `npx vitest run tests/anh-can-gioi-han.test.ts
tests/anh-can-thong-tin-an.test.ts` → xanh. Phá thử: cho `stripMetadata` trả nguyên byte → bài đỏ với thông điệp
      `GPS block survived`.
- [ ] **Step 4:** `make test`, commit `feat(listings): photo limits and metadata stripping`.

### Task 4: Máy chủ ảnh

**Files:**

- Create: `src/modules/listings/photo-store.ts`, `src/modules/listings/photo-store-supabase.ts`,
  `src/modules/listings/photos-server.ts`
- Modify: `src/modules/listings/server.ts` (xuất hàm), `.env.example` (`SUPABASE_URL`, `PHOTO_STORE_KEY`)
- Test: `tests/db/anh-can.db.test.ts`

**Interfaces:**

- Consumes: Task 2 bảng; Task 3 `sniffImage`, `stripMetadata`, `PHOTO_LIMITS`; `withCompany(pool, ctx, fn)` ở
  `src/modules/identity/with-company.ts`.
- Produces:
  - `type PhotoKey = { companyId: string; photoId: string; variant: "full" | "thumb" }`
  - `interface PhotoStore { put(key: PhotoKey, bytes: Uint8Array, mime: string): Promise<void>; get(key: PhotoKey):
Promise<Uint8Array | null>; remove(keys: PhotoKey[]): Promise<void> }`
  - `postgresPhotoStore(client: DbClient): PhotoStore` (bảng `photo_bytes`, chạy trong cùng giao dịch `withCompany`);
    `supabasePhotoStore(env: { url: string; key: string }): PhotoStore` (gọi Storage REST bằng `fetch`, kho `anh-can`,
    đường `<companyId>/<photoId>/<variant>`); `photoStoreFromEnv(): "postgres" | PhotoStore` chọn theo có `PHOTO_STORE_KEY`.
  - `type ListingPhotoView = { id: string; permission: "Public" | "Private"; isCover: boolean; width: number; height:
number; thumbWidth: number; thumbHeight: number; addedAt: string }`
  - Trong `photos-server.ts`, mỗi hàm nhận `(client: DbClient, store: PhotoStore, actor: { userId: string; scope:
"own" | "company" })`: `listPhotos(listingId)`, `addPhoto(listingId, tab, full: Uint8Array, thumb: Uint8Array)`,
    `setCover(photoId)`, `movePhoto(photoId, tab)`, `removePhoto(photoId)`, `restorePhoto(photoId)`,
    `readPhotoBytes(photoId, variant)`, `purgeRemovedPhotos(now: Date, limit = 50)`. Lỗi có tên:
    `"photo-type" | "photo-too-large" | "photo-too-many" | "photo-not-found" | "photo-private-cover"`.

- [ ] **Step 1:** Bài DB đỏ trước (Postgres của dãy): thêm ba ảnh → ảnh đầu Gửi được thành bìa; ảnh thứ 31 →
      `photo-too-many` không dòng không byte; byte PDF → `photo-type`; bản > 4 MB → `photo-too-large`; đặt bìa hai lần song
      song → một bìa; chuyển bìa sang Nội bộ → ảnh Gửi được cũ nhất còn lại thành bìa; xoá bìa → như trên; `restorePhoto` về
      đúng ngăn, không giành bìa đã có; `readPhotoBytes` ảnh đã xoá → `photo-not-found`; `purgeRemovedPhotos` với đồng hồ
      giả 31 ngày → byte hai bản mất, dòng còn dấu `purged_at`, ảnh 29 ngày còn nguyên. Ba ca của Review Focus 1–3.
- [ ] **Step 2:** Viết `photo-store.ts`, `photos-server.ts`: mọi hàm ghi khoá `select … from listings where id = $1 for
update` trước khi đếm và đổi bìa; ghi byte trước, ghi dòng sau; lỗi khi ghi dòng thì `store.remove` hai bản vừa ghi.
      `addPhoto` gọi `stripMetadata` trên cả hai bản. Mỗi lần ghi gọi `purgeRemovedPhotos(new Date(), 50)` của sàn ấy.
- [ ] **Step 3:** `supabasePhotoStore` có bài đơn vị với `fetch` giả: đúng đường, đúng tiêu đề `Authorization`, 404 →
      `null`; không bài nào gọi mạng thật.
- [ ] **Step 4:** `npx vitest run --config vitest.db.config.ts tests/db/anh-can.db.test.ts` → xanh; `make test`; commit
      `feat(listings): photo server with swappable byte store`.

### Task 5: Cửa `/api/v1`

**Files:**

- Create: `src/app/api/v1/listings/[id]/photos/route.ts` (`GET` danh sách, `POST` thêm — `multipart/form-data` hai phần
  `full`, `thumb` và trường `tab`), `src/app/api/v1/listing-photos/[photoId]/route.ts` (`PATCH` `{ action: "cover" |
"move" | "remove" | "restore", tab? }`), `src/app/api/v1/listing-photos/[photoId]/[variant]/route.ts` (`GET` byte),
  `src/modules/listings/photos-http.ts` (`createPhotoHandlers(deps)` theo khuôn `listings-http.ts`)
- Test: `tests/anh-can-cua.test.ts`

**Interfaces:**

- Consumes: Task 4; `actionDoor(req, action)` ở `src/modules/identity/runtime.ts`; khuôn lỗi `{ error: code }` của
  `listings-http.ts` (thêm mã lỗi ảnh với 400, `photo-not-found` 404).
- Produces: `GET …/[variant]` trả byte, `Content-Type` đúng loại, `Cache-Control: private, no-store`; `GET` danh sách trả
  `{ photos: ListingPhotoView[] }`, Nội bộ chỉ khi cửa `viewInternalPhotos` mở; mọi `POST`/`PATCH` qua cửa
  `manageListingPhotos` với kiểm «của tôi» như `listings-http.ts` dòng 232–238.

- [ ] **Step 1:** Bài đỏ trước bằng phụ thuộc giả: không phiên → 401; BuyerAgent `POST` → 403; ListAgent không giữ căn
      `PATCH` → 403; Đầu khách đọc byte ảnh `Private` → 404 (không lộ có ảnh); thân > 9 MB → 400 `bad-request` trước khi
      đọc hết; GET byte có đúng `no-store`; `POST` thẳng một JPEG sinh có khối GPS (đối chứng dương đọc thấy APP1/GPS trước
      khi gửi) → đọc lại byte cả hai bản trong `photo_bytes`, không còn khối nào (AC-3, E3).
- [ ] **Step 2:** Viết route và `photos-http.ts`; `npx vitest run tests/anh-can-cua.test.ts` → xanh; `make test`; commit
      `feat(api): photo routes under /api/v1`.

### Task 6: Dữ liệu ảnh công khai

**Files:**

- Create: `src/modules/listings/public-photos.ts`; Modify: `src/modules/listings/server.ts`
- Test: `tests/anh-can-cong-khai.test.ts`

**Interfaces:**

- Produces: `publicPhotos(client: DbClient, listingId: string): Promise<{ order: number; width: number; height: number;
href: string }[]>` — chỉ `Public` còn hiệu lực, bìa trước rồi theo chỗ trong ngăn (`placed_at`, migration 027: ảnh chuyển về Gửi được đứng cuối, E5); `href` là đường đọc byte của chính ảnh (tên khoá theo E9).

- [ ] **Step 1:** Bài đỏ trước: một lần chào có ảnh Gửi được, Nội bộ, đã xoá → chỉ ảnh Gửi được còn hiệu lực ra, đúng
      thứ tự, mỗi phần tử đúng bốn khoá (so tập khoá, không chỉ có mặt); ảnh Nội bộ không bao giờ ra.
- [ ] **Step 2:** Viết, xanh, `make test`, commit `feat(listings): public photo data for the customer page`.

### Task 7: Luật Sẵn sàng bán và cửa ghi của nút

**Files:**

- Create: `src/modules/listings/ready.ts`; Modify: `src/modules/listings/index.ts`, `src/modules/listings/listings-http.ts`
- Test: `tests/san-sang-ban.test.ts`

**Interfaces:**

- Produces (xuất qua `index.ts`, an toàn trình duyệt — hàng sau về chữ «Cần để sẵn sàng bán» đọc từ đây):
  `READY_CONDITIONS = ["unitNumber", "listPrice", "legalStatus", "occupantType"] as const`;
  `type ReadyCondition = (typeof READY_CONDITIONS)[number]`;
  `readyToList(listing: Pick<Listing, ReadyCondition>): { ready: true } | { ready: false; missing: ReadyCondition[] }`.
  Chữ trống tính là thiếu, như `completeness` ở `record.ts`.
- Produces: `PATCH /api/v1/listings/[id]` đổi sang `Active` từ `Incomplete` hay `Hold` mà `readyToList` trả thiếu → 400
  `{ error: "listing-not-ready", missing }`, không đổi dòng. Bảng hàng vẫn đổi thẳng như nay (Hỏi-3): luật chỉ áp khi
  thân yêu cầu mang `via: "record-ready"`.

- [ ] **Step 1:** Ma trận viết trước 16 ca (bốn điều kiện có/không): đúng danh sách thiếu theo thứ tự; ảnh không đổi kết
      quả. Ca cửa ghi: `via: "record-ready"` khi thiếu → 400 kèm `missing`; không `via` → hành vi cũ.
- [ ] **Step 2:** Viết `ready.ts`, nối vào `listings-http.ts`; xanh; `make test`; commit
      `feat(listings): one ready-to-list rule for the button and the server`.
- [ ] **Step 3:** Ghi tên `readyToList` và `READY_CONDITIONS` vào tệp ghi chú `soat-chu-ho-so-can.md` (lời giám sát).

### Task 8: Giao diện

**Files:**

- Create: `src/components/ui/tabs.tsx` (shadcn nguyên bản — thành phần dùng chung mới, nêu trong PR),
  `src/modules/listings/ui/photos/photo-head.tsx` (ảnh lớn 4:3, «1/8», dải ảnh nhỏ — lối A),
  `src/modules/listings/ui/photos/photo-grid.tsx` (lưới ba cột, «Bìa», «…» mỗi ảnh),
  `src/modules/listings/ui/photos/photo-upload.tsx` (chọn, kéo thả, dán; vẽ lại bằng canvas; ô chờ, ô đỏ),
  `src/modules/listings/ui/photos/use-photos.ts` (đọc danh sách, ghi qua `runDoorChange`), `…/photos/copy.ts`
- Modify: `src/modules/listings/ui/record-parts/photos.tsx`, `photo-manager.tsx`, `ready.tsx`;
  `src/modules/listings/ui/listing-record-full.tsx` (chỉ chỗ khe `record-ready` dòng 453–458 thành nhãn + nút);
  `design/behaviors.md` (một dòng ngoại lệ, xem dưới); `src/app/(app)/proto/[slug]/record-showcase.tsx` (bỏ đứng thay
  của ba khe)
- Test: `tests/e2e/anh-can.spec.ts`, `tests/e2e-db/anh-can.spec.ts`, `tests/e2e-db/anh-can-quyen.spec.ts`,
  `tests/e2e-db/san-sang-ban.spec.ts`

**Interfaces:**

- Consumes: Task 5 đường; Task 7 `readyToList`; `notifyResult({ message, undo })` ở
  `src/components/templates/notify.ts`; `RecordPartProps` ở `record-parts/types.ts`.

- [ ] **Step 1:** Bài trình duyệt đỏ trước, theo đúng `expected` của E1, E2, E4–E7, E10–E12 (bốn khổ 360, 414, 1024,
      1440; năm vai dựng bằng `makeSampleCompany()` và `signInWithCode`). Thêm ca Review Focus 5 (đổi người giữ căn giữa
      chừng → 403, câu riêng).
- [ ] **Step 2:** Ảnh đầu hồ sơ (phần 1): không ảnh thì không tiêu đề, vạch hay khoảng trống.
- [ ] **Step 3:** Phần «Hình ảnh» (phần 7): hai ngăn bằng `tabs`; Nội bộ có khoá «Chỉ đầu chủ giữ căn và trưởng nhóm xem
      được», không số; trống «Chưa có ảnh gửi được cho khách» và «Khách chỉ thấy ảnh ở ngăn này.»; ô đỏ sai loại «Tệp này
      không phải ảnh — chọn ảnh JPEG, PNG hoặc WebP», lỗi gửi «Chưa tải lên được — thử lại»; «…» và nút đầu phần 44 px dưới
      768 px, 28 px từ 768 px; xoá xong tiêu điểm về ảnh kế, hết ảnh thì về «Thêm ảnh».
- [ ] **Step 4:** Xoá ảnh: làm ngay, `notifyResult({ message: "Đã xoá ảnh", undo })`. Luật X1 của `design/behaviors.md`
      dòng 99 nói «việc xoá luôn qua hộp xác nhận»; chủ kho đã chọn Hỏi-8, nên thêm ngay dưới dòng ấy một dòng ngoại lệ có
      tên: «Ngoại lệ: «Xoá ảnh» của phần «Hình ảnh» làm ngay kèm «Hoàn tác», byte giữ 30 ngày (Hỏi-8 hàng 15).»
- [ ] **Step 5:** Phần 4: nhãn «Sẵn sàng bán» (Badge xanh, dấu tích) hay «Chưa sẵn sàng bán» kèm «thiếu …» khi lần chào
      `Incomplete` hay `Hold`; nút viền «Đưa lên Đang bán» chỉ khi `ready` và có `activateListing` (khuôn `RecordAction`, khe
      `record-ready`); bấm gửi `via: "record-ready"`; 400 `listing-not-ready` → thông báo nổi «Chưa lên Đang bán được» ·
      «Còn thiếu: …», vẽ lại nhãn.
- [ ] **Step 6:** `make e2e` (bốn khổ) và các bài `tests/e2e-db/*` của hàng → xanh; `make test`; commit
      `feat(listings): photos and ready-to-list on the unit record`.

### Task 9: Hạ tầng kho tệp (không giá trị khoá nào)

**Files:**

- Modify: `tools/deploy/dat-khoa.mjs` (`PER_ENV` thêm `PHOTO_STORE_KEY`, kiểm tiền tố `sb_secret_`), `tools/deploy/len-ban.mjs`
  (đẩy `PHOTO_STORE_KEY` mã hoá, `SUPABASE_URL` thường), `tools/deploy/kiem-nhanh.mjs` (thiếu thì đỏ), tests của ba tệp,
  `docs/van-hanh/README.md` (việc 8 thêm một dòng), `mk/deploy.mk` (`don-anh`)
- PR riêng: `.github/workflows/deploy.yml` truyền `PHOTO_STORE_KEY` — chủ kho gộp.

- [ ] **Step 1:** Bài đỏ trước ở `tools/deploy/*.test.ts`: thiếu `PHOTO_STORE_KEY` → kiểm nhanh đỏ; khoá sai tiền tố → câu
      lỗi; `len-ban` đẩy đúng kiểu biến.
- [ ] **Step 2:** Sửa, xanh, `make test`, commit `feat(deploy): photo store key for staging and production`.
- [ ] **Step 3:** Mở PR tệp CI riêng (không gộp). Đặt biến không bí mật `SUPABASE_URL` cho hai môi trường GitHub (quyền
      đứng). Ghi ba việc của chủ kho vào mô tả PR chính.

### Task 10: Bộ chạy chấm, máy giữ nút, wiki

**Files:**

- Create: `_acceptance/anh-va-san-sang-ban/rang/chay.sh` (một nhánh mỗi E1…E12 đúng `cmd` của `evals.yaml`)
- Modify: `tests/e2e/may-giu-nut.mau.json` (sinh lại sau khi kéo main:
  `VP12_GHI_MAU=1 npx playwright test tests/e2e/may-giu-nut.spec.ts --project=1440`; không thêm gì vào
  `may-giu-nut.lech.json`), `wiki/decisions/0064-noi-giu-anh-cua-can.md` (Status → Accepted), `wiki/entities/listing.md`
- [ ] **Step 1:** `bash _acceptance/anh-va-san-sang-ban/rang/chay.sh E1` … `E12` → mỗi eval máy đúng mã kỳ vọng.
- [ ] **Step 2:** `make log m="hàng 15: ảnh của căn và Sẵn sàng bán — <PR>"`; `make check` xanh.
- [ ] **Step 3:** Commit `docs(anh-va-san-sang-ban): grading runner and wiki`; hợp đồng sang `implemented`; vào S4.

## Ba việc của chủ kho (cần khoá hay đăng nhập)

1. Ở trang API Keys của mỗi dự án Supabase (`onehub-inventory-thu`, `onehub-inventory`), tạo một «Secret key» tên
   `photo-store`.
2. Chạy `make dat-khoa`, dán hai khoá ấy khi lệnh hỏi `PHOTO_STORE_KEY`.
3. Gộp PR tệp CI của Task 9.

Trước ba việc ấy, mọi bài kiểm, CI và lượt chấm chạy bằng bản Postgres. Bản thử chỉ lên được sau khi ba việc xong.
