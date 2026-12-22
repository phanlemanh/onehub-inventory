# Thêm căn bằng cách tìm hoặc chỉ vị trí (DT-6) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One «Căn» input finds a unit by code, project or tower; three fields point at a place step by step; the draft always
says where the unit is and whether the catalog has it, and never makes a waiting twin of a unit that is there.

**Architecture:** Pure rules of a place live in `listings/unit-place.ts` (one comparison key, one saved code). Reads by text and by
step live in `listings/unit-place-read.ts` over a new small catalog read, and come out of the existing door
`GET /api/v1/catalog/units` as new parameters. The draft keeps its one store; the by-hand state becomes the by-place state. The add
door gets one step before it makes a pending unit: look the place up.

**Tech Stack:** TypeScript, Next.js 16, React 19, ReUI Autocomplete, zod, PostgreSQL through `withCompany`, Vitest, Playwright.

**Spec:** `_acceptance/them-can-theo-vi-tri/contract.md`, `design.md`, `evals.yaml`, `ghi-nho-ke-hoach.md` (approved 2026-12-22:
Hỏi-1 lối C, Hỏi-2 project required, Hỏi-3 paste is its own row).

## Global Constraints

- Tier T2: no change in `db/`, `ontology/`, `architecture/modules.yaml`, `src/generated/`. Touching one makes the row T3.
- Files of other lanes, never edited here: `listings/messages.ts`, `listings/inventory-data.ts`, `listings/inventory-read.ts`,
  `listings/ui/inventory-grid.tsx`, `components/candidate/**`, `catalog/{resolve,read-units,unit-code}.ts`, `company-config/store.ts`.
- The body of `POST /api/v1/listings` does not change. The door still takes a unit without a project: the paste path uses it.
- Text comparison is `fold` of `company-config/rules.ts`; no second folding rule.
- A tower is optional in every type, body and query: «no tower» equals «no tower» (`is not distinct from`), never skipped by `=`.
- Limits: 8 units, 5 projects, 5 towers, 80 characters, 250 ms after typing stops, «Đang tìm…» after 1000 ms.
- Concept words come from `label()`. No text of the three add places contains «mã căn», in any case.
- Input ids stay: `draft-unit-code`, `draft-project`, `draft-building-text`, `draft-unit-text`, `move-unit-code`.
- Test data: `[MAU]`, `[Tên]`, `@example.test`, `0900 000 0xx`. Every query runs inside `withCompany` (SP-1). «Hỏi đầu chủ» only opens
  the share sheet (SP-3).
- UI work follows the skills `reui`, then `inventory-ui`. Lane I: `DB_LANE=i DB_PORT=5591`, `PORT=3491`.
- Without the `s4` turn: narrow tests, typecheck and lint only. No `make check`, `make test`, e2e or grading.
- Older tests change only in the files of the contract's table «Bài cũ đổi». `tests/them-can-kiem.test.ts` is not in it (see Task 9).

## Order and what each task waits for

| Task                | Waits for                                                                     |
| ------------------- | ----------------------------------------------------------------------------- |
| 1–7                 | the supervisor's go-ahead                                                     |
| 8 (add door)        | NT-D in main, unless the supervisor says otherwise                            |
| 9 (words)           | the owner's word on `tests/them-can-kiem.test.ts`, for that one sentence only |
| 10 (low-rise codes) | DT-9 (PR 404) in main                                                         |
| 11 (measures)       | the `s4` turn for the browser runs                                            |

## Which task proves which criterion

| Criterion | Tasks                                                                               | Evals              |
| --------- | ----------------------------------------------------------------------------------- | ------------------ |
| AC-1      | 2, 3, 4                                                                             | E1, E2             |
| AC-2      | 3, 4, 6, 10                                                                         | E3, E17            |
| AC-3      | 1, 4, 5                                                                             | E4, E12            |
| AC-4      | 2, 5                                                                                | E5, E15            |
| AC-5      | 1, 5, 8                                                                             | E6, E18            |
| AC-6      | 7                                                                                   | E7                 |
| AC-7      | 7, 8                                                                                | E7, E16            |
| AC-8      | 9                                                                                   | E8                 |
| AC-9      | 3, 11                                                                               | E9, E19            |
| AC-10     | 4 (late answers, retry), 11 (keyboard, axe, widths, older tests, template, colours) | E10, E11, E13, E14 |

## Review Focus

1. A waiting unit without a tower, which this row itself can make: after the project is chosen it is in the «Căn» list while «Toà» is
   empty (Task 2 read, Task 5 field, Task 11 E5).
2. A company project whose name the catalog got later: its waiting units show under the catalog project, not under a second project of
   the same name (Task 2).
3. A project changed while the towers of the old one are still loading: the late answer never fills the new list (Task 4).
4. The add row used beside an open draft: choosing a tower there replaces the draft's place and keeps the price typed (Task 6).
5. A pending unit already matched to a catalog unit, at the same place: one place, not «two units, choose» (Task 8).

---

### Task 1: The rules of a place

**Files:** Create `src/modules/listings/unit-place.ts`, `tests/them-can-theo-vi-tri.test.tsx`. Modify `unit-search-types.ts`,
`listings/index.ts`.

**Interfaces — Produces:**

```ts
// unit-search-types.ts
export interface UnitKeeper { name: string; self: boolean }          // on FoundUnit as `keeper?`, only beside openListingId
export interface PlaceBuilding { project: ProjectOption; name: string }
export interface PlaceSearch { text: string; projects: ProjectOption[]; buildings: PlaceBuilding[]; units: FoundUnit[]; more: boolean }
export interface PlaceBuildings { buildings: string[] }
export interface PlaceUnits { units: FoundUnit[] }
// UnitSearch gets `lowRise: FoundUnit[]`; FoundCatalogFields.buildingName becomes optional (DT-9 makes it so in the catalog)

// unit-place.ts
export function placeKey(text: string | null | undefined): string | null
export function samePlace(a: Place, b: Place): boolean               // Place = { building?: string | null; unit: string }
export function placeOfPending(p: { rawCode: string; buildingText?: string | null; unitText?: string | null }): Place
export function savedCode(typed: string, place: Place): string
export function placeParts(unit: FoundUnit): { project: string | null; building: string | null; unit: string | null }
export type PlaceBadge = "InCatalog" | "PendingUnit"
export function placeBadge(unit: FoundUnit | null): PlaceBadge       // null: a unit about to be made
export const placeText = (p): string                                  // «dự án › toà › căn», a missing part is «—»
```

- [ ] **Step 1: tests** in `describe("AC-5 · one place, many spellings")`:

```ts
expect(["S1.05", "s1.05", "Toà S1.05", "tòa  S1.05"].map(placeKey)).toEqual(Array(4).fill("s1.05"));
expect([
  placeKey("Dãy LK01"),
  placeKey("LK 01"),
  placeKey("0501"),
  placeKey("501"),
  placeKey("000"),
]).toEqual(["lk01", "lk01", "501", "501", "0"]);
expect([placeKey(" "), placeKey(null), placeKey("Toà")]).toEqual([null, null, "toa"]);
expect(samePlace({ building: null, unit: "7" }, { unit: "07" })).toBe(true);
expect(samePlace({ building: "A", unit: "7" }, { unit: "7" })).toBe(false);
expect(savedCode("S1.05-1260", { building: "S1.05", unit: "1260" })).toBe("S1.05-1260");
expect(savedCode("lk01-05", { building: "LK01", unit: "05" })).toBe("lk01-05");
expect(savedCode("smart city", { building: "S1.05", unit: "1260" })).toBe("S1.05-1260");
expect(savedCode("smart city", { unit: "1260" })).toBe("1260");
expect(placeOfPending({ rawCode: "LK01-05" })).toEqual({ building: "LK01", unit: "05" });
expect(placeOfPending({ rawCode: "Lô góc" })).toEqual({ building: null, unit: "Lô góc" });
```

`describe("AC-2 · AC-3 · the place line")`, second half: the 12 cells {catalog apartment, catalog low-rise, pending with a catalog
project, pending with a company project, matched pending, new unit} × {tower, no tower}, each with its hand-written line and badge;
assert the count is 12; a wrong badge fails with `wrong place badge`.

- [ ] **Step 2:** `npx vitest run tests/them-can-theo-vi-tri.test.tsx --coverage.enabled=false` → FAIL, module missing.
- [ ] **Step 3: implement.** `placeKey`: `fold`, drop one leading word `toa` or `day` only when more text follows, drop all spaces, drop
      leading zeros of a text that starts with a digit. The leading word needs a space after it, so «Day1» stays. An apartment code read
      gives tower and `floor` + `stack` (two digits each) as the unit; compare readings with `samePlace`, not with `===`.
- [ ] **Step 4:** same command → PASS; `make typecheck` → 0.
- [ ] **Step 5:** commit `feat: rules of a unit's place (DT-6)`.

### Task 2: Read units by words and by steps

**Files:** Create `src/modules/catalog/place-read.ts`, `src/modules/listings/unit-place-read.ts`,
`tests/db/them-can-theo-vi-tri.db.test.ts`. Modify `src/modules/catalog/server.ts` (one export line).

**Interfaces — Consumes:** Task 1. **Produces:**

```ts
// catalog/place-read.ts
export interface PlaceBuildingRow {
  buildingKey: string;
  buildingName: string;
  complexName: string | null;
  subdivisionKey: string;
  subdivisionName: string;
}
export function readPlaceBuildings(
  c: QueryClient,
  subdivisionKey?: string,
): Promise<PlaceBuildingRow[]>;
export function readUnitKeysLike(
  c,
  wanted: readonly { buildingKey: string; words: readonly string[] }[],
  limit: number,
): Promise<string[]>;
export function readUnitNumbersIn(
  c,
  buildingKeys: readonly string[],
): Promise<{ unitKey: string; upi: string; buildingKey: string; unitNumber: string }[]>;
// listings/unit-place-read.ts, each inside the caller's withCompany transaction
export type ProjectRef = { subdivisionKey: string } | { pendingSubdivisionId: string };
export function searchPlaces(c: DbClient, text: string, viewerId: string): Promise<PlaceSearch>;
export function buildingsOfProject(c: DbClient, ref: ProjectRef): Promise<PlaceBuildings>;
export function unitsOfBuilding(
  c: DbClient,
  ref: ProjectRef,
  building: string | null,
  viewerId: string,
): Promise<PlaceUnits>;
export function unitsAtPlace(
  c: DbClient,
  ref: ProjectRef,
  place: Place,
): Promise<({ upi: string } | { pendingUnitId: string })[]>;
export function withKeepers(
  c: DbClient,
  units: FoundUnit[],
  viewerId: string,
): Promise<FoundUnit[]>;
```

**The match rule**, which the contract leaves open for the two place groups:

- unit: every word is in «project complex tower-unit», folded;
- tower: every word is in «project complex tower» and at least one is in the complex or the tower;
- project: at least one word is in its name, and the words left are all in one of its towers, or none is left.

So «smart s1.05» gives the project, the tower and the tower's units; «smart 1260» gives units only.

- [ ] **Step 1: tests.** `AC-1 · search by words`: a table of 12 typed texts with hand-written projects, towers and units in order (three
      projects, two with a tower of one name, apartments and low-rise, a company code, a waiting unit); exactly 8 units → `more` false, 9 →
      true; failure text `units found differ`; assert 12 ran. `AC-4 · the steps of a place`: towers of a project without the twin tower of
      another (`a tower of another project`), a tower only a waiting unit has, a company project, units with `keeper` `{name, self}`, an open
      listing nobody keeps has no `keeper`. Plus Review Focus 1 (`building: null` gives the waiting unit without a tower) and 2.
- [ ] **Step 2:** `DATABASE_URL= DB_LANE=i DB_PORT=5591 npx vitest run --config vitest.db.config.ts tests/db/them-can-theo-vi-tri.db.test.ts --coverage.enabled=false` → FAIL.
- [ ] **Step 3: implement.** Projects and towers are folded in JavaScript; only the words a tower does not cover go to SQL, matched with
      `position(word in lower(building_name || '-' || unit_number))`, ordered by the tower's place in the list, then the number in
      `unit_number`, then its text, `limit 9`. Waiting units are read once for the company and matched by the same rule in JavaScript, then
      both lists are merged in that order and cut to 8. A waiting unit matched to the catalog is left out: its catalog unit stands for it.
      A company project whose `projectNameKey` is a catalog project's counts as that project. Keepers come from
      `listings.list_agent_user_id, list_agent_full_name` of the open listing. Export and reuse `catalogUnits`, `pendingUnits`,
      `pendingItem` of `unit-search.ts`; do not copy them.
- [ ] **Step 4:** same command → PASS.
- [ ] **Step 5:** commit `feat: find units by project, tower and unit words (DT-6)`.

### Task 3: The door answers the new questions

**Files:** Modify `src/modules/listings/unit-search.ts`, `unit-search.test.ts`; test in the Task 2 db file.

**Interfaces — Produces:** `searchUnits(c, typed, viewerId)`; `GET /api/v1/catalog/units` with exactly one of `code` · `text` ·
`project` · `project` + `building`. `project` is `catalog:<subdivisionKey>` or `company:<uuid>`. `building=` present and empty means «no
tower». Until Task 10, `lowRise` is always `[]`.

- [ ] **Step 1: tests.** `AC-9 · who may search, and what never comes`: 4 roles × {search, add} = 8 cells (200 for all four; add 201 for
      ListAgent and TeamLead, 403 for BuyerAgent and CompanyAdmin); one question asked by company A and B in all four forms, B gets none of
      A's waiting unit, project, code or keeper, also with A's project id (`another company is seen`); no session 401; empty text, 81
      characters, `code` with `text`, `building` without `project`, `project=nonsense` → 400; an unknown project → 200 with empty lists; the
      keys of each answer equal a written list with no phone and no floor price. `AC-2 · a full code answers as before`: `units` and `near`
      without `keeper` equal the answers captured from main (`rang/ma-truoc.json`, written by `rang/chup-ma.ts` on the merge base).
- [ ] **Step 2:** db command of Task 2 with `-t "AC-9"` → FAIL.
- [ ] **Step 3: implement** with one zod union over the parameters.
- [ ] **Step 4:** PASS, and `npx vitest run src/modules/listings/unit-search.test.ts --coverage.enabled=false` PASS; also
      `tests/db/them-can.db.test.ts` and `tests/db/du-an-cho-khop.db.test.ts` PASS unchanged.
- [ ] **Step 5:** commit `feat: search door takes words and steps (DT-6)`.

### Task 4: One list for a typed text

**Files:** Modify `ui/record-parts/draft-search.ts`, `draft-suggest.ts`, `draft-suggest.test.ts`, `draft-search.test.tsx`. Create
`ui/record-parts/draft-place-copy.ts`, `draft-place-search.ts`.

**Interfaces — Produces:**

```ts
export type SearchView = … | { status: "done"; result: UnitSearch; places: PlaceSearch | null }
export type Suggestion = … | { key; kind: "project"; project: ProjectOption } | { key; kind: "building"; building: PlaceBuilding }
                           | { key; kind: "place"; text: string }        // replaces "manual"
export function suggestionGroups(view: SearchView, typed: string, byPlace: boolean): readonly SuggestionGroup[]
export function soleUnit(result: UnitSearch, typed: string, byPlace: boolean): FoundUnit | null   // null when lowRise has any
export function usePlaceStep(ask: { project: ProjectRef; building?: string | null } | null): { view: StepView; retry(): void }
```

Order: exact units (`lowRise`, then `units` it does not hold) alone; else projects, towers, units by words, then the near group under
«Có phải căn này?»; the row «Chỉ vị trí: dự án, toà, căn» is always last when `byPlace`. The move dialog gets catalog units only and no
project or tower group. A failed `text` answer reads as failed only when no exact unit was found. `suggestionText` keeps its name and
its pending line (a DT-9 test calls it) and adds the kind of unit.

Copy, fixed here: `Mã, dự án hoặc toà` · `Chỉ vị trí: dự án, toà, căn` · `Còn nữa, gõ thêm để thu hẹp` · `Chọn dự án trước` · `Chọn hoặc
gõ` · `Chọn hoặc gõ số căn` · `Danh mục chưa có căn này: lưu sẽ thành căn chờ khớp` · `Vị trí` · `Vị trí lấy từ danh mục dùng chung nên
không sửa ở đây.` · `Chọn dự án của căn này.` · `Gõ số căn.` · `<căn> đã có tin đang mở. [Tên] đang giữ.` / `Bạn đang giữ.` / `Chưa ai
giữ.` · `Có nhiều căn ở đúng vị trí này. Chọn một căn trong danh sách.` · `Lưu với mã <mã>`.

- [ ] **Step 1: tests.** `AC-2 · AC-3 · the place line`, first half: the 24 cells {units 0, 1, many} × {lowRise} × {near} × {text} with the
      written order of groups and the unit chosen by itself, only at units 1 without lowRise; assert 24 ran. In `draft-search.test.tsx`: the
      answer of an older text arriving after a newer one changes nothing (`an old answer won`), for the words search and for `usePlaceStep`.
- [ ] **Step 2:** run the three files → FAIL. **Step 3:** implement. **Step 4:** → PASS.
- [ ] **Step 5:** commit `feat: suggestions grouped by project, tower and unit (DT-6)`.

### Task 5: The draft points at a place

**Files:** Modify `draft-rules.ts`, `draft-submit.ts`, `draft-unit.tsx`, `draft-unit-code.tsx`, `draft-copy.ts`, `draft-summary.ts`,
`draft-unit-fields.tsx` and their tests. Create `draft-place-fields.tsx`, `draft-place-line.tsx`.

**Interfaces — Produces:**

```ts
// DraftState.manual keeps its name and now means «the three fields are open»; it stays true with a chosen unit
export function openPlace(
  s: DraftState,
  at?: { project?: ProjectOption; building?: string },
): DraftState;
export function setProject(s, project): DraftState; // by place: a changed project empties tower, unit and chosen
export function setPlaceBuilding(s, text: string): DraftState; // empties unit and chosen
export function setPlaceUnit(s, text: string): DraftState; // empties chosen
export function choosePlaceUnit(s, unit: FoundUnit): DraftState; // keeps the three fields; code = savedCode("", placeParts(unit))
export function checkPlace(s: DraftState): readonly DraftProblemAt[]; // "project-missing", "unit-missing"
export function PlaceLine(props: { unit: FoundUnit | null; draft?: DraftState }): ReactNode; // data-slot="draft-place"
```

- [ ] **Step 1: tests**, in `draft-rules.test.ts` and `draft-submit.test.ts`:
  - `setProject` after `choosePlaceUnit` leaves `chosen` null, `buildingText` and `unitText` "" (`the old unit is still chosen`);
  - `requestOf` for a unit chosen by steps equals the one for the same unit chosen by its code, for an apartment and a waiting unit;
  - by place without a project → error on `project` «Chọn dự án của căn này.», no fetch call (`saved without a project`); without a unit
    → error on `unitText` «Gõ số căn.»; without a tower → sent, `buildingText` absent, `code` "1260";
  - a waiting unit found by code without a project still saves with the field empty, as today;
  - `outcomeOf`: `place-several` → field `unitText`; a 409 by place → field `unitText`; `project-other` keeps the server's sentence.
- [ ] **Step 2:** FAIL. **Step 3: implement.** Order on screen: search input, the three fields (when open), the place line with one badge
      `InCatalog` or `PendingUnit`, the locked sentence for a catalog or matched unit, then today's rows. «Toà» and «Căn» are off with
      «Chọn dự án trước» until there is a project; «Căn» is on while «Toà» is empty and lists the units without a tower. `ProjectField` is
      reused as it is. A project typed as new has no steps to read: no request, both fields take typed text.
- [ ] **Step 4:** the two files, `draft-*.test.tsx`, `tests/du-an-cho-khop-o.test.tsx`, `tests/du-an-cho-khop-man.test.tsx` → PASS, the
      last two changed only where the contract's table allows.
- [ ] **Step 5:** commit `feat: point at a unit's place in the draft (DT-6)`.

### Task 6: The add row and the move dialog

**Files:** Modify `ui/add-row.tsx`, `add-row-state.ts`, `add-row-copy.ts`, `record-parts/draft-move.tsx`, `draft-unit.tsx`. Create
`record-parts/draft-place-seed.ts`. Test `tests/them-can-tren-luoi.test.ts`, `tests/them-can-theo-vi-tri.test.tsx`.

**Interfaces — Produces:** `seedPlace(seed: string, at: { project?: ProjectOption; building?: string } | null): void`,
`usePlaceSeed(seed: string): PlaceSeed | null`. The add row calls `seedPlace` then `openSeededDraftAddress(typed)`; the draft applies the
place whose `seed` equals the address's seed. The frame file `record-panel.tsx` is not touched. After a reload only the typed text comes
back, and it searches again.

- [ ] **Step 1: tests:** `nextOnEnter` with one unit and no lowRise → `post`; with lowRise of one or two → `draft`, never `post`
      (`chosen without being asked`); a tower picked in the row → the draft opens with project and tower, and a price typed in an open draft
      stays; the move dialog lists no project, tower or place row, and names the keeper of a taken unit.
- [ ] **Step 2:** FAIL. **Step 3:** implement. **Step 4:** PASS. **Step 5:** commit `feat: add row and move dialog find by place (DT-6)`.

### Task 7: Who keeps an open unit, and why a place is locked

**Files:** Create `record-parts/draft-open-unit.tsx`. Modify `draft-unit.tsx`, `add-row.tsx`, `draft-move.tsx`, `listing-record-full.tsx`.

**Interfaces — Produces:** `openUnitSentence(code: string, keeper: UnitKeeper | undefined): string` in `draft-place-copy.ts`;
`OpenUnitNote({ code, listingId, keeper, ask }: …)`: the sentence, «Mở hồ sơ», and «Hỏi đầu chủ» only when `ask` and `keeper` is somebody
else, built from `askListAgentMessage` and `openShare`, called inside the click before any await.

- [ ] **Step 1: tests:** the three sentences; no ask button for `self` or without a keeper; the share stub gets the message of
      `askListAgentMessage` and nothing is posted; `nobody is named` when the name is missing. In the record's edit state a unit of the
      catalog or a matched one shows the locked sentence once, a waiting unit does not.
- [ ] **Step 2:** FAIL. **Step 3:** implement; the sentence in the record goes under the last read line of `record-edit-unit`.
- [ ] **Step 4:** PASS, with `tests/bo-truong-theo-loai-hinh-man*`, `tests/dat-va-duong-thap-tang-man*`,
      `tests/khuon-tao-moi-ban-nhap*` PASS unchanged. **Step 5:** commit `feat: name who keeps an open unit (DT-6)`.

### Task 8: No waiting twin at the add door

**Files:** Modify `src/modules/listings/add-listing.ts`; test in the db file.

**Interfaces — Consumes:** `unitsAtPlace`, `withKeepers`. **Produces:** `AddInvalid` gets `"place-several"`; the 409 body gets
`keeper?: UnitKeeper`; its `message` stays `openListingRefusal(code)`, which signed records pin.

- [ ] **Step 1: tests.** `AC-5 · a unit made from its place`, 11 written cases as in E6 (`a waiting twin of a catalog unit`), plus: a
      unit without a tower added twice → one waiting unit; a pending unit matched to the catalog unit of that place → that catalog unit, not
      `place-several`. `AC-7 · an open unit is refused`: five cases of E16 (`a second open listing`).
- [ ] **Step 2:** FAIL. **Step 3: implement** in `withProject`, right after the project is resolved and only when `unitText` is sent: none →
      today's path; one → that unit; several → refused. Keep any lock call NT-D put first in `addListing`.
- [ ] **Step 4:** PASS; `tests/db/them-can.db.test.ts`, `them-can-tren-luoi.db.test.ts`, `du-an-cho-khop.db.test.ts` PASS unchanged.
- [ ] **Step 5:** commit `feat: add door looks the place up before making a unit (DT-6)`.

### Task 9: The word is «Căn»

**Files:** Modify `draft-copy.ts`, `add-row-copy.ts`, `draft-unit.tsx`, `draft-move.tsx`, the test files of «Bài cũ đổi».
`RECORD_COPY.unitCode` stays: the photos part uses it (OOS-6).

- [ ] **Step 1: test** `AC-8 · the word is Căn`: render the three places in each state of the table «Chỗ nào có gì», collect text,
      `placeholder`, `aria-label` and errors, also the sentences the add door writes; none matches `/mã căn/i` (`the old word is back`); the
      hint has «mã», «dự án» and «toà»; the number of renders equals the written one.
- [ ] **Step 2:** FAIL. **Step 3:** new words: `codeEmpty` «Gõ hoặc chọn căn.»; `moveHow` «Gõ mã, dự án hoặc toà rồi chọn trong danh
      sách gợi ý.»; add row «Mã, dự án, toà, hoặc dán nhiều dòng»; `notChosen` and `gone` name the list and «Chỉ vị trí». `codeEmpty` waits for
      the owner's word, because `tests/them-can-kiem.test.ts:31` pins the old sentence; the rest does not wait.
- [ ] **Step 4:** PASS. **Step 5:** commit `feat: the add places say «Căn» (DT-6)`.

### Task 10: A low-rise code without its project

**Files:** Modify `catalog/place-read.ts`, `unit-search.ts`; test in the db file. After DT-9 is merged in.

**Interfaces — Produces:** `readLowRiseUnitKeys(c, reading: LowRiseCodeReading): Promise<string[]>`, every project.

- [ ] **Step 1: tests**, second half of `AC-2 · a full code answers as before`: in two projects → both with their project names; in one → one
      unit, in `lowRise`; waiting in A and in the catalog of B → both; a company code of low-rise form → that unit in `units`, `lowRise` empty
      (`low-rise code says nothing`).
- [ ] **Step 2:** FAIL. **Step 3:** fill `lowRise` only when `readLowRiseCode` reads the text and the source is not the company's or the
      catalog's own code; read DT-9's rule for a code that needs a project again before writing. **Step 4:** PASS. **Step 5:** commit
      `feat: a low-rise code lists its projects (DT-6)`.

### Task 11: Measures, pictures, record

**Files:** Create `_acceptance/them-can-theo-vi-tri/rang/{chay.sh,bai-cu.txt,bai-cu.py}`, `tests/e2e-db/them-can-theo-vi-tri.spec.ts`,
`wiki/decisions/0095-mot-vi-tri-mot-can.md`. Modify the older e2e files of the contract's table.

- [ ] **Step 1:** `chay.sh` after `_acceptance/du-an-cho-khop/rang/chay.sh`, lane `i`, port 5591, one case per E1–E11 and E15–E19 plus `anh`;
      every pinned red sentence of `evals.yaml` is produced by a break case.
- [ ] **Step 2:** the e2e groups E2, E5, E7, E11, E17, E18, E19 at the widths written there; E5 also reaches a waiting unit without a tower.
- [ ] **Step 3:** `make typecheck` and `make lint` → 0. Ask for `s4`; then `make check`, each `chay.sh E<n>` → exit 0, `chay.sh anh` → 40
      pictures; look at each picture before saying it is right.
- [ ] **Step 4:** decision page 0095 (one comparison key of a place; the door looks it up; the three signed records whose words change),
      `make log`, contract `status: implemented`, commit. Then S4 by the feature-loop.

## Known limits to carry to the evidence gate

- A catalog unit without a tower is not reached by steps or by words; today every catalog unit has one, DT-9 changes that.
- Two people making one new place at the same moment with two different codes can still leave two waiting units; the same code cannot.
