# Thấp tầng trong danh mục và Bảng hàng — kế hoạch thi công

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps
> use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A command loads a real low-rise catalog file (catalog-source v1) into the shared catalog, so rows (dãy) and
low-rise units appear in Bảng hàng's tree and filters, and a pending low-rise unit matches with one press of «Khớp với
danh mục».

**Architecture:** A pure reader in `src/modules/catalog/catalog-source.ts` validates the file and turns it into the
input of `catalogLoadStatements`; a server function runs those statements in one transaction as the table owner and
counts what it added; `db/scripts/nap-danh-muc.ts` is a thin command around it. A row is stored as a building under its
complex, so Bảng hàng and matching change no code.

**Tech Stack:** TypeScript, zod 4, pg, Vitest (`vitest.db.config.ts`), Playwright (`playwright.db.config.ts`).

**Spec:** `_acceptance/thap-tang-danh-muc-bang-hang/design.md`, contract and evals beside it (approved 2026-12-10).

## Global Constraints

- Plan lives in the dossier, not `docs/superpowers/plans/`: `docs/**` is outside this row's area (batch rule 31).
- Files: only `src/modules/catalog/**`, `db/scripts/nap-danh-muc.ts`, `tests/db/thap-tang*.db.test.ts`,
  `tests/e2e-db/thap-tang*.spec.ts`, plus `tests/db/thap-tang-lo.ts` once G opens it (Task 3). Never `src/modules/listings/**`,
  `db/migrations/**`, `db/tests/cach-ly.sql`, `ontology/**`, `wiki/**`.
- No real data in the repo: names `[Tên]`-style placeholders; the owner's real file never enters the repo, logs or evidence.
- The loader writes only `catalog_nodes`, `catalog_buildings`, `catalog_stacks`, `catalog_units`, `catalog_aliases`.
- Output lines exactly `nút: <n>`, `dãy: <n>`, `căn: <n>`, `mã gốc: <n>`; no unit content printed.
- `property_type` = `Land` iff `propertySubType` = `Unimproved Land`, else `Residential`.
- Unit `upi` = `<building upi>:<subId>`. Alias `source` = `NAP`, `first_seen` = batch `producedAt`.
- Every new measurement ships its red direction on the same fixture with a pinned message (measure-birth clause).
- Commits: Conventional Commits, English, ending `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. A file that repeats one key twice inside itself, with two different values — refuse, naming the key (Task 1).
2. A unit without `attributes.propertySubType` — the table needs it; refuse naming item index and field (Task 1).
3. A building whose `nodeSlug` is a project with complexes, not a complex — store with `complex_key` null, as a project-level
   building (Task 1 test `toa-duoi-du-an`).
4. An existing alias row with the same `(objectKey, kind, value)` but another source — the load adds its own `NAP` row;
   count it in `mã gốc` only when inserted (Task 2).
5. An empty-but-valid reload (everything already there) prints four zeros and exits 0 (Task 2, case `nap: lo-lai`).

---

### Task 0: Bring main in

- [ ] Merge `origin/main` (brings #270 `can-cho-khop-muon-du-an`, which AC-6 reads). Verify: `make typecheck`. Commit the merge.

### Task 1: Read and check a catalog-source file (independent: false)

**Files:** Create `src/modules/catalog/catalog-source.ts`, `src/modules/catalog/catalog-source.test.ts`.
Serves E1, E2 (and through them AC-1, AC-3).

**Interfaces — Produces:**
- `type CatalogLoad = { subdivisions; complexes; buildings; stacks; units; aliases }` with the same element types
  `SampleCatalog` uses (`SampleCatalog` must satisfy it).
- `parseCatalogSource(json: unknown): { ok: true; batch: CatalogSourceBatch } | { ok: false; errors: string[] }` —
  zod schema mirroring `docs/contracts/catalog-source/v1.schema.json`; each error names `items[<i>].<field>`.
- `checkBatch(batch, known: KnownCatalog): string[]` — `known` = slugs and keys already in the catalog. Errors for:
  `parentSlug`/`nodeSlug`/`buildingKey`/`stackKey`/`objectKey` pointing nowhere (file ∪ known); any `status` ≠ `active`;
  a key twice in the file with different content; a unit without `propertySubType`.
- `toCatalogLoad(batch): CatalogLoad` — derivations from Global Constraints; `subdivisionKey`/`complexKey` from the
  building's node (complex → its parent project + itself; project → itself + null).
- `conflictsWithExisting(load: CatalogLoad, existing: ExistingRows): string[]` — a key already stored with any differing
  column names the key and column.

- [ ] Write `catalog-source.test.ts` first: one passing batch (1 project · 2 complexes · 3 rows · 9 units, 4 Townhouse,
  4 SFR, 1 Unimproved Land) and one case per broken class of AC-3 (`thieu-truong`, `tang-sai-mau`, `toa-tro-nut-khong-co`,
  `can-tro-toa-khong-co`, `khoa-sai-mau`, `trung-khoa-khac-gia-tri`, `trang-thai-khac-active`), each asserting the exact
  error text; plus `toa-duoi-du-an` and a derivation test (`Land` only for Unimproved Land, unit upi, alias value
  `<project>/<code>`).
- [ ] Run `npx vitest run src/modules/catalog/catalog-source.test.ts` → fails (module missing). Keep the log as the red
  direction for E1: `_acceptance/thap-tang-danh-muc-bang-hang/evidence/e1-do-truoc-khi-lam.txt`.
- [ ] Implement; widen `catalogLoadStatements(c: CatalogLoad)` in `load-sql.ts`; export the pure parts from `index.ts`.
- [ ] Run the unit file and `npx vitest run src/modules/catalog` → pass; `make typecheck` → clean. Commit.

### Task 2: Load in one transaction and count (independent: false)

**Files:** Modify `src/modules/catalog/load-sql.ts`, `src/modules/catalog/server.ts`. Serves E1, E2.

**Interfaces — Produces:** `loadCatalogSource(owner: QueryClient, json: unknown): Promise<LoadResult>` in `server.ts`,
`LoadResult = { ok: true; counts: { nodes; buildings; units; aliases } } | { ok: false; errors: string[] }`. Reads the
known slugs/keys and existing rows for the file's keys, runs Task 1 checks, then `begin` → statements → `commit`
(rollback on any error). Counts are the summed `rowCount` of node, building, unit and alias inserts.

- [ ] Test (in Task 3's DB file, written now): `nap: lo-moi`, `nap: lo-lai` against a scratch database.
- [ ] Implement; run those two cases → pass. Commit.

### Task 3: The command and its DB tests (independent: false)

**Files:** Create `db/scripts/nap-danh-muc.ts`, `tests/db/thap-tang-danh-muc-bang-hang.db.test.ts`, and the shared batch
writer `tests/db/thap-tang-lo.ts` — one batch source for E1, E2 and E4 (the e2e spec cannot import a Vitest file). This
name is outside the three G approved in U-9: requested from G before Gate 1.5; no code is written into it before G
answers. Serves E1, E2, E3.

- [ ] Command: `npx tsx db/scripts/nap-danh-muc.ts <file.json> <db>`, `DB_PORT` default `5560`, connects as owner
  like `nap-mau-dev.ts`, prints the four lines, errors to stderr, exit 1.
- [ ] DB file, three groups named exactly as `rang/chay.sh` counts them:
  - `nap:` ×4 — `lo-moi`, `lo-lai`, `can-ho-giu-nguyen` (per-column hash of the five tables before/after), and
    `khong-ghi-du-lieu-san` (every table with a `company_id` column from `information_schema`).
  - `lenh:` ×8 — spawn the real command on a `tempDir()` file: `tot` plus the seven broken classes; table counts equal
    before/after each refusal; `trung-khoa-khac-gia-tri` loads the good batch first (exit 0) as positive control.
  - `khop:` ×5 — `sau-khi-nap`, `chu-thuong`, `hai-du-an` (positive control: 2 `ma_goc` rows `LK2-01` in 2 projects),
    `can-ho-van-khop`, `khong-co`; pending units via the real `/api/v1/imports` handlers, matched with
    `matchPendingUnits` in `withCompany`, read with `readInventory`.
- [ ] Red direction for E2: run `lenh: hong-toa-tro-nut-khong-co` once against a version without `begin/commit`; save
  the log as `evidence/e2-do-truoc-khi-sua.txt`; restore.
- [ ] `DB_LANE=u DB_PORT=5587 bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E1` (then E2, E3) → each
  prints its count line. Commit.

### Task 4: Bảng hàng in the browser (independent: false)

**Files:** Create `tests/e2e-db/thap-tang-danh-muc-bang-hang.spec.ts`. Serves E4, E5 (AC-5, AC-6).

- [ ] One case `loc: phan-khu-day` at four widths: load the batch, a company with 6 listings on units of 3 rows in 2
  complexes and one imported pending `LK1-05` matched for real; check the tree, the complex filter, the row filter and the
  Toà filter list. Case `loc: anh` only under `THAP_TANG_ANH=1`, writing `evidence/thap-tang-<width>.png`.
- [ ] `bash …/rang/chay.sh E4` → `4 passed`; `bash …/rang/chay.sh anh` → images written; write
  `evidence/thap-tang-mong-doi.txt` from the batch. If any step needs a listings file, stop and ask G first.
- [ ] Commit.

### Task 5: Whole-repo check

- [ ] `make check` green; contract `status: implemented`; then S4.

## Decisions taken in this plan

- Alias `source` `NAP` and `first_seen` = `producedAt` (v1 carries no source).
- The loader requires `propertySubType` on every unit (the table column is not null); `bathroomsTotalInteger` is read and
  not stored (no column; migration 033 is the next row).
