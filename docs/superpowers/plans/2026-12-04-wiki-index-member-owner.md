# wiki-index-member-owner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `make check` stops printing its two warnings (drawn wiki index length, `Member` with no owning module) while
the 80-line ceiling still guards the hand-written part of the wiki entry page.

**Architecture:** PR #174 already has two of three changes on `chore/member-owner`: `owns: [Company, Member]` for
`identity` in `architecture/modules.yaml`, and `tools/wiki_lint.py` skipping the length check for a drawn index. This
plan adds what the owner chose at Gate 1 (Hỏi-1, option a): the same 80-line ceiling on `wiki/index.head.md`. It also
adds the decision page that `architecture/modules.yaml` asks for when an owner changes.

**Tech Stack:** Python 3 (`tools/wiki_lint.py`), Vitest (`tests/`), Markdown wiki pages checked by `make check`.

**Spec:** `docs/superpowers/specs/2026-12-04-wiki-index-member-owner-design.md`. The contract is
`_acceptance/wiki-index-member-owner/contract.md` (approved 2026-12-04) and the evals are in `evals.yaml` next to it.

## Global Constraints

- The ceiling stays 80 lines. The warning text stays `<n> lines; keep the entry page short (< 80)`. Only the path
  changes: `wiki/index.head.md` for the head, `wiki/index.md` for a hand-kept index.
- Do not change how `make derived` draws `wiki/index.md` (OOS-1).
- Do not touch `src/modules/imports/store.ts` reading `company_members` (OOS-2). Do not change any other entity's
  owner (OOS-3).
- Code, comments and test names are in English. The wiki page body is in Vietnamese, following `design/language.md`.
- The decision page follows `ontology/page-types.yaml`: front matter `type: decision` and `title`, with sections
  `Status`, `Context`, `Decision`, `Consequences`.
- Do not edit `governance/`, `.github/workflows/` or `eslint.config.js`.

## Review Focus

1. `wiki/index.head.md` missing (an older repository with a hand-kept index): no warning and no crash. Task 1, in
   the existing hand-index test.
2. `wiki/index.head.md` at exactly 80 lines: no warning, because the rule is `> 80`. Task 1 pins this boundary in the
   same test as 90 lines.
3. A hand-kept index that is tracked in git: still warned (the `is_tracked` branch of `ledgers.shape_of`). Task 1.
4. Decision number 0062 is also used on the unmerged branch `origin/claude/them-can-6d1e12` (no PR, last commit
   2026-11-30). Whichever branch merges second gets the `decision number 0062 used by …` error from
   `check_decision_numbers`, and that branch renumbers. This plan keeps 0062 because `evals.yaml` E4 names it. The
   owner decides at Gate 1.5.
5. The decision page must point to 0022 by a relative link that resolves, or wiki-lint fails on the link. Task 2's
   verify step runs wiki-lint.

---

### Task 1: Ceiling on the hand-written head of the wiki entry page

`independent: true` · serves E1, E2, E5, E6 (AC-1, AC-2, AC-5, AC-6)

**Files:**

- Modify: `tools/wiki_lint.py:351-358` (the length check in `check_wiki`)
- Test: `tests/wiki-lint-index-length.test.ts`

**Interfaces:**

- Consumes: the `drawn_index` flag already computed in `check_wiki` (`tools/wiki_lint.py:262`).
- Produces: a module constant `ENTRY_PAGE_MAX_LINES = 80` and a helper
  `check_length(root: Path, rep: Report, page: Path) -> None`. The helper warns `rel(root, page)` with
  `f"{n} lines; keep the entry page short (< {ENTRY_PAGE_MAX_LINES})"` when the page exists and has more lines than
  the ceiling.

- [ ] **Step 1: Write the failing tests** in `tests/wiki-lint-index-length.test.ts`. E2 pins exactly four tests
      (`4 passed`), so add two tests and fold the boundary cases from Review Focus into them and into the existing
      hand-index test:
  - New: `"break: the hand-written head of a drawn index, 90 lines, is warned"`. Write 90 lines to
    `wiki/index.head.md` in the copy. Expect `lengthWarnings(dir)` to equal
    `["wiki/index.head.md: 90 lines; keep the entry page short (< 80)"]`. Then rewrite the head with exactly 80
    lines and expect `[]`.
  - New: `"break: an index kept by hand and tracked in git is still warned"`. In the copy, run `git init -q`, write
    the 110-line hand index, then `git add -f wiki/index.md`. Expect
    `["wiki/index.md: 110 lines; keep the entry page short (< 80)"]`.
  - Existing hand-index test: also delete `wiki/index.head.md` from the copy first, as an older hand-kept
    repository would have no head file. The expectation does not change, which pins Review Focus 1 (no crash, no
    extra warning).
- [ ] **Step 2: Run and see the 90-line case fail**
      Run: `npx vitest run tests/wiki-lint-index-length.test.ts`
      Expected: the head test fails with `[]` received. The git-tracked test already passes, because the existing code
      handles it; it is a guard.
- [ ] **Step 3: Implement.** Add `ENTRY_PAGE_MAX_LINES` and `check_length`. In `check_wiki`, call
      `check_length(root, rep, wiki / "index.head.md")` always. Call `check_length(root, rep, index)` only when
      `not drawn_index`. Keep the existing comment, reworded to cover both calls.
- [ ] **Step 4: Run the tests and the round's probe**
      Run: `npx vitest run tests/wiki-lint-index-length.test.ts && node --test _acceptance/wiki-index-member-owner/rang/two-way.mjs`
      Expected: `4 passed` from vitest. From node: `tests 10` and `pass 10` (the `longHead` break now turns red with its
      pinned message).
- [ ] **Step 5: Commit** — `fix: hold the hand-written head of the wiki index to the 80-line ceiling`

### Task 2: Decision page — Member belongs to identity

`independent: true` · serves E1, E4, E5 (AC-1, AC-4, AC-5)

**Files:**

- Create: `wiki/decisions/0062-member-thuoc-identity.md`
- Modify: `wiki/entities/member.md` (add the new decision to `sources`)

**Interfaces:**

- Consumes: nothing from Task 1.
- Produces: the page that E4's judge reads by that exact path.

- [ ] **Step 1: Write the page.** Front matter has `type: decision` and
      `title: Member thuộc module identity`. Under `links`, list `architecture/modules.yaml`,
      `ontology/entities/Member.yaml` and `src/modules/identity/members.ts`. Under `sources`, list
      `"user, 2026-12-04 (Cổng Phạm vi wiki-index-member-owner: «duyệt»)"`,
      `_acceptance/wiki-index-member-owner/contract.md` and `wiki/decisions/0022-moi-nguoi-gan-vai.md`. The sections:
  - **Status:** Accepted, 2026-12-04.
  - **Context:** `boundaries.py` warned that `Member` had no owning module.
  - **Decision:** `identity` owns `Member`. Three reasons: its description in `modules.yaml` already names
    members, `members.ts` reads `company_members`, and decision 0022 put inviting and assigning roles in
    identity. Link 0022 relatively, as `0022-moi-nguoi-gan-vai.md`.
  - **Consequences:** another module reaches `Member` only through identity's public doors. The `imports` module
    still reads `company_members` directly, and that is out of scope here (OOS-2).
- [ ] **Step 2: Verify**
      Run: `python3 tools/wiki_lint.py --root . --json && node _acceptance/wiki-index-member-owner/rang/owner-of-member.mjs`
      Expected: wiki-lint prints 0 errors. owner-of-member prints `…each with one owner; Member owned by identity`.
- [ ] **Step 3: Commit** — `docs: record why Member belongs to identity`

### Task 3: Round check and hand-off to S4

`independent: false` (needs Tasks 1 and 2) · serves E1, E3, E5, E6

- [ ] **Step 1:** Run `node _acceptance/wiki-index-member-owner/rang/warnings-zero.mjs`. It must report
      `0 errors, 0 warnings`.
- [ ] **Step 2:** Run `make check`. It must exit 0.
- [ ] **Step 3:** Run the S3 design floor block from the feature-loop skill (`design-floor-s3.mjs`). This round
      touches no UI, so nothing should change.
- [ ] **Step 4:** Set the contract to `status: implemented` with the Edit tool, commit
      (`docs(acceptance): wiki-index-member-owner implemented`), then run the S4 Workflow.
