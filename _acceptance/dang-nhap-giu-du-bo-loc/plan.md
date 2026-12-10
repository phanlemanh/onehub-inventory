# Bảng hàng giữ đủ bộ lọc qua đăng nhập — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task, in
> the main loop of `/feature-loop:feature-loop dang-nhap-giu-du-bo-loc` (S3). Steps use checkbox (`- [ ]`) syntax.

**Goal:** Mọi lối Bảng hàng tự chuyển trang giữ đủ mọi giá trị của mọi tham số địa chỉ, để đường dẫn nhiều bộ lọc mở sau
đăng nhập ra đúng các bộ lọc ấy.

**Architecture:** Luật «giữ đủ giá trị» sống ở hai hàm thuần trong `query-words.ts`; `englishQuery` dùng chung vòng lặp
với chúng. Trang `/inventory` thôi tự dựng địa chỉ bằng `first()` ở hai chỗ và gọi hai hàm ấy.

**Tech Stack:** TypeScript, Next.js 16 (App Router, `searchParams` + `redirect`), Vitest, Playwright trên Postgres của dãy.

**Spec:** `_acceptance/dang-nhap-giu-du-bo-loc/design.md` · hợp đồng `contract.md` (đã duyệt 2026-12-10) · `evals.yaml`.

## Global Constraints

- Vùng tệp của hàng: `src/app/(app)/inventory/page.tsx`, `src/modules/listings/ui/query-words.ts`,
  `tests/dang-nhap-giu-du-bo-loc.test.ts`, `tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts`,
  `_acceptance/dang-nhap-giu-du-bo-loc/**`. Tệp khác: hỏi giám sát trước (yêu cầu `U-8` đang chờ cho
  `src/modules/listings/ui/index.tsx` và một tệp `wiki/log/` mới).
- `src/app/(app)/inventory/page.tsx` chỉ sửa sau khi PR #249 gộp và nhánh đã lấy `main` (giám sát, `U-0912-1`).
- Không chạm `src/modules/identity/**` (vùng T3). `safeNext` và `loginHref` giữ nguyên.
- Thứ tự chỉ hứa trong cùng một tên tham số. Mọi phép so dùng `URLSearchParams.getAll(tên)`, không so nguyên chuỗi
  (trừ ca không tham số: đúng chuỗi `/inventory`).
- Thông điệp ghim của chiều đỏ ở bài đơn vị: `repeated value dropped: <tên tham số>`.
- Dữ liệu thử mang nhãn mẫu của kho; không dữ liệu cá nhân thật. Mã, chú thích, tên ca, thông điệp: tiếng Anh.
- Bộ nặng (`make check` đầy đủ, `make e2e`, bộ DB) chỉ chạy khi giám sát cho, hoặc dưới khoá của đợt. Kiểm hẹp theo
  tệp thì chạy được. Biến của dãy: `PORT=3487 DB_LANE=u DB_PORT=5587`.
- Trước khi viết mã Next: đọc trang `searchParams` và `redirect` trong `node_modules/next/dist/docs/`, ghi tên trang đã
  đọc vào sổ (việc để lại của gap-probe F3).

## Review Focus

1. Giá trị lặp có ký tự cần mã hoá (`&`, `%`, dấu tiếng Việt): mã hoá hai lần ở giá trị thứ hai trở đi → Task 1, hàng
   12–15 của ma trận.
2. Tham số có mặt nhưng rỗng (`filter=`): chuỗi rỗng là một giá trị và phải được giữ, khác `undefined` → Task 1, thêm
   một ca `keeps an empty value`.
3. Địa chỉ dài (hàng chục `filter=`): `next=` vẫn qua `safeNext` và không bị cắt → Task 1, một ca 40 giá trị.
4. `record=` đã có sẵn trên địa chỉ: lối «một căn» không chuyển lần nữa và không nhân đôi `record=` → Task 3, ca
   `record already open`.
5. Đường dẫn chữ Việt cũ có giá trị lặp rồi mới sang đăng nhập (hai lần chuyển liên tiếp): giá trị giữ đủ qua cả hai →
   Task 2, thêm vào ca `ky-tu-don` một biến thể mở bằng `vung=` lặp.

---

### Task 1: Hai hàm thuần và ma trận đơn vị (phục vụ E1)

`independent: false` — Task 2 và Task 3 dùng tên hàm của task này.

**Files:**
- Modify: `src/modules/listings/ui/query-words.ts` (thêm sau `englishQuery`)
- Create: `tests/dang-nhap-giu-du-bo-loc.test.ts`
- Evidence: `_acceptance/dang-nhap-giu-du-bo-loc/evidence/do-truoc-khi-sua.txt`

**Interfaces:**
- Produces:
  - `inventoryParams(query: Record<string, string | string[] | undefined>): URLSearchParams` — mọi giá trị của mọi
    tham số, theo thứ tự khoá của `query` và thứ tự giá trị trong từng khoá; bỏ `undefined`, giữ chuỗi rỗng.
  - `inventoryAddress(query: Record<string, string | string[] | undefined>): string` — `/inventory` khi
    `inventoryParams(query)` rỗng, ngược lại `/inventory?${inventoryParams(query)}`.
- Consumes: `QUERY_WORD`, `OLD_LINK_WORD` cùng tệp; `loginHref` (`src/components/templates/page-state.tsx`); `safeNext`
  (`src/modules/identity`); `writeFilterAddress` (`src/modules/listings/ui/filter-address.ts`); `geoHref`
  (`src/modules/listings/ui/geo-tree.ts`).

- [x] **Step 1:** `git fetch origin main` rồi `git diff --stat HEAD origin/main -- src/modules/listings/ui/query-words.ts`.
  Có dòng đổi → dừng, báo giám sát (lời dặn `U-0912-2`).
- [x] **Step 2: Viết bài đơn vị, viết trước.** Một mảng `MATRIX` 18 hàng đúng bảng «Ma trận E1» của `design.md`, mỗi
  hàng `{ name, query }`; `it.each(MATRIX)`:

  ```ts
  const params = new URL(inventoryAddress(query), "http://x").searchParams;
  for (const [word, value] of Object.entries(query)) {
    const given = ([] as (string | undefined)[]).concat(value).filter((v) => v !== undefined);
    expect(params.getAll(word), `repeated value dropped: ${word}`).toEqual(given);
  }
  ```

  Hàng 1 thêm `expect(inventoryAddress({})).toBe("/inventory")`. Hàng 16 dựng `query` như Next dựng: đọc chuỗi
  `place=A&filter=x&place=B` bằng `URLSearchParams` rồi gom theo tên, nên phép so vẫn là `getAll` theo tên. Hàng 17 lấy `query` từ
  `writeFilterAddress(new URLSearchParams("place=a"), filters, columns)` với hai bộ lọc trên hai cột; hàng 18 từ hai lời
  gọi `geoHref` ghép thành hai `place`. Thêm ba nhóm: (a) `it.each(MATRIX)` «round trip»:
  `safeNext(new URL(loginHref(address), "http://x").searchParams.get("next"))` bằng `address`; (b) `englishQuery`
  với `{ vung: ["A", "B"] }` trả `getAll("place")` bằng `["A", "B"]`; (c) ba ca của Review Focus 1–3 (chuỗi rỗng giữ
  lại; 40 giá trị `filter` qua `safeNext`; `expect(MATRIX).toHaveLength(18)`).
- [x] **Step 3: Đưa hàm vào với cách đọc CŨ** (chép nguyên thân `hereOf` của `page.tsx`: `first()` rồi `params.set`).
  Chạy `bash _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh E1 2>&1 | tee _acceptance/dang-nhap-giu-du-bo-loc/evidence/do-truoc-khi-sua.txt`.
  Expected: FAIL; mọi hàng có tham số lặp (3–6, 9, 12–18) đỏ với `repeated value dropped: <tên>`; hàng một giá trị
  (1, 2, 7, 8, 10, 11) xanh.
- [x] **Step 4: Commit chiều đỏ** — `test(inventory): pin the repeated address values the sign-in redirect drops`
  (tệp thử, hàm với cách đọc cũ, nhật ký đỏ).
- [x] **Step 5: Viết đúng.** Một hàm trong tệp, không xuất: `appendAll(params, name, value)` nối từng giá trị khác
  `undefined`. `englishQuery`, `inventoryParams` đều gọi nó; `inventoryAddress` gọi `inventoryParams`.
- [x] **Step 6:** `bash _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh E1` → PASS, gồm cả `tests/old-query-words.test.ts`.
  Rồi `npx eslint src/modules/listings/ui/query-words.ts tests/dang-nhap-giu-du-bo-loc.test.ts` và
  `npx tsc --noEmit -p tsconfig.json` → sạch.
- [x] **Step 7: Commit** — `fix(inventory): keep every value of every address word in one place`.

### Task 2: Bài trình duyệt trên Postgres của dãy (phục vụ E2, E6, ảnh của E3)

`independent: false` — dùng hành vi của Task 3 để xanh; viết trước Task 3 để có chiều đỏ.

**Files:**
- Create: `tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts`
- Evidence: `_acceptance/dang-nhap-giu-du-bo-loc/evidence/e2e-do-truoc-khi-sua.txt`, bốn ảnh và `bo-loc-mong-doi.txt`

**Interfaces:**
- Consumes: khuôn của `tests/e2e-db/loc-loi-thuong.spec.ts` (hàm `person`, `seedSampleInventory`, đếm dòng lưới, đọc
  dải lọc qua `[data-slot="filter-strip"]`); `signInWithCode` và `shellReady` của `tests/e2e-db/dang-nhap-vai.ts`;
  `ROWS` dựng từ `buildSampleListings` để biết trước số dòng khớp.
- Produces: sáu ca, tên ca chứa đúng một trong các chữ `nhieu-filter`, `nhieu-noi`, `ky-tu-lap`, `ky-tu-don`,
  `mot-can`, `hai-can` (lệnh `chay.sh E2` và `E6` lọc theo các chữ này).

- [x] **Step 1: Viết sáu ca.** Phép so chung, một hàm `sameWords(opened: string, got: string)`: với từng tên của
  `new URL(opened).searchParams`, `getAll` hai bên bằng nhau; thông điệp `repeated value dropped: <tên>`.
  - `nhieu-filter`: chưa có phiên, mở `/inventory?filter=<cột A>:<giá trị>&filter=<cột B>:<giá trị>` → ở `/login`,
    `sameWords(opened, next)`; `signInWithCode` trên chính trang ấy → `sameWords(opened, page.url())`; dải lọc 2 mục;
    số dòng bằng số dòng của `ROWS` khớp cả hai, và nhỏ hơn số khớp riêng bộ lọc đầu (chọn giá trị để điều này đúng).
  - `nhieu-noi`: hai `place` + `status` + một `filter`; số dòng bằng số của hai nơi, lớn hơn riêng nơi đầu.
  - `ky-tu-lap`: hai `filter` cùng cột chữ, giá trị có dấu tiếng Việt, khoảng trắng, `&`, `%`; sau đăng nhập không ở `/`.
  - `ky-tu-don`: cùng ký tự, mỗi tham số một giá trị (đối chứng, xanh cả trước khi sửa); biến thể mở bằng `vung=` lặp
    (Review Focus 5) so `getAll("place")`.
  - `mot-can`: đã đăng nhập, mở `/inventory?unit=<mã một căn mẫu>&place=A&place=B&filter=…&filter=…` → địa chỉ có
    `record=` của căn ấy và `sameWords(opened, page.url())`; mở lại địa chỉ ấy thì không chuyển nữa, `record` một lần
    (Review Focus 4).
  - `hai-can`: chữ tìm khớp hai căn mẫu → địa chỉ không có `record=`, bằng địa chỉ đã mở.
  - Khi `process.env.GIU_BO_LOC_ANH === "1"` và project là `360` hoặc `1440`: ca `nhieu-filter` và một ca
    `mot-bo-loc` (một `filter`, chỉ chạy khi có biến này) chụp `evidence/<ca>-<khổ>.png` sau đăng nhập và nối vào
    `evidence/bo-loc-mong-doi.txt` một dòng cho mỗi ảnh: tên ảnh, địa chỉ đã mở, nhãn cột và giá trị từng bộ lọc.
- [x] **Step 2:** `npx eslint tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts` và `npx tsc --noEmit -p tsconfig.json` → sạch.
- [x] **Step 3: Chiều đỏ** — chỉ sau khi nhánh đã lấy `main` có #249 và giám sát cho chạy trên Postgres của dãy:
  `make db-up DB_LANE=u DB_PORT=5587` (nếu hộp chưa chạy), rồi
  `bash _acceptance/dang-nhap-giu-du-bo-loc/rang/chay.sh E2` và `… E6`, nối vào
  `evidence/e2e-do-truoc-khi-sua.txt`. Expected: `nhieu-filter`, `nhieu-noi`, `ky-tu-lap`, `mot-can` đỏ ở cả bốn khổ
  với `repeated value dropped`; `ky-tu-don`, `hai-can` xanh.
  Đã chạy trên máy mini (giám sát, XONG U-1012-4): đúng như trên, trừ `ky-tu-don` — phần một giá trị qua, biến thể
  `vung=` lặp của Review Focus 5 (gộp trong ca này) đỏ, vì nó mang giá trị lặp; dòng mong đợi «xanh» ở trên viết sai
  cho biến thể ấy, bài giữ nguyên.
- [x] **Step 4: Commit** — `test(inventory): browser cases for filters kept through sign-in`.

### Task 3: Trang gọi hai hàm (phục vụ E2, E6, E4, E5)

`independent: false`. **Chặn bởi:** #249 đã gộp + nhánh đã lấy `main`; trả lời `U-8` cho `index.tsx`.

**Files:**
- Modify: `src/app/(app)/inventory/page.tsx` (`hereOf` và nhánh `opening.recordId`)
- Modify: `src/modules/listings/ui/index.tsx` (dòng xuất `query-words`: thêm `inventoryAddress`, `inventoryParams`)

**Interfaces:**
- Consumes: `inventoryAddress`, `inventoryParams` của Task 1.

- [x] **Step 1: Đếm lại** (bước của hợp đồng, Notes): `grep -c "redirect(" "src/app/(app)/inventory/page.tsx"` và mọi
  chỗ dựng `URLSearchParams` từ `query` bằng `first(`. Ghi số và `git rev-parse origin/main` vào sổ. Số lời gọi
  `redirect` khác 3, hoặc có chỗ dựng địa chỉ thứ ba → dừng, quay lại Cổng Phạm vi.
- [x] **Step 2:** Đọc tài liệu Next (Global Constraints), ghi tên trang vào sổ.
- [x] **Step 3:** `hereOf(query)` trả `inventoryAddress(query)` (bỏ hẳn `hereOf` nếu chỉ còn một dòng gọi). Nhánh một
  căn: `const next = inventoryParams(query); next.set(QUERY_WORD.record, opening.recordId);
  redirect(`/inventory?${next}`)`. `first()` giữ cho các chỗ đọc một giá trị.
- [x] **Step 4:** `bash …/chay.sh E1`, `E2`, `E6` → PASS cả ba; `npx eslint` và `tsc` trên hai tệp sửa → sạch;
  `python3 tools/boundaries.py` → sạch.
- [x] **Step 5:** `GIU_BO_LOC_ANH=1` qua `bash …/chay.sh anh` → bốn ảnh và `bo-loc-mong-doi.txt`; mở từng ảnh, đọc
  dải lọc đối chiếu tệp.
- [x] **Step 6:** Từ một thư mục khác gốc kho chạy `bash <đường tuyệt đối>/rang/chay.sh E1` → PASS; dán dòng thoát vào
  `evidence/chay-tu-thu-muc-khac.txt` (việc để lại của gap-probe F5).
- [x] **Step 7: Commit** — `fix(inventory): keep every filter of the address through sign-in`.
- [x] **Bước thêm (lời chủ kho, sổ `d-20261210T041641Z-20`):** sau `c3ceb11b`, E2/E6 trên mini còn đỏ ở 360/414 vì bộ
  ghi địa chỉ phía trình duyệt xoá mọi `place=` khi hai nơi gộp không khớp một nút cây. Vùng mở sang
  `src/modules/listings/ui/use-filter-address.ts`; `placeToWrite` để nguyên `place=` khi bộ lọc dự án/toà còn như lúc
  trang mở; sáu ca đơn vị mới trong `tests/dang-nhap-giu-du-bo-loc.test.ts`, chiều đỏ ở `evidence/do-bo-ghi-dia-chi.txt`;
  commit `e2565946`. E2/E6 hai lượt liền + lượt ảnh trên mini: xanh hết (`evidence/e2e-sau-khi-sua.txt`).

### Task 4: Ghi chép và sàn thiết kế

`independent: false`.

- [ ] **Step 1:** `make log m="Bảng hàng giữ đủ bộ lọc qua đăng nhập và khi tìm ra một căn — PR #264"` (sau trả lời `U-8`).
- [ ] **Step 2:** Khối `DESIGN-FLOOR-S3` của feature-loop.
- [ ] **Step 3:** Dưới khoá của đợt hoặc khi giám sát cho: `make check`. Xanh → hợp đồng `status: implemented`, sang S4.
