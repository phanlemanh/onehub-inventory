# ho-so-va-cac-san-cua-toi (row IA-2) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task, in
> the main loop of the lane session (feature-loop S3). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish row IA-2 «Hồ sơ của tôi and Các sàn của tôi» on draft PR #240: the person's group of the settings entry
holds Profile, Appearance, My companies; the entry opens Profile; a person switches company from My companies.

**Architecture:** Built before the Scope Gate (for the gate's pictures) and kept: the shared `SettingsRow` block in
`src/components/candidate/settings-row.tsx`, Appearance on that block, the two pages under `src/app/(app)/settings/`,
the two labels, the `settings-page` family file, the screen register entries, and the switch door that now answers why
a move failed (`SwitchOutcome`). Left: the owner's Hỏi-1 choice in the entry (redirect and account-menu shortcut), the
IA-1 assertions approved for change, the browser cases (E2, E4), the proof sections owed at `implemented`, and the
hand-over to S4.

**Tech Stack:** Next.js 16 App Router, Vitest + testing-library, Playwright with the lane DB (`DB_LANE=i DB_PORT=5592`),
Python proof gate (`tools/proof_gate/check.py`), acceptance-gate kit 3.6.0.

**Spec:** `_acceptance/ho-so-va-cac-san-cua-toi/contract.md` (approved 2026-12-08 by Manh Phan),
`_acceptance/ho-so-va-cac-san-cua-toi/design.md`, `design/patterns/trang-cai-dat.md`.

## Global Constraints

- File zone (G-0712-67, -68, -69, -70, -72): `src/app/(app)/settings/profile/**`, `settings/companies/**`,
  `settings/routes.ts`, `settings/copy.ts`, `settings/appearance/appearance-choice.tsx`, `src/app/(app)/nav.ts`,
  `src/app/(app)/company-switch.tsx`, `src/components/candidate/settings-row*`, `ontology/labels.yaml` (+ `make gen`),
  `design/screens/{profile,my-companies,appearance,_shared}.yaml`, `design/patterns/trang-cai-dat.md`,
  `design/structure.yaml` (append), `tests/e2e-db/screens.spec.ts`, `tests/vai-man-so-man.test.ts`,
  `tests/coverage-matrix.test.ts`, `tests/ho-so-va-cac-san-cua-toi.*`, `tests/e2e-db/ho-so-va-cac-san-cua-toi.spec.ts`,
  `wiki/**`; and, because the owner chose Hỏi-1 lối A: `next.config.ts`, `src/app/(app)/layout.tsx`,
  `tests/ia-dat-ten.test.ts`, `tests/mot-cho-cai-dat.test.ts`, `tests/e2e-db/mot-cho-cai-dat.spec.ts`.
- Shared files with #221 and #238 (`nav.ts`, `labels.yaml`, `screens.spec.ts`, `vai-man-so-man.test.ts`): add lines only,
  keep the rail «… · Liên hệ · Cài đặt»; #240 merges after #221 and #238.
- No `db/`, no migration. No real personal data: `[Tên]`, `[Sàn A]`, `0900 000 0xx`.
- IA-1 assertions stay exact-equality; changed only per ledger d-20261207T233550Z-31.
- Full `make test` before every commit touching `src/` or `tests/`. No `make check`, `make e2e` or the base line while
  another lane holds the s4 lock (G-0712-74): ask G for a slot.
- Labels from `ontology/labels.yaml`; sentences in `settings/copy.ts`.

## Review Focus

1. A session with no company chosen: the account menu and `/settings` still land on Profile, and Profile reads the
   name and email without a company (E2 «none chosen» case opens `/settings` first).
2. A company name of 60 characters with no space: the row title wraps (`wrap-anywhere`) and the «Đổi sang» button
   stays on screen at 360 (E4 long-name case measures the button's box inside the viewport).
3. A double press on «Đổi sang»: the second press does nothing while the first is in flight (E1 «every button is off»
   already; E2 checks one PUT in the network log).
4. The person removed from the target company between page load and press: the 403 sentence names that company (E1
   `not-member` case; E2 deletes the membership row before the press).
5. Dark theme of the «Đang làm» badge: contrast passes axe (E4 runs axe in dark at four widths).

---

### Task 1: The entry opens Profile (Hỏi-1 lối A)

**Files:** Modify `next.config.ts:23-25`, `src/app/(app)/layout.tsx:22,57`; Test `tests/ho-so-va-cac-san-cua-toi.test.tsx`,
`tests/ia-dat-ten.test.ts:145`.

- [ ] **Step 1:** In E1 add case «the entry's root and the account menu open Profile»: `(await nextConfig.redirects())`
      contains `{ source: "/settings", destination: "/settings/profile", permanent: false }`; layout source contains
      `{ title: label("Settings"), href: PROFILE_HREF }`. Run `npx vitest run tests/ho-so-va-cac-san-cua-toi.test.tsx` → fails.
- [ ] **Step 2:** `next.config.ts` redirect destination `PROFILE_HREF` path; `layout.tsx` imports `PROFILE_HREF` and uses it
      for `settingsShortcut`. Update `tests/ia-dat-ten.test.ts:145` to `href: PROFILE_HREF` (ledger -31).
- [ ] **Step 3:** E1 and `tests/ia-dat-ten.test.ts` pass; break case: destination back to appearance → the new case fails.

independent: false · serves E1, E2

### Task 2: IA-1 assertions follow the approved design

**Files:** `tests/mot-cho-cai-dat.test.ts:127,171-181,240`, `tests/e2e-db/mot-cho-cai-dat.spec.ts:218`,
`tests/ia-dat-ten.test.ts:110`.

- [ ] **Step 1:** Person group `[Giao diện]` → `[Hồ sơ của tôi, Giao diện, Các sàn của tôi]` (by `label()`), exact equality;
      address list gains `/settings/profile`, `/settings/companies`; screens list gains `profile`, `my-companies`.
- [ ] **Step 2:** `npx vitest run tests/mot-cho-cai-dat.test.ts tests/ia-dat-ten.test.ts` → green. The e2e line runs in Task 4.

independent: true · serves E1, E3, E4

### Task 3: Proof at `implemented` and the screen register

**Files:** `_acceptance/ho-so-va-cac-san-cua-toi/chung-minh-man.md`, `design/structure.yaml` (append the settings-row
block), `tests/vai-man-so-man.test.ts`, `tests/coverage-matrix.test.ts` (only if they list screens by hand).

- [ ] **Step 1:** Fill the sections the proof gate owes at `implemented` (Khối dùng, Trạng thái đã dựng, Khổ đã chụp).
- [ ] **Step 2:** `python3 tools/proof_gate/check.py` → every open screen proven; `node` so-man check of the design state
      table → no red.
- [ ] **Step 3:** `npx vitest run tests/vai-man-so-man.test.ts tests/coverage-matrix.test.ts` → green.

independent: true · serves E3

### Task 4: Browser cases on the lane DB (E2, E4)

**Files:** Create `tests/e2e-db/ho-so-va-cac-san-cua-toi.spec.ts`; Modify `tests/e2e-db/screens.spec.ts` (two screens in
the axe list, light and dark).

- [ ] **Step 1:** Seed in the spec: «[Tên] Hai Sàn» CompanyAdmin of [Sàn A] and BuyerAgent of [Sàn B]; «[Tên] Một Sàn» in
      [Sàn A]; a 60-character name and company. Cases named `AC-1` … `AC-7`, `AC-9`, `AC-10` exactly as E2 and E4 expect,
      four widths; `HO_SO_ANH` saves the E5 frames.
- [ ] **Step 2:** `bash _acceptance/ho-so-va-cac-san-cua-toi/rang/chay.sh E2` and `… E4` → pass. Break cases: drop
      `router.refresh()` → AC-5 fails «switch did not reach the screen»; show the button to a one-company person → AC-6
      fails; add `truncate` to the row value → AC-10 fails «long name cut».
- [ ] **Step 3:** `tests/e2e-db/mot-cho-cai-dat.spec.ts` AC-7 and the group case pass with the three items.

independent: false (after Tasks 1–2) · serves E2, E4, E5

### Task 5: Commit, wiki, hand-over to S4

- [ ] **Step 1:** `make test` → exit 0; commit the code (`feat(settings): …`) and tests.
- [ ] **Step 2:** `make log m="IA-2 Hồ sơ của tôi và Các sàn của tôi — #240"`; `wiki/entities` unchanged (no entity
      behaviour change).
- [ ] **Step 3:** Ask G for a heavy slot, then `make check` → green; push; PR #240 body gets the sections «tệp dùng chung
      với #221/#238», «bài kiểm của IA-1 đổi theo thiết kế đã quyết», the two new labels.
- [ ] **Step 4:** Contract `status: implemented`; request the s4 lock from G; before the Evidence Gate fetch main after
      #221 and #238, keep both sides.

independent: false · serves all
