# DT-5 Project of a Pending Unit — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A list agent picks the project of a unit the catalog lacks from the projects that exist, or creates one the whole company shares, and no company ends up with two spellings of one project.

**Architecture:** `PendingSubdivision` gets its own company table; a pending unit links to at most one of a catalog project or a company project. One search door and one write rule live in `company-config` (`project-names.ts` pure, `projects.ts` server); the add door, the record save and the assign door all call them. One field component, `ProjectField`, serves all three places.

**Tech Stack:** TypeScript, Next.js 16 route handlers, Postgres with forced RLS, zod, ReUI Autocomplete, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-19-du-an-cho-khop-design.md` · contract `_acceptance/du-an-cho-khop/contract.md` · evals `_acceptance/du-an-cho-khop/evals.yaml`

## Global Constraints

- Migration is `061_du_an_cho_khop.sql`, decision is `wiki/decisions/0091-du-an-cho-khop.md`; no other number.
- Project name: at most 120 characters, NFC, trimmed, stored character for character as typed. Key: `fold()` of `company-config/rules.ts` (accents and «đ» dropped, spaces collapsed, lower case).
- Catalog projects come before company projects everywhere; the create row is last and never highlighted by itself while a row matches.
- The catalog tables are read only. No new permission: search uses `readCatalog`, every project write uses `assignPendingUnitProject`.
- A unit on a company project is never matched by any path.
- Nothing is written before the save; a refused or failed save writes nothing at all.
- «Sàn tự tạo» never reaches the copied text or the customer page. Words come from `ontology/labels.yaml`.
- Old test lines change only as the contract table «Bài cũ đổi» says.
- `.github/workflows/` and `governance/` are not touched. Tests use `[Tên]` and made-up project names.

## Order

| Phase                 | Tasks         | May start                               |
| --------------------- | ------------- | --------------------------------------- |
| A — base              | 1, 2, 3, 4, 6 | at once after this plan is approved     |
| A2 — reading          | 5             | when DT-5a is in `main`                 |
| B — Inventory screens | 7             | when BH-5, DT-5a and DT-7 are in `main` |
| C — Settings          | 8             | when #362 and DT-7 are in `main`        |
| D — proof             | 9             | after 7 and 8                           |

Merge only after DT-5a, #362 and DT-7.

Row DT-5a (`ten-du-an-can-cho-ra-mat`, lane H, before the launch) shows the catalog project a waiting unit is assigned to on the
grid, the record, the tree, the filter and the customer copy. This row takes that reading from `main` and adds the company
project to it; it does not write a second reading rule.

## Review Focus

1. Text typed in the field but no row chosen, then saved: refused with a sentence under the field, never saved as «no project» in silence (Task 6).
2. A project chosen, then the unit code changed to a unit that has its own project: the choice is dropped and not sent (Task 7).
3. A company project whose name carries `›`, the separator of the place tree: its entry opens exactly its own units (Task 7).
4. A record saved over a newer version: 409 as today, no project created, the typed text stays (Tasks 5, 7).
5. The only matching company project has the same name as a catalog project loaded a moment ago: the save uses the catalog's (Task 2).

Known limit, unchanged by this row: a code the catalog already has in another project cannot be typed as a unit made by hand (`unit-in-catalog` today). Named in the evidence report and in the note of DT-11, not fixed here.

---

### Task 1: The company project in the model and the database

**Files:** Modify `ontology/entities/PendingSubdivision.yaml`, `ontology/entities/PendingUnit.yaml`, `ontology/relations.yaml`, `ontology/actions.yaml`, `ontology/labels.yaml`, `wiki/entities/pending-subdivision.md`, `wiki/entities/pending-unit.md`; generated files by `make gen`. Create `db/migrations/061_du_an_cho_khop.sql`, `wiki/decisions/0091-du-an-cho-khop.md`. Modify `db/tests/cach-ly.sql`, `db/scripts/cach-ly.sh`; create a break file in `db/tests/pha-thu/`. Test: `tests/db/du-an-cho-khop.db.test.ts` (created here).

**Serves:** E11, base of E3, E5, E8. **Independent:** true.

**Interfaces — produces:**

- Table `company_pending_subdivisions(id uuid pk, company_id, name, name_key, subdivision_key → catalog_nodes(slug), matched_at, created_at, retired_at)`; check `name = btrim(name)`, length 1–120, `name_key` length 1–120, `(subdivision_key is null) = (matched_at is null)`; unique `(id, company_id)`; unique index `company_pending_subdivisions_one_name` on `(company_id, name_key) where retired_at is null`.
- Column `company_pending_units.pending_subdivision_id uuid`, foreign key `(pending_subdivision_id, company_id)` → the table above; check `company_pending_units_one_project`: `pending_subdivision_id is null or (subdivision_key is null and unit_key is null)`.
- RLS enabled and forced; company policies as 010; permission policies: read `readCompanyLayer`, insert `assignPendingUnitProject`. Grants to the app role: `select, insert` only. No update grant, so `subdivision_key` stays empty.
- Labels `CompanyMadeProject` «Sàn tự tạo», `InCatalog` «Trong danh mục», `IsThisTheProject` «Có phải dự án này?».

- [ ] Step 1: isolation cases in `cach-ly.sql` (read, insert, update from the other company, insert carrying the other company's id) and db test «AC-8 · link stays in the company»: linking a unit of B to a project of A fails → message `unit of B linked to a project of A`; both links set by SQL → refused by `company_pending_units_one_project`.
- [ ] Step 2: `bash db/scripts/cach-ly.sh` and the db test → FAIL (table missing).
- [ ] Step 3: ontology through `/ontology-add`, migration through `/new-migration`, decision 0091 (own table and link, load VNRE into the catalog instead of calling it, no match path for company projects). `PendingUnit` rule `pending-unit-matches-once` gains: a unit on a company project never matches. `readCatalog` lists `GET /api/v1/catalog/projects`.
- [ ] Step 4: `make gen`, `make derived`, both commands of Step 2 → PASS; migrations applied twice, the second applies nothing. The break file that drops forced RLS turns the suite red with its case name.
- [ ] Step 5: commit `feat(company-config): give a company its own project records`.

### Task 2: One rule for names, one search door

**Files:** Create `src/modules/company-config/project-names.ts` (pure), `src/modules/company-config/projects.ts`, `src/modules/company-config/projects-http.ts`, `src/app/api/v1/catalog/projects/route.ts`. Modify `src/modules/company-config/server.ts`. Test: `tests/du-an-cho-khop.test.ts`, `tests/fixtures/du-an-cho-khop/ma-tran.json`, `tests/db/du-an-cho-khop.db.test.ts`, `tests/db/bang-quyen-api.db.test.ts` (new door × four roles).

**Serves:** E1, E5, E10, E11. **Independent:** false (Task 1).

**Interfaces — produces:**

```ts
export const PROJECT_NAME_LIMIT = 120;
export type ProjectOption =
  | { source: "catalog"; subdivisionKey: string; name: string; hint?: string }
  | { source: "company"; pendingSubdivisionId: string; name: string };
export interface ProjectSearch {
  found: ProjectOption[];
  near: ProjectOption[];
  exact: ProjectOption[];
  canCreate: boolean;
  more: boolean;
}
export function searchProjectNames(typed: string, all: readonly ProjectOption[]): ProjectSearch;

export type ProjectChoice =
  { subdivisionKey: string } | { pendingSubdivisionId: string } | { newSubdivisionName: string };
export const ProjectChoiceSchema: z.ZodType<ProjectChoice>; // three strict objects, so two keys at once are refused
export type ResolvedProject = { subdivisionKey: string } | { pendingSubdivisionId: string };
export type ProjectProblem = "project-unknown" | "project-ambiguous" | "project-name";
export function searchProjects(run: RunAs, typed: string): Promise<ProjectSearch>;
export function resolveProject(
  c: DbClient,
  choice: ProjectChoice,
): Promise<ResolvedProject | { problem: ProjectProblem; options?: ProjectOption[] }>;
```

Rules the types do not say:

- `found`: the key of the name contains the key of the typed text; an empty text finds all. At most 20, `more` says some were left out. `near`: `nearCodes` of the catalog module, on the whole name and on every run of whole words of it, typed text of at least 4 folded characters, at most 5, never a row of `found`. `exact`: same key.
- `canCreate`: text not blank, within the limit, `exact` empty.
- `searchProjects` leaves out a company project whose key a catalog project has, and one no live pending unit carries. Two catalog projects with one key each carry `hint` = their slug.
- `resolveProject` for a new name: one catalog project with that key → the catalog's; two → `project-ambiguous` with both; else `insert … on conflict do nothing`, then read by key, so an unused or just-made record is reused. A control character is `project-name`.

- [ ] Step 1: unit test «project search» over `ma-tran.json`, answers written first for every case E1 names, including `ocean pảk 1` → near `Vinhomes Ocean Park 1`; messages as E1 pins them.
- [ ] Step 2: db tests «AC-3 · one project per name» (E5: four spellings, 20 rounds of two open transactions, catalog name in another spelling → 0 company projects, emptied project not suggested and reused by name, twins refused), «AC-7 · the catalog grows» search part (E10), «AC-8» suggestion part (E11); a catalog project loaded between search and save wins.
- [ ] Step 3: run both → FAIL.
- [ ] Step 4: implement; the handler takes `?name=` (0–120 characters) and answers `ProjectSearch`.
- [ ] Step 5: run → PASS; commit `feat(company-config): search projects by name, catalog first`.

### Task 3: Giving units a project, and what matching leaves alone

**Files:** Modify `src/modules/company-config/store.ts`, `src/modules/company-config/company-layer-http.ts`. Test: `tests/db/du-an-cho-khop.db.test.ts`.

**Serves:** E9, E10, E11. **Independent:** false (Task 2).

**Interfaces — produces:**

```ts
export function assignPendingUnitProject(
  run: RunAs,
  input: { ids: readonly string[] } & ProjectChoice,
): Promise<{ assigned: number; matched: number; waiting: number } | { problem: ProjectProblem }>;
/** Sets or clears the project of live, unmatched units, then matches them when it is the catalog's. */
export function setUnitProject(
  c: DbClient,
  ids: readonly string[],
  project: ResolvedProject | null,
): Promise<{ changed: number; matched: number }>;
```

`LayerPendingUnit` gains `pendingSubdivisionId: string | null`; `subdivisionName` holds whichever name the unit carries.

- [ ] Step 1: db test «AC-6 · one project for many units» with the cases, counts and messages of E9 (450 units in turns of `ASSIGN_AT_ONCE`; both keys in one body → 400; unit of company project X whose code is in catalog project Y stays waiting through assign, «Khớp với danh mục» and the after-load match; BuyerAgent 403, 0 rows).
- [ ] Step 2: run → FAIL `unit of company project X matched into Y` or a schema refusal.
- [ ] Step 3: implement. `matchPendingIn` still counts units on company projects as waiting but does not pass them to `matchInCatalog`. The old body `{ ids, subdivisionKey }` keeps working.
- [ ] Step 4: run, plus `tests/db/danh-muc-thap-tang.db.test.ts` and `tests/db/lop-rieng.db.test.ts` unchanged → PASS; commit `feat(company-config): assign a company project to many units`.

### Task 4: Adding a unit with its project

**Files:** Modify `src/modules/listings/add-listing-body.ts`, `add-listing.ts`, `unit-search.ts`, `unit-search-types.ts`, `messages.ts`. Test: `tests/db/du-an-cho-khop.db.test.ts`.

**Serves:** E3, E11. **Independent:** false (Task 3).

**Interfaces — produces:** the two pending shapes of `AddListingBody["unit"]` take `project?: ProjectChoice`; the `upi` shape does not. `AddInvalid` gains `ProjectProblem | "project-other"`; the answer of `project-other` carries `message` from `projectOtherRefusal(code, projectName)`. A pending `FoundUnit` gains `project?: { name: string; source: "catalog" | "company" }`.

Order inside the transaction: resolve the project → for a catalog project, `resolveUnitCode(c, code, { project })`; exactly one unit makes the target that catalog unit and no pending unit → otherwise find or make the pending unit → blank keeps its project, a unit without one takes the choice by an update that still requires both links empty, another project is `project-other` → open-listing check → listing. Every refusal after the first write throws, as `OpenRace` does, so the transaction rolls back.

- [ ] Step 1: db test «AC-2 · the unit carries the project» with every case and message of E3, the 20-round race included.
- [ ] Step 2: run → FAIL. Step 3: implement. Step 4: run, plus `add-listing.test.ts`, `unit-search.test.ts`, `tests/db/them-can.db.test.ts` unchanged → PASS.
- [ ] Step 5: commit `feat(listings): add a unit together with its project`.

### Task 5: Reading the project everywhere, changing it in the record

**Files:** Modify `src/modules/listings/inventory-read.ts`, `inventory-data.ts`, `listings-http.ts`, `save-door.ts`. Test: `tests/db/du-an-cho-khop.db.test.ts`.

**Serves:** E6, E8, E11. **Independent:** false (Task 3; waits for DT-5a in `main`).

**Interfaces — produces:** the `record` change takes `project?: ProjectChoice | null`, where `null` clears it, and counts as one of the parts the body needs. `InventoryUnitRead` gains `subdivisionSource?: "company"` and `waiting?: true` (pending and unmatched), which the screens read.

- Project shown, in this order: matched catalog unit's → catalog project the unit carries → company project → none. Names are read by key and id in two small queries after `READ_LISTINGS`, which only gains the two plain columns, so the 5,000-row bound holds.
- A change with `project` asks the door for `updateListing` and for `assignPendingUnitProject`; either refusal is 403. A catalog or matched unit is `invalid`, rule `project-locked`. A choice that matches a catalog unit with another open listing is `unit-open`; it and any later refusal throw, so nothing is written.

- Last task of phase A. DT-7 (branch `claude/bo-truong-theo-loai-hinh`) also changes `inventory-data.ts`: read its part first, keep this one small and in its own block.

- [ ] Step 0: merge `main` with DT-5a and extend its reading of the catalog project; its tests stay as they are.
- [ ] Step 1: db tests «AC-5 · the unit changes, once» with the cases and messages of E8, plus: `null` clears both links; a stale `version` → 409 and no project made. «AC-4 · read order»: the five units of E6 read through `readInventory`.
- [ ] Step 2: run → FAIL. Step 3: implement.
- [ ] Step 4: run, plus `tests/db/bang-hang-that.db.test.ts` unchanged → PASS; commit `feat(listings): show and change the project of a pending unit`.

### Task 6: The project field

**Files:** Create `src/modules/company-config/ui/project-field.tsx`, `project-suggest.ts`. Modify `src/modules/company-config/ui/index.ts`, `copy.ts`. Test: `tests/du-an-cho-khop-o.test.tsx`.

**Serves:** E4. **Independent:** false (Task 2). New files only, so it does not wait for BH-5.

**Interfaces — produces:**

```ts
export type ProjectPick =
  | { kind: "catalog"; subdivisionKey: string; name: string }
  | { kind: "company"; pendingSubdivisionId: string; name: string }
  | { kind: "new"; name: string };
export interface ProjectDraft {
  typed: string;
  pick: ProjectPick | null;
  exact: ProjectOption[];
}
export function ProjectField(p: {
  id: string;
  draft: ProjectDraft;
  onChange(d: ProjectDraft): void;
  invalid?: boolean;
  disabled?: boolean;
}): ReactNode; // the input and its list; the caller draws label and error
export function projectToSend(
  d: ProjectDraft,
): { ok: true; choice?: ProjectChoice } | { ok: false; message: string };
```

`projectToSend`: blank → no choice; a pick → its choice; typed text with exactly one `exact` → that project; anything else → «Chọn một dòng trong danh sách, hoặc để trống ô này».

- [ ] Step 1: jsdom test «ask before creating» with the cases and messages of E4 that need no dialog, the same Autocomplete parts as `UnitCodeField`, one line per row («Tên · Trong danh mục»), keyboard only, a late answer of an older search ignored, a failed search says so and a blank field still saves, and the four answers of `projectToSend`.
- [ ] Step 2: run → FAIL. Step 3: implement, `/inventory-ui` and `reui` rules first. Step 4: run → PASS.
- [ ] Step 5: commit `feat(company-config): add the pick-or-create project field`.

### Task 7: Inventory screens (after BH-5, DT-5a and DT-7)

**Files:** Modify in `src/modules/listings/ui/`: `record-parts/draft-unit.tsx`, `draft-rules.ts`, `draft-state.ts`, `draft-submit.ts`, `listing-record.tsx`, `listing-record-full.tsx`, `inventory-rows.ts`; `geo-tree.ts` only for the separator case below; `design/behaviors.md` T4 and `design/patterns/ho-so-can.md` (the project line only). Test: `tests/du-an-cho-khop-man.test.tsx`, `geo-tree` test (added lines only).

**Serves:** E2, E4, E6, E7, E14. **Independent:** false (Tasks 4, 5, 6).

- [ ] Step 1: merge `main`, re-read the files BH-5, DT-5a and DT-7 changed; keep what DT-5a already did in the tree.
- [ ] Step 2: tests: the draft sends the choice and keeps the text after a 500; an existing pending unit with a project shows it as read text; changing the code to a catalog unit drops the choice; the record opens the field only for a `waiting` unit and a role with both permissions; «Sàn tự tạo» under the name in view. Tree (DT-5a already counts a unit without a tower under its project): a company project has its entry and its count (`tree has no project «<tên>»`); a project named `A › B` opens exactly its own units.
- [ ] Step 3: run → FAIL. Step 4: implement; if the `›` case is red on `main`, escape the separator inside names and change nothing else in `geo-tree.ts`.
- [ ] Step 5: run → PASS; commit `feat(listings): pick the project when adding and editing a unit`.

### Task 8: Settings (after #362 and DT-7)

**Files:** Modify `src/modules/company-config/ui/assign-project.tsx`, `ui/layer-screen.tsx`, `index.ts`. Test: `ui/layer-screen.test.tsx` (lines of the contract table only), `tests/du-an-cho-khop-man.test.tsx`.

**Serves:** E4, E9, E12. **Independent:** false (Tasks 3, 6).

- [ ] Step 1: tests: the dialog holds `ProjectField`; the sentence «Máy khớp ngay…» shows only for a catalog pick; a press over 200 units sends the same choice every turn; the column «Dự án» shows a company project.
- [ ] Step 2: run → FAIL. Step 3: implement. Step 4: run → PASS.
- [ ] Step 5: commit `feat(company-config): assign any project in Settings`.

### Task 9: Browser proof

**Files:** Create `tests/e2e-db/du-an-cho-khop.spec.ts`, `_acceptance/du-an-cho-khop/rang/chay.sh` (E1–E12 and `anh`, one database run at a time, as `bang-hang-ma-can-tron/rang/chay.sh`), a check that old test lines changed only inside the contract table. Modify `tests/e2e-db/thap-tang.spec.ts:245-249`, the wiki log (`make log`).

**Serves:** E2, E6, E7, E9, E10 (source scan), E12, E13, E15. **Independent:** false (Tasks 7, 8).

- [ ] Step 1: write the specs with the expected text and messages of E2, E6, E7, E9, E12; the scan of E10 fails with `second project name rule at <file>:<line>`.
- [ ] Step 2: show each red direction the evals pin, on a scratch copy; keep the output in `evidence/`.
- [ ] Step 3: `chay.sh E1` … `E12` → exit 0; `chay.sh anh`, then open every picture at 360 and 1440, light and dark.
- [ ] Step 4: `make check` → green; commit `test(e2e): pick or create a project end to end`; contract to `implemented`.

## Self-review

- Coverage: AC-1 → 2, 4, 6, 7 · AC-2 → 4, 6, 7 · AC-3 → 1, 2 · AC-4 → 5, 7, 8 · AC-5 → 5, 7 · AC-6 → 3, 8 · AC-7 → 2, 9 · AC-8 → 1–5 · AC-9 → 3, 4, 7–9. Every eval E1–E15 is served by a task.
- `ProjectChoice` is the one wire shape of Tasks 3, 4, 5 and 6; `ProjectPick` stays in the browser.
