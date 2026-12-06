# Plan — nhap-tep-qua-nhieu-dong (row 11b)

Design: `docs/superpowers/specs/2026-12-04-nhap-tep-qua-nhieu-dong-design.md`. Contract and evals:
`_acceptance/nhap-tep-qua-nhieu-dong/`. Lane: `DB_LANE=nt DB_PORT=5597`.

## Task 1 — red first: the reader and the screen tests

- Files: `tests/nhap-tep-qua-nhieu-dong.test.ts`, `tests/nhap-tep-qua-nhieu-dong-man.test.tsx`,
  `tests/fixtures/nhap-excel/xlsx-sinh.ts` (a small writer of real .xlsx files with fflate, shared by the unit and the
  browser tests).
- Verify: `bash _acceptance/nhap-tep-qua-nhieu-dong/rang/chay.sh E1` and `… E2` on the code before the fix fail with
  the pinned messages; the log goes to `_acceptance/nhap-tep-qua-nhieu-dong/evidence/do-truoc-khi-sua.txt`.
- Serves: E1, E2. `independent: false` (Task 2 and 3 turn them green).

## Task 2 — the reader counts before it reads everything

- Files: `src/modules/imports/csv.ts` (`readCsv(text, limit?)` stops after `limit` non-blank rows),
  `src/modules/imports/read-file.ts` (width by a loop in `tableOf`; `.csv` read with the cap; `.xlsx` counted by
  streaming the data sheet with fflate before `read-excel-file`, refused past the limit), `package.json` and
  `package-lock.json` (fflate as a direct dependency, same version).
- Verify: `… chay.sh E1` green; `make test`.
- Serves: E1. `independent: false`.

## Task 3 — the screen never stays busy

- Files: `src/modules/imports/ui/import-wizard.tsx` (`onFile`: any throw of the reader becomes «broken», `busy`
  cleared on every path).
- Verify: `… chay.sh E2` green.
- Serves: E2. `independent: false`.

## Task 4 — the browser case and the pictures

- Files: `tests/e2e-db/nhap-excel.spec.ts` (case «qua nhieu dong»: list agent, .csv 200,000 rows and .xlsx 1,600,000
  rows, 1024 and 1440, light and dark, axe, then gon.xlsx; pictures only under `QUA_NHIEU_DONG_ANH=1`).
- Verify: `… chay.sh E3` green on lane nt; red on the code before the fix logged to
  `evidence/e2e-do-truoc-khi-sua.txt`; `… chay.sh anh` once at the graded commit.
- Serves: E3, E4. `independent: false`.

## Task 5 — whole check

- `make format`, `make check`, then S4.
