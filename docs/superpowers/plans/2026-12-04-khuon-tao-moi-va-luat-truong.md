# VP10-4 khuon-tao-moi-va-luat-truong — implementation plan

Contract: `_acceptance/khuon-tao-moi-va-luat-truong/contract.md` (approved 2026-12-04, Manh Phan). Design:
`_acceptance/khuon-tao-moi-va-luat-truong/design.md`. Evals: `_acceptance/khuon-tao-moi-va-luat-truong/evals.yaml`
(E1–E12; their commands are in `rang/chay.sh`). Owner answers: Hỏi-1 = ReUI **Autocomplete**; Hỏi-2 = the real
inventory head keeps «Nạp tệp» until row 12 fills the draft save slot, then the same condition swaps it for «Thêm căn».

Repo rules that bind every task (AGENTS.md, CLAUDE.md): labels only through `label()` backed by `ontology/labels.yaml`
(never a literal user-facing word in `src/`); never edit `src/components/ui` or `src/components/reui` by hand (CLI only);
module doors (`index.ts` / `server.ts` / `ui`) per `architecture/modules.yaml`; no real personal data; every behaviour
change has a test; **every new measure has a two-way pair on the same fixture: healthy → green, a break on a copy → red
with a pinned message** (the messages are listed in evals.yaml). Commit messages: Conventional Commits, English, ending
with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Run `make test` before each commit.

## Task 1: One save for the whole record (`record` change)

independent: true · serves E6 (AC-6)

Files: `src/modules/listings/save-door.ts`, `src/modules/listings/save-door.test.ts`,
`src/modules/listings/listings-http.ts`, `src/modules/listings/listings-http.test.ts`,
`src/modules/listings/ui/http-save-door.ts` (only if the client type needs it), `tests/db/sua-ca-ho-so.db.test.ts` (new).

Steps:

1. Add `RecordChange = { field: "record"; listPrice?: number; details?: Omit<DetailsChange,"field">;
unitAttributes?: Omit<UnitAttributesChange,"field"> }` to `ListingChange`. At least one part must be named.
2. `applyChange` for `record`: apply the named parts in the order listPrice → unitAttributes → details with the existing
   rules of each kind, on one copy, so the version rises by exactly one and `lastConfirmedAt` is set once. The first part
   that breaks its rule returns `{ ok:false, why:{ rule:"record", part:"listPrice"|"unitAttributes"|"details", why:<the
part's Invalid> } }` and nothing is applied. Add that variant to `Invalid`.
3. Undo: export a pure `undoRecord(before: Listing, change: RecordChange): RecordChange` that returns the change putting
   back every named part's old value (attributes with their old sources, `null` where the listing had none).
4. `listings-http.ts`: the zod `Change` union gets the `record` shape (reuse the existing part schemas, `.strict()`);
   `actionOf(record)` is `updateListing`. The handler is otherwise unchanged: it already reads `for update`, checks the
   version, applies, and writes all columns in one statement inside `withCompany`.
5. Unit tests (`save-door.test.ts` «record change»): applies all three parts, version +1 once; one invalid part → that
   part's invalid, listing unchanged; undo restores all three; a locked listing → locked. Break pair: a copy of
   applyChange that applies parts one by one keeping earlier ones makes the test fail with
   `partial write: listPrice changed while attributes invalid`.
6. `listings-http.test.ts`: a `record` body parses and reaches applyChange; an unknown key inside a part is
   `bad-request`.
7. DB test `tests/db/sua-ca-ho-so.db.test.ts` (model it on the existing `tests/db/*.db.test.ts` that PATCH listings):
   one PATCH with a record change writes three parts and raises version by one; invalid attributes → version and all three
   columns unchanged; a stale version → conflict, nothing written (`stale record change was written` when broken); the
   same listing id called from another company → not-found, nothing written.

Verify: `npx vitest run src/modules/listings/save-door.test.ts src/modules/listings/listings-http.test.ts && make typecheck`
(the DB test runs with `make db-up DB_LANE=k4t1 DB_PORT=5581` then `npm run test:db -- tests/db/sua-ca-ho-so.db.test.ts`
or the repo's db test command — find it in the Makefile).
Commit: `feat(listings): one record change saves price, attributes and details together`

## Task 2: «Nạp tệp» moves to Tuỳ chỉnh của sàn; the head button chooser

independent: true · serves E1 (part), E2 (AC-1, AC-2)

Files: `src/app/(app)/nav.ts`, `src/components/templates/nav-items.ts`,
`src/components/templates/app-shell/second-column.tsx`, `src/app/(app)/inventory/page.tsx` (head only),
`src/modules/listings/index.ts` (pure chooser), `tests/khuon-tao-moi-nav.test.ts` (new), existing nav tests that pin the
rail (update them, never weaken).

Steps:

1. `NavLink` gets an optional `action?: PermissionAction`; the second column filters links by the same permission rule
   the rail uses (`visibleNav` style), nested children too.
2. Remove the `/nhap-tep` rail entry from `NAV`. Add a link `{ href:"/nhap-tep", title: label("ImportScreen"), action:
"importListings" }` to the company layer's section, placed right before the «Mẫu nhập» part link (`ImportTemplate`).
3. `entryAction`/`entryRefused` must still find `/nhap-tep`'s action: search section links (nested) as well as top-level
   items. `/nhap-tep` open → the rail highlights Tuỳ chỉnh của sàn and the second-column link «Nạp tệp» carries
   `aria-current` (extend `currentEntry`/`openLinkIndex` so a link inside a rail item's sections makes that rail item
   current).
4. Pure chooser in the listings module: `pageHeadAction(saveSlotFilled: boolean): "createListing" | "importListings"`
   (Hỏi-2: import while the draft save slot is empty, create once it is filled; never both, never none). The inventory
   page head renders exactly one `PermittedAction` button from it: «Nạp tệp» outline link to `/nhap-tep` (as today) or
   «Thêm căn» (`label("CreateListing")`, solid primary, a link to the same page with `?them=1`). For now the page passes
   `false` with a comment naming row 12 and `record-parts/draft-save.tsx`; Task 4 wires the real flag.
5. The empty inventory keeps its invitation link to `/nhap-tep`.
6. `tests/khuon-tao-moi-nav.test.ts`: for ListAgent, TeamLead, CompanyAdmin, BuyerAgent with the real permission table:
   no rail item points at `/nhap-tep`; the company layer's second column has «Nạp tệp» immediately before «Mẫu nhập» for
   ListAgent and TeamLead, absent for CompanyAdmin and BuyerAgent; `entryRefused('/nhap-tep')` follows importListings;
   «đổi nút đầu màn»: the chooser returns import for false, create for true. Break pairs with pinned messages:
   `CompanyAdmin sees Nạp tệp in the company layer`, `Nạp tệp not right above Mẫu nhập`,
   `real page head is empty for ListAgent`.

Verify: `npx vitest run tests/khuon-tao-moi-nav.test.ts tests/vai-man-so-man.test.ts && make typecheck && make lint`
Commit: `feat(nav): import moves to the company layer, above import templates`

## Task 3: Field rules T1–T10, RecordField, the Autocomplete block, new labels

independent: true · serves E8, E9 (AC-8, AC-9)

Files: `design/behaviors.md` (new section «Trường»), `src/components/candidate/record-field.tsx` (new),
`src/components/candidate/record-field.test.tsx` (new), `src/components/reui/autocomplete.tsx` (CLI only),
`design/intake/<new>.yaml`, `components.json` if the CLI touches it, `ontology/labels.yaml`, generated label types
(`make gen`), `tests/khuon-tao-moi-luat-truong.test.ts` (new), `design/component-registry.json` (`make design-components`).

Steps:

1. `design/behaviors.md`: a section «Trường» with ten rules T1–T10 exactly as design.md §4 lists them (labels by frame:
   in the panel label left in a fixed column 96 px under 768, 112 px from 768, in a dialog label above; input as wide as
   the value column; one input height, 44 px under 768; read-only fields read as text, no input; a suggestion input looks
   like an input and its list floats anchored to it; order follows the template; «Không bắt buộc» as a description line,
   no star; the error right under its input on the value column's left edge; at 360 labels stay left; numbers in vi-VN).
   Each rule ends with `Ca đo: «T<n> · <name>»` naming a test title that Task 6 writes in `tests/e2e/khuon-tao-moi.spec.ts`
   or `tests/e2e/sua-ca-ho-so.spec.ts` — fix the ten names here and list them in the plan's Task 6 notes.
2. `RecordField` (candidate): one label–value line for the three modes `read | draft | edit`, on shadcn `Field
orientation="horizontal"` (find it under `src/components/ui`), holding T1–T3, T8, T9 in one place: label column
   `w-24 md:w-28`, value column fills, `data-slot="record-field"`, `data-mode`, an `error` prop rendered right under the
   input with `data-slot="record-field-error"`, an `optional` prop that renders the «Không bắt buộc» description
   (new label), never a star. Unit test with a break pair (`T1: label above the input at 1440` on a copy that stacks).
3. Install ReUI Autocomplete with the shadcn CLI the repo uses (read `components.json` and the `reui` skill; the license
   is in the shell environment). Exactly one suggestion block: no combobox. Add a `design/intake/` row like the existing
   ones. Run `make design-components`.
4. Labels (each `kind`, `own`, `pref`, `en` like the neighbours, after `CreateListing`): `NewListing` «Căn mới»,
   `DraftBadge` «Bản nháp», `SaveListing` «Lưu căn», `DiscardDraftQuestion` «Bỏ bản nháp này?», `DiscardDraft` «Bỏ bản
   nháp», `DiscardChangesQuestion` «Bỏ thay đổi?», `CancelEdit` «Thôi», `SaveRecord` «Lưu», `OptionalField` «Không bắt
   buộc», `IsThisTheUnit` «Có phải căn này?». Reuse an existing label when one already says the same word for the same
   concept (grep first). `make gen`.
5. `tests/khuon-tao-moi-luat-truong.test.ts`: reads «Trường» of behaviors.md: exactly ten rules T1–T10 in order, each
   names a case; break pair on a copy missing T7 → `rule T7 missing from «Trường»`.

Verify: `npx vitest run tests/khuon-tao-moi-luat-truong.test.ts src/components/candidate/record-field.test.tsx && make gen && make typecheck && make lint && make ontology`
Commit: `feat(design): field rules T1–T10, RecordField and the Autocomplete block`

## Task 4: The draft state of the unit record and «Thêm căn»

independent: false (after Tasks 2, 3) · serves E1, E3, E4 (AC-1, AC-3, AC-4)

Files: `src/components/candidate/record-panel.tsx`, `src/modules/listings/ui/listing-record.tsx`,
`src/modules/listings/ui/listing-record-full.tsx`, `src/modules/listings/ui/record-parts/{order.ts,types.ts,stand-ins.tsx,
draft-unit.tsx,draft-offer.tsx,reuse.tsx,draft-save.tsx,khuon.test.tsx}`, `src/app/(app)/proto/**`,
`src/app/(app)/inventory/page.tsx`, `design/patterns/ho-so-can.md`.

Steps (design.md §1–2, state table rows ST-inventory-ho-so-ban-nhap, -bo-ban-nhap):

1. Four draft slots, each a file under `record-parts/` saying «hàng 12», empty until row 12 fills them:
   `draft-unit` (unit section rows, the unit code input), `draft-offer` (open listing rows: list agent, price),
   `record-reuse` (in «Các lần chào»: «Lấy lại thông tin lần chào trước»), `draft-save` (the one footer primary
   «Lưu căn»: a hook returning `RecordAction | null`, plus an exported `DRAFT_SAVE_FILLED` flag false). Register them in
   `order.ts` (`RECORD_DRAFT_PARTS`, `RECORD_DRAFT_SAVE`); stand-ins extend `RecordStandIns`.
2. `?them=1` opens the record panel in draft state: head title `label("NewListing")` with a `label("DraftBadge")` badge,
   only the close button (no pin, previous, next, copy link, «…»); summary in the read record's shape (status left, price
   right, empty); unit / open listing / listings sections show only draft slot rows; no other section leaves a trace;
   footer exactly one primary button from `draft-save`; on a phone the panel covers the screen and the bottom bar is hidden.
3. Closing: nothing typed → closes at once, focus back to «Thêm căn»; typed → AlertDialog «Bỏ bản nháp này?» with «Bỏ bản
   nháp» and «Ở lại» (Ở lại keeps the text and returns focus to the last input). The panel needs a `dirty` + `onCloseAsk`
   hook-in that Task 5 reuses for the edit state.
4. The inventory head: pass `DRAFT_SAVE_FILLED || standInSaveFilled` to Task 2's chooser so the proto page
   (`/proto/ho-so-can`, whose provider fills `draft-save` with a stand-in) shows «Thêm căn» and the real page shows «Nạp
   tệp». Stand-ins on the proto route: the unit code input uses the Autocomplete block with a group heading
   `label("IsThisTheUnit")` over sample units (`S1.05-1260` must give suggestions); offer rows use `RecordField`.
5. `design/patterns/ho-so-can.md`: declare the draft state and the four slots; `khuon.test.tsx` «khe nháp»: every draft
   slot one file under record-parts/ naming «hàng 12», imported only through order.ts; break pairs
   `frame imports a slot outside order.ts: draft-offer`, `draft head shows Ghim`.

Verify: `npx vitest run src/modules/listings/ui/record-parts/khuon.test.tsx && make typecheck && make lint && make test`
Commit: `feat(listings): the unit record's draft state and the add-unit button`

## Task 5: One «Sửa» for the whole record, edit state, one «Lưu»

independent: false (after Tasks 1, 3, 4) · serves E5, E6, E7, E10 (AC-5, AC-6, AC-7, AC-10)

Files: `src/modules/listings/ui/listing-record-full.tsx`, `src/modules/listings/ui/unit-attributes-edit.tsx`,
`src/modules/listings/ui/listing-details-edit.tsx`, `src/components/candidate/record-panel.tsx`,
`src/modules/listings/ui/http-save-door.ts`, unit tests next to them, `tests/e2e/sua-thong-tin-can.spec.ts` (replace the
dialog cases; record each replaced case name in decisions.jsonl as a `fix` line).

Steps (design.md §3, state table rows ST-inventory-ho-so-dang-sua, -sua-loi, -bo-thay-doi):

1. One outline «Sửa» (`label("Edit")`) at the head of the record body, through `PermittedAction action="updateListing"`;
   a locked listing (sold, withdrawn) shows one reason line instead; the unit and open-listing section heads lose their
   own edit buttons; the `?edit=one` prototype dialog and both section dialogs go away.
2. Edit state: price, the five unit attributes and the four listing details become inputs in place with `RecordField`
   (labels keep their column), Toà, Dự án, Loại căn stay read text; footer «Thôi» (outline) and «Lưu» (primary).
   «Còn thiếu: <part>» enters the edit state with focus on that input.
3. «Lưu» sends one `record` change with only the changed parts (Task 1), one request; success → read state, grid row and
   completeness update, toast with «Hoàn tác» sending `undoRecord` in one request; `invalid` with `rule:"record"` → the
   error under that part's input, all text kept, still editing; offline/fault → one line right above the footer buttons,
   text kept; conflict → the existing conflict behaviour of the save door.
4. Leaving with changes (Đóng, Esc, Trước, Sau, opening another unit, «Thôi») asks «Bỏ thay đổi?» with «Bỏ thay đổi» and
   «Ở lại»; without changes leaves at once. Reuse Task 4's panel hook.

Verify: `npx vitest run src/modules/listings && make typecheck && make lint && make test`
Commit: `feat(listings): one edit for the whole unit record, saved in one request`

## Task 6: Browser checks at four sizes and the run of the old record checks

independent: false (last) · serves E1–E10 (browser parts), E11, E12 evidence

Files: `tests/e2e/khuon-tao-moi.spec.ts` (new), `tests/e2e/sua-ca-ho-so.spec.ts` (new), old record specs only where a
replaced dialog case is named in the ledger.

Steps: write the cases evals.yaml names, with the exact test titles it greps («Thêm căn ở đầu màn», «Nạp tệp ở Tuỳ
chỉnh», «bản nháp», «đóng bản nháp», «ô mã căn có gợi ý», «một Sửa», «một Lưu», «rời khi đang sửa», and the ten «T<n> ·»
names from Task 3), each with its break case and pinned message; run every `rang/chay.sh E<n>`.

Notes from Task 3 — the ten case names fixed in `design/behaviors.md` «Trường» (test titles, exactly): «T1 · nhãn trái
thẳng cột», «T2 · ô rộng bằng cột giá trị», «T3 · ô cao bằng nhau», «T4 · trường chỉ đọc là chữ», «T5 · gợi ý là lớp nổi
bám ô», «T6 · thứ tự như hồ sơ đọc», «T7 · không bắt buộc không sao», «T8 · lỗi ngay dưới ô», «T9 · 360 giữ nhãn trái»,
«T10 · số theo vi-VN». Add to `tests/khuon-tao-moi-luat-truong.test.ts` the E8 check that each name is a test title in
`tests/e2e/khuon-tao-moi.spec.ts` or `tests/e2e/sua-ca-ho-so.spec.ts`, with its break pair. The edit footer reuses
`FRAME_COPY.discard` («Bỏ thay đổi?», «Bỏ thay đổi», «Ở lại») and the existing copy words «Lưu» and «Thôi»
(`RECORD_COPY.detailsSubmit`, `FRAME_COPY.confirm.cancel`): no new labels for them, because a label «Lưu» or «Thôi» would
make the 25 copy strings and comments that already say them fail `tests/language.test.ts`.

Verify: `bash _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh E1` … `E10`, then `make check`.
Commit: `test(e2e): add-unit draft, one edit and field rules at four sizes`
