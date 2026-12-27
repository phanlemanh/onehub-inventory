# Bộ kiểm cách ly không đỏ oan — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove the two false reds of the company isolation runner (a case name looked up through a pipe; every migration
re-applied to 53 scratch databases) without dropping a case, a break file, a pinned line, an assertion or raising a deadline.

**Architecture:** `db/scripts/cach-ly.sh` applies the migrations twice only: to `…_lanh` and to `…_dang_nhap`. `…_mau` is a
clone of `…_lanh`, compared with `…_dang_nhap` in every run, and each clone-break database is a clone of `…_mau`. Three
guards stop a run that could be green for the wrong reason: the template differs, something sits at database level, a break
file left a trace on a cluster role.

**Tech Stack:** bash, psql, PostgreSQL catalogs, Vitest (`vitest.db.config.ts`), TypeScript compiler API for E9.

**Spec:** `_acceptance/cach-ly-khong-do-oan/design.md` and `contract.md` (scope approved 2026-12-24; Hỏi-1: clones allowed,
the template is compared with a from-scratch build in every run).

## Global Constraints

- Code starts only on a tree that has #399 (in main) and DT-11. Until then this plan is the only file written.
- Not touched in `cach-ly.sh`: the head of the file down to `set -uo pipefail`, `CA_SQL`, `CA_LENH`, `pha_thu_tep`,
  `pha_thu_ghim`, the line `TEN_TOI_DA=63`, the two `trap` lines. The head comment says «thirteen break cases … each file on
  its own scratch database»: still true.
- Not touched in `cach-ly-hai-luot.db.test.ts`: `ownNames`, `isOwn`, `dropOwn`, `likePrefix`, `namesLike`,
  `const tag = OWN + "a"…`. No deadline constant changes in either test file.
- Not touched at all: `db/scripts/migrate.sh`, `db/scripts/psql.sh`, `db/migrations/**`, `db/tests/**`.
- Files written (area granted by G): `db/scripts/cach-ly.sh`, `tests/cach-ly-so-ca.test.ts` (new),
  `tests/db/cach-ly-ban-mau.db.test.ts` (new), `tests/db/cach-ly.db.test.ts`, `tests/db/cach-ly-hai-luot.db.test.ts`,
  `_acceptance/cach-ly-khong-do-oan/**`; plus the one log entry that `make log` writes.
- `…_lanh` stays the first database made. Every database goes through `fresh_db`.
- No silent fallback: a clone that Postgres refuses, or a missing template, is red with the cause in the output.
- Output of a green run is the old output line for line, in the old order.
- Comments and test names in English, runner messages in Vietnamese as today.
- DB lane c, port 5581, on a granted slot only. The whole of `tests/db` runs before the push (G, 21/12), three workers.

## Review Focus

1. Another test creates the role `anon` between the two migration runs of one isolation run: 12 migrations then issue
   `revoke … from anon`, which writes an explicit ACL equal to the default. The comparison must stay silent (Task 3).
2. Another test grants `quy_hang_app` to a temporary role while a run is going (`vai-dang-nhap.db.test.ts` does): the role
   snapshot must stay silent (Task 5).
3. Two runs at once on one cluster, both applying 008: the snapshot must stay silent (Task 5; the existing two-run case).
4. A run killed between the clone of the template and its use leaves no `…_mau` behind (Task 2).
5. `CACH_LY_NHAN` as long as the name limit allows today: `…_mau` is shorter than `…_dang_nhap`, so no tag accepted today is
   refused tomorrow (Task 2; existing case «nhãn vừa đủ dài»).

---

### Task 1: The lookup without a pipe

`independent: true` · serves E1, E2 (AC-1, AC-2)

**Files:** Modify `db/scripts/cach-ly.sh` (`chay_bo_kiem`). Test: `tests/cach-ly-so-ca.test.ts` (new).

- [ ] **Step 1: Write the test** from the draft in the shared notes (`nhap-cach-ly-so-ca-khong-qua-ong/cach-ly-so-ca.test.ts`),
      with case names that match the `-t` filters of `evals.yaml` E1 and E2. Add to E2 the red direction: a copy of the runner
      whose match drops the two newlines accepts `ca`, so the line `HỎNG ca: ca không có trong danh sách` is missing.
- [ ] **Step 2: Run it, expect red** on the current runner: `HỎNG ca-dau: ca không có trong danh sách`.
      Run: `npx vitest run tests/cach-ly-so-ca.test.ts --coverage.enabled=false`
- [ ] **Step 3: Apply the draft patch** (`cach-ly-sh.patch`): the list between newlines, matched with `case`.
- [ ] **Step 4: Run it, expect green.** Commit `fix: the isolation runner looks up a case name without a pipe`.

### Task 2: One template, 51 clones

`independent: false` · serves E3, E4, E7 (AC-3, AC-4, AC-7)

**Files:** Modify `db/scripts/cach-ly.sh`. Test: `tests/db/cach-ly-ban-mau.db.test.ts` (new).

**Interfaces — produces:**

- `fresh_db <db> [<template>]` — as today; with a second argument the statement is `create database <db> template <template>`.
  Postgres's own message reaches stderr when it refuses.
- `mau` — `cach_ly_${nhan}_mau` once cloned **and** compared, else the empty string. Every break case reads only this.
- Test helpers, module-local: `runRunner(opts: { runner?: string; tests?: string; migrations?: string; psqlLog?: string })`
  → `{ code, out, creates: string[], applies: number }`. `psqlLog` puts a wrapper in `PSQL` that records each call's arguments
  and standard input's first line, then calls the real psql. `applies` counts calls that carry `-1 -f -`.
- `brokenRunner(find: string, replace: string): string` — a copy of `db/scripts/` in a temp folder with exactly one
  replacement; throws when `find` does not occur exactly once.

- [ ] **Step 1: Write three cases.**
  - `applies each migration twice`: `applies` equals `2 * N`, N counted from the migrations folder; the same with one more break
    file in a copied `db/tests`. Red: the runner of the merge base gives `áp migration <số> lần, cần <2 × N>`.
  - `a migration that fails`: a copied migrations folder with a last file `create tabl x;`. Exit is not 0, `HỎNG ap-hai-lan` is
    printed, every `pha-thu-*` case of `CA_LENH` has a line with `không dựng được bản phá`, no name in `creates` ends in
    `_mau`, `applies <= 3 * N`. Red: a runner that makes the template whatever the migration result.
  - `a killed run leaves no template`: SIGTERM once `…_mau` exists; no database with the run's tag is left.
- [ ] **Step 2: Run, expect red** (`-t "applies each migration twice"`).
- [ ] **Step 3: Implement.** Order in the file: step 1 as today → clone `…_mau` from `…_lanh`, only when `ap-hai-lan` is ok →
      build `…_dang_nhap` with `migrate.sh`, keeping its result in `rc_dang_nhap` and printing nothing → step 2 (suite on
      `…_lanh`) → step 3 with `fresh_db "$db" "$mau"` → step 4 as today, reading `rc_dang_nhap` where it built the database.
      With `mau` empty, a break case records `không dựng được bản phá` without making a database. When `…_dang_nhap` failed to
      build there is nothing to compare with: `mau` becomes empty.
- [ ] **Step 4: Run the three cases, then** `tests/db/cach-ly.db.test.ts` and `tests/db/cach-ly-hai-luot.db.test.ts`: green.
- [ ] **Step 5: Commit** `perf: the isolation runner clones one migrated template for its break databases`.

### Task 3: The template is compared with a real build

`independent: false` · serves E5 (AC-5)

**Files:** Modify `db/scripts/cach-ly.sh`. Test: `tests/db/cach-ly-ban-mau.db.test.ts`.

**Interfaces — produces:**

- `LOAI_VAT=(luoc-do bang cot chinh-sach ham rang-buoc trigger chi-muc kieu quyen-mac-dinh phan-mo-rong so-migration dong-nap)`
- `ke_vat <db>` — one line per object, `<loại>\t<tên>\t<md5 of what it is>`, sorted; every schema except `pg_*` and
  `information_schema`. Fails when psql fails or prints nothing.
- `so_mau <db a> <db b>` — `<loại> <tên>` for each object that differs or is on one side only, each name once; exit 2 when
  one side could not be read. Prints nothing when equal.

Rules the implementer cannot guess:

- Privileges are compared by effect, not by text: `aclexplode(coalesce(acl, acldefault(kind, owner)))` reduced to
  (grantee name or `PUBLIC`, privilege, grantable), sorted. The grantor is left out.
- Owners, roles and namespaces by name, never by oid.
- Function: owner, privileges, `prosecdef`, `proconfig`, volatility, language, `md5(prosrc)`. Policy: command, permissive, role
  names sorted, `polqual`, `polwithcheck`. Trigger: `tgenabled` too. View: `reloptions` and `pg_get_viewdef`.
- `dong-nap`: for each table that has rows, md5 of each row as `jsonb` without columns of type `date`, `timestamp`,
  `timestamptz` and without columns whose default calls a random uuid function. The name is `<table>`. psql `\gexec` builds
  the per-table queries, so it stays one session per database.

- [ ] **Step 1: Write the case** `template differs`, part one: two databases, one through `migrate.sh`, one clone. Equal gives `[]`.
      Then a table of 24 rows `{ kind, sql, names }` in the order of `evals.yaml` E5, each on a new clone, `so_mau` equal to
      `names`. `expect(rows).toHaveLength(24)`; every member of `LOAI_VAT`, read from the runner, has a row or an explicit
      `{ kind, empty: true }` with a count query that returns 0.
- [ ] **Step 2: Add part two**: a runner that breaks the template right after the clone
      (`alter table public.agreements no force row level security`), and one that breaks `…_dang_nhap`. Exit is not 0, a HỎNG
      line names `agreements`, no line has `[pha-thu`, no `ca đạt, vai`. Red: the same break with the call of `so_mau` removed
      does reach `[pha-thu`.
- [ ] **Step 3: Add the false-red case** (Review Focus 1): `…_lanh` migrated, then the role `anon` is created, then the second
      database migrated; `so_mau` prints nothing. It runs on its own cluster (`startOwnCluster`), because roles are shared.
- [ ] **Step 4: Run, expect red. Implement.** The runner compares before it starts step 2. A difference prints
      `HỎNG mau-khac-ban-ap: <loại> <tên>` for each and stops with exit 1 before the first break database.
- [ ] **Step 5: Run, expect green. Commit** `feat: the isolation runner compares its template with a real build in every run`.

### Task 4: What a clone does not carry

`independent: false` · serves E6 (AC-6, database level)

**Files:** Modify `db/scripts/cach-ly.sh`. Test: `tests/db/cach-ly-ban-mau.db.test.ts`.

**Interfaces — produces:** `cap_co_so <db>` — one line per finding: `cấu hình <tham số>`, `cấu hình <tham số> của vai <vai>`
(both from `pg_db_role_setting` with this database), `quyền <quyền> của <vai>` (from `datacl`, compared by effect with
`acldefault('d', datdba)`), `chủ <vai>` when the owner is not the role that runs.

- [ ] **Step 1: Write the case** `database level`, first half: three copied migrations folders, each with one more last file
      (`alter database … set work_mem`, `alter role quy_hang_app in database … set work_mem`,
      `grant create on database … to quy_hang_app`, the name from `current_database()` in a `do` block). Each run exits not 0,
      names the setting or privilege, and has no `[pha-thu` line. Control: the same folder with no extra file reaches `[pha-thu`.
      Red: a runner without the guard reaches `[pha-thu` on the first folder.
- [ ] **Step 2: Run, expect red. Implement** before the clone, on `…_lanh`: `HỎNG cap-co-so-du-lieu: <finding>`, exit 1.
- [ ] **Step 3: Run, expect green. Commit** `feat: the isolation runner stops on settings and grants a clone does not carry`.

### Task 5: A break file that leaves a trace on a role

`independent: false` · serves E6 (AC-6, cluster roles)

**Files:** Modify `db/scripts/cach-ly.sh`. Test: `tests/db/cach-ly-ban-mau.db.test.ts`.

**Interfaces — produces:** `chup_vai` — one line per role `quy_hang_*`: attributes (super, inherit, createrole, createdb, login,
replication, bypassrls, connection limit; never the password), cluster-wide settings, and the roles **it is a member of** with
admin, inherit and set options combined over grantors (`bool_or`). Members **of** a `quy_hang_*` role are left out: other
tests make temporary ones on the same cluster.

- [ ] **Step 1: Write the case**, second half of `database level`, on its own cluster: a copied `db/tests` in which one
      clone-break file also runs `alter role quy_hang_app bypassrls`. Exit is not 0 and a HỎNG line names `quy_hang_app`; the
      unmodified copy has no such line; the test puts the role back. Red: a runner without the second snapshot names no role.
      Plus the false-red case (Review Focus 2): a temporary role made member of `quy_hang_app` between the two snapshots gives
      no line.
- [ ] **Step 2: Run, expect red. Implement**: snapshot before the first break database and after the last clone-break;
      difference prints `HỎNG vai-cum-doi: <vai>`, collected through `bao` so the final count is red. The run goes on: the
      login-role step has its own trace check.
- [ ] **Step 3: Run, expect green. Commit** `feat: the isolation runner names a cluster role a break file left changed`.

### Task 6: A red run says why

`independent: true` · serves E8, E9 (AC-8, AC-9)

**Files:** Modify `tests/db/cach-ly.db.test.ts`, `tests/db/cach-ly-hai-luot.db.test.ts` (message arguments only).

- [ ] **Step 1: Add** to each file the module-local `hongLines(out: string): string` — the lines that start with `HỎNG `, joined
      by newlines — and pass it as the message argument of the assertions on a run's exit code and on its list of faults.
      The control case keeps `r.out`, which already has them. No matcher, value, deadline or case changes.
- [ ] **Step 2: Write** `_acceptance/cach-ly-khong-do-oan/rang/chay.sh E8`: a fake runner that prints two known HỎNG lines and
      exits 1, in the place each file calls. Three cases red, each message with both lines. Red direction: the files of the
      merge base, `chay.sh E8: lời báo thiếu dòng HỎNG`. Also the quiet side the scope card asked for: a fake runner that exits 0
      with no HỎNG line leaves no `HỎNG` in any message.
- [ ] **Step 3: Write** `rang/chay.sh E9` with `rang/so-bai.mjs`: both versions parsed with the TypeScript compiler API;
      deadlines, case names, `skip`/`only`/`todo`, assertions with the message argument removed. Four red copies, messages as in
      `evals.yaml`. It prints three counts and is red when one is 0.
- [ ] **Step 4: Run E8 and E9, expect green. Commit** `test: a red isolation run shows its failing lines`.

### Task 7: Old and new side by side, then under load

`independent: false`, after Tasks 1 to 6 · serves E3, E10 (AC-3, AC-10)

**Files:** Create `rang/chay.sh` branches E3 and E10, `rang/tai-bon-luong.mjs`.

- [ ] **Step 1: E3.** The merge-base runner with only the lookup block replaced (the replacement is printed; more than that block
      is red), then the new runner: same tag, same Postgres, `diff` of stdout and stderr empty. Counts of cases, break files
      and pinned lines not lower. Red: one break file taken out of a copy is named.
- [ ] **Step 2: E10** as `evals.yaml` says: four workers, load that never stops before worker one, 200 clones each right after a
      session on the template closed, load and times printed, three red directions on the run's own log.
- [ ] **Step 3: Run E3 on the granted slot; run E10 on the Studio when no other heavy command runs.** Over 150 or 240 seconds,
      or one refused clone: report the numbers to the owner. No deadline moves.
- [ ] **Step 4: Commit** `test: measure the isolation runner against the old one and under four workers`.

### Task 8: Close

- [ ] `make log m="…"`, `make check`, the whole of `tests/db` with three workers, one table of every eval id with its exit code at
      the exact tip, then the grading round.

## Order

Task 1 and Task 6 touch different files and may run at the same time. Tasks 2 to 5 share `cach-ly.sh` and one test file: one after
the other. Task 7 needs all of them.
