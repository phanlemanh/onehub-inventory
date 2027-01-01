# One place to save for owners and contacts: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** the owner part keeps «Thôi» and «Lưu» at its head for both jobs, one job at a time, with Enter and Esc; the contact draft has
one wide button; both save by keyboard.

**Architecture:** two UI files of the `contacts` module and one new helper beside them. The record frame, the listings module and every
API door stay as they are.

**Tech Stack:** React 19, Base UI through `src/components/ui`, Vitest with jsdom, Playwright.

**Spec:** `_acceptance/mot-cho-luu-lien-he-va-chu-nha/design.md`, criteria in `contract.md` beside it.

## Global Constraints

- No new words on the screen. `design/behaviors.md` and `design/patterns/` are changed only once the coordinator says so.
- Do not touch `OwnerLine`, `door.*`, the slots of row ZL-4, `ContactFields`, `metBy`, columns, filters or the merge box.
- A key the owner part takes never reaches the record around it.
- `make check`, `make test`, the browser and Postgres wait for a turn; single unit files run at once.

## Review Focus

- Telex: Enter or Esc that ends a word, reported as `isComposing` or as key code 229 (Safari).
- Enter held from the save lands on the button that takes the focus: nothing opens by itself.
- «Sửa» pressed, then «Ghi chủ nhà» before the numbers come.
- The right to see the owner is lost in the middle of an edit: «Thôi» stays, «Lưu» goes.
- Ctrl+Enter while the discard question is up.

## Task 1: one pair of buttons at the head, one job at a time (AC-1, AC-2)

**Files:** `src/modules/contacts/ui/owner-part.tsx`; tests `tests/mot-cho-luu/owner.test.tsx`, `tests/mot-khoi-mot-kieu/owner.test.tsx`,
`src/modules/contacts/ui/owner-part.test.tsx`.

**Interfaces:** produces `head` with `data-action="cancelListingOwner"` for «Thôi» of both jobs, and `addListingOwner` or `updateContact`
for «Lưu» of the job that is open.

- [ ] Failing tests: during an edit the head has exactly `[Thôi, Lưu]`, no add button, and the box has only «Thêm số»; numbers that come
      after «Ghi chủ nhà» open nothing and leave words and focus; a typed new owner is asked about before «Sửa».
- [ ] Draw the pair from one function for both jobs; the add button turns `editOpenings`; `OwnerEditForm` loses `onCancel`, `onSave`.
- [ ] Rewrite the cases of `mot-khoi-mot-kieu` that the contract lists as changed, and only those.

## Task 2: keys and focus of the owner part (AC-3)

**Files:** create `src/modules/contacts/ui/owner-keys.ts`; modify `owner-part.tsx`; test `tests/mot-cho-luu/owner.test.tsx`.

**Interfaces:** `ownerKeys({ save, cancel }: { save: (() => void) | null; cancel: (() => void) | null }): (e: KeyboardEvent<HTMLElement>) => void`.
`null` means the button is not there or is off: the key is taken and does nothing.

- [ ] Failing tests: the matrix of E1.
- [ ] The helper, in the order of the six rules of `design.md`; put it on both boxes and on the pair of buttons.
- [ ] After an edit ends, focus goes to the «…» of `[data-owner="<id>"]` unless the person types elsewhere; a held Enter opens nothing.

## Task 3: the contact draft and record (AC-4, AC-5, AC-6)

**Files:** `src/modules/contacts/ui/contacts-grid.tsx`; tests `tests/mot-cho-luu/contacts.test.tsx`; remove one row of
`tests/mot-khoi-mot-kieu/declared.ts`.

- [ ] Failing tests: one button at the draft's foot; the key in each field sends once; nothing under the question; the class of a shown
      number equals the owner part's.
- [ ] `SaveFoot` without `onCancel` draws one `size="lg"` button across; `ContactDraftBody` loses `close`; one key handler for both bodies.

## Task 4: the browser and the record (AC-1, AC-3 to AC-6)

**Files:** `tests/e2e/mot-cho-luu.spec.ts`; `tests/e2e/mot-khoi-mot-kieu.spec.ts`, `lien-he.spec.ts`, `sua-go-xoa-du-lieu.spec.ts` where they
look for the old buttons; `_acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/`.

- [ ] The spec and `chay.sh` with the groups `owner`, `contacts`, `web`, `shots`, `old`.
- [ ] A turn of the machine: `make check`, then `web`, then each change of E1 to E3 that must turn its case red.
