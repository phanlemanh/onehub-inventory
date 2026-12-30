# One job, one look: the same buttons, places and words on every screen (NQ-C): plan

> Runs task by task in the row's own session (superpowers:executing-plans). Tasks 1 to 7 touch different files and only lean on Task 0;
> Task 8 closes the debts Tasks 2 and 7 pay, Task 9 measures all of them.

**Goal:** a person who answers, saves, filters, leaves or reads a date meets the same look and the same behaviour on every screen.

**Architecture:** one new shared block, the answer button; every other change moves a screen onto a block that exists (record field,
framed list, row actions, status button, date function). What counts as «typed» in the call state and in the unit draft is worked out
from what the fields hold, never from the fact that a key was once pressed.

**Tech stack:** Next.js 16, React 19, shadcn on Base UI, Vitest, Playwright with Postgres.

**Spec:** `_acceptance/don-mot-khoi-mot-kieu/` (`contract.md`, `design.md`, `evals.yaml`), T3. Scope approved by Manh Phan on 2026-12-24
with both recommendations: the four Contact and Owner places go to NQ-F after ZL-4; pending units get a coloured state.

**Starts when:** the owner has approved this plan and the supervisor has given the commit of NQ-B to stand on. Read for this plan: `main`
at `09a07a378` and NQ-B at `0fa450c1f`, which was still being built.

## Global constraints

- Untouched: `.github/**`, `Makefile`, `mk/**`, `governance/**`, `AGENTS.md`, `PRODUCT-INVARIANTS.md`, `src/components/ui`,
  `src/components/reui`, `design/behaviors.md` (about 40 signed records follow it), and every file inside another record's folder.
- Not touched either, they are NQ-F's: `owner-part.tsx`, `contacts-grid.tsx`. ZL-4 compares them pixel by pixel with the version before it.
- No change of right, stored data or API route. The one server change is the form of a date the import list already sends.
- No old test is deleted or loosened. An old test changes only where a signed behaviour changes (table in `contract.md`), and keeps at
  least as many cases and assertions as at the base.
- Every check shows its red direction on a copy in a temporary directory, with the message pinned in `evals.yaml`.
- Words come from `ontology/labels.yaml` or the screen's copy file. Tests use `[Tên]` and `0900 000 0xx`.
- `make test`, `make check`, browser and database runs wait for the machine turn the supervisor gives. One small test file alone may run
  without it. Each code commit: `/verify`, then the whole `make test`, gathered in the turns given.
- Before Next.js code: the matching guide in `node_modules/next/dist/docs/`.

## Decisions this plan makes

1. **The unit's name is the code, or the project, tower and number typed in its place.** AC-7 says «only the unit code typed: go straight».
   The draft can also name the unit by its place; that names the same thing and loses nothing, so it goes straight too. Price, keeper,
   area and every other value ask; so does a project given to a unit the company already has without one, which is new information.
2. **What the machine filled in is not typed.** The code brought from the grid's add row and the price taken from the last listing do not
   raise the question alone, as today. Changed by hand, they do.
3. **The pending filter lives in `?match=waiting|matched`.** `?state=` is taken by the forced states of development builds. An unknown word
   means no filter.
4. **The ✓ stands inside the button, as in the approved pictures.** Where buttons wrap (missing details, reason), the pressed button must not
   move by more than 1 px; a group where it does keeps the place of the ✓ free at all times.

## Review focus

1. The price taken from the last listing, nothing typed: closing the draft asks nothing; one digit changed: it asks (Task 5).
2. The add row opens a draft with a code: closing at once asks nothing, and so does emptying that code (Task 5).
3. A filter on «Chờ khớp» while a unit is retired or given a project: the list and both counts are read again and the filter stays (Task 4).
4. «Thử lại» pressed when the log still fails: the error stays, the button works again, nothing doubles (Task 6).
5. The longest answer («Chốt, cọc» with its key hint) in four columns, chosen, at the record's narrowest width: no letter cut (Task 1, Task 9).

### Task 0: Base

**Files:** `_acceptance/don-mot-khoi-mot-kieu/decisions.jsonl`; create `rang/chay.sh`, `rang/base.txt`, `rang/base.json` there; modify
`docs/plan/lo-trinh.json`.

- [ ] Merge the NQ-B commit the supervisor gives (never rebase). Write it, 40 hex, into `rang/base.txt`. Read again what changed in the files
      named below; a line number or a name that moved is corrected here, not worked around.
- [ ] Ask for the baseline turn. In it: `duong-nen.mjs --slug don-mot-khoi-mot-kieu` in the background, then one browser run that writes
      `rang/base.json`: touch area at 360 of the head buttons of Members and Fees and of the fee «…», the six labels and values of a sent
      link, where focus goes after each way of closing the fee menu; and two pictures of the inventory's status button, 1440 and 360. These
      cannot be measured once the code has changed.
- [ ] `chay.sh <choice|e2e-look|sent|pending|call|draft|dates|words|waiting|old>` in the shape of NQ-B's. Groups with a browser part run
      their own cases of one spec file with `--grep`, so the server starts once per group.
- [ ] Roadmap, one commit alone: NQ-C becomes T3, its words drop places 5, 6 and 9 and «cùng chỗ lưu»; its note keeps all eight debts and
      adds «chuyển sang NQ-F». New row NQ-F, `dung_tren: ["ZL-4"]`: the contact draft with one button at its foot; saving the owner at the
      head of the part; Enter and Esc in the owner part; phone numbers blue and underlined. Run the roadmap reader and NQ-B's `debt.test.ts`.

### Task 1: The answer button

**Files:** create `src/components/candidate/choice-button.tsx`, `tests/don-mot-kieu/choice.test.tsx`, `choice-scan.test.ts`, `declared.ts`;
modify `call-mode.tsx`, `call-result.tsx`, `call-missing.tsx`, `call-calc.tsx` (all in `src/modules/listings/ui/record-parts/`),
`src/modules/listings/ui/listing-cell-edit.tsx`, `src/modules/imports/ui/value-questions.tsx`, `design/decisions.yaml`. **Serves:** E1.

**Produces:**

```ts
// Look only: soft fill and a ✓ when chosen, outline otherwise. Keys, role, aria-pressed or aria-checked and unpicking stay with the caller.
export function ChoiceButton(
  props: Omit<ComponentProps<typeof Button>, "variant"> & { chosen: boolean },
): ReactNode;
```

- [ ] `choice.test.tsx`: for each of the nine places of AC-1, drawn for real: nothing chosen gives 0 marks; each answer chosen gives exactly
      one mark, on it, with `aria-pressed` or `aria-checked` true; no answer carries the save button's variant; the shortcut and the second
      press work as before. Red today: `chosen answer dressed as the save button: src/modules/listings/ui/record-parts/call-mode.tsx`.
- [ ] Write the block (`ban-mau/sau.patch.txt` has the approved look) and move the nine places. `AnswerButton` of Nạp tệp becomes a call of it.
- [ ] `choice-scan.test.ts` reads every button of `src` whose `variant` hangs on a condition, with NQ-B's `readTree` and `brokenCopy`. Each one
      is the shared block or has a reason line in `declared.ts`: colour mode, filter and sort on the phone, full screen, status button,
      pages of a file, badge of a place. Prints the count, above 0; a reason that points at nothing is red. Red on a copy:
      `choose-one group outside the shared block: <file>`, and the first message for a group put back to the dark fill.
- [ ] One row in `design/decisions.yaml`, `one-answer-one-look`, its `check` naming the two test files.
- [ ] `make test`, `/verify`, commit `feat(ui): one look for every choose-one answer`.

### Task 2: Page heads and settings width

**Files:** modify `src/app/(app)/settings/{profile,companies,appearance,roles,admin-log,zalo}/page.tsx`,
`src/app/(app)/settings/members/member-dialogs.tsx`, `src/modules/company-config/ui/fee-part.tsx`; create `tests/e2e-db/don-mot-kieu.spec.ts`.
**Serves:** E2.

- [ ] Browser cases first: six settings pages at 1440, 1024 and 360, left and right edge of the content within 1 px of the work area, no
      sideways scroll; both head buttons 28 px at 1440 with no icon, touch area at 360 not under `base.json`. Red today:
      `settings page narrower than its work area: <page>`, `page-head button 32 px, not 28: <screen>`.
- [ ] Drop `mx-auto max-w-3xl px-4` from the six pages; `size="sm"` on the two buttons, the touch area kept by `TouchTarget`.
- [ ] `make test`, `/verify`, commit.

### Task 3: Sent

**Files:** modify `src/modules/sharing/ui/sent-record.tsx`, `sent-grid.tsx`, `src/app/(app)/sent/page.tsx`; create
`tests/don-mot-kieu/sent.test.tsx`; change `tests/sent-page.test.tsx`, `tests/sent.test.tsx`, `tests/e2e/gui-link.spec.ts`,
`tests/e2e/screens/sent.spec.ts`. **Serves:** E3.

- [ ] Cases: six `RecordField` rows in read mode, labels and values equal to `base.json`, an empty value as «—» and an 80 letter name whole;
      the empty screen says the two sentences of AC-4 letter by letter with one link to `/inventory` and 0 buttons in the empty area; the
      words between «» equal the real button's words without its count; a role that cannot send gets the first sentence only. Red:
      `sent record lost the field <label>`, `link shown to a role that cannot send`.
- [ ] `SentGrid` swaps `emptyActionLabel` and `emptyActionHref` for `emptyHint?: ReactNode`, built by the page when `canSend`. The head
      button «Gửi căn» stays.
- [ ] The four old tests follow, same number of cases. `make test`, `/verify`, commit.

### Task 4: Pending units

**Files:** create `src/components/candidate/state-menu.tsx`, `tests/don-mot-kieu/pending.test.tsx`; modify
`src/modules/listings/ui/status-menu.tsx`, `src/components/candidate/column-kind.ts`, `typed-cell.tsx`, `data-region.tsx` (passes the tone),
`src/modules/company-config/ui/layer-screen.tsx`, `src/app/(app)/settings/company-layer/page.tsx`, `tests/mot-khoi-mot-kieu/declared.ts`.
**Serves:** E4.

**Produces:**

```ts
// state-menu.tsx: what status-menu.tsx draws today, with the states and words handed in
export function StateMenu<S extends string>(props: {
  concept: string;
  states: readonly { value: S; label: string }[];
  lit: S | null | "several";
  counts: ReadonlyMap<S | null, number>;
  onPick: (state: S | null) => void;
}): ReactNode;
// column-kind.ts, on TypedColumn, beside valueLabels; absent: the cell is drawn as before
valueTones?: Readonly<Record<string, "waiting" | "done">>;
```

- [ ] Cases: 3 waiting and 1 matched give counts 3 and 1; «Chờ khớp» leaves 3 rows; opened again from its address it still filters; no filter
      gives 4 and an address without `match`; `?match=abc` gives 4; a company that renamed both words keeps both colours; a unit whose code
      reads «Đã khớp» is plain text in the code column; review focus 3. Red: `state colour read from the words`,
      `quick filter left <n> rows, not 3`.
- [ ] `StatusMenu` becomes a call of `StateMenu` with the same data, slots, names and focus. Its own tests are not edited. The browser compares
      its button with the two base pictures: 0 pixels apart.
- [ ] The state column holds the code `waiting` or `matched` through `valueColumn`, `filterBy: { as: "choice" }`, and its two tones (`warning-light`,
      `success-light`). The button sets the grid's own filter on that column, as the inventory does, so the header filter, the strip and
      the button never disagree; sort and the other filters survive a pick.
- [ ] The page reads `match` on the server and hands it in. The screen replaces the address, never pushes. NQ-B's check wants a reason for each
      hand-written address: `writes the filter only; no record opens on this screen`.
- [ ] `make test`, `/verify`, commit.

### Task 5: Leaving the call state and the unit draft

**Files:** modify `record-parts/call-mode.tsx`, `listing-record-draft.tsx`, `record-parts/draft-rules.ts`, `draft-state.ts`, `draft-unit.tsx`,
`draft-open-unit.tsx`, `tests/mot-khoi-mot-kieu/{declared,reader}.ts`, `typed.test.ts`; create `tests/don-mot-kieu/call.test.tsx`,
`draft.test.tsx`. **Serves:** E5, E6.

**Produces:**

```ts
// draft-rules.ts, pure. `from` is the draft as it stood once the add row's code or place was in it.
export function draftTyped(now: DraftState, from: DraftState): boolean;
export function draftTypedBesidesUnit(now: DraftState, from: DraftState): boolean;
// draft-state.ts
export function useDraftStart(): DraftState;
```

- [ ] `call.test.tsx`: the 32 cells of E5, four ways out by eight cases, plus one save that counts 1 write. Red today:
      `asked about a pick alone`. Drop `picked !== null` from `dirty`; the other six parts stay, and each one taken away on a copy is red with
      `<part> dropped without asking`.
- [ ] `draft.test.tsx`: typed then emptied, once per kind of field (text, number, date, choice), closes at once; one field left asks; review
      focus 1 and 2; «Mở hồ sơ» with the code alone, and with project, tower and number alone, goes straight; code and price asks, «Ở lại»
      keeps both, dropping opens the right unit. The question keeps the draft's own words («Bỏ bản nháp này?»). Red today:
      `asked about an emptied draft`, `typed price lost when the record opened`.
- [ ] A field counts when it holds something and differs from `from`; a price equal to `pricePrevious` does not count; the «Lấy lại» box alone
      does not count. Every key of `DraftState` is sorted into unit name, typed or machine by one `Record<keyof DraftState, …>`, so a new
      field does not compile until it is placed.
- [ ] `OpenUnitNote` passes `inDraft` only while `draftTypedBesidesUnit` is false; otherwise the link goes through `openRecordAddress`, which
      asks.
- [ ] NQ-B's reader knows the draft by «every key typed in its body». It now has to find the draft's store in the question instead. Its
      red case stays, on the new wiring: `holder forgot the value: src/modules/listings/ui/listing-record-draft.tsx store`. No case
      is dropped.
- [ ] Old tests of the call state that picked and then left change from «asks» to «leaves». `make test`, `/verify`, commit.

### Task 6: Waiting, errors, the fee menu and the role dialog

**Files:** create `src/modules/identity/ui/admin-log-error.tsx`, `tests/don-mot-kieu/waiting.test.tsx`; modify
`src/app/(app)/settings/admin-log/page.tsx`, `members-screen.tsx`, `member-dialogs.tsx`, `fee-part.tsx`,
`src/components/candidate/row-actions.tsx`; change `tests/may-giu-nut-ten-ba-cham.test.tsx`, `tests/ap-0312/tieu-diem-sau-go.test.tsx`,
`src/modules/company-config/ui/fee-versions-part.test.tsx`, `tests/e2e-db/{members,thanh-vien,thue-phi,lich-su-muc-thue-phi}.spec.ts`. **Serves:** E9.

**Produces:** `RecordAction` gains `id?: string` (the menu's key; absent: the action's name, as today). `RowActions` gains `touch?: boolean`,
which puts the «…» in a `TouchTarget`.

- [ ] Log: a client part calls `router.refresh()` in a transition and is busy meanwhile. Cases: fails then reads; fails twice (review focus
      4). Red: `retry did not read again`.
- [ ] Members and Fees wait in `FramedList` with `waiting={4}` inside `onehub-reveal-after-1s`, under the frame's real title; Fees keeps
      its lead sentence. Browser: nothing at 900 ms, the frame at 1500 ms, title and top edge within 1 px once the data is in.
- [ ] Fee menu on `RowActions`: rename, reset when it applies, remove last in red through `onSelect` with `danger`, so it still leaves the
      list without a confirmation and is only written by «Lưu». Same names, same rows for each kind of fee, none without the right; focus as in
      `base.json` after Esc and after a remove; touch area at 360 not under the base. Red: `fee menu lost <item>`. The
      old tests find the menu by `fee-more`, which becomes `row-actions`: a test that expects none of them first finds one in the live
      schedule, so it cannot pass by looking for a name that is gone.
- [ ] Role dialog title: «Đổi vai · [Tên]», the first half from the label it uses today.
- [ ] `make test`, `/verify`, commit.

### Task 7: Dates and words

**Files:** modify `src/modules/identity/admin-log.ts`, `src/modules/contacts/ui/contacts-copy.ts`, `src/modules/imports/store.ts`,
`src/modules/imports/ui/{import-wizard.tsx,copy.ts,value-questions.tsx}`, `src/modules/listings/ui/saved-view-copy.ts`, `src/app/login/copy.ts`,
`src/app/(app)/settings/members/copy.ts`; create `tests/don-mot-kieu/dates.test.ts`, `tests/db/don-mot-kieu.db.test.ts`,
`tests/don-mot-kieu/words.test.tsx`; change `tests/dang-nhap-giu-loi.test.ts`, `tests/nap-tep-trang-thai-da-giao-dich.test.tsx`.
**Serves:** E7, E8.

- [ ] Dates: the three places call `formatDate`. `recentImports` sends an ISO moment in UTC instead of Postgres's own text, which some browsers
      cannot read. The database test writes 18:30 and 16:59 UTC of 23/12 and reads «24/12/2026» and «23/12/2026» from what the server
      really sends. Red: `24/12/2026 expected, 23/12/2026 shown`.
- [ ] Words: `sẽ mất khỏi danh sách góc nhìn`; «Đang gửi…» twice and «Đang vào…». In Nạp tệp the sentence follows how the question is answered
      (`buttons !== null`), not the column: a button question that is not the status column says «Máy chưa hiểu chữ này. Chọn cách hiểu đúng.»;
      a typed one keeps «gõ». The test draws every reason the server can send with buttons, and reads the sentence shown. Red:
      `told to type where only buttons answer: <column>`.
- [ ] `make test`, `/verify`, commit.

### Task 8: The five debts of NQ-B

**Files:** modify `tests/mot-khoi-mot-kieu/declared.ts` and the tests there that count debts. **Serves:** E7.

- [ ] Drop the three date lines and the two head-button lines; the pinned count becomes 0, and both screens join those measured at 28 px. Run
      the whole folder: green, and a line put back is red by NQ-B's own message.
- [ ] Commit.

### Task 9: Proof in the browser, and the old tests

**Files:** finish `tests/e2e-db/don-mot-kieu.spec.ts` and `rang/chay.sh`; create `rang/old-tests.mjs`. **Serves:** E2, E4, E5, E6, E9, E10,
E11, E12, E13 to E16.

- [ ] Call results and deal branches, in the record and in the sheet opened from Today, 1440 and 360: choose each in turn, no button moves or
      changes width by more than 1 px, no word cut (review focus 5). Same for the two wrapping groups, by decision 4.
- [ ] The browser halves of the call and draft cases: every way out once with a real key or press, 0 write requests.
- [ ] `old-tests.mjs` compares cases and `expect(` one file at a time with `rang/base.txt`. Red on a copy: `fewer cases than the base`,
      `fewer assertions than the base`. `chay.sh old` runs the changed files, then the whole unit and browser suites.
- [ ] Take the pictures of E12 and look at each, light and dark. Run the four pattern checks and the floor. Commit.

### Task 10: Before the push

- [ ] `make log`, then `make check`, `npm run build` and every group of `chay.sh`, in the turn given. Set the contract to `implemented` and run
      the light checks again: the proof gate asks for more in that state.
- [ ] Stale-record check over every record the branch carries. Tell the supervisor which ones, and ask for the grading turn.
- [ ] The Evidence gate page prints the reason lines of `choice-scan`, the behaviours already signed that changed, and decisions 1 and 2, in
      product words. It says that «cùng chỗ lưu» waits for NQ-F.

## Where each eval is served

| Eval | Task | Eval | Task | Eval       | Task |
| ---- | ---- | ---- | ---- | ---------- | ---- |
| E1   | 1    | E5   | 5, 9 | E9         | 6, 9 |
| E2   | 2, 9 | E6   | 5, 9 | E10        | 9    |
| E3   | 3    | E7   | 7, 8 | E11, E12   | 9    |
| E4   | 4, 9 | E8   | 7    | E13 to E16 | 9    |

## Who else is in these files

NQ-B is the base and goes into `main` first; its last tasks may still move names used here (Task 0 reads them again). #304 edits
`design/decisions.yaml` and #386 the roadmap file: whichever is in `main` first, the other takes it in. ZL-4 shares no file with this
row since its places went to NQ-F. By the estimate in `design.md`, no signed record has to be pinned again; Task 10 measures it.

**Roll back:** revert the code commits. Nothing is stored and no table changes, so no data has to be put back.
