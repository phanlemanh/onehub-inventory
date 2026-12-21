# Hỏi quyền một lần mỗi câu cho 50 luật RLS — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Wrap every per-row `app.allowed(...)` call in the 50 RLS policies into a scalar sub-select so PostgreSQL asks the
permission once per statement, which brings E10 (`readToday`, 300 units) under 300 ms on CI without changing who reads what.

**Architecture:** One migration `063` of explicit `alter policy … using (…) with check (…)` statements, generated once from
`pg_policies` of a database stopped at 062 (generator kept in the dossier). One DB test proves the change two ways: a world
stopped at 062 and the same world after 063, with pinned row counts, real writes, a seven-column rule diff, a scan of
`pg_policies`, and the plan of the Today status query.

**Tech Stack:** PostgreSQL (RLS, `pg_policies`), Vitest DB tests (`vitest.db.config.ts`), `tests/db/bang-quyen-world.ts`.

**Spec:** `_acceptance/doc-moc-nhac-nhanh-e10-cua/design.md` and `contract.md` (approved 2026-12-21, Hỏi-1 = (a)).

## Global Constraints

- The 300 ms ceiling of E10 stays; `tests/db/nhac-coc-tam-ngung-gia.db.test.ts` is not edited.
- `alter policy` only — never `drop policy` + `create policy`: all 50 policies are RESTRICTIVE and must stay so.
- Wrapped form is exactly what PostgreSQL prints back: `( SELECT app.allowed('<action>'::text) AS allowed)`.
- Files written by this row (area granted by G): `db/migrations/063_hoi_quyen_mot_lan_moi_luat.sql`,
  `tests/db/hoi-quyen-mot-lan-moi-luat.db.test.ts`, and files under `_acceptance/doc-moc-nhac-nhanh-e10-cua/`.
  Anything else: ask G first. `db/scripts/cach-ly.sh` and `tests/db/bang-quyen.db.test.ts` are run, never edited.
- Migration file name and header comment in Vietnamese, after the habit of `062_can_cho_hoi_quyen_mot_lan.sql`.
- Test data uses `[MAU]` codes and `[Tên]` names, e-mails `@example.test`, phones `0900 000 0xx`.
- DB runs happen on Mini M6 (lane C, `DB_LANE=c DB_PORT=5581`, `NO_COLOR=1`) under a granted slot, never on the Studio
  while another lane grades there.

## Review Focus

1. Update policies carry both `qual` and `with_check`: both must be wrapped, and the diff checks both columns (Task 1, doi-luat).
2. A call inside a larger expression (`saved_view_own_*`: owner check `and` permission): only the call is wrapped, the rest
   stays byte-for-byte (Task 1, doi-luat unwrap-equals-old).
3. A role changed between two statements of one transaction holds from the next statement — the InitPlan is per statement,
   not per session (Task 1, case doi-vai on `listing_events`).
4. A session with no company chosen, a locked and a removed member read nothing on both databases (Task 1, ai-doc-gi rows).
5. Running 063 twice changes nothing (Task 1, doi-luat second-run case).

---

### Task 1: The test, red first

`independent: false` · serves E1, E2, E6, E7 (AC-1, AC-2, AC-3, AC-4)

**Files:**

- Create: `tests/db/hoi-quyen-mot-lan-moi-luat.db.test.ts`

**Interfaces:**

- Consumes: `world(suffix, undefined, 62)`, `dropWorld`, `World` from `./bang-quyen-world`; `migrate(name)` from `./helpers`;
  `withCompany` from `@/modules/identity/with-company`.
- Produces (exported for nobody; module-local, pure, so red cases feed them synthetic rows):
  - `type Rule = { tablename: string; policyname: string; permissive: string; roles: string[]; cmd: string; qual: string | null; with_check: string | null }`
  - `scanRules(rules: Rule[]): string[]` — one message per offending rule:
    `policy calls app.allowed per row: <table>.<policy>` or
    `policy wraps app.allowed in a correlated sub-select: <table>.<policy>`.
  - `compareRules(before: Rule[], after: Rule[]): string[]` — empty when every difference is a wrap; else
    `policy changed beyond the sub-select: <table>.<policy> <column>` (column one of `permissive`, `roles`, `cmd`, `qual`,
    `with_check`, `added`, `removed`).
  - `unwrap(expr: string): string` — replaces each `( SELECT app.allowed('<x>'::text) AS allowed)` by `app.allowed('<x>'::text)`.

- [ ] **Step 1: Write the test file.** Header comment in the style of `can-cho-hoi-quyen-mot-lan.db.test.ts` naming the five
      groups. `const MIGRATION = "db/migrations/063_hoi_quyen_mot_lan_moi_luat.sql"`. Groups and assertions:
  - `quet-luat` (pure): `scanRules` on synthetic rows → `[]` for a wrapped rule; the bare message for
    `qual: "(app.allowed('viewListings'::text) = 'company'::text)"`; the correlated message for
    `qual: "(( SELECT app.allowed(t.action) AS allowed FROM t WHERE t.id = x.id) = 'company'::text)"`.
    Live: on the world after `migrate`, `scanRules(await rules(w))` equals `[]`; and for each table that has a wrapped rule,
    `explain select 1 from <table>` under the list agent of A has no `SubPlan` line whose subtree mentions `app.allowed`.
  - `doi-luat`: `compareRules` pure red case — the same rule with `permissive` `RESTRICTIVE` → `PERMISSIVE` gives
    `policy changed beyond the sub-select: listing_events.listing_events_read_by_permission permissive`. Live: `before` =
    `rules(w)` on the world stopped at 062; apply `readFileSync(MIGRATION)` as owner; `compareRules(before, after)` equals `[]`;
    the set of changed names equals the set of rules whose `qual` or `with_check` matches a bare call (expect 50); apply again →
    `rules` unchanged.
  - `ai-doc-gi`: seed as owner in A and B rows of `listings`, `listing_events`, `contacts`, `owner_calls` (copy column lists
    from the inserts of `tests/db/nhac-coc-tam-ngung-gia.db.test.ts`); pin `const SEEN: Record<table, Record<caller, number>>`
    written by hand from `ontology/actions.yaml` (11 callers of the 062 test: LA, BA, TL, CA, two-roles, X in A, X in B,
    outsider Y in A, locked, removed, LA with no company). Assert the counts equal `SEEN` before 063 and after 063, every
    caller with the right reads > 0, nobody reads a row whose `company_id` is not the chosen company. Writes: as LA in A
    insert and update one `listings` row and one `listing_events` row in A (allowed per `SEEN_WRITE`), as a role without the
    right (permission row deleted then restored, as the 062 test does) and into B — result `ok` or SQLSTATE `42501`, equal
    before and after. Red case: after 063, owner runs `alter policy <company policy of listing_events> using (true)`;
    the count check fails with `rows of another company visible: listing_events.<policy>`.
  - `mot-lan`: `explain` of the `STATUS_EVENTS` text (copy from `src/modules/listings/today-read.ts`) under LA of A:
    before 063 a `Filter:` line contains `app.allowed(`; after 063 none does and an `InitPlan` line exists.
  - `doi-vai`: on `listing_events` after 063, the 062 test's `[2, 0, 2]` pattern — a role changed between two statements of
    one transaction holds from the second statement.

- [ ] **Step 2: Run it, expect red.** Run (Mini M6, slot granted):
      `NO_COLOR=1 DB_LANE=c DB_PORT=5581 bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh moi-luat`
      Expected: pure cases pass; live cases fail with `ENOENT … 063_hoi_quyen_mot_lan_moi_luat.sql`.

- [ ] **Step 3: Commit** `test(db): RLS asks permission once per statement on every rule (red)`.

### Task 2: Migration 063

`independent: false` (needs Task 1) · serves E1–E3, E6, E7

**Files:**

- Create: `_acceptance/doc-moc-nhac-nhanh-e10-cua/rang/sinh-063.sql` (generator, kept for review)
- Create: `db/migrations/063_hoi_quyen_mot_lan_moi_luat.sql`

**Interfaces:**

- Consumes: the `Rule` shape of Task 1 (the generator reads the same `pg_policies` columns).
- Produces: the migration file Task 1 reads by path.

- [ ] **Step 1: Write the generator.** One `select` over `pg_policies` of a database stopped at 062 that emits, for each
      rule whose `qual` or `with_check` has a bare `app.allowed(`, one line
      `alter policy <policyname> on <schemaname>.<tablename> [using (<qual wrapped>)] [with check (<with_check wrapped>)];`
      ordered by table then policy. Wrapping: `regexp_replace(expr, '(?<!SELECT )app\.allowed\(''(\w+)''::text\)', '( SELECT app.allowed(''\1''::text) AS allowed)', 'g')`.
- [ ] **Step 2: Generate.** On Mini M6, build a scratch DB at 062 (`migrate` with `upTo` 62 through the lane DB), run the
      generator, paste the 50 lines into the migration under a Vietnamese header modeled on 062: why (E10 535 ms on CI, 175 of
      236 ms in per-row checks), that once and per row give the same answer, that locked, removed and no-company callers still
      read nothing, that who reads what is unchanged, that every rule stays RESTRICTIVE, how to roll back (the 062 header way).
- [ ] **Step 3: Run Task 1's test, expect green.** Same command as Task 1 Step 2. Expected: all groups pass, doi-luat reports
      50 changed rules.
- [ ] **Step 4: Commit** `fix(db): ask the read and write permission once per statement on every rule`.

### Task 3: Speed, isolation, permission table

`independent: false` (needs Task 2) · serves E3, E4, E5 (AC-5, AC-6)

**Files:** none changed.

- [ ] **Step 1:** `… chay.sh e10` on Mini M6. Expected: E10 green, median ≤ 143 ms.
- [ ] **Step 2:** `… chay.sh cach-ly` and `… chay.sh bang-quyen`. Expected: both exit 0.
- [ ] **Step 3:** `make check` on Mini M6. Expected: exit 0. Then `make log m="063: RLS asks permission once per statement on 50 rules — doc-moc-nhac-nhanh-e10-cua"` and commit the log fragment.

### Task 4: Ship to CI

`independent: false` (needs Task 3)

- [ ] **Step 1:** push the branch, open the PR (body in Vietnamese, names the T3 tier and the owner's Hỏi-1 answer).
- [ ] **Step 2:** read the median line of E10 in job `e2e-db-phan` `cach-ly-bai-db` of the PR run; expected < 300 ms.
      The link and the line go into the evidence of E3.
