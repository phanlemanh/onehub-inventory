# Thấp tầng trong danh mục và Bảng hàng (NT-G) — kế hoạch thi công

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Load low-rise projects into the shared catalog from a public file, read `<ROW>-<NUMBER>` codes only inside a
known project, add the «Phân khu» column to the inventory grid, and let a company's pending units carry a project so they
match the catalog by themselves at three moments.

**Architecture:** One pure reader turns a catalog file into the `SampleCatalog` shape `load-sql.ts` already writes; one
function holds the rule `low-rise-type-sub-type`. `resolveUnitCode` gains an optional project and is the only place the
in-project rule lives. `matchPendingUnits` becomes the one matching function, called by the button, by «Gán dự án», by
the import lookup and by the pass after a catalog load. Every company write goes through `withCompany`.

**Tech Stack:** TypeScript, Next.js 16, React 19, Postgres (migration 046), Vitest (jsdom, and the Postgres lane `ntg`,
port 5640, on the Mac mini), Playwright (`playwright.db.config.ts`, sizes 360, 414, 1024, 1440).

**Spec:** `_acceptance/thap-tang-danh-muc-bang-hang/design.md`; contract `…/contract.md` (approved 2026-12-14, 9 AC);
evals `…/evals.yaml` (E1–E12); commands `…/rang/chay.sh`.

## Global Constraints

- Migration number **046** (`db/migrations/046_can_cho_khop_du_an.sql`); the row merges after #316 (18b, 044/045), and
  after #306 and #315. Before the merge: merge `main` in, `make gen` for `src/generated/**`, only add entries to
  `ontology/labels.yaml` and `glossary.md`.
- Area: `src/modules/{catalog,listings,company-config}/**`, `src/app/(app)/inventory/**`,
  `src/app/(app)/settings/company-layer/**`, `src/app/api/v1/company-layer/**`, `ontology/**`, `src/generated/**`,
  `db/{migrations,scripts,danh-muc}/**`, `mk/**`, `design/screens/{inventory,company-layer}.yaml`, `tests/**`, `wiki/**`.
  `tools/deploy/len-ban.mjs`, `tools/deploy/deploy.test.ts` and `db/tests/cach-ly.sql` opened by the batch supervisor
  (14/12). `db/tests/cach-ly.sql` is also edited by #315 and #316: Task 11 writes it only after #316 is on `main` and
  `main` is merged into this branch. `src/modules/imports/**` is not touched (PR #310). A new decision on the migration
  number is asked of the supervisor before it is set.
- Low-rise sub-type rule, verbatim from `ontology/entities/Unit.yaml:42-50`: `Attached`, `Shophouse` → `Townhouse`;
  `SemiDetached`, `Quad`, `Detached` → `Single Family Residence`. Low-rise columns (033): `low_rise_type` ∈ {Attached,
  SemiDetached, Quad, Shophouse, Detached}; `finish_level` ∈ {Shell, ExteriorFinished, BasicFinished, Finished};
  `lot_position` ∈ {Corner, Interior, EndUnit}; `stories` ≥ 1.
- Original code alias of a low-rise unit: `<project slug>/<ROW>-<NUMBER>`, kind `ma_goc`, in `catalog_aliases`.
- A low-rise unit (catalog unit with `floor` null) is found only inside a known project. A pending unit without a project
  never matches, by any path. A match needs exactly one unit; the catalog is never written by a company.
- `make nap-danh-muc` reads only `db/danh-muc/`; the MAU low-rise sample lives at
  `tests/fixtures/danh-muc/mau-thap-tang.json` and is loaded only by the dev and test sample loaders.
- «Gán dự án» has the roles of `matchPendingUnits` (ListAgent, TeamLead, CompanyAdmin); BuyerAgent only sees.
- Words on screen come from `label()` or the module's `ui/copy.ts`; no real personal data (`[Tên]`, `0900 000 0xx`).
- Every new measure ships with its red side on the same fixture and a pinned message (MEASURE-BIRTH-CLAUSE). «Before the
  change» = merge base `fbc8067dc`, exported OUTSIDE the repository: `git archive fbc8067dc | tar -x -C "$TRUOC"`,
  `TRUOC=/private/tmp/claude-501/s/929622556373/scratchpad/truoc-sua`, `node_modules` symlinked, the new test and fixture
  files copied in. Red logs go to `_acceptance/thap-tang-danh-muc-bang-hang/evidence/do-truoc-khi-sua.txt`.
- Database and browser runs go to the Mac mini (`ssh mini`, `PATH=/opt/homebrew/bin:/usr/local/bin:$PATH`,
  `DB_LANE=ntg DB_PORT=5640`, empty `DATABASE_URL=`), one heavy job at a time, the batch supervisor told before each.
  The mini never pushes; commits are made on the Studio.

## Review Focus

1. A company with no CompanyAdmin member, or a pending row whose project the catalog has since dropped → the pass after a
   catalog load skips that company or row with one line and goes on; it never stops the deploy. Test in Task 6.
2. An import preview run by a BuyerAgent (no `matchPendingUnits` permission) on a code of a pending unit that has a
   project → the lookup tries the match, the row-level policy lets 0 rows change, no error, the preview still shows the
   unit as pending. Test in Task 5.
3. A second catalog load with a file that changed a unit's attributes (type, stories) → nothing is overwritten and the
   command prints «đã có, giữ nguyên: N». Test in Task 4.
4. «Gán dự án» on ids that are already matched, retired or another company's → 0 rows change for those ids; a matched
   row is never re-pointed (rule `pending-unit-matches-once`). Test in Task 5.
5. A two-part code whose row name equals an apartment tower name in another project (`S1-05` beside tower `S1`) → read
   only as low-rise inside the known project, never as an apartment unit; old apartment codes keep their result. Test in
   Task 3.

---

### Task 1: Ontology and generated types (E9)

serves E9 · depends on: nothing · independent: false (every later task uses the types)

**Files:** Modify `ontology/entities/PendingUnit.yaml`, `ontology/entities/Listing.yaml`, `ontology/actions.yaml`,
`ontology/glossary/` (only if `/ontology-add` asks), `wiki/entities/pending-unit.md`, `wiki/entities/building.md`;
regenerate `src/generated/**`.

**Interfaces — Produces:** `PendingUnit.subdivisionKey?: string`; `Listing.complexName?: string`; action
`assignPendingUnitProject` (entity PendingUnit, kind command, scope `{ ListAgent: company, TeamLead: company,
CompanyAdmin: company }`, door `POST /api/v1/company-layer/pending-units/assign`).

- [ ] Step 1: Red side: run `chay.sh E9` on the branch before the edit with a temporary assertion file check
      (`grep -q subdivisionKey ontology/entities/PendingUnit.yaml`) → fails; log the line to `do-truoc-khi-sua.txt`.
- [ ] Step 2: Through `/ontology-add`: `subdivisionKey: { type: string, ref: Subdivision, required: false, display: text }`
      on PendingUnit; `complexName: { type: string, display: text, reso: ComplexName }` on Listing; rule
      `pending-unit-matches-once` gains «a low-rise code matches only inside the pending unit's project; a pending unit
      without a project never matches»; action entry after `matchPendingUnits` (`actions.yaml:286`).
- [ ] Step 3: `make gen && make ontology` green; `chay.sh E9` green. Commit `feat(ontology): pending unit project, listing complex name`.

### Task 2: Catalog file reader and the low-rise rule (E1)

serves E1 · depends on: Task 1 · independent: true (with Tasks 3 and 7)

**Files:** Create `src/modules/catalog/low-rise.ts`, `src/modules/catalog/catalog-file.ts`; modify
`src/modules/catalog/load-sql.ts:41-44`, `src/modules/catalog/index.ts`; create `tests/danh-muc-thap-tang.test.ts`,
`tests/fixtures/danh-muc/{dung-hai-phan-khu,loai-la,trung-ma,day-khong-du-an,co-tang,cot-la}.json`.

**Interfaces — Produces:**

- `lowRiseSubType(t: LowRiseType): "Townhouse" | "Single Family Residence"` (`low-rise.ts`, the only place of the rule).
- `readCatalogFile(json: unknown, source: string): CatalogFileRead` where
  `CatalogFileRead = { ok: true; catalog: SampleCatalog; units: number } | { ok: false; errors: { at: string; reason: CatalogFileReason }[] }`
  and `CatalogFileReason = "unknown low-rise type" | "duplicate unit" | "building without project" |
"low-rise unit has a floor" | "column not allowed"`; `at` names the unit or key path (`units[7]`).
- File shape: `{ project: { slug, name }, complexes?: [{ slug, name }], rows: [{ code, complex?, units: [{ number, type,
stories?, finish?, lot?, area? }] }] }`; any other key, anywhere → `column not allowed`.

- [ ] Step 1: Write `tests/danh-muc-thap-tang.test.ts`, six cases from E1 with their exact reasons, plus the control (the
      good file is not refused) and: building key `<project>-<row>` lower case, `floor`/`stack` absent, `unitNumber` =
      number, `propertySubType` from `lowRiseSubType`, alias value `<project>/<ROW>-<NUMBER>`.
- [ ] Step 2: Run on `$TRUOC` → fails with `no catalog file reader` (the test's import guard prints it); log it.
- [ ] Step 3: Implement the two files; `load-sql.ts` adds `stories, finish_level, lot_position, low_rise_type` to the
      `catalog_units` insert (values from `Unit`, null for apartments).
- [ ] Step 4: `chay.sh E1` green; `npx vitest run src/modules/catalog` green (apartment cases unchanged). Commit.

### Task 3: Row-number codes and the project-scoped lookup (E2)

serves E2 · depends on: Task 1 · independent: true (with Tasks 2 and 7)

**Files:** Modify `src/modules/catalog/unit-code.ts`, `src/modules/catalog/resolve.ts`; add cases (only add) to
`unit-code.test.ts`, `resolve.test.ts`; create `tests/ma-can-thap-tang.test.ts`.

**Interfaces — Produces:**

- `readLowRiseCode(code: string | null | undefined): { row: string; number: string } | null` — upper case, spaces
  around `-` removed, `^[A-Z]{1,3}\d{0,3}[A-Z]?-\d{1,3}[A-Z]?$`. `readUnitCode` is unchanged.
- `resolveUnitCode(c: Queryable, code: string, opts?: { project?: string }): Promise<UnitResolution>`; new result
  `{ source: null; unitKeys: []; reason: "needs project" }` when the code reads as low-rise and no project is given.
  With a project: company alias, then `ma_goc` equal to `<project>/<CODE>`, then `catalog_units` where
  `subdivision_key = project and floor is null and upper(building_name) = row and unit_number = number`. Without a
  project the `split_part` branch skips units whose `floor` is null.

- [ ] Step 1: Write E2's cases (two projects with `LK05-12`, `DL02-07` in one, spelling variants, apartment codes) and
      Review Focus 5 (`S1-05` beside tower `S1`) with the same `fake()` as `resolve.test.ts`.
- [ ] Step 2: On `$TRUOC` → `low-rise code refused`; log.
- [ ] Step 3: Implement; `git diff --stat` of the two old test files shows only added lines.
- [ ] Step 4: `chay.sh E2` green. Commit.

### Task 4: Load command and the MAU low-rise sample (E3, E4) — database run on the mini

serves E3, E4 · depends on: Task 2 · independent: false

**Files:** Create `db/scripts/nap-danh-muc.ts`, `db/danh-muc/.gitkeep`, `tests/fixtures/danh-muc/mau-thap-tang.json`,
`tests/fixtures/danh-muc/can-ho-truoc.json` (the apartment sample read at `fbc8067dc`: code, tower, floor, stack, area);
modify `mk/db.mk` (target `nap-danh-muc`), `tests/db/can-mau.ts` (new `seedLowRiseSample(owner)`, called by
`loadDevSample` and `db/scripts/nap-mau.ts`, not by `seedSampleInventory`); create `tests/db/danh-muc-thap-tang.db.test.ts`
(cases «nap danh muc», «mau»).

**Interfaces — Produces:** `loadCatalogDir(owner: Queryable, dir: string): Promise<{ loaded: number; kept: number }>`
— reads every `*.json` of `dir`, refuses all before any query when one file is refused (exit 1, every `at` and reason
printed), then one transaction; `kept` counts units already there with other values (Review Focus 3). CLI:
`npx tsx db/scripts/nap-danh-muc.ts [dir]`, default `db/danh-muc`.

- [ ] Step 1: Write the DB cases as E3 and E4 say, plus Review Focus 3. The sample: `[MAU] Khu thấp tầng`, two
      complexes, four rows, all five types.
- [ ] Step 2: On `$TRUOC` → `low-rise columns empty` and `no low-rise sample`; log.
- [ ] Step 3: Implement. Tell the supervisor, then on the mini: `make db-up DB_LANE=ntg DB_PORT=5640`, `chay.sh E3`,
      `chay.sh E4` green; `make db-down`.
- [ ] Step 4: `make test` green on the Studio. Commit.

### Task 5: Pending units carry a project and match by themselves (E6, E7 a, b, d, E8) — database run on the mini

serves E6, E7, E8 · depends on: Tasks 1, 3 · independent: false

**Files:** Create `db/migrations/046_can_cho_khop_du_an.sql` (Vietnamese header, through `/new-migration`): column
`subdivision_key text` with a foreign key to the project node (`catalog_nodes (slug, node_type)` as in 007:20), and the
`app.permissions` rows of `assignPendingUnitProject` for the three roles. The update policy is NOT changed: it already
admits `matchPendingUnits`, which the same three roles hold. Modify `src/modules/company-config/store.ts`,
`company-layer-http.ts`, `server.ts`; create `src/app/api/v1/company-layer/pending-units/assign/route.ts`; add to
`src/modules/catalog/read-units.ts` + `server.ts`: `readCatalogProjects(c: QueryClient): Promise<{ slug: string; name: string }[]>`.

**Interfaces — Produces:**

- `matchPendingUnits(run: RunAs, only?: { ids?: readonly string[]; codes?: readonly string[] }): Promise<{ matched: number; waiting: number }>`
  — rows with a project resolve with `{ project }`, rows without one resolve without it (so a low-rise code never
  matches); exactly one key → update.
- `assignPendingUnitProject(run: RunAs, input: { ids: readonly string[]; subdivisionKey: string }): Promise<{ assigned: number; matched: number; waiting: number }>`
  — sets the project on live, unmatched rows of those ids, then `matchPendingUnits(run, { ids })`.
- `lookupManyInCompany` calls `matchPendingUnits(run, { codes })` before its pending query.
- `LayerPendingUnit` gains `subdivisionKey: string | null`, `subdivisionName: string | null`; `CompanyLayer` gains
  `projects: { slug: string; name: string }[]`.
- HTTP: `POST /api/v1/company-layer/pending-units/assign`, body `{ ids: string[] (1–200 uuids), subdivisionKey: string }`
  → 200 `{ assigned, matched, waiting }`; 403 for BuyerAgent; 422 for an unknown project.

- [ ] Step 1: DB cases «gan du an» (E6), «tu khop» parts (a), (b), (d), (e) (E7), Review Focus 2 and 4. The isolation
      case of the new column is Task 11 (in `db/tests/cach-ly.sql`, after #316).
- [ ] Step 2: On `$TRUOC` → `no assign-project route`, `low-rise pending not matched`; log.
- [ ] Step 3: Implement; unit tests of the handler next to `company-layer-http.test.ts` (403, 422, body bounds).
- [ ] Step 4: Tell the supervisor; on the mini: `chay.sh E6`, `chay.sh E7` green.
- [ ] Step 5: `make test` green. Commit.

### Task 6: Match after a catalog load, and the deploy step (E7 c, Hỏi-7)

serves E7 · depends on: Tasks 4, 5 · independent: false

**Files:** Modify `db/scripts/nap-danh-muc.ts`; add the case «tu khop» part (c) and Review Focus 1 to
`tests/db/danh-muc-thap-tang.db.test.ts`; modify `tools/deploy/len-ban.mjs` and `tools/deploy/deploy.test.ts` (area
opened 14/12; the deploy path to staging and production, T3).

**Interfaces — Produces:** `matchAfterCatalogLoad(app: DbPool, owner: Queryable): Promise<{ companies: number; matched: number; skipped: string[] }>`
— for each company with live unmatched pending rows that have a project, runs `matchPendingUnits` inside
`withCompany`, as that company's earliest CompanyAdmin member (the row-level policy needs a person with the permission;
the owner role writing across companies would break SP-1). No CompanyAdmin → company skipped, named in `skipped`.

- [ ] Step 1: Write part (c) and Review Focus 1; on `$TRUOC` → `low-rise pending not matched`; log.
- [ ] Step 2: Implement; `nap-danh-muc.ts` runs the pass after the load transaction commits.
- [ ] Step 3: Tell the supervisor; on the mini `chay.sh E7` green.
- [ ] Step 4: `len-ban.mjs` gets step `danh-muc` right after `migration` in both the staging and production lists. It
      loads `db/danh-muc/` with the owner connection the `migration` step uses, then runs `matchAfterCatalogLoad`
      through the API role. A refused file or a failed load stops the deploy before `dung`; a company skipped by the
      pass does not stop it (one line in the deploy log). Cases in `deploy.test.ts`: the order of the step in both
      lists; a refused file stops the deploy; the step run twice on the same catalog adds no row and matches nothing
      twice (the second run reports 0 loaded, 0 matched). The PR description states what the step does, the roles
      it runs under, and that a load error stops the deploy while a skipped company does not.
- [ ] Step 5: `make test` green. Commit.

### Task 7: The «Phân khu» column of the inventory grid (E5)

serves E5 · depends on: Task 1 · independent: true (with Tasks 2 and 3)

**Files:** Modify `src/modules/listings/ui/inventory-rows.ts:54,75-84` (`"Listing.complexName"` right after
`"Listing.subdivisionName"`, row value from the listing or its borrowed catalog unit), the inventory page under
`src/app/(app)/inventory/**` (header `label("Complex")`), `src/modules/listings/inventory-read.ts` (complex name of
direct catalog units, beside the borrowed one at :188), `design/screens/inventory.yaml` if its column list names columns;
create `tests/bang-hang-phan-khu.test.tsx`.

- [ ] Step 1: Write E5's cases (12 low-rise rows, two complexes, four rows, 3 apartments; filter cells; URL
      `filter=Listing.complexName:…`; 360 px drawer and chip; geo-tree three levels).
- [ ] Step 2: On `$TRUOC` → `no complex column`; log.
- [ ] Step 3: Implement. The filter address and the phone drawer read the column list; no change there unless the test
      shows one.
- [ ] Step 4: `chay.sh E5` green; `npx vitest run src/modules/listings` green. Commit.

### Task 8: «Gán dự án» on the company layer screen

serves E10, E12 · depends on: Task 5 · independent: false

**Files:** Modify `src/modules/company-config/ui/layer-screen.tsx:120-131,334-338`, `src/modules/company-config/ui/copy.ts`
(`C.col.project`, `C.assign`, `C.assigned(matched, waiting)` = «Đã khớp N căn, còn chờ M», `C.assignFailed`),
`design/screens/company-layer.yaml` (states `chon-nhieu`, `vua-khop`); create the button file
`src/modules/company-config/ui/assign-project.tsx` beside `MatchButton`; add the two state rows to the design's state
table.

- [ ] Step 1: jsdom test next to the screen's test: column «Dự án»; with rows selected the bar shows the count and
      «Gán dự án»; the picker lists only `projects`; on 200 the matched rows leave and the line shows; on error the rows
      stay selected and the button works again; a BuyerAgent sees the column and no checkbox, no button.
- [ ] Step 2: Implement with `PermittedAction action="assignPendingUnitProject"` and the grid's own selection.
- [ ] Step 3: `npx vitest run src/modules/company-config` green; `so-man --kiem` green. Commit.

### Task 9: Browser case and pictures (E10, E11, E12) — browser run on the mini

serves E10, E11, E12 · depends on: Tasks 6, 7, 8

**Files:** Create `tests/e2e-db/thap-tang.spec.ts` (pictures only when `THAP_TANG_ANH=1`).

- [ ] Step 1: Write E10's case at the four sizes (sign-in as ListAgent, assign two pending units, grid filters,
      reload; BuyerAgent sees no checkbox and no button — pinned `buyer agent can assign`; axe light and dark).
- [ ] Step 2: Tell the supervisor; on the mini: `chay.sh E10` green; red on `$TRUOC` → fails at «Gán dự án»
      (`assign project missing`), logged to `evidence/e2e-do-truoc-khi-sua.txt`; then `chay.sh anh` once.
- [ ] Step 3: Read the five pictures E11 and E12 name before S4; fix any mismatch. Commit.

### Task 10: Close the loop

depends on: Tasks 1–9 (Task 11 may land after it)

- [ ] Step 1: Screen proof `chung-minh-man.md`: `### Ảnh cạnh màn mẫu`, `### Mặt so`, `### Khối`, `### Vùng`;
      `python3 tools/proof_gate/check.py --root .` passes with the record `implemented`.
- [ ] Step 2: Wiki: `wiki/entities/pending-unit.md`, `building.md`; `make log m="NT-G low-rise catalog, complex filter, pending auto-match"`.
- [ ] Step 3: `make check` green; contract `status: implemented`; commit; push the branch (draft PR per the repo).
- [ ] Step 4: S4 only through the batch's `s4` turn (`dieu-phoi.mjs ghi-danh`), told to the supervisor, and only
      after Task 11.

### Task 11: Isolation case in the isolation suite (E8) — after #316 is on `main`

serves E8 · depends on: Task 5, and #316 merged into `main` · independent: false

**Files:** Modify `db/tests/cach-ly.sql` (only add).

- [ ] Step 1: Merge `main` into the branch; `make gen` for `src/generated/**`; resolve conflicts on this branch's side.
- [ ] Step 2: Add a numbered case: `company_pending_units.subdivision_key` of company A is neither read nor written by
      company B through the API role; red side on the same rows: the same read as the owner sees A's value, pinned
      `column readable across companies`.
- [ ] Step 3: Tell the supervisor; on the mini `chay.sh E8` green (every old case unchanged: `git diff` of
      `db/tests/cach-ly.sql` adds lines only). Commit.
