# mot-cho-cai-dat (row IA-1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task, in
> the main loop of the lane session (feature-loop S3). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish row IA-1 «one place for every setting» on PR #219 so the S4 grading round can run on a branch that
contains main: the code and tests already on the branch stay, the screen proof is completed to the `implemented` level,
and the two known structural reds of the `gate` check are cleared at S4.

**Architecture:** The settings entry, the `/settings/<place>` addresses, the 308 handlers of the old addresses, the
«Cài đặt › ‹place›» heads, the new label concepts and the IA rules page with its machine test are already committed
(9280a1e9 … 996a4244). What is left is bringing main in, the proof sections owed at `implemented`, the design floor of
S3, the wiki log line, and the hand-over to S4 (draft PR head = graded commit, VP13 repin under the `ghim-lai` lock).

**Tech Stack:** Next.js 16 App Router, Vitest, Playwright (lane DB `DB_LANE=i DB_PORT=5592`), Python proof gate
(`tools/proof_gate/check.py`), acceptance-gate kit 3.5.0 in this session (repo pins 3.6.0).

**Spec:** `_acceptance/mot-cho-cai-dat/contract.md` (approved 2026-12-07 by Manh Phan), `_acceptance/mot-cho-cai-dat/design.md`,
`design/ia.md`.

## Global Constraints

- Zone of the row: files declared in contract Notes; never `db/migrations/**`, `package-lock.json`, `docs/plan/lo-trinh.json`,
  `_acceptance/config.yaml`, `architecture/modules.yaml`, `design/decisions.yaml`, `design/component-registry.json`,
  `src/generated/**` (only via `make gen`), `PRODUCT-INVARIANTS.md`, `.github/workflows/**`, `src/modules/company-config/fee-*`.
- `ontology/labels.yaml` add-only (G-0712-3).
- No real personal data: `[Tên]`, `0900 000 0xx`, `MAU`.
- Full `make test` before every commit that touches `src/` or `tests/`; Conventional Commits with the Co-Authored-By line.
- PR #219 stays draft until the Evidence Gate; merge only through `gop` under the `merge` lock.
- Signed criterion text is not changed in S3; a needed change is a `fix`/`descope` ledger line shown at Gate 2.

## Review Focus

1. Merging main brings a newer `nav.ts` / `nav-items.ts` from another row (13a «Liên hệ», PR #221): the rail must keep
   Settings last and the new entry — `tests/mot-cho-cai-dat.test.ts` rail case already allows an added screen.
2. A browser tab title of a layer part opened by an old address (`/company-layer?part=fields`): after the 308 the tab
   must read the part's name — pinned by the AC-5 case of `tests/e2e-db/mot-cho-cai-dat.spec.ts` (add a `page.title()` check).
3. Colour transition while axe reads contrast (seen 07/12 on `/settings/appearance`, ratio 1.32): `lookOf` waits for the
   animations; the frame suite's own axe case must stay green on the three settings screens.
4. A person with no permission on any company place: the «Sàn» group is not drawn — held by the empty-group case of
   `tests/mot-cho-cai-dat.test.ts`; no browser case needed (no role is like that today).
5. Two «Giao diện» texts on the appearance page (place crumb and a row label) — AC-7 counts exactly one in the content.

---

### Task 1: Bring main into the branch

**Files:** merge commit only; conflicts, if any, in files of the row's zone.

- [ ] **Step 1:** `git fetch origin main && git merge --no-ff origin/main` (17 commits behind at c11b8d84). Resolve a
      conflict in `src/app/(app)/nav.ts` by keeping both rows' entries, Settings last.
- [ ] **Step 2:** `make test` → exit 0; `python3 tools/proof_gate/check.py` → «mọi màn đang mở đã chứng minh đúng lối».
- [ ] **Step 3:** `DB_LANE=i DB_PORT=5592 npx playwright test -c playwright.db.config.ts tests/e2e-db/mot-cho-cai-dat.spec.ts --workers=2` → all pass at four widths.
- [ ] **Step 4:** push; CI `check` and `quick` green on the merge commit.

independent: false · serves E1, E2, E4

### Task 2: Tab title after an old address (Review Focus 2)

**Files:** Test: `tests/e2e-db/mot-cho-cai-dat.spec.ts` (AC-5 case).

- [ ] **Step 1:** in «AC-5 · each part has its own address …», after landing from `/company-layer?part=fields`, add
      `expect(await page.title()).toMatch(/^Trường riêng/)`.
- [ ] **Step 2:** run the AC-5 cases → pass; break check: temporarily return the static title from
      `src/app/(app)/settings/company-layer/page.tsx` `generateMetadata` → the case goes red with «Trường riêng»; restore.
- [ ] **Step 3:** full `make test`, commit `test(settings): the tab names the part after an old address (row IA-1)`.

independent: true · serves E2

### Task 3: Screen proof at the `implemented` level

**Files:** Modify `_acceptance/mot-cho-cai-dat/chung-minh-man.md`; add pictures under `_acceptance/mot-cho-cai-dat/evidence/`.

- [ ] **Step 1 — appearance (new family):** `### Khối` rows for the blocks the page uses, all `trong-kho`
      (`PageHeader`, `Item`, `ButtonGroup`, `AppearanceChoice` of `src/app/(app)/settings/appearance/`); no `reui` block, so no `### Vùng`.
- [ ] **Step 2 — members, nhap-tep (reference screens):** `### Ma trận trạng thái`, one row per state of `design/states.md`,
      grounds copied from the signed dossiers of those screens (`_acceptance/thanh-vien-chon-tu-reui/chung-minh-man.md`,
      `_acceptance/nhap-excel/chung-minh-man.md`) where this row changes nothing, plus «Không đủ quyền» grounded on
      `tests/e2e-db/mot-cho-cai-dat.spec.ts` (AC-3); `### Khối` with the blocks this row touched (`PageHeader` head, App Shell second column).
- [ ] **Step 3 — company-layer (follows the grid reference):** `### Ảnh cạnh màn mẫu` at 360, 414, 1024, 1440 — this
      screen at `/settings/labels` and the reference `inventory`, same sample company (photograph with the `MOT_CHO_ANH`
      switch extended by one state `company-layer` and one `inventory`); `### Mặt so` one line per aspect of
      `design/patterns/luoi.md` («Khung và bố cục» … «Quyền theo vai»): `giống` with the picture, or `khác — có lý do` grounded on
      `design/ia.md` for the head; `### Khối`.
- [ ] **Step 4:** `python3 tools/proof_gate/check.py` → green with the contract temporarily at `implemented` in the working
      tree only (not committed: the contract moves to `implemented` in Task 5); restore `approved`.

independent: true · serves E5 (ui-check), proof gate of decision 0023

### Task 4: Design floor and wiki

**Files:** whatever `design-floor-s3.mjs` changes; `wiki/log/` (one new file via `make log`).

- [ ] **Step 1:** run the DESIGN-FLOOR-S3 block of feature-loop with slug `mot-cho-cai-dat`; commit only what it changed.
- [ ] **Step 2:** `make log m="IA-1: one settings entry, /settings/<place>, fixed group heads and the IA rules page — PR #219"`; `make ontology` green.
- [ ] **Step 3:** `make check` green (heavy: run in the background); commit `docs(wiki): …`.

independent: false (after Tasks 1–3) · serves E3

### Task 5: Hand over to S4

- [ ] **Step 1:** set contract `status: implemented` in the working tree; `node <feature-loop>/scripts/pr-san-sang.mjs --root . --slug mot-cho-cai-dat --base main --cuoi-s3`.
- [ ] **Step 2:** ask the supervisor for the `s4` lock and say the kit version question (session 3.5.0, repo 3.6.0); in
      the same S4 round, under the `ghim-lai` lock, re-pin the VP13 dossier `trong-chan-khung-chu-trinh-duyet` with `repin-lane.mjs`.
- [ ] **Step 3:** S4 Workflow as the feature-loop says; the baseline red lines of `duong-nen.md` (`check` and `e2e` suites
      exit 2 at 9539bd77) are read against the round, not re-measured (supervisor ruling).

independent: false · serves every eval
