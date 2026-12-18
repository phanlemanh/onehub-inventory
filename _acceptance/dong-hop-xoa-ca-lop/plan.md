# Đóng hộp xoá, cả lớp (hàng 18f) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** However the team lead closes the erase dialog on the Contacts screen, and whatever became of the erase, the screen says the true outcome — erased, not erased, or unknown — then reads again who is due.

**Architecture:** A read-only `GET /api/v1/contacts/[id]/erase` answers `{erased: boolean}` behind the same door as the POST. The dialog keeps one `Fate` value for its send; an unreadable answer (`fault`) turns into `checking` and asks the server. Every close way hands the grid one promise of the final `Fate`; one pure function `closeOutcome(fate, step)` in `erase-steps.ts` decides whether to reread and what to say, and the grid only applies it.

**Tech Stack:** TypeScript/Node 24, Next.js 16 route handlers, React 19, Vitest (jsdom and `vitest.db.config.ts`), Playwright (`playwright.db.config.ts`), axe.

**Spec:** `_acceptance/dong-hop-xoa-ca-lop/contract.md` (approved 2026-12-18, scope truth), `_acceptance/dong-hop-xoa-ca-lop/design.md` (D1–D4, UX state table), `_acceptance/dong-hop-xoa-ca-lop/evals.yaml` (E1–E18), `_acceptance/dong-hop-xoa-ca-lop/rang/chay.sh`, `decisions.jsonl` (seal `d-20261217T221118Z-19`; Hỏi-1, Hỏi-2, Hỏi-3 taken as recommended).

## Global Constraints

- Zone (G-1812-8): `src/modules/contacts/ui/**`, `src/app/api/v1/contacts/[id]/erase/route.ts` (add GET), `src/modules/contacts/contacts-http.ts` + `contacts-http.test.ts`, `src/modules/contacts/server.ts` only if wiring needs it, `tests/db/dong-hop-xoa*.db.test.ts`, `tests/dong-hop-xoa*.test.ts`, `tests/e2e-db/dong-hop-xoa*.spec.ts`, the 18b/18e tests named in design D4, `_acceptance/dong-hop-xoa-ca-lop/**`, one `wiki/log` entry. Anything else → ask G first.
- Never touch `ontology/`, `src/generated/`, `db/migrations/`, `db/tests/cach-ly.sql` (PR #337), `docs/plan/lo-trinh.json`, `.github/workflows/`.
- GET: read-only, through `withCompany`, `guarded(req, "eraseContactPersonalData", id, …)` plus the company erase cell (`erasesForCompany`) — no new action, no new cell. Answer body is exactly `{ "erased": true|false }`; unknown id or another company's id → 404 `not-found`; no cell → 403 `forbidden`. No write, no usage of a write as a probe.
- Copy (owner, Hỏi-2 and Hỏi-3), verbatim, built in `contacts-copy.ts` from `LABELS`:
  - `erase.unknown`: «Chưa rõ đã xoá tên và số chưa: máy chủ không trả lời. Tải lại trang — dòng của người này còn trên danh sách là chưa xoá.» (same line in the dialog and after close)
  - `erase.notErased`: «Chưa xoá tên và số của liên hệ này.» (verb from the `EraseContactPersonalData` label; «liên hệ» from the Contact label as the other lines do)
  - Existing lines unchanged: `done`, `thisOne`, `unfinished`, `already`, `failed`, `leftList`.
- `leftList` is said only when nothing was sent and the contact left the list (D3 last line).
- Closing with nothing sent sends nothing (18b promise, `xoa-du-lieu-khong-sot#d-20261217T053526Z-29`).
- No auto re-send after a lost answer (OOS-3). No copy of company data in browser storage.
- Sample data only `[Tên] …`, `0900 000 0xx`. Lane B: `DB_LANE=b DB_PORT=5584`.
- Before every commit: full `make test`. Add files by name, never `git add -A`. English code and commits (Conventional Commits).
- Old tests (AC-9): none removed, none loosened. A cell whose expected line changes because of D3 gets the new, truer line, and one `fix` line in `decisions.jsonl` names it.
- Batch: tests that need the machine (db, e2e, the whole suite) run only when `dieu-phoi xem` shows no lock held by another lane, or under the lane's own `s4` lock in S4.

## Review Focus

1. **A check answer that arrives after the dialog closed and after a new dialog opened for another contact** — the old outcome must still be said once for the old contact and never touch the new dialog. Test in Task 5 («hai hộp nối nhau»).
2. **The check says `erased: false` but a later retry erases** — the retry path stays the normal POST; doubt is cleared only by an answer. Test in Task 4 («hỏi nói chưa xoá rồi Thử lại»).
3. **Session expired between erase and check** — check answers 401: that is `unknown`, never «Chưa xoá». Model cell + Task 3 door test («hỏi hết phiên là chưa rõ»).
4. **Contact erased before by a colleague, answer lost** — check says `erased: true`; outcome is «Đã xoá…» which is true; no «already» claim needed. Model cell.
5. **Pressing «Xoá» twice fast while checking** — one POST only; the button stays busy through `checking`. Task 4 («một lần gửi khi đang hỏi»).

---

### Task 1: Server — the read-only «đã xoá chưa» check

serves AC-6 (E6) · independent

**Files:**
- Modify: `src/modules/contacts/contacts-http.ts` (add `erased` to `ContactsHandlers`, implement next to `erase`)
- Modify: `src/app/api/v1/contacts/[id]/erase/route.ts` (add `GET`)
- Modify: `src/modules/contacts/contacts-http.test.ts`
- Create: `tests/db/dong-hop-xoa.db.test.ts`

**Interfaces:**
- Produces: `ContactsHandlers.erased(req: Request, id: string): Promise<Response>`; HTTP `GET /api/v1/contacts/[id]/erase` → `200 {"erased": boolean}` · `404 not-found` · `403 forbidden` · `401` as `guarded` does.

- [ ] **Step 1: Unit tests (describe «hỏi đã xoá chưa») in `contacts-http.test.ts`** with the file's fake deps: erased row → `{erased:true}` and the body has exactly one key; active row → `{erased:false}`; removed-not-erased → `false`; no row → 404; door refuses → its code; no company cell → 403; the fake client records no `insert|update|delete|savepoint` statement.
- [ ] **Step 2: Run** `npx vitest run src/modules/contacts/contacts-http.test.ts -t "hỏi đã xoá chưa"` — FAIL (`erased` is not a function).
- [ ] **Step 3: Implement** `erased: (req, id) => guarded(req, "eraseContactPersonalData", id, …)`: in `run`, `erasesForCompany(client)` false → `throw new Refused("forbidden")`; `select (full_name is null) as erased from contacts where id = $1` (RLS keeps other companies out) → no row → `Refused("not-found")`; return `Response.json({ erased })`. Route: `export async function GET(req, ctx)` mirroring POST.
- [ ] **Step 4: Run** Step 2 command — PASS.
- [ ] **Step 5: DB tests** in `tests/db/dong-hop-xoa.db.test.ts`, describe «hỏi đã xoá chưa»: through the real handler on lane B Postgres — T of company A: erased → true, active → false, removed → false; P, K, S, B of company A → 403 (each role); T of company B asking for A's contact → 404 (isolation case, not in `cach-ly.sql`); row of the contact unchanged (`xmin` and `updated_at` equal before/after); response JSON has only `erased`. Run `DB_LANE=b DB_PORT=5584 npx vitest run -c vitest.db.config.ts tests/db/dong-hop-xoa.db.test.ts` — PASS.
- [ ] **Step 6: Commit** `feat(contacts): read-only check whether a contact was erased`.

### Task 2: The outcome rule — `Fate` and `closeOutcome`

serves AC-1–AC-5, AC-7, AC-8 (E1–E5, E7, E8 model side) · independent

**Files:**
- Modify: `src/modules/contacts/ui/erase-steps.ts`
- Modify: `src/modules/contacts/ui/contacts-copy.ts` (`erase.unknown`, `erase.notErased`)
- Create: `tests/dong-hop-xoa-mo-hinh.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export type Fate =
    | { kind: "none" }                              // nothing sent
    | { kind: "erased"; rest?: EraseRest }          // answer heard, or check said erased
    | { kind: "already" }                           // 409 erased
    | { kind: "refused"; shown: boolean }           // shown: the dialog showed why
    | { kind: "unknown" };                          // answer lost and check failed
  export interface CloseOutcome {
    reread: boolean;
    say: "done-or-left" | "not-erased" | "already" | "unknown" | "held";
  }
  export function closeOutcome(fate: Fate, step: EraseStep): CloseOutcome;
  ```
  `"done-or-left"`: after the reread, «Đã xoá tên và số…» when nobody is due, else `thisOne` + `unfinished`. `"held"`: today's 18b/18e close path (`said("held")`/`closeNeedsReread`), including `leftList`. `"not-erased"`: `notErased` + `unfinished` when the request still has people.
- Rule (D3): `none` → `{reread: closeNeedsReread(step), say:"held"}` · `refused, shown:true` → same as `none` · `refused, shown:false` → `{reread:true, say:"not-erased"}` · `erased` → `{reread:true, say:"done-or-left"}` · `already` → `{reread:true, say:"already"}` · `unknown` → `{reread:true, say:"unknown"}`.

- [ ] **Step 1: Model test** `tests/dong-hop-xoa-mo-hinh.test.ts`, describe «bảng đóng hộp — mô hình»: build `WAYS` (13 + «trước khi gửi»), `FATES` (13), `CHECK` (2) exactly as design D4; assert 225 cells, 64 impossible each with a reason string, 161 run; for each run cell compute the expected `Fate` from (way, fate, check) and assert `closeOutcome` per D3. Pin the root cell by name «ô gốc · mất · đã xoá · hết người» → `{reread:true, say:"done-or-left"}`. Copy: assert `C.erase.unknown` and `C.erase.notErased` equal the Global Constraints strings.
- [ ] **Step 2: Run** `npx vitest run tests/dong-hop-xoa-mo-hinh.test.ts` — FAIL.
- [ ] **Step 3: Implement** `Fate`, `CloseOutcome`, `closeOutcome` in `erase-steps.ts`; the two copy lines in `contacts-copy.ts`.
- [ ] **Step 4: Run** — PASS (225/64/161 printed by the test title).
- [ ] **Step 5: Commit** `feat(contacts): one rule for what closing the erase dialog says`.

### Task 3: Door — ask the server

serves AC-5, AC-6 · after Task 1 (HTTP shape only)

**Files:**
- Modify: `src/modules/contacts/ui/contacts-door.ts` (interface + live door + `lent` wrapper passes it through)
- Modify: the door's unit test file next to it (same folder) or `erase-paths.test.tsx` stand-in server: add `GET …/erase`.

**Interfaces:**
- Produces: `ContactsDoor.checkErased?(id: string): Promise<"erased" | "not-erased" | "unknown">` — 200 true → `"erased"` (and `rows.delete(id)`), 200 false → `"not-erased"`, anything else (throw, 5xx, 401, 403, 404, unreadable body) → `"unknown"`.

- [ ] **Step 1: Tests** (describe «hỏi đã xoá chưa — cửa»): each status above maps as stated; «hỏi hết phiên là chưa rõ» (401 → `"unknown"`).
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement** with the existing `send`. **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat(contacts): the screen asks whether an erase went through`.

### Task 4: Dialog — keep one fate, check on a lost answer

serves AC-1–AC-5, AC-8 · after Tasks 2, 3

**Files:**
- Modify: `src/modules/contacts/ui/erase-dialog.tsx`
- Modify: `src/modules/contacts/ui/erase-dialog.test.tsx` (only additions, plus D3 changes logged)

**Interfaces:**
- Consumes: `Fate`, `door.checkErased`, `C.erase.unknown`.
- Changes: `onClose: (fate: Promise<Fate>) => void` replaces `(doubt, settled)`. Every close way («Thôi», Esc, «Đóng», outside click) goes through the one `onOpenChange(false)` and calls `onClose` with: the settled fate when no send or check is in flight, else the promise of the in-flight send-then-check.
- Behaviour: `result.why === "fault"` → state `checking` (button stays «Đang gửi…», busy) → `checkErased`: `"erased"` → same as an unreadable erased answer (`onMore({unread:true})` path, dialog closes, «Đã xoá…»); `"not-erased"` → `C.erase.failed` as today, `Thử lại` sends again; `"unknown"` → error `C.erase.unknown`, `Thử lại` sends again. `offline` (nothing sent) stays as today.

- [ ] **Step 1: Tests**: «mất câu trả lời rồi hỏi ra đã xoá» → dialog closes and says `done`; «hỏi ra chưa xoá» → `failed`; «hỏi không được» → `unknown` in dialog; «một lần gửi khi đang hỏi» (double press → one POST); «hỏi nói chưa xoá rồi Thử lại» → second POST, success → `done`; each of the four close ways yields the same `onClose` fate for the same state (AC-8).
- [ ] **Step 2: Run** `npx vitest run src/modules/contacts/ui/erase-dialog.test.tsx` — new tests FAIL.
- [ ] **Step 3: Implement.** **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `fix(contacts): the erase dialog asks the server when the answer is lost`.

### Task 5: Grid — apply `closeOutcome`, and the table

serves AC-1–AC-5, AC-7, AC-8 (E1–E5, E7, E8) · after Task 4

**Files:**
- Modify: `src/modules/contacts/ui/contacts-grid.tsx` (the `onClose` of `EraseDialog`, ~lines 1565–1613: replace the three branches by `fate.then(f => apply(closeOutcome(f, step)))`; reuse `reread`, `said`, `afterReread`, `endUnfinished`)
- Create: `src/modules/contacts/ui/dong-hop-xoa.test.tsx` (the table)
- Create: `_acceptance/dong-hop-xoa-ca-lop/rang/do-tren-main.mjs`
- Modify as D3 requires (logged): `erase-paths.test.tsx`, `erase-item.test.tsx`

**Interfaces:**
- Consumes: `closeOutcome`, `Fate`, `onClose(fate: Promise<Fate>)`, the stand-in `server()` of `erase-paths.test.tsx` (extract it to `src/modules/contacts/ui/erase-stand-in.ts` test helper if both files need it; that file is test-only, not imported by app code) extended with the GET check (answered / lost).

- [ ] **Step 1: Table test** describe «bảng đóng hộp»: same three axes and counts as Task 2, printed before running; each of 161 cells drives the real grid + real door + stand-in server in jsdom and asserts (a) the notified line verbatim, (b) whether a GET of the list happened, (c) the grid rows (erased contact gone; due rows muted). Export `GIONG_MAIN: Record<cellName, reason>` listing cells already right on main. Test «hai hộp nối nhau» (Review Focus 1).
- [ ] **Step 2: Run** `npx vitest run src/modules/contacts/ui/dong-hop-xoa.test.tsx -t "bảng đóng hộp"` — FAIL.
- [ ] **Step 3: Implement** the grid change. **Step 4: Run** — PASS; then the 18b/18e unit tests (E9 list) — PASS, or a D3 line change logged.
- [ ] **Step 5: `rang/do-tren-main.mjs`**: makes a temporary `git worktree` of `origin/main` in the scratch dir, copies in the table test and its helper, runs it with `--reporter=json`, and exits 0 only when every failing cell ∉ `GIONG_MAIN`, every passing cell ∈ `GIONG_MAIN`, and the root cell fails; prints counts; removes the worktree. Also record in `decisions.jsonl` (muc-tieu line) the count of cells red on main.
- [ ] **Step 6: Commit** `fix(contacts): closing the erase dialog always says the true outcome`.

### Task 6: Browser and the kept tests

serves AC-1–AC-5, AC-9, AC-10 (E9, E10, E11, E12, E14, E15, E17, E18) · after Task 5

**Files:**
- Create: `tests/e2e-db/dong-hop-xoa.spec.ts`
- Create: `_acceptance/dong-hop-xoa-ca-lop/rang/khong-noi.mjs`
- `wiki/log/` one entry via `make log m="…"`

- [ ] **Step 1: e2e** on lane B (real server, Playwright `page.route`): «ô gốc» (POST passes through with `route.fetch()`, then `route.abort()`; wait in dialog and «Thôi lúc đang hỏi» → «Đã xoá tên và số theo yêu cầu.»), «còn người đến hạn» → «Đã xoá liên hệ này. Còn N…» with dim rows, «không tới máy chủ» (abort before fetch) → «Chưa gửi được…», nothing erased in the DB, «đóng lúc còn treo» (hold POST, close, a colleague's save makes the server refuse with a newer version) → «Chưa xoá tên và số của liên hệ này.», «chưa rõ» (lose POST answer and abort the GET) → «Chưa rõ…», then reload → row still listed when not erased, «đóng lúc đang hỏi», «hỏi đã xoá chưa» (GET from the page, other role 403). Axe and screenshots 360/1440 light/dark of the four closed-* states.
- [ ] **Step 2: Run** `DB_LANE=b DB_PORT=5584 npx playwright test -c playwright.db.config.ts tests/e2e-db/dong-hop-xoa.spec.ts` — PASS (needs the machine lock, see Global Constraints).
- [ ] **Step 3: `rang/khong-noi.mjs`**: for each 18b/18e test file in D4, compare against `origin/main`: number of `it(`/`test(` cases not lower, no new `.skip`/`.only`/`todo`, no removed `expect(` line unless the ledger has a `fix` line naming that file. Exit 1 naming the file otherwise.
- [ ] **Step 4: Run** `_acceptance/dong-hop-xoa-ca-lop/rang/chay.sh E9` and the old e2e specs — PASS.
- [ ] **Step 5:** `make log m="…"`, `make check` green, commit `test(contacts): browser proof for closing the erase dialog`, contract `status: implemented`.
