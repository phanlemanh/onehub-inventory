# Hàng 16a «Chép cho khách» Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The «Gửi cho khách» panel of the grid sends a unit's public part by copy (computer) or by the phone's share sheet with the unit's shareable photos, in layout B′, and no longer creates links.

**Architecture:** The redaction rule and the one copy door already live in `src/modules/sharing` (commits b759dc9f, dd202f30, bc5f961a). This plan fixes the scope gate's answers into them (three floor bands, layout B′, photo row and «Tải ảnh»), removes the link path from the panel, routes every photo through one door of the listings module, hides «Đã gửi» from the menu, retires row 18, and proves it with the twelve evals of `_acceptance/chep-cho-khach/evals.yaml`.

**Tech Stack:** TypeScript, Next.js 16, React 19, shadcn on Base UI, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-11-chep-cho-khach-design.md`, contract `_acceptance/chep-cho-khach/contract.md` (approved 2026-12-11), ledger `_acceptance/chep-cho-khach/decisions.jsonl` (Hỏi-1…5: three bands, keep links as history and drop row 18, hide «Đã gửi», layout B′, photo row and «Tải ảnh»).

## Global Constraints

- Public fields only: loại hình, phòng ngủ, toà, dự án, diện tích, hướng, nội thất, nấc tầng, giá (AC-1). Built by `publicUnit`/`customerCopies`, never filtered in the UI (SP-4).
- Floor bands: low 1–10, middle 11–20, high from 21; no number on the floor → no floor part (AC-2, Hỏi-1).
- At most 10 photos per share, cover first, Public only, file names `can-<n>-anh-<k>.jpg` (AC-3, AC-11).
- No new link, no send row, migration 029 unchanged, no new migration (AC-6, OOS-4).
- Words come from `ontology/labels.yaml` (add lines only; tell G first). No hard-coded label in `src/`.
- Phone buttons ≥ 44 px; axe 0 violations light and dark at 360, 414, 1024, 1440 (AC-9).
- Full `make test` before every commit that touches `src/` or `tests/`; `make check` before saying done.
- Never edit `.github/workflows/**`, `governance/**`, `PRODUCT-INVARIANTS.md`, a committed migration.

## Review Focus

1. A unit whose catalog unit carries extra keys (dates, owner notes): only the nine fields reach the text — pinned by `db9b8aa2`; Task 1 keeps that test.
2. A phone that can share text but not files: no «Gửi», only «Chép» — Task 4 test «không chia sẻ được tệp».
3. Photos fail to load for one unit, load for another: the failing card says it sends text only, the other still sends its photos — Task 3 test «ảnh lỗi một căn».
4. The person who may see Private photos opens the panel: no Private photo id reaches the browser, in the row, the download or the share — Task 3 test through the real handler (E3).
5. Ticking more units than the limit after one is excluded: the excluded unit does not count towards the limit and is named once at the top — Task 2 test «không gửi được».

---

### Task 1: Three floor bands only, band words from the label table

Serves E1, E2. `independent: true`.

**Files:**

- Modify: `src/modules/sharing/public-unit.ts` (drop `FloorBands` and the `bands` parameter of `floorBand`, `publicUnit`), `src/modules/sharing/customer-copy.ts` (drop `bands`), `src/modules/sharing/index.ts` (stop exporting `FloorBands`)
- Modify: `ontology/labels.yaml` (add `FloorBandLow` «thấp», `FloorBandMiddle` «trung», `FloorBandHigh` «cao»), then `make gen`
- Create (from the prototype file): `src/app/(app)/public-unit-words.ts` with `band: { low: label("FloorBandLow"), middle: label("FloorBandMiddle"), high: label("FloorBandHigh") }`
- Modify: `src/app/(app)/inventory-send-input.ts` (takes `catalog`, no `bands`), `src/app/(app)/inventory/page.tsx` (passes `catalogAttributesOf(data)`, no `?nac`)
- Test: `tests/chep-cho-khach-luat-an.test.ts` (remove the two-band cases: the way was not chosen; keep every three-band and sweep case)

**Interfaces:**

- Produces: `floorBand(floor: string | null | undefined): FloorBand | null`; `customerCopies(listings, words, catalog?): CustomerCopy[]`; `inventorySendInput(listings, rows, catalog?)`.

- [ ] Step 1: Ask G for the three label lines (`tin.mjs BÁO G`), add them, `make gen`.
- [ ] Step 2: Remove the two-band cases from the «nấc tầng» table; run `bash _acceptance/chep-cho-khach/rang/chay.sh E2` → PASS on the old code too (three bands already default).
- [ ] Step 3: Drop `bands` everywhere; `make typecheck` → 0 errors; `grep -rn "nac\b\|FloorBands" src` → nothing.
- [ ] Step 4: `chay.sh E1 && chay.sh E2` → PASS; full `make test`; commit `refactor(sharing): three floor bands only, band words from the label table (row 16a)`.

### Task 2: Panel in layout B′ is the only layout; the link path leaves the panel

Serves E4, E6, E10, AC-9. `independent: false` (Task 3 fills its photo row).

**Files:**

- Modify: `src/modules/sharing/ui/copy-panel.tsx` — keep only the B′ branch (`layout === "bp"` today) as the panel; delete layouts `a`, `b`, the `layout` prop and `UnitPhotos`; the footer gets a top border (`border-t`) between it and the scrolling body; on a phone the message collapses to one line «Thêm lời nhắn» (a ghost button that opens the textarea), on a computer it stays open; one filled button per screen: computer «Chép tất cả», phone each unit's «Gửi».
- Modify: `src/modules/sharing/ui/copy-text.ts` — keep `copyText`, `downloadN`, `messageWithAll`, `excludedNotice`; add `addMessage: "Thêm lời nhắn"`; drop words only the removed layouts used.
- Modify: `src/modules/sharing/ui/inventory-send.tsx` — remove the `?loi`, `?anh`, `?tai` switches, the `/api/v1/share-links` fetch and `useSendPanel`; render the copy panel with `showPhotos` and `download` always on; strip button label unchanged.
- Delete if unused after the change: `send-panel.tsx`, `send-flow.ts` and their tests only if no other screen imports them (`grep -rn` first; the Sent screen keeps what it uses).
- Create: `tests/chep-cho-khach-ngan.test.tsx` with suites «chép», «không link», «không gửi được», «ảnh gửi kèm» (the last one in Task 3).
- Modify: `design/screens/inventory.yaml` — the seven states ST-inventory-copy-ready, -copy-done, -copy-blocked, -share-loading, -share-no-photo, -share-cancelled, -excluded, words from the design doc table §3; record the screen-ledger change in `_acceptance/chep-cho-khach/chung-minh-man.md`'s matrix.
- Ledger: one `approach` line for the phone footer (collapsed message) and the separator.

**Interfaces:**

- Consumes: `InventorySendProps.units[id].copyText` (Task 1), `notSendable`, `reasons`.
- Produces: `CopyPanel` props `{ units, excluded, onRemove, canShareFiles, loadPhotos(id, position): Promise<File[]> }`.

- [ ] Step 1: Write «chép»: three units ticked 3,1,2 with a fake clipboard → preview = message + `1. `text 3 + `2. `text 1 + `3. `text 2; «Chép tất cả» puts exactly that; «Chép chữ» of unit 1 puts only unit 1's text; notice «Đã chép — dán vào Zalo để gửi.»; only unit 1 shows «Đã chép»; the panel stays open.
- [ ] Step 2: Write «không link»: no element with text «Tạo link», «Chép link», no link field; a fetch spy sees no request to `/api/v1/share-links` or `/sends` for copy, remove, close.
- [ ] Step 3: Write «không gửi được»: 0703, 1304 sendable, 0905 in transaction → one line «Đã bỏ 0905 (đang giao dịch) — không gửi được.» at the top; 0905 absent from preview, clipboard and share payload; the limit counts two.
- [ ] Step 4: Run `npx vitest run tests/chep-cho-khach-ngan.test.tsx --coverage.enabled=false` → FAIL on the link fetch and the layout.
- [ ] Step 5: Make the changes above; same run → PASS; `chay.sh E10` → PASS.
- [ ] Step 6: `make lint typecheck`; full `make test`; commit `feat(sharing): the send panel copies or shares in layout B′, no link (row 16a)`.

### Task 3: One photo door of the listings module for the row, the download and the share

Serves E3, E12, AC-11. `independent: false` (after Task 2).

**Files:**

- Modify: `src/modules/listings/public-photos.ts` — split the rule out of the query: a pure `publicPhotoOrder(rows: readonly PhotoRow[]): PublicPhoto[]` (Public only, not removed, cover first, then placed, then id; `PhotoRow = { id, permission, is_cover, width, height, placed_at, removed_at }`) in a browser-safe file `src/modules/listings/public-photo-order.ts`, exported from `src/modules/listings/index.ts`; `publicPhotos(client, id)` queries then returns `publicPhotoOrder(rows)`. One rule, two callers; no second filter in the browser (SP-4).
- Modify: `src/modules/listings/ui/index.ts` — export `sharePhotos(listingId: string, live: boolean): Promise<SharePhoto[]>` where `SharePhoto = { order: number; href: string }`: live → `GET /api/v1/listings/{id}/photos?for=share`; sample company → the sample source's rows of that listing passed through `publicPhotoOrder` (the same function the server calls, not a copy). The sharing module calls only this; it no longer imports `sample-source.ts` (the prototype's boundary breach goes).
- Modify: `src/modules/listings/ui/photos/sample-source.ts` — keep the two «Nội bộ» pages of 0703 (listing 18) from the prototype; add a `rowsOf(listingId): PhotoRow[]` read (every photo of the listing, both tabs, as rows) used by `sharePhotos`.
- Modify: `src/modules/sharing/ui/inventory-send.tsx` — `loadPhotos` = `sharePhotos` then fetch each `href` to a `File`, names from `sharePhotoFiles(photos, position)`, cap 10.
- Modify: `src/modules/sharing/ui/copy-panel.tsx` — photo row inside the «Khách sẽ nhận» box, `alt` = «Ảnh <k> của căn <mã>», «Tải <n> ảnh» on a computer; a unit with no shareable photo says it sends text only.
- Test: `tests/chep-cho-khach-anh.test.ts` (exists, E3 — extend with the sample path: Private pages of 0703 never returned), `tests/chep-cho-khach-ngan.test.tsx` suite «ảnh gửi kèm» (E12).

**Interfaces:**

- Consumes: `photoHandlers().list` with `?for=share` (committed), `publicPhotos`, `sharePhotoFiles`, `SHARE_PHOTOS_MAX` (the 10-cap and file names stay where they are).
- Produces: `publicPhotoOrder(rows)`, `PhotoRow`, `sharePhotos(listingId, live)`, `SharePhoto`.

- [ ] Step 1: Write «ảnh gửi kèm»: fake source gives three files for unit 1 and an error for unit 2, computer without file sharing → card 1 shows three photos in file order with the alt above and «Tải 3 ảnh»; clicking it starts three downloads named `can-1-anh-1.jpg`…`can-1-anh-3.jpg`; card 2 says «Chưa tải được ảnh — gửi chữ trước.».
- [ ] Step 2: Extend E3 so one red-able case drives both paths: the same input rows, with a «Nội bộ» photo added first, go through the server path (real handler, fake client) and the sample path (`sharePhotos(id, false)` over the same rows) — neither returns it; and a test that changes the order rule in `publicPhotoOrder` (cover not first) turns both paths red together. Plus: `sharePhotos("<0703 id>", false)` on the real sample data returns three entries, none of the two Private pages.
- [ ] Step 3: Run both → FAIL; implement; run → PASS.
- [ ] Step 4: Ask s4, run `DATABASE_URL= npx playwright test tests/e2e/anh-can.spec.ts` (row 15, reads sample-source) → PASS; release s4.
- [ ] Step 5: `make check` boundaries pass (no `sample-source` import from sharing); full `make test`; commit `feat(sharing): photos of a unit come from one listings door (row 16a)`.

### Task 4: Phone share sheet

Serves E5. `independent: false` (after Task 3).

**Files:**

- Test: `tests/chep-cho-khach-chia-se.test.tsx`
- Modify only if a case fails: `src/modules/sharing/ui/copy-panel.tsx` (`share(unit)`), `src/lib/share/index.ts`

- [ ] Step 1: Write five cases with a fake `navigator`: (a) `canShare({files})` true → «Gửi» calls `navigator.share` synchronously inside the click (the fake records the call before the first microtask) with the unit's text and its files; (b) share rejects with `AbortError` → panel as before, «Gửi» works again; (c) photos not ready → shares text only and says so; (d) `canShare` false for files → no «Gửi», «Chép» only; (e) no `navigator.share` → same as (d).
- [ ] Step 2: Run `chay.sh E5`; fix what fails (photos prepared on panel open, so the click shares without awaiting); run → PASS.
- [ ] Step 3: Full `make test`; commit `test(sharing): the phone share sheet opens in the press (row 16a)`.

### Task 5: Sent links keep their history; row 18 leaves the roadmap

Serves E7. `independent: true`. Before touching `tests/vong-doi-thao-tac.test.ts`: ask G whether #251 is in main (it was open on 2026-12-11).

**Files:**

- Modify: `ontology/entities/ShareLink.yaml` — `go` cell no longer points at row 18: history only, nothing turns a link off (Hỏi-2); the recipient description points at row ZL-8; `make gen`.
- Modify: `docs/plan/lo-trinh.json` — remove row 18 and «18» from every `dung_tren` (tell G first; change nothing else).
- Modify: `tests/vong-doi-thao-tac.test.ts` only if its fixture names row 18.
- Modify: `wiki/entities/share-link.md`.

- [ ] Step 1: Run `chay.sh E7` → FAIL «row 18 still in the roadmap».
- [ ] Step 2: Make the changes; `chay.sh E7` → PASS; `make ontology` → PASS.
- [ ] Step 3: Full `make test`; commit `feat(sharing): sent links stay as history, row 18 leaves the roadmap (row 16a)`.

### Task 6: «Đã gửi» leaves the menu

Serves E8. `independent: true`.

**Files:**

- Modify: `src/app/(app)/nav.ts` — remove only the «Đã gửi» entry; `/sent` keeps its page.
- Create: `tests/chep-cho-khach-trinh-don.test.ts` — for BuyerAgent, ListAgent, TeamLead the menu has no `/sent`; `GET /sent` still renders. Red: put the entry back → «Sent is in the menu».
- Check: `tests/nav-roles.test.tsx`, `tests/khuon-tao-moi-nav.test.ts` still pass; if one lists `/sent`, change it to the new expectation and say so in the commit body.

- [ ] Step 1: Write the test; run → FAIL; remove the entry; run → PASS.
- [ ] Step 2: Full `make test`; commit `feat(nav): hide «Đã gửi» until row ZL-8 (row 16a)`.

### Task 7: Browser measures at four sizes

Serves E4, E6, E9, E11. `independent: false` (after Tasks 2–4).

**Files:**

- Create: `tests/e2e/chep-cho-khach.spec.ts` — suites «chép», «không link», «trạng thái», «đo máy» on the sample company (`/inventory?role=BuyerAgent`, units 0703, 1304, 0905): copy and copy-all to the clipboard; no link field; each of the seven states captured at 360 and 1440; at 360, 414, 1024, 1440: buttons ≥ 44 px on phones, axe 0 violations light and dark; add the screen to the axe list in `tests/e2e/`.
- Delete: `tests/e2e/chep-cho-khach-chup.spec.ts` (gate pictures only).

- [ ] Step 1: Ask s4; run `chay.sh E4 E6 E9 E11` one by one → PASS; release s4.
- [ ] Step 2: Run `node …/feature-loop/scripts/s4-args.mjs --slug chep-cho-khach --root . --out <scratch>` → no «paths không khớp tệp» warning.
- [ ] Step 3: Full `make test`; commit `test(e2e): the send panel at four sizes (row 16a)`.

### Task 8: Wiki and the whole check

`independent: false` (last).

- [ ] Step 1: `make log m="Gửi căn cho khách: chép hoặc chia sẻ phần công khai, không còn link — row 16a"`; update `wiki/entities/share-link.md` if Task 5 left it.
- [ ] Step 2: `make check` → green; contract `status: implemented`; enter S4.
