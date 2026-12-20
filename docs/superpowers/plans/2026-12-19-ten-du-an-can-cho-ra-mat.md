# Project names of waiting units (DT-5a): plan

**Goal:** a waiting unit that a company gave a catalog project shows that project's name wherever the inventory read reaches.
**Record:** `_acceptance/ten-du-an-can-cho-ra-mat/` (T3). Runs sequentially in the main session; no task is independent.

### Task 1: The read

**Files:** create `src/modules/catalog/project-names.ts`; export it from `src/modules/catalog/server.ts`; modify
`src/modules/listings/inventory-read.ts`. Test: `tests/db/ten-du-an-can-cho.db.test.ts`. **Serves:** E1, E3, E4, E5.

- [ ] Write the cases «mot ten», «ban chep», «nhu hom nay», «giu phan khu», «thu tu», «hai san», «nam nghin can cho»; run on today's code and keep the red
      output with the pinned messages.
- [ ] Add one column to `READ_LISTINGS` (`null::text` in the catalog half), read the names once, matched units before waiting ones; order: matched unit's project, then
      the pending unit's, then none.
- [ ] Run them, plus the five older files unchanged. Commit.

### Task 1b: The tree

**Files:** modify `src/modules/listings/ui/geo-tree.ts`; test `src/modules/listings/ui/geo-tree.test.ts` (added cases only). **Serves:** E8.

- [ ] Write the cases «khong ten toa»; show both pinned messages red on today's code.
- [ ] Count a row with a project and no building at its project; make the project when no building did. Run the older tree tests. Commit.

### Task 2: The names in the catalog

**Files:** `db/danh-muc/<slug>.json` (one per project, when the owner sends the names); test `tests/ten-du-an-danh-muc.test.ts`; the
case «nap ten» in the database test. **Serves:** E6, E7.

- [ ] Write the check of the folder and its seven bad files; show each red; commit. Name files come in a commit of their own.

### Task 3: Browser proof

**Files:** `tests/e2e-db/ten-du-an-can-cho.spec.ts`, `_acceptance/ten-du-an-can-cho-ra-mat/rang/chay.sh`. **Serves:** E2.

- [ ] Assign in Settings, read the grid, the record, the tree (1440) and the filter (360); show red on today's code. Commit.

**Roll back:** revert the code commit; nothing in the database changes shape. A project name that is already loaded stays.
