## Trong hợp đồng

- **`make test` and `make check` now depend on untracked place files left by earlier browser runs** — `tools/coverage_matrix/buttons.py:258` · medium · AC: AC-10
  `build()` calls `measured_places(root, ...)` every time. That function reads `design/role-screen-buttons.cho/*.json`. The folder is in .gitignore and only the button-keeper browser lanes write to it (tests/e2e/nut-cho-so.ts `ghiTep`). Its errors (`cho do: thao tac la <x>`, `cho do: tep hong <f>`) go into `table["errors"]`, and `--check` returns 1 when that list is not empty. tests/bo-nut-vai-man.test.ts:83 and tests/vai-man-nut-sinh.test.ts:85 run `--check` on the real repo root inside `make test`. So suppose a developer ran `make e2e` or the e2e-db lane, and later an action in ontology/actions.yaml was renamed or removed. A left-over place file then turns local `make test`/`make check` red, while CI on a fresh checkout stays green. Nothing in the message says to delete the untracked folder. A read that overlaps a lane still writing a file (the write is not atomic) gives `tep hong` the same way. AGENTS.md treats `make check` as "everything CI runs", so its result should not depend on ignored files from earlier runs. The new unit tests only cover temporary copies that hold either no place file or a hand-written one. Possible fixes: skip place-file errors in `--check` on the real root, or report them as warnings.
- **Shape 4 (negative assertion alone): the no-session lane's self-check is true by construction and can never go red** — `tests/e2e/may-giu-nut.spec.ts:60` · medium · AC: AC-2
  LUOT (lines 43-49) is built from every screen in the register with `skipReason(s, LAN) === null`. The self-check `tu kiem: moi man built co luot hoac ly do bo` (lines 61-65) then filters `s.status === "built" && !walked.has(s.id) && skipReason(s, LAN) === null`. Any screen with skipReason null is already in LUOT, so `missing` is always empty and `expect(missing).toEqual([])` can never fail. `expect(LUOT.length).toBeGreaterThan(0)` does not fix this. There is also no red case where a built screen is missing. Eval E3 counts this as a real check ('a self-check reads the number of screens walked against the number of built screens in the register, minus screens with a reason to skip'), but it compares the register with itself through the same filter. A real check needs a separate source for the walked screens, such as the screens that recorded a button count.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Place files that parse as JSON but have the wrong shape crash the generator with a traceback**
  Người dùng thấy gì: If a measurement file left over from an earlier run has a wrong layout, the permission-table check stops with a confusing error instead of a clear message. It only affects people working locally.
  Căn cứ: The harm is mild: it only shows on a developer's machine after a damaged file, loses no data, and deleting the file fixes it.
  file: `tools/coverage_matrix/buttons.py`
  severity: low
  Đề xuất: known-limits

- **Import wizard says no file was chosen when the file was chosen but its preview failed**
  Người dùng thấy gì: When a file was chosen but reading or previewing it failed, the import screen tells the person to choose a file, which is the wrong advice next to the failure message.
  Căn cứ: The message is misleading but loses nothing, and the person can retry or read the failure banner shown beside it; fixing it is cheap but belongs to another change.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (fixture checked only for shape, not origin): the claim that the sample reading is not hand-written is proved only by the file's own label and a re-serialization**
  Người dùng thấy gì: The sample measurement used to test the rules could be edited by hand without any test noticing, so the rule tests might pass on made-up numbers.
  Căn cứ: It only weakens trust in the tests, not the product; the live browser lanes still measure real pages, and a hand edit would show in review.
  file: `tests/may-giu-nut-luat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims a whole class with no matrix): 'every rule ran over the reading' asserts nothing about the set of rules and passes on an empty result**
  Người dùng thấy gì: One test claims every button rule was run but would still pass if some rules were dropped. Each rule has its own separate checks, so the risk is small.
  Căn cứ: Low harm: individual rule tests already catch a broken rule, and nothing reaches users; cheap to tighten later.
  file: `tests/may-giu-nut-luat.test.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (negative assertion alone): the signed-in lane's self-check has no red case for the promised message**
  Người dùng thấy gì: If a built screen were skipped in the signed-in measuring run, the run's own check might not raise the expected alarm, because that alarm was never tried on a broken case.
  Căn cứ: Nothing is lost for users; it is a gap in how well the checker is itself checked, and it can be added later at low cost.
  file: `tests/e2e-db/may-giu-nut.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (input hand-assembled, not produced by the measuring path): the 'Mời bạn' break case wires the opener-to-submit link by hand instead of reading it from the walker**
  Người dùng thấy gì: The test that proves the rule against a button whose opener repeats the submit word builds the pairing itself, so it does not prove the live page walk would catch the same break.
  Căn cứ: No user-facing effect; the rule itself is tested, and the live pairing could be tightened later without risk.
  file: `tests/e2e-db/may-giu-nut.spec.ts`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
