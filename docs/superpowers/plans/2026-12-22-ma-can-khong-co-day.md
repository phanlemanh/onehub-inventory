# Units without a row (DT-9) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** a low-rise unit whose project has no rows gets into the shared catalog, is found by its full code inside its project, and reads on every screen as a low-rise unit does.

**Architecture:** the catalog says whether a unit has a row: `building_key` and `building_name` may be empty together, and two new foreign keys hold the unit to its project and complex. No code pattern is added; the lookup compares whole codes inside a project. Screens take the complex, else the project, where they took the building.

**Tech Stack:** TypeScript on Node.js 24, Next.js 16, React 19, Postgres with row level security, Vitest, Playwright.

**Spec:** `_acceptance/ma-can-khong-co-day/design.md`, `contract.md` (AC-1 to AC-10), `evals.yaml` (E1 to E15). Read all three first.

## Global Constraints

- No code before the owner approves this plan and `phanlemanh/onehub-inventory#402` is in main; merge main first.
- Migration number `068`, decision page `0088`. A committed migration is never edited.
- Project, complex and row are planning levels, written when they exist. This row covers homes inside a project only; homes outside one are a row of their own (owner, 22/12). New code never fails on a unit whose project is unknown, and decision page `0088` says both.
- `UNIT_CODE_FORMS` and `LOW_RISE_CODE` do not change. The UPI formula does not change.
- Old tests may only gain lines: no old expectation is changed or removed (E2, E12).
- `src/modules/imports/store.ts` and `project-sources.ts` are not touched. No role, grant or row rule changes.
- After NT-D is in main only (Task 7): `listings/inventory-read.ts`, `company-config/store.ts`. `src/generated/**` comes from `make gen` and is made again after that merge.
- `candidate/data-region.tsx` waits for `tra-tieu-diem-khi-dong-o` in main.
- Before the first edit of `src/modules/catalog/**` or `src/modules/listings/**`, send the file list to the supervisor.
- Test files end in `.test.ts`, also those that render (use `createElement`): the `paths` of E7, E8 and E13 follow that name.
- Three files come on top of design section 8, all in the region already declared: `listings/inventory-data.ts`, `comparables.ts`, `comparables-read.ts`. NT-D also edits `inventory-data.ts` and goes in first: keep the edit there to the one type, and keep both sides when main is merged.
- Labels come from `ontology/labels.yaml`. Sample data carries `[MAU]`; codes look like `MauThoiDai-LK-9M-101`.
- Every red direction in `evals.yaml` is run and its pinned message seen before the task's commit.
- Heavy commands (`make check`, `make test`, browser, grading) need the batch lock.

## Review Focus

1. A company has its own code for an apartment, and that code is also a rowless unit's original code: the company's code still wins without a project. (Task 3)
2. A complex shares its name with a building of the same project: two groups and two places, never merged. (Tasks 5, 6)
3. A person typed text into the «Phân khu» filter, then opens a place: the typed text stays as today and does not light a place by itself. (Task 5)
4. The «Toà» column, or the one after it, is hidden while grouped: the group's name still shows. (Task 6)
5. Two catalog files in one load, the second refused by the database step: nothing of the first stays. (Task 2)

---

### Task 1: Ontology, table and types

**Files:** modify `ontology/entities/Unit.yaml`, `src/generated/**` (by `make gen`), `src/modules/catalog/read-units.ts`, `sample.ts`, `src/modules/listings/field-set.ts`, `inventory-data.ts`; create `db/migrations/068_can_khong_co_day.sql`, `wiki/decisions/0088-can-khong-co-day.md`; modify `wiki/entities/unit.md`. Test: `tests/db/ma-can-khong-co-day.db.test.ts`, `tests/ma-can-khong-co-day.test.ts`.
**Serves:** E4, E8 (guess), E11. **independent:** false.

**Interfaces — Produces:** `Unit.buildingKey?: string`, `Unit.buildingName?: string`; `CatalogUnitRead.buildingName?: string` and `UnitAround.buildingName?: string`, absent (never `""` or `null`) for a unit without a row; `InventoryUnitRead.buildingName?: string`, so `inventory-read.ts` compiles unedited. Constraints `catalog_units_project_fk`, `catalog_units_complex_of_project`, `catalog_units_building_pair`, `catalog_units_apartment_has_building`, `catalog_units_stack_needs_building`.

- [ ] Write the database cases «rang buoc»: five direct writes refused, each by its constraint name above; one right rowless unit accepted; an md5 over every column of `catalog_units` taken right before 068 (whatever migrations then stand) equals the one after it. Write «do sql»: no query under `src` has an inner `join catalog_buildings`; a planted one is caught.
- [ ] Write the unit case «doan loai hinh»: `guessAround` over a project with one unit without `buildingName` returns the project's shared subtype, and a waiting unit with a building never matches the unit without one.
- [ ] Run both; expect red: null value in column `building_key`, and `subtype guess fails on a unit without a building`.
- [ ] Write the migration (Vietnamese comments, as 007): drop two `not null`; three checks; foreign key `(subdivision_key, <generated 'project'>)` to `catalog_nodes(slug, node_type)`; foreign key `(complex_key, subdivision_key)` to `catalog_nodes(slug, subdivision_slug)`. An apartment is `property_sub_type = 'Condominium'`.
- [ ] Ontology: both properties lose `required`; add rule `unit-without-row` with the text of design section 7; `make gen`; fix every type error by treating absence, never with `!` or `""`.
- [ ] Run the cases, `make typecheck`, `make ontology`. Commit `feat(catalog): let a low-rise unit stand without a row`.

### Task 2: Catalog file and load

**Files:** modify `src/modules/catalog/catalog-file.ts`, `load-sql.ts`, `db/scripts/nap-danh-muc.ts`; create `tests/fixtures/danh-muc/khong-co-day*.json` (one right file, one file per refusal). Test: the two test files of Task 1.
**Serves:** E1, E3. **independent:** false.

**Interfaces**

- Consumes: optional `buildingKey`, `buildingName` (Task 1).
- Produces: root key `units: {code, number, complex?, type, stories?, finish?, lot?, area?}[]`; new `CatalogFileReason` values `"number is not the end of the code"`, `"bad unit code"`; `CatalogWrite` gains `differentRow: string[]` (original codes); `class UnitOfAnotherProject extends Error { upi; inCatalog; inFile }`.

- [ ] Write «tep dung» and «tep sai» (E1): the right file gives the answer list written by hand; `complexes` and `rows` empty is allowed; each bad file gives exactly one `{at, reason}`: number not the end of the code, same code in two cases, code equal to a unit under `rows`, unknown complex, `/` in the code, unknown column. A file without `units` reads equal to its result today.
- [ ] Write «nap» (E3): building count equal before and after; units equal to the answer by SQL; original code `<project>/<code>` keeps its letters; second load, and a load that differs only in case, add 0 rows; a stored unit whose row differs stays and is named in `differentRow`; a UPI of another project throws `UnitOfAnotherProject` with both projects.
- [ ] Review Focus 5: two files in one load, the second throwing `UnitOfAnotherProject`; the catalog's md5 is unchanged.
- [ ] Run; expect red on the unknown root key `units`.
- [ ] Implement. `number` must equal the end of `code` after a `-` or `.`, or the whole code. The UPI stays `<project>-<code>` lower case. `knownKeys` also reads `subdivision_key`, `building_key`; the original-code lookup on reload ignores case. The command prints the codes in `differentRow` and exits as it does today for kept units.
- [ ] Run E1 and E3 with their six red directions. Commit `feat(catalog): load units without a row from a catalog file`.

### Task 3: Lookup

**Files:** modify `src/modules/catalog/resolve.ts`, and `unit-code.ts` for one pure helper. Test: the same two files; `src/modules/catalog/resolve.test.ts` gains cases only.
**Serves:** E2, E5. **independent:** false.

**Interfaces — Produces:** `tidyCode(code: string): string` in `unit-code.ts` (trim, long dashes to `-`, no spaces around `-`, upper case); `resolveUnitCode` keeps its signature and its result type.

- [ ] Write the E5 matrix as twelve rows with one expected result each: {apartment only, rowless only, both} by {no project, the apartment's project, the rowless unit's project, a project the company made}. Add the typing variants, an unknown code, and `LK-101` and `LK9M-101` with and without a row.
- [ ] Review Focus 1: an active company code on the apartment, no project, answers `source: "company"`.
- [ ] Run; expect red: `apartment-like code matched another project`.
- [ ] Implement. With a project, `resolveInProject` also accepts a unit without a row by its original code. Without one, after the company's own codes, an original code of a low-rise unit answers `needs project`, also when an apartment has the code. One extra condition inside the existing query, not a second query per code: the query count test of NT-G stays green.
- [ ] Run E2 and E5 with their red directions. Commit `feat(catalog): find a unit without a row inside its project`.

### Task 4: Names and sentences

**Files:** modify `src/modules/listings/unit-codes.ts`, `messages.ts`, `comparables.ts`, `comparables-read.ts`, `ui/record-parts/compare-tab.tsx`, `ui/record-parts/compare-copy.ts`. Test: `tests/ma-can-khong-co-day-man.test.ts`, the database test.
**Serves:** E8, E13. **independent:** false.

**Interfaces — Consumes:** `CatalogUnitRead` (Task 1). **Produces:** `COMPARE_COPY.list.noRow`; `ComparablesView.noRow?: true`, set when the listing is on a catalog unit whose building key is empty.

- [ ] Write: `listingUnitCodes` gives the unit's code, never `""`; the error report of a unit without a building has no «Toà:» line; the compare tab says «Căn này không thuộc dãy nào nên chưa có căn để so»; the customer text and `publicUnit` of a rowless unit hold no code, number, empty word or stray separator, while a unit with a row still shows its row.
- [ ] Run; expect red with the pinned messages of E8. E13 may already be green: then show it red with its two mutations.
- [ ] Implement. In SQL: `coalesce(cu.building_name || ' ' || cu.unit_number, <original code without the project>, cu.unit_number, cpu.raw_code, '')`. The compare tab chooses its sentence by `noRow`: `buildingName` is also null for a unit still waiting, which keeps today's sentence.
- [ ] Commit `feat(listings): name units without a row by their code`.

### Task 5: The tree of places

**Files:** modify `src/modules/listings/ui/geo-tree.ts`, `ui/filter-address.ts`, `src/app/(app)/inventory-view.ts`. Test: `tests/ma-can-khong-co-day-noi.test.ts`; `geo-tree.test.ts` gains cases only.
**Serves:** E7. **independent:** false.

**Interfaces — Produces:** `GeoNode.loose?: true` on a complex that holds a unit without a building. Function signatures, node keys and `place=` stay as they are.

- [ ] Freeze the old addresses: run `geoHref` over the sample tree at the merge base and keep the list as a fixture.
- [ ] Write: two complexes without rows, one with both kinds, a project without complexes, two projects with a complex of one name, a complex named as a building; for each node the exact unit ids, the filters, and `placeFor` of those filters giving the same node. Every frozen address opens the same node.
- [ ] Review Focus 3: a typed text in the complex filter stays when a place is picked, and lights nothing.
- [ ] Run; expect red: `opening a complex shows the whole project`.
- [ ] Implement. `geoTree` counts a row without a building at its complex (`Listing.complexName`), else at its project; `placesOf` skips units without a building. A `loose` complex filters by project and complex, every other place as today. `placeFor` and `withoutPlace` count the complex filter only when it is a list, which only a picked place writes.
- [ ] Run E7's place half with its red directions and the old tree tests unchanged. Commit `feat(listings): open a complex that has no rows`.

### Task 6: Groups on the grid

**Files:** modify `src/components/candidate/grid-view.ts`, `data-region.tsx`, `src/modules/listings/ui/inventory-rows.ts`, `inventory-grid.tsx`. Test: `tests/ma-can-khong-co-day-man.test.ts`.
**Serves:** E7, E10, E14, E15. **independent:** false (waits for `tra-tieu-diem-khi-dong-o`).

**Interfaces — Produces:** `type EmptyGroup = (row: ViewRow) => { key: string; label: string } | null`; `groupRows(rows, column, emptyGroup?)`; `RowGroup.named?: true`; `DataRegion` prop `emptyGroup?: EmptyGroup`; `placeGroupOf(rows: readonly GridRow[]): EmptyGroup` in `inventory-rows.ts`.

- [ ] Write: a rowless unit groups under its complex, else its project; a complex name in two projects gives two groups, each with its project; Review Focus 2; a waiting apartment with a project and no building goes to the project's group; no project stays «Chưa ghi», last; without `emptyGroup` the result equals today's.
- [ ] Write the rendered cases: «—» and the toggle in the «Toà» column, name and count in the next one; the copied text of the group row carries the name; Review Focus 4: with either column hidden the name is still in the first group cell.
- [ ] Run; expect red: `two projects share one group`.
- [ ] Implement. `placeGroupOf` looks at every row the grid holds, not the filtered ones, so a name does not change while filtering. Group ids of `named` groups never equal a building's.
- [ ] Commit `feat(listings): group units without a building by their complex or project`.

### Task 7: After NT-D

**Files:** modify `src/modules/listings/inventory-read.ts`, `src/modules/company-config/store.ts`; `src/generated/**` made again. Test: the database test.
**Serves:** E6, E8. **independent:** false.

**Interfaces — Consumes:** `resolveUnitCode` (Task 3), optional `buildingName` (Task 1). `lookupManyInCompany` keeps its signature.

- [ ] Write E6: matched when the project is given, when a file is imported, after a catalog load; `B12-07-08` matches inside its project though another project has that apartment; no project stays waiting; a code that is both is asked in the preview and attaches 0 units; company B's rows keep their md5. Write the `readInventory` case of a loaded rowless unit: `Listing.buildingName` is `""`, the unit has no `buildingName`.
- [ ] Run; expect red: `waiting unit with an apartment-like code never matched`.
- [ ] Implement: the one read of the waiting units asks for every code, and only waiting units with a project are matched; a code already found keeps its answer. NT-G's «pending apartment stays» and its query count stay green.
- [ ] Commit `feat(company-config): match a waiting unit by any code inside its project`.

### Task 8: Browser proof and measures

**Files:** create `tests/e2e-db/ma-can-khong-co-day.spec.ts`, `_acceptance/ma-can-khong-co-day/rang/{chay.sh,bai-cu-chi-them.sh,ban-hong.sh}`; add one log entry with `make log`.
**Serves:** E9, E10, E11, E12, and the commands of every eval. **independent:** false.

- [ ] Start `rang/` with Task 1 and add each eval with its task; here only the browser part and the whole-suite part remain.
- [ ] Browser, 360, 414, 1024 and 1440, on the lane's Postgres: load the sample catalog by the real command, give a waiting unit its project, open each place, group, search by full code and by number, open the record, open «Gửi cho khách» and read the copied text for a unit with and one without a row; axe light and dark.
- [ ] Show E9 red with an empty complex: `complex <name> lists <n> units, expected <m>`. Take the pictures once with `chay.sh anh`; open each one.
- [ ] Under the lock: `make check`, `make test`, E11, E12. Update the PR description: ontology change, the shared functions whose shape changed (`groupRows`, `CatalogWrite`, `buildingName`).
- [ ] Commit `test(e2e): prove units without a row on four widths`.

## Order

1 → 2 → 3, then 4 and 5, then 6, then 7, then 8. One session does all of it: the tasks share types and two test files. If NT-D is late, Tasks 1 to 6 are finished and pushed, and only 7 and 8 wait.

**Roll back:** revert the code commits. Migration 068 only loosens two columns and adds checks; it may stay. Going back to the strict table needs a new migration, and only while no unit without a row is loaded.
