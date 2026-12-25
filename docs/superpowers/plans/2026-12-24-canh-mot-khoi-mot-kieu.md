# One block, one look: ask before typed words are lost, and four checks (NQ-B): plan

> Runs task by task in the lane's main session (superpowers:executing-plans); Tasks 2 to 4 lean on the frame Task 1 changes, Tasks 5 to 7
> on the places Tasks 2 to 4 wire.

**Goal:** no place of the product drops typed words without asking, and the test suite goes red by itself when a screen strays from the
shared rule for typing, locked buttons, head buttons or dates.

**Architecture:** the record panel remembers every part being typed in, not only the last one drawn, and every way to put something else
in its place goes through its question. The price sheet, the owner part and the send panel then plug into that question. A small reader of
the syntax tree (`typescript`, already installed) feeds four checks; the names and exceptions of this repository live in one data file.

**Spec:** `_acceptance/canh-mot-khoi-mot-kieu/` (`contract.md`, `design.md`, `evals.yaml`), T3. Scope approved by Manh Phan on 2026-12-24
with the four recommendations.

**Starts when:** the owner has approved this plan, and the supervisor says rows DT-11 (#403) and 3i (#427) are both in `main`. DT-11 changes
`data-region.tsx`, `row-actions.tsx` and the shared dialog, which this row stands on. Read for this plan: `main` at `186080397`.

## Global constraints

- Untouched: `ci.yml`, `Makefile`, `mk/**`, `governance/**`, `AGENTS.md`, `PRODUCT-INVARIANTS.md`, `src/components/ui`,
  `src/components/reui`. Nothing is rebuilt that waits for the shared tools (row NQ-D) or keeps words through a redraw (row NQ-E).
- The question uses `FRAME_COPY.discard` as it is; the unit draft keeps «Bỏ bản nháp này?». No new sentence, no new label.
- No old test is deleted or loosened. The tests of the shared dialog (`tests/ap-0312/bo-thay-doi.test.tsx`), of the call sheet
  (`tests/ngan-goi-hoi-truoc-khi-bo.test.tsx`) and of the eight submit buttons (`tests/ap-0312/nut-gui.test.tsx`) are not edited at all.
- Every check runs its red direction on a copy in a temporary directory, through the same code as the tree, with the message pinned in
  `evals.yaml`.
- Tests use `[Tên]` and `0900 000 0xx`.
- `make test`, `make check`, browser and database runs wait for the machine turn the supervisor gives. One small test file alone may run
  without it. Each code commit: `/verify`, then the whole `make test`, gathered in the turns given.

## Màn cùng khối (from the approved contract, with the file each one lives in)

The shared block is the record panel, `src/components/candidate/record-panel.tsx`.

| Place                            | File                                                                                 | Change                                                     |
| -------------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| Unit record being edited         | `src/modules/listings/ui/listing-record-edit.tsx`                                    | also asks when something opens over it                     |
| Call state                       | `src/modules/listings/ui/record-parts/call-mode.tsx`                                 | same; closing price and date count as typed                |
| Unit draft                       | `src/modules/listings/ui/listing-record-draft.tsx`                                   | same, in its own words; «Mở hồ sơ» inside it goes straight |
| Contact record and contact draft | `src/modules/contacts/ui/contacts-grid.tsx`                                          | same («Thêm liên hệ»)                                      |
| Owner part                       | `src/modules/contacts/ui/owner-part.tsx`                                             | new: asks on every way out                                 |
| Send panel                       | `src/modules/sharing/ui/copy-panel.tsx`, `src/modules/sharing/ui/inventory-send.tsx` | new: asks about a changed message                          |
| Sent record                      | `src/modules/sharing/ui/sent-grid.tsx`                                               | none: nothing to type                                      |
| Call result sheet                | `src/modules/listings/ui/record-parts/call-result.tsx`                               | none: asks inside the sheet since NQ-A                     |

## Review focus

1. Two parts being typed in at once, «Bỏ thay đổi» once: both are dropped, and neither asks again on the next press (Task 1, Task 3).
2. The panel stays mounted with nothing open: pressing «Thêm căn» or «Gửi cho khách» on a page where the last record was closed opens at
   once, never a stale question (Task 1).
3. A save that ends while the question is on screen: «Ở lại» shows what was saved, «Bỏ thay đổi» leaves, and neither writes a second time
   (Task 2, Task 3).
4. The message changed, then a unit is taken out with «×»: the default sentence changes with the count, and the typed message still counts
   as typed (Task 4).
5. «Bỏ chọn» while a unit record, not the send panel, is open and being edited: nothing is replaced, so nothing is asked (Task 4).

### Task 0: Base

**Files:** `_acceptance/canh-mot-khoi-mot-kieu/evals.yaml`, `decisions.jsonl`; create `rang/base.txt` there.

- [ ] Merge `origin/main` with DT-11 and 3i in it (never rebase), and read again what DT-11 changed in the grid frame and the shared dialog. Write the merged tip of main, 40 hex, into `rang/base.txt`: E12 compares old tests
      with it, so what DT-11 and 3i changed is not counted as ours. This replaces `9c899d126` in E12; one ledger line says so, for the Evidence gate.
- [ ] Ask the supervisor for the baseline turn, then run `duong-nen.mjs --slug canh-mot-khoi-mot-kieu` in the background.
- [ ] Count again on the merged tree: typed fields, locked buttons, head buttons, hand-made dates, and every place that opens, closes or
      replaces a record. A number that moved goes into `evals.yaml` and one ledger line. A new place that loses words, or a sixth debt, is
      not added alone: it goes to the owner.
- [ ] Commit the merge.

### Task 1: The panel remembers every part, and nothing opens over it unasked

**Files:** modify `src/components/candidate/record-panel.tsx`, `data-region.tsx` (re-exports), `src/modules/listings/ui/add-row.tsx`,
`record-parts/draft-open-unit.tsx`, `record-parts/draft-state.ts`, `record-parts/call-footer.tsx`, `record-parts/call-mode.tsx`,
`listing-record-edit.tsx`; create `tests/mot-khoi-mot-kieu/frame.test.tsx`, `_acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh`.
**Serves:** E2 (frame half).

**Produces:**

```ts
// record-panel.tsx, re-exported by data-region.tsx
export function useRecordLeave(leave: RecordLeave | null): void; // signature kept; one entry per caller, keyed by useId
export function useRecordAsk(): {
  ask: (go: () => void, leave?: RecordLeave | null) => void;
  dialog: ReactNode;
};
/** Runs `go` through the question of the panel on the page; at once when no panel is mounted or nothing is typed. */
export function leaveOpenRecord(go: () => void): void;
export function openDraftAddress(): void; // asks, except when the plain draft is already the one open
export function openSeededDraftAddress(seed: string, onOpen?: () => void): void; // same; onOpen runs just before the address moves
export function openSendAddress(): void; // asks
export function openRecordAddress(id: string): void; // asks
export function openSavedRecordAddress(id: string): void; // straight, new: only after a save or from inside the draft
export function closeRecordAddress(param?: string): void; // straight, as today
export function closeSendAddress(): void; // straight, as today
// draft-open-unit.tsx: only the unit draft passes `inDraft`, which goes straight; without it the link asks
export function OpenRecordLink(props: {
  listingId: string;
  asButton?: boolean;
  inDraft?: boolean;
}): ReactNode;
```

Rules of the change, each settled by the spec:

- `ask(go)` without `leave` reads every entry. Any dirty one: one dialog, the words of the first dirty entry, and on drop `onLeave` of
  every entry runs once, then `go`. None dirty: every `onLeave`, then `go`, as today. `ask(go, leave)` reads only the given one, as today.
- While `go` runs, a second question from inside it passes at once (a flag held for the call), so a guarded opener inside a guarded action
  never asks twice.
- With no record, draft or send panel open there is nothing to lose, so `ask` runs `go` at once. A closed record is still drawn for its
  150 ms fade, and what was typed there must not raise a question then.
- `leaveOpenRecord` reaches the panel through one module-level guard that the mounted `RecordPanel` sets in an effect and clears on unmount.
- `noteField` also listens on the panel's foot, in both layouts, so «Ở lại» gives focus back to a field there.

- [ ] Write `frame.test.tsx` with a plain `DataRegion` whose record body has two typed parts. Cases: «two parts typed: one dialog, both
      onLeave once, then the action»; the same with the parts drawn in the other order; «stay gives focus back to a field in the foot»; «an
      opener inside a dropped action does not ask again»; «no record open, or one closed a moment ago: opens at once»; «a clean second part does not hide a dirty first».
      Red today: `the owner's typing was forgotten by the record panel`.
- [ ] Add one case per opener over a typed record, five in all: `openDraftAddress`, `openSeededDraftAddress`, `openSendAddress`,
      `openRecordAddress`, `leaveOpenRecord`. Want one dialog, address unmoved, words kept. Red today:
      `typing lost when <opener> opened over the record`.
- [ ] Add the three straight cases: `openSavedRecordAddress` over a typed draft; `openDraftAddress` while the plain draft is open;
      `openSeededDraftAddress("1102")` while the draft is open (the open draft takes the code, words kept).
- [ ] Change the panel as above. Run `npx vitest run tests/mot-khoi-mot-kieu/frame.test.tsx --coverage.enabled=false`: pass.
- [ ] Move the callers: `openSavedRecord` uses `openSavedRecordAddress`; `add-row.tsx` seeds its place in `onOpen`, so «Ở lại» leaves the
      seed unset; `OpenUnitNote` passes `inDraft`; the call button runs `ask(() => enterCallMode(listing.id))` when `callAvailable`, and still
      opens the side sheet without asking when the room is narrow; turning to another listing of the unit asks with no `leave`, so the owner
      part is asked about too. `call-mode.tsx` adds `draft.closePrice` and a changed `draft.closeDate` to `dirty`.
- [ ] The draft's save, answered late (added 2026-12-24, routed here by the batch's supervisor, G-1912-653): `openSavedRecord` opens the new
      listing only while the draft that sent the save is still the one open, by the rule of `src/components/candidate/late-answer.ts`. Left
      meanwhile, the answer moves no address and only tells its result. Write the case first: save a draft, open another record, type
      there, answer. Want the typed words and the address kept. See it red on the code before.
- [ ] Three old tests stand in for the data region with `openRecordAddress` alone (`tests/them-can-tren-luoi.test.ts`,
      `tests/db/them-can-tren-luoi.db.test.ts`, `draft-submit.test.ts`): add `openSavedRecordAddress` to the stand-in, nothing else.
- [ ] Add the ten cases of the five places that already asked (closing asks as before; one opener over each asks in its own words), and the
      two of `OpenRecordLink`. Write `chay.sh` in the shape of NQ-A's, group `owner` first.
- [ ] `make test`, `/verify`, commit `feat(records): ask before anything opens over typed words`.

### Task 2: The price sheet

**Files:** modify `src/modules/listings/ui/record-parts/quick-edit.tsx`; create `tests/mot-khoi-mot-kieu/price.test.tsx`; change
`tests/sua-nhanh-tren-dien-thoai.test.tsx` (AC-6 «way out»), `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts` (AC-1). **Serves:** E1.

**Consumes:** `useLeaveAsk(true)` as `call-result.tsx` uses it. **Produces:** nothing for later tasks.

- [ ] Write the 15 cells of E1 (three ways out × five cases) and the five extra cases it lists. Add review focus 3: the save ends while the
      question is up, one write in all. Red today: `typed price lost on Thôi without asking`.
- [ ] `useQuickEdit` holds `useLeaveAsk(true)` above its early return; `PriceSheet` reports its `RecordLeave` up through a new prop
      `report: (leave: RecordLeave | null) => void`. Dirty is: text differs from the text at opening, not saving, not refused, not locked.
      «Thôi», Esc and the backdrop go through `ask`. A saved price, an unchanged price and the locked sheet close straight.
- [ ] `onSave` of `PriceSheet` answers `{ text: string; refused: boolean } | null` instead of a bare sentence, so a refusal by rights is
      told apart from a failed save (which still asks).
- [ ] The two old cases gain the step «question, then drop»; their «0 writes» lines stay. `make test`, `/verify`, commit.

### Task 3: The owner part

**Files:** modify `src/modules/contacts/ui/owner-part.tsx`; create `tests/mot-khoi-mot-kieu/owner.test.tsx`; add cases to
`src/modules/contacts/ui/owner-part.test.tsx`; change `tests/e2e/sua-go-xoa-du-lieu.spec.ts` (typed name, then «Thôi»). **Serves:** E2.

**Consumes:** Task 1's `useRecordLeave`, `useRecordAsk`, openers.

- [ ] Write the 26 asking cells (two jobs × thirteen ways out), the 10 closing at once and the 5 openers with nothing typed, on the real
      `ListingRecordFull` inside the real panel. Count writes and number reveals in the fake door. Red today:
      `typed owner lost when another edit began`.
- [ ] Two questions, one for each job, so «Thôi» of one never drops the other; the panel gets both joined. Adding is dirty when name or
      number is not blank («Vai» does not count). Editing is dirty when the name, or the list of numbers without blank rows added since, differs
      from the opening. Neither is dirty while saving or after a refusal by rights. Both hooks stand above the early returns.
- [ ] «Sửa» on another owner asks first and reveals the numbers after: `numbers revealed before the leave question` pins the order.
      Pressing «Ghi chủ nhà» during an edit asks nothing: both forms stay open, as today.
- [ ] An owner found erased closes the edit only when it is that same person's. «Dùng bản mới» closes straight.
- [ ] Add review focus 1 on this screen (unit edit and owner form typed, one dialog, both dropped) and focus 3 (the save ends while the
      question is up: one write in all).
- [ ] `make test`, `/verify`, commit.

### Task 4: The message to the customer

**Files:** modify `src/modules/sharing/ui/copy-panel.tsx`, `inventory-send.tsx`; create `tests/mot-khoi-mot-kieu/message.test.tsx`.
**Serves:** E3.

**Consumes:** `useRecordLeave`, `leaveOpenRecord`.

- [ ] Write the 49 cells of E3 (seven ways out × seven cases: 28 ask, 21 go), the two clipboard cases, and review focus 4 and 5. Red:
      `the message was dropped though only a unit was copied`, `asked again about a dropped message`.
- [ ] `useCopyPanel` keeps the greeting last copied by «Chép tất cả», set only when the clipboard answered yes. Dirty is: the greeting
      differs from the default sentence and from the one kept. `onLeave` sets the message back to the default. A child drawn in the foot calls
      `useRecordLeave`, because the hook itself runs outside the panel.
- [ ] «Gửi cho khách» runs `leaveOpenRecord(() => { …new opening…; openPickAddress(); })`. «Bỏ chọn» does the same only while the send
      panel is the one open. **Differs from `design.md`,** which gave `inventory-send.tsx` a question of its own: the panel's question already
      knows the message field, so «Ở lại» can give the focus back, and there is one dialog instead of two. One ledger line.
- [ ] The two effects that close the panel by themselves stay straight. `make test`, `/verify`, commit.

### Task 5: The reader, typed fields and what opens over a record

**Files:** create `tests/mot-khoi-mot-kieu/reader.ts`, `declared.ts`, `copy-of-src.ts`, `typed.test.ts`. **Serves:** E5.

**Produces:**

```ts
// reader.ts: knows TypeScript and JSX, no name of this repository
export function readTree(root: string, skip: readonly RegExp[]): Tree; // reads src/**/*.{ts,tsx} without tests
export function checkTyped(tree: Tree, d: TypedNames): Report;
export function checkOpeners(tree: Tree, d: OpenerNames): Report;
export function checkLocked(tree: Tree, d: LockedNames): Report;
export function checkDates(tree: Tree, d: DateNames): Report;
export function filesWithHeadButton(tree: Tree, d: HeadNames): string[];
export interface Report {
  counts: Record<string, number>;
  listed: string[];
  problems: string[];
}
// declared.ts: every name and exception of this repository
export const REASONS: readonly { check: CheckName; file: string; what: string; why: string }[];
export const DEBTS: readonly { check: CheckName; file: string; what: string; row: "NQ-C" }[];
export const DEBT_COUNT = 5;
// copy-of-src.ts: copies src to a temporary directory, applies the edits, returns the new root
export function brokenCopy(edits: Record<string, (text: string) => string>): string;
```

- [ ] Write `typed.test.ts`: the tree is clean, every count is above 0, the four parts add up to the number of fields, and the exemptions are
      printed whole with their reasons. Then one red case per line of E5: a new sheet with an input; each of the four places unwired; a new
      field in a wired file; `askBeforeDiscard={false}`; the three wrong holder lines; a stale exemption; the four ways to open over a record. The
      control: an input inside `FormDialog` stays green.
- [ ] `checkTyped` follows a field's `value`, by its whole path (`draft.closePrice`, never the bare `draft`), through variables, functions,
      `map` parameters and a dialog shell of the same file, to a `dirty` property handed to the question. A field in `FormDialog` counts as
      asking unless the box turned it off. A wrapper whose text lives elsewhere names its holder; the check opens the holder and looks for both.
- [ ] `checkOpeners` lists every mention of the straight openers and of `enterCallMode`, by import, by name passed as a value and by renamed
      re-export, and every write of the record's address parameters outside `record-panel.tsx`. A straight opener needs a reason line;
      `enterCallMode` must stand inside a call of `ask`.
- [ ] Commit after `make test` and `/verify`.

### Task 6: Locked buttons and dates

**Files:** create `tests/mot-khoi-mot-kieu/locked.test.ts`, `dates.test.ts`; extend `declared.ts`. **Serves:** E6, E9.

**Consumes:** `checkLocked`, `checkDates`, `brokenCopy`.

- [ ] Locked: 31 busy + 15 reasons + 0 debts = 46, the 15 printed whole. A busy name is followed to its declaration, so
      `const busy = saving || !name` is red. A reason line holds the exact expression, so changing the button breaks the line.
- [ ] Dates: five ways of writing, each red once with `date written outside the shared function: <file>:<line>`; three debts; the reason lines
      are input values, day arithmetic that is never shown, and dates read from a file.
- [ ] `make test`, `/verify`, commit.

### Task 7: Head buttons, the debts and the written rule

**Files:** create `tests/mot-khoi-mot-kieu/head.test.ts`, `debt.test.ts`, `tests/e2e-db/mot-khoi-mot-kieu.spec.ts`; modify
`design/decisions.yaml`, `design/behaviors.md`. **Serves:** E7, E10.

- [ ] `head.test.ts`: the screens of the browser test equal `filesWithHeadButton`, `src/app/(app)/proto/**` left out; a new file is red with
      `screen not measured`. The comparison of heights is a pure function, so its red directions run without a browser.
- [ ] `mot-khoi-mot-kieu.spec.ts` (Postgres, signed in, 1440): six screens, at least one button on each, 28 px on four, 32 px on the two
      debts, no icon. Every subpage of Tuỳ chỉnh sàn that has a button is measured.
- [ ] Add the row `one-block-one-look` to `design/decisions.yaml` (`layer: patterns`, `kind: closed`), its `check` naming the five test files, its
      note naming the two checks no machine holds yet and row NQ-D. Add the scan to `leave-unsaved-asks` and `submit-not-disabled`. Put a short
      section in `design/behaviors.md`. Run `make design-exports` if the gate asks for it.
- [ ] In that same section of `design/behaviors.md`, the rule for answers that come late (added 2026-12-24, asked by the batch's supervisor;
      no new criterion): an answer closes, clears or writes its error only in the box that sent it, a box opened since keeps its words and the
      focus, and the result is told anyway. It names `src/components/candidate/late-answer.ts` and the tests of `owner.test.tsx` and
      `price.test.tsx`. The evidence card (Task 9) says it too: three places found while building, and the rest of the same kind in the three
      blocks, all repaired.
- [ ] Only if the owner's sign-off of row 3i (`_acceptance/bang-hang-du-cot/`) accepts its item «Ngoài-1»: write that exception in
      `design/behaviors.md` in the same commit as our section, from the signed words: a cell that is open with nothing typed closes on a click
      outside and writes nothing; Enter and Tab stay as they are. No such words in that record: skip this step. One commit, because about 40
      signed records follow that page and each change of it makes them stale.
- [ ] `debt.test.ts`: E10's list, each red direction on a copy held in memory; «done» reads the `status` of NQ-C's contract, `signed-off` or
      `machine-cleared`. Commit.

### Task 8: Proof in the browser, and the old tests

**Files:** create `tests/e2e/mot-khoi-mot-kieu.spec.ts`, `_acceptance/canh-mot-khoi-mot-kieu/rang/old-tests.mjs`; finish `rang/chay.sh`.
**Serves:** E4, E11, E12, E13, E14.

- [ ] Nine cases of E4 at 360 and 1440: type, leave, the point between the two buttons belongs to the dialog, stay, leave again, drop; 0
      write requests, with one saving case that counts 1; axe in light and dark.
- [ ] `old-tests.mjs` lists the old tests this row changed from `git diff` with `rang/base.txt` and compares cases and `expect(` one file at
      a time. Red on a copy: `fewer cases than the base`, `fewer assertions than the base`.
- [ ] `chay.sh old` runs the fourteen files of E12, the four with Postgres in this lane's own database.
- [ ] The pictures of E11 were taken and looked at on 25/12. In step 3 the mouse reaches «Bỏ chọn» only when the record is pinned; the step
      now says to pin a unit record first, what is expected did not change.
- [ ] For the evidence card, there before this row and not repaired here: a floating panel lies over buttons behind it. «Thêm căn» at 1440 is
      covered by an open unit record, floating or pinned; the person closes the record first, or takes «Thêm căn khác» in its «…». «Bỏ chọn»
      and «Gửi cho khách» are covered by the floating send panel at 1440 and 1920; the person closes the panel by × or
      goes there by the keyboard; the panel has no pin of its own, it stands as a column only after a unit record was pinned. Other widths were not measured. No typed word is lost by it: every one of these ways asks first.
- [x] Both screens were read again in the code on 25/12, only what this row changed. One hole found and repaired in the owner part: an edit
      refused by rights reads the owners again before it writes its error; an edit of another person opened meanwhile took that error, and
      was from then on left without a question. Case «an edit refused by rights, left while the owners are read again». Both screens
      declared what the row chose alone.
- [x] Both screens were drawn and measured on 25/12 at `be55728e1`. The command draws each as it opens, at four widths, light and dark: no
      finding of contrast; one of text cut off, the link «Bỏ qua tới nội dung chính», which is hidden until it takes focus. What this row
      changed is behind presses, so 15 states of it were photographed at 360 and 1440, light and dark (50 pictures, kept out of git under
      `.acceptance-runs/`): axe found nothing, no word cut, nothing wider than the screen, «Ở lại» has the focus, a new draft opens empty.
      `ux-copy` looked and left the words as they are. It noted one thing for the card: over the send panel the question says the words are
      «chưa được lưu», though a message is copied, never saved.
- [ ] For the card as well: «Thêm liên hệ» at 1440 is covered by an open contact, as «Thêm căn» is on the inventory (seen in the picture; this row moved no box).
- [ ] Take the pictures of E11 again at the graded commit. Commit.

### Task 9: Before the push

- [ ] `make log`, then `make check`, `npm run build`, and every group of `chay.sh`, in the turn given. Then set the contract to `implemented`
      and run the light checks again: the proof gate asks for more in that state.
- [ ] The baseline (`duong-nen`) is measured after `main` with ZL-2 is merged in, before `make check` (G-2512-735, G-2512-736). It belongs to
      the commit where the branch leaves `main`; that commit moves with the merge, so numbers taken on `ae98d3a71` would have to be taken
      again. The owner said «Cấp khoá» on 25/12. Ask for the lock as lane H.
- [ ] Stale-record check over every record the branch carries. Tell the supervisor which ones, and ask for the grading turn.
- [x] Run the other component tests of `chay.sh` with frames of 0, 100 and 300 ms, as «A test that opens a menu» below says, so that no other
      case is green only because the machine is slow (G-2512-694). The browser groups draw their own frames and are left out. Done on
      25/12: 18 files, 467 cases green at each of the three, and the old `owner.test.tsx` red 3 of 3 as the control.
- [ ] The Evidence gate page prints every reason line and exemption in full, in product words, not only their number.
- [ ] The same page says in one line that this row also repairs answers that come late, and on which screens (G-2512-784, which takes
      back the part of G-1912-653 that left them to a new row): the unit's edit, the call mode, the call sheet, the removal of a unit,
      the add row, the draft and the edit of a contact, and the phone's price and status sheets, which now also say it when a save
      fails once they are left. Each was pressed red first (`page.test.tsx`, `contacts.test.tsx`, `price.test.tsx`).
- [x] The same class on the grids (G-2512-789), pressed red first in `cells.test.tsx`: the dialog of a status that needs more, the name
      cell of Contacts and the cells of the company's own layer. The two cells also opened with the words typed for the row before, so a
      person could be given another one's name: the page's line names that too. The region closes an editor only for its own opening.
- [x] Nothing typed writes nothing (G-2512-813), pressed red first in `cells.test.tsx` and `price.test.tsx`. An editor held the words it
      opened on and compared them with the value the row has now, so one opened before a save was answered wrote the old value back on
      Enter or a press away. This row had opened that way for the name cell of Contacts, the company's own layer and the phone's price
      sheet; `main` closed the editor on the late answer. The three now keep words only once they are typed (`typed: string | null`),
      show the value of now until then, and compare a value typed on purpose with the value of now. Read and left as they are: the cells
      of the inventory, where Enter with nothing typed sends a failed edit again (signed with row bang-hang-du-cot, decisions 71 and 72)
      and the version of the opening keeps someone else's change; measured on the page, a saved price is written once. The lists of
      choices write only what is pressed; the edits of an owner, a contact and a unit send the version they opened on or only what
      changed.
- [x] The scans learn the spellings the second machine slipped past them (G-2512-787), one broken copy each. For the evidence page, one
      plain line of its own: the scans cannot hold «every button, every field, every date» in the spellings «Known limits» names.
      Four reasons are new for the owner to read there: two buttons of the import's undo, Cancel of a new contact, a number of rows.
- [ ] What stays for a new row is listed in «Known limits» of the contract: four kinds of dialog, each holding its own words, so
      `FormDialog` cannot stop it in one place. The check of typed fields still knows nothing about answers that come late; only the
      cases above hold that.
- [x] A third limit for the same page (G-2512-749), in «Known limits» of the contract. The check of what opens over a record now follows
      an address through constants and the panel's own functions, and judges every link. What still passes it is listed there, each tried
      on a copy on 25/12.
- [x] One live `Link` lost words, repaired here on the owner's word («Sửa ở đây», 25/12). On Contacts, when a typed number already belongs
      to someone, «Mở» of that person (`contacts-grid.tsx`, `openTaken`) now goes through `openRecordAddress`. Both places were pressed
      red first: the draft and the edit (`contacts.test.tsx`).
- [x] Two faults of AC-4 found by a second reader on 25/12 (G-2512-783), each pressed red first. One: a question still waiting when Back
      closed what it was about came up over the next record. `useLeaveAsk` now takes what is open (`about`) and lets the question go with it;
      `FormDialog` does the same with its own. Two: a refusal by rights stood for every later save of the owner part and of the price sheet;
      it is cleared when a save begins. The other dialogs told of a refusal have no save button after it, so they had no such fault.
- [x] Two more limits for the same page, in «Known limits»: changing company while typing (a row of its own, before the
      release), and closing or reloading the browser tab.
- [x] `paths` of the evals worked out again (G-2512-749), and `chay_rieng` set on E4, E7 and E12. E11 is a `ui-check`, which the kit does not
      run alone: its pictures are taken before the round.

### A test that opens a menu

For this row and for the rows that copy its cases (G-2512-693, G-2512-694). Eight runs out of eight on a fast machine were red in
`owner.test.tsx`, with the product right. A menu that has closed stays on the page until a later animation frame. The test pressed «Sửa» of
the second owner by taking the first «Sửa» on the page, which was still the one of the first owner's menu.

- Take the item from the menu that the pressed button opened, as `more` in `tests/mot-khoi-mot-kieu/owner.test.tsx` does: the `menu` whose
  `aria-labelledby` is the id of that button, then the `menuitem` inside it. Never the first item with those words on the page.
- Do not wait one frame or some milliseconds in its place: how many frames the closing takes is not the test's to know.
- Run the old, faulty test beside it as a control, on a quiet machine or with 300 ms: at a load of 28 a frame of 100 ms was shorter than
  the time between two presses, and the faulty test was green once.
- To see such a fault on any machine, make frames slow: put a `requestAnimationFrame` that answers after 100 or 300 ms on `globalThis` and
  `window` (with its `cancelAnimationFrame`) before the first case, in a copy of the test. A test that depends on the frame turns red there.
- `make check` green proves nothing about this: coverage and tests side by side leave the closing menu the time to go.

### When `main` with the Zalo inbox (ZL-2) is taken in

Not now: only once ZL-2 is in `main`. Measured by the batch's supervisor on the ZL-4 branch that holds both rows (G-2512-679), Task 5's
check is red in four places of `src/modules/messaging/ui/inbox/`. Read on that branch at `0ce0fef33`, not run:

| Place                               | What it is                      | What to do                                                   |
| ----------------------------------- | ------------------------------- | ------------------------------------------------------------ |
| `conversation-list.tsx`, `query`    | the search field of the list    | a `typed` reason: a search field, it saves nothing           |
| `write-box.tsx`, `draft`            | the message or the note         | a `typed` reason, after the case below is green              |
| `inbox-screen.tsx`, `open` (`:265`) | the address of one conversation | an `openers` reason: no record panel here, the draft is kept |
| `inbox-screen.tsx`, `back` (`:269`) | the address of the list         | the same                                                     |

Tried on 25/12 on a local draft branch, `draft/nq-b-with-zalo-inbox`, that joins `d6e0f70ea` (G-2512-710). The typed check was red in these
four places and no other; with the reasons it is green, and the checks of locked buttons, dates, head buttons and debts are green too.

- [ ] Take the reasons from the last commit of that branch (`git cherry-pick draft/nq-b-with-zalo-inbox`). A reason that says words are kept
      now names its tests (`proof`), and a case fails when one of them is gone. Conflict expected in `design/release-notes.md`: keep both.
- [ ] No case to write: ZL-2 already holds all of it. Another screen and back, message and note, in the browser: «chữ viết dở» of
      `tests/e2e-db/hop-thu-canh.ts`. Another conversation and back: «the box of each keeps its own words» of `inbox-screen.test.tsx` (the first
      reading of that branch missed it). Seen red with the draft held by `WriteBox` itself.
- [ ] Loading the page again loses the draft: it lives in memory and is never written to the device, which `drafts.test.tsx` and «chữ viết dở»
      hold on purpose. The reason says so, and so does the evidence card.
- [ ] `make setup` first: ZL-2 adds `@shadcn/react`, and the inbox does not load without it. Then all of `make check`, before the grading.

### When `main` with the Zalo inbox (ZL-2) is taken in

Not now: only once ZL-2 is in `main`. Measured by the batch's supervisor on the ZL-4 branch that holds both rows (G-2512-679), Task 5's
check is red in four places of `src/modules/messaging/ui/inbox/`. Read on that branch at `0ce0fef33`, not run:

| Place                               | What it is                      | What to do                                                   |
| ----------------------------------- | ------------------------------- | ------------------------------------------------------------ |
| `conversation-list.tsx`, `query`    | the search field of the list    | a `typed` reason: a search field, it saves nothing           |
| `write-box.tsx`, `draft`            | the message or the note         | a `typed` reason, after the case below is green              |
| `inbox-screen.tsx`, `open` (`:265`) | the address of one conversation | an `openers` reason: no record panel here, the draft is kept |
| `inbox-screen.tsx`, `back` (`:269`) | the address of the list         | the same                                                     |

- [ ] First the proof, then the reasons. The text is held by `InboxDrafts` (`drafts.tsx`), one box per conversation and pane, and
      `src/app/(app)/layout.tsx` stands it around every screen, so changing the conversation should lose nothing. `drafts.test.tsx` holds this for
      bare boxes (each conversation has its own; still there after another screen), and `inbox-screen.test.tsx` for leaving the inbox and coming
      back. No case found on that branch goes from one conversation to another on the screen itself.
- [ ] Write that case: type in conversation 1, press conversation 2 in the list, its box is empty, go back to 1, the words are all there; the same
      for the note. Show it red once with the draft held by `WriteBox` itself. Green: add the four reasons, no new question. Red: a place that
      loses words, so stop there and tell the supervisor.
- [ ] Read the line numbers and expressions again on the merged code, and count what ZL-4 adds by itself (its greeting is a third box of
      `InboxDrafts`). Then `make check`.

## Where each eval is served

| Eval | Task | Eval | Task | Eval     | Task |
| ---- | ---- | ---- | ---- | -------- | ---- |
| E1   | 2    | E5   | 5    | E10      | 7    |
| E2   | 1, 3 | E6   | 6    | E11, E12 | 8    |
| E3   | 4    | E7   | 7    | E13, E14 | 8    |
| E4   | 8    | E9   | 6    |          |      |

## Who else is in these files

#403 (DT-11) and #427 (3i) are the base; #427 touches `design/behaviors.md`. #304 edits `design/decisions.yaml`; #386 and #408 edit the roadmap file: whichever is
in `main` first, the other takes it in. The screen half of ZL-4 (#431) comes after this row, because it edits `owner-part.tsx`. The new
inputs of ZL-2 and ZL-4 turn Task 5's check red until they are wired or carry a reason; that is meant, and nothing here exempts them
ahead of time.

**Roll back:** revert the code commits. Nothing is stored and no table changes, so no data has to be put back.
