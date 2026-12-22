# VNRE project catalog and project links (DT-11) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** a list agent picks a project from VNRE's list, and one link moves every unit of a project the company made to the catalog's project.

**Architecture:** a command loads VNRE's projects into the shared catalog; the app never calls VNRE. `resolveProject` stays the one place that turns
a choice into a project and learns to follow a link, so adding, editing, assigning and importing all follow it. A unit that came by the
company's own name keeps that mark, which is what makes a link reversible.

**Tech Stack:** TypeScript, Node 24, Next.js 16, Postgres with forced RLS, Vitest, Playwright. No new dependency.

**Spec:** `_acceptance/danh-muc-du-an-vnre/design.md`, `contract.md` (AC-1…AC-10), `evals.yaml` (E1…E22). The `expected` of each eval holds
the exact cases and the pinned red messages; tasks below name the eval and do not repeat it.

## Global Constraints

- Tests use a fake VNRE server on 127.0.0.1 and names marked `[MAU]`. No real VNRE response enters the repository. Never read `.env*`.
- `VNRE_API_KEY` is read only by `db/scripts/nap-du-an-vnre.ts`; it goes only to `https://vnre.io` or 127.0.0.1 and into no printed line.
- Company rows are read and written through `withCompany`. The API role never writes the shared catalog.
- Labels come from `ontology/labels.yaml`, at most 17 characters: «Dự án chờ khớp», «Nối danh mục», «Gỡ nối».
- The shared branch order of `vung-tep.md` holds: a file of group 2 is not touched before NT-D is in `main`, one of group 3 not before DT-9.
- Each task is red first with the message its eval pins, then green. Old tests change only where «Bài cũ đổi» says.
- Heavy runs (whole suites, browser, database suites) only on a machine slot this lane holds; read `khoa/<khe>/chu.json` first.

## Review Focus

- Two waiting units of one project resolve to the same catalog unit, each with an open listing: only the first matches (Task 4).
- A colleague adds a unit by the old name at the moment of the link: the unit ends in the catalog project, never in the linked company one (Task 4).
- The company's own name equals the catalog project's name: the field shows one row for that project, not two (Task 3).
- VNRE sends a name with outer spaces, unseen characters or more than 120 characters: trimmed when that fixes it, otherwise skipped and counted (Task 1).
- An import is undone after its units came through a link, then the link is taken back: the undone units stay without a project (Task 7).

## Order

| Stage | Waits for                  | Tasks               |
| ----- | -------------------------- | ------------------- |
| 1     | Gate 1.5                   | 1, 2, 3             |
| 2     | NT-D, then DT-9, in `main` | 4, 5, 6, 7, 8       |
| 3     | all above                  | 9, 10, then grading |

**Half-way mark.** After Task 3 the first half stands by itself: E1, E3, E5 (without the linked company), E6, E7, E13 (without the old name),
E15, E20, and E2 without the later-file case, green on one commit, and the DT-5 tests green. Record that commit in `decisions.jsonl` and tell the
supervisor. The first half touches no file NT-D changes: measured 22/12 against `claude/nt-d-thu` and its patches, `projects.ts` and the project
field are free. What it would still need before going to `main` alone: `Subdivision.yaml` with `make gen`, the new table in
`cach-ly.sql` and `bang-quyen.db.test.ts` (all shared with NT-D, additions only), Task 8 (DT-9), and the owner's word, because the approved
contract is one row. If NT-D is late, that is the question to ask; nothing is split before the owner says so.

Dates are the supervisor's estimate, promised by nobody: NT-D the evening of 23/12 at the earliest, DT-9 about 24/12.

DT-9 also changes `company-config/store.ts` and `listings/inventory-read.ts`, so the order of the three rows is NT-D, DT-9, DT-11. If DT-9 is later
than this row, ask the supervisor to swap them instead of waiting.

Tasks run one after another in this session (`independent: false` for all): they share `projects.ts` and one test file each.

---

### Task 1: Read and load VNRE's projects

**Files:** create `db/migrations/069_nguon_du_an.sql`, `src/modules/catalog/project-sources.ts`, `db/scripts/nap-du-an-vnre.ts`,
`tests/fixtures/vnre/server.ts`, `tests/danh-muc-du-an-vnre.test.ts`, `tests/db/danh-muc-du-an-vnre.db.test.ts`. Add export lines to
`src/modules/catalog/{index,server}.ts`; add `VNRE_API_KEY=` to `.env.example`. **Serves:** E1, E2 (without the later-file case), E3.

**Interfaces — produces:**

```ts
// project-sources.ts, pure
export interface VnreProject {
  id: number;
  name: string;
  ward?: string;
  builderName?: string;
  buildingCount?: number;
}
export function readVnrePage(json: unknown): { projects: VnreProject[]; skipped: number }; // throws on a wrong shape
export type JoinPlan = { join: { slug: string; id: number }[]; make: VnreProject[] };
export function planJoin(
  ours: readonly { slug: string; name: string }[],
  theirs: readonly VnreProject[],
  nameKey: (n: string) => string,
): JoinPlan;
export function tooManyGone(known: number, gone: number): boolean; // gone > known * 0.1
// nap-du-an-vnre.ts
export function readAll(
  base: URL,
  key: string,
  opts?: { timeoutMs?: number },
): Promise<{ projects: VnreProject[]; skipped: number; calls: number }>;
export function loadVnre(
  owner: Queryable,
  read: VnreProject[],
  opts?: { acceptFewer?: boolean },
): Promise<{ added: number; renamed: number; gone: number; unmatched: string[] }>;
```

`catalog` depends on no module, so the caller passes `nameKey` (`projectNameKey` of company-config).

Table `catalog_project_sources`: `source text check (source in ('vnre','kho'))`, `source_id text`, `subdivision_key text not null references
catalog_nodes (slug)`, `name`, `ward`, `builder_name`, `building_count`, `first_seen_at`, `last_seen_at`, `missing_at`; primary key
`(source, source_id)`. The API role gets `select` only. A made project has the key `vnre-<id>`.

- [ ] Write the fake server: pages of 100, and a switch for 401, 403, 429, 500, 503, slow, cut at page 2, not JSON, one bad row, empty.
- [ ] Write «vnre reader» (E1), with the Review Focus names. Run `chay.sh E1`; expect red. Implement the pure half; expect green.
- [ ] Write migration 069 with `/new-migration`. Write «AC-1 · load twice» and «AC-2 · a failed load changes nothing»; expect red.
- [ ] Implement `readAll` (every page checked before any write; the last page is the first short one) and `loadVnre` (one transaction).
      `buildingCount` 0 is stored as null. The command prints the counts, the reason of a refusal, and every project of our files with no
      VNRE id; flag `--nhan-giam` sets `acceptFewer`; a missing key prints one line and exits 0; a refusal exits 1.
- [ ] Run E1, E2, E3; expect green. Commit `feat(catalog): load VNRE's projects into the shared catalog`.

### Task 2: Who sees a project VNRE dropped

**Files:** modify `src/modules/company-config/projects.ts`; same database test file. **Serves:** E5 (the «linked» company joins in Task 4), E20, E15.

**Interfaces — produces:** `CatalogProject = { subdivisionKey; name; ward?; builderName?; buildingCount?; sourceId? }` from `catalogProjects(c)`.

A project is hidden from a company only when its key starts with `vnre-`, no `kho` row and no live `vnre` row points to it, and the company
has neither a live unit in it nor a link to it. The rule sits in one SQL condition used by the search and by `resolveProject`.

- [ ] Write «AC-3 · a project leaves the list», «AC-4 · the project picked is the project kept» and «AC-9 · a thousand projects»; expect red.
- [ ] Implement; a hidden key sent directly is `project-unknown`. Run E5, E15, E20 and `tests/db/du-an-cho-khop.db.test.ts`; commit.

### Task 3: Tell two projects apart in the field

**Files:** modify `project-names.ts`, `projects.ts`, `ui/project-suggest.ts`, `ui/project-field.tsx`; create `tests/danh-muc-du-an-vnre-o.test.tsx`.
Create
`tests/e2e-db/danh-muc-du-an-vnre.spec.ts`. **Serves:** E6, E7, E13 (the old name joins in Task 6).

**Interfaces — produces:**

```ts
// ProjectOption of the catalog gains: alias?: { pendingSubdivisionId: string; name: string }
export function projectHints(all: readonly CatalogProject[]): Map<string, string>; // ward, then builder, then building count, then VNRE id
```

`ProjectField` gains `only?: "catalog"`. A row found by an alias reads «name · Trong danh mục · ward · old name» and sends
`{ pendingSubdivisionId }`; any other catalog row sends `{ subdivisionKey }`.

- [ ] Write «tell two projects apart» in both files (eight cases of E6, and one row when the alias equals the name); expect red.
- [ ] Implement; each added part appears only while two rows still read the same, the ward always. Run E6 and the DT-5 field tests.
- [ ] Write «AC-4 · pick a VNRE project» and «AC-8 · the customer never sees it»; show each red with its pinned message by breaking what it
      measures, then green. Run E7 and E13; commit, and set the half-way mark.

### Task 4: Link and take back, on the server

**Files:** create `db/migrations/070_noi_du_an.sql`, `src/modules/company-config/project-link.ts`,
`src/app/api/v1/company-layer/pending-projects/[id]/link/route.ts`; modify `projects.ts`, `store.ts`, `server.ts`, `index.ts`, `layer-types.ts`,
`company-layer-http.ts`, `ontology/{actions,labels,relations}.yaml`, `ontology/entities/{PendingSubdivision,PendingUnit,Subdivision}.yaml`,
`db/tests/cach-ly.sql`, `tests/db/bang-quyen*.db.test.ts`; run `make gen`. **Serves:** E8, E10, E11, E12, the rest of E5.

**Interfaces — produces:**

```ts
export type ResolvedProject =
  { subdivisionKey: string; via?: string } | { pendingSubdivisionId: string };
export function linkProject(
  run: RunAs,
  id: string,
  subdivisionKey: string,
): Promise<
  | { moved: number; matched: number; heldBack: number }
  | { problem: "linked"; to: string }
  | { problem: "not-found" | "project-unknown" }
>;
export function unlinkProject(
  run: RunAs,
  id: string,
): Promise<{ returned: number; stayed: number } | { problem: "not-linked" | "not-found" }>;
// POST and DELETE /api/v1/company-layer/pending-projects/[id]/link; actions linkPendingSubdivision, unlinkPendingSubdivision
// LayerPendingProject = { id; name; units; linkedTo?: { subdivisionKey; name }; sameNameInCatalog: boolean }, in CompanyLayer.pendingProjects
```

The migration adds `unlinked_at` to `company_pending_subdivisions` with an update policy (own company and either new action) and an update
grant on `subdivision_key, matched_at, unlinked_at` only; `via_pending_subdivision_id` to `company_pending_units`, foreign key on the pair with
`company_id`; the two actions in `app.permissions` for ListAgent, TeamLead and CompanyAdmin; and two `stable` functions of the caller's own
rights, `app.catalog_units_on_offer(text[])` and `app.pending_units_moved(uuid[])`, because `company-config` may not import `listings`.

Order inside `resolveProject` for a company project or a typed name: linked gives `{ subdivisionKey, via }`; `unlinked_at` set gives the company's
own; otherwise the DT-5 rule. It reads the row `for share`; link and unlink take it `for update`, always before any unit row.
`setUnitProject` writes `via` or clears it, so a unit a person reassigned no longer counts as having come through the link.

- [ ] Write «AC-5 · link once», with the first two Review Focus cases; «AC-6 · the company's own name»; «AC-7 · take a link back»;
      «AC-8 · roles and two companies», the link also pressed by a CompanyAdmin. Expect red.
- [ ] Add the ontology with `/ontology-add`, then the migration with `/new-migration` and its cases in `cach-ly.sql`.
- [ ] Implement. `matchInCatalog` leaves out a unit whose catalog unit is on offer elsewhere, and keeps one of two that reach the same unit.
- [ ] Run E5, E8, E10, E11, E12, all of `tests/db` (a policy changed), and the DT-5 tests; commit.

### Task 5: The Settings part

**Files:** create `src/modules/company-config/ui/link-project.tsx`; modify `ui/{layer-screen,copy}.ts*`, `src/app/(app)/nav.ts`, `next.config.ts`,
`design/screens/company-layer.yaml`, `design/structure.yaml`, `design/ia.md`; extend `tests/e2e-db/danh-muc-du-an-vnre.spec.ts`. **Serves:** E9, E16, E17, E18, E19.

- [ ] Load `reui` and `inventory-ui`; run `/design-assembly:brief company-layer`. Record in `structure.yaml` the owner's Gate 1 words for Hỏi-2.
- [ ] Write «AC-5 AC-7 · link and take back» and «AC-9 · keyboard, axe and widths»; expect red.
- [ ] Build the part from the existing grid, `LayerForm` and `ProjectField only="catalog"`. Nothing is chosen when the dialog opens. A failed save
      keeps the choice. The take-back dialog says that listings placed straight on catalog units stay.
- [ ] Settings stops sending the whole catalog project list. Run E9, E17, E18, E19; take the 24 pictures with `chay.sh anh`; commit.

### Task 6: Listings go through the two doors

**Files:** modify `src/modules/listings/{unit-search,add-listing,unit-project,inventory-read}.ts`. Tell lane C first. **Serves:** E14; the rest of E13.

- [ ] Add the old name to «AC-8 · the customer never sees it»; write `rang/bai-cu.mjs`. Expect red.
- [ ] Read project names with `readCatalogProjectNames` and `readCompanyProjectNames`; compare projects by the resolved key, never by name.
- [ ] Run E7, E13, E14; commit.

### Task 7: Imports follow the link

**Files:** modify `src/modules/company-config/work-areas.ts`, `src/modules/imports/{store,file-context}.ts`,
`ontology/entities/{CompanyWorkArea,ImportRun}.yaml`. **Serves:** E21, E22.

- [ ] Write «AC-10 · the remembered work area» and «AC-10 · an import under way»; expect red.
- [ ] When a settled project has `via`, pin and remember `{ pendingSubdivisionId: via }`; each batch calls `resolveProject` on the pin in its own
      transaction. `readContextNames` follows the link, and two areas that reach one place become one, the latest used.
- [ ] Undoing an import clears `via` with the project (Review Focus). Run E21, E22 and NT-D's own tests; commit.

### Task 8: A file of ours that repeats a VNRE name

**Files:** modify `src/modules/catalog/load-sql.ts`, `db/scripts/nap-danh-muc.ts`. **Serves:** the later-file case of E2.

- [ ] Add the case to «AC-1 · load twice»; expect red. Each file of ours writes its `kho` row. A file whose project repeats a VNRE name under
      another key is left out with the line that names the project and the key to use; the others load; the command exits 1.
- [ ] Run E2 and the catalog tests of NT-G and DT-9; commit.

### Task 9: The deploy step

**Files:** modify `tools/deploy/{len-ban,dat-khoa}.mjs`, their tests, `mk/db.mk`, `docs/van-hanh/README.md`. **Serves:** E4.

- [ ] Write «deploy step vnre»; expect red. Add the step `du-an-vnre` right after `danh-muc`: no key prints the skip line; a failed load prints
      «giữ danh mục dự án cũ» with the reason and the deploy goes on. A refused file of ours (Task 8) does not stop a deploy either.
- [ ] `make dat-khoa` takes the key as optional; it never reaches the Vercel project. The pull request describes this part under a heading of its own. Run E4 and all of `deploy.test.ts`; commit.

### Task 10: Records and the whole check

- [ ] `wiki/decisions/0089-danh-muc-du-an-vnre.md`, entity pages, glossary fragments, `make log`; `chung-minh-man.md` and `design/intake.yaml`.
- [ ] Independent review with `/review-change` and a security review of Tasks 1 and 4; fix what they find.
- [ ] Merge `main`, `make check`, one trial of all 22 evals on the mini at the exact tip, contract to `implemented`, then ask for the grading slot.

**Roll back:** without the key nothing loads. Reverting the code leaves the tables unread; no migration drops or rewrites a column.
