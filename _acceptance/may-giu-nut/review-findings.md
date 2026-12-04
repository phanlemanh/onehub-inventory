## Trong hợp đồng

- **Self-check of the no-session lane can pass on stale walk markers from an earlier run** — `tests/e2e/may-giu-nut.spec.ts:48` · medium · AC: AC-2
  The self-check now builds `walked` from marker files under node_modules/.cache/onehub-vp12/di/<E2E_RUN>/<project>/ (DI(kho)). Nothing ever clears that folder: no beforeAll wipes it, and the run-folder cleanup in tests/e2e-db/don-dung-tam.ts only handles node_modules/.cache/onehub-e2e. Each walk writes its marker as `${man}.${vai}` only after the walk succeeds. So if a later run reuses the same run id, its self-check ("tu kiem: moi man built duoc di...") still finds the old markers and stays green for a built screen this run did not walk. The run id gets reused in two ways: E2E_RUN set explicitly, which playwright.config.ts and don-dung-tam.ts both support, or a recycled main-process pid, since these folders pile up forever. That reopens the AC-2 gap this round was meant to close: the check was supposed to read what *this* run recorded. Fix: delete DI(kho) at the start of the file, for example in a beforeAll per project, or key the markers by something unique to the run and clean them up.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Place-file warnings never reach anyone on the normal make path**
  Người dùng thấy gì: If a measurement file for a screen is broken or names an unknown action, the Chỗ column quietly shows «chưa đo» or drops that button, and nobody is told why.
  Căn cứ: No user data is lost or exposed; it only makes the design table less complete, the table can be regenerated after fixing the file, and the problem shows up as a visible «chưa đo» gap rather than a wrong value.
  file: `tools/coverage_matrix/buttons.py`
  severity: medium
  Đề xuất: known-limits

- **Module docstring still says a bad place file turns --check red**
  Người dùng thấy gì: The tool's own usage note says a bad place file makes the check fail, but it no longer does. Only people maintaining the tool can be misled; end users see no effect.
  Căn cứ: There is no effect on users and no data risk; the wrong note could only confuse a maintainer for a moment, and it is a one-line fix whenever someone next touches the tool.
  file: `tools/coverage_matrix/buttons.py`
  severity: low
  Đề xuất: known-limits

- **Place files that parse as JSON but have the wrong shape crash the generator with a traceback (r1 · tệp đã đổi)**
  Người dùng thấy gì: If a measurement file left over from an earlier run has a wrong layout, the permission-table check stops with a confusing error instead of a clear message. It only affects people working locally.
  Căn cứ: The harm is mild: it only shows on a developer's machine after a damaged file, loses no data, and deleting the file fixes it.
  file: `tools/coverage_matrix/buttons.py`
  severity: low
  Đề xuất: known-limits

- **Import wizard says no file was chosen when the file was chosen but its preview failed (r1)**
  Người dùng thấy gì: When a file was chosen but reading or previewing it failed, the import screen tells the person to choose a file, which is the wrong advice next to the failure message.
  Căn cứ: The message is misleading but loses nothing, and the person can retry or read the failure banner shown beside it; fixing it is cheap but belongs to another change.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (fixture checked only for shape, not origin): the claim that the sample reading is not hand-written is proved only by the file's own label and a re-serialization (r1)**
  Người dùng thấy gì: The sample measurement used to test the rules could be edited by hand without any test noticing, so the rule tests might pass on made-up numbers.
  Căn cứ: It only weakens trust in the tests, not the product; the live browser lanes still measure real pages, and a hand edit would show in review.
  file: `tests/may-giu-nut-luat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims a whole class with no matrix): 'every rule ran over the reading' asserts nothing about the set of rules and passes on an empty result (r1)**
  Người dùng thấy gì: One test claims every button rule was run but would still pass if some rules were dropped. Each rule has its own separate checks, so the risk is small.
  Căn cứ: Low harm: individual rule tests already catch a broken rule, and nothing reaches users; cheap to tighten later.
  file: `tests/may-giu-nut-luat.test.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (negative assertion alone): the signed-in lane's self-check has no red case for the promised message (r1)**
  Người dùng thấy gì: If a built screen were skipped in the signed-in measuring run, the run's own check might not raise the expected alarm, because that alarm was never tried on a broken case.
  Căn cứ: Nothing is lost for users; it is a gap in how well the checker is itself checked, and it can be added later at low cost.
  file: `tests/e2e-db/may-giu-nut.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (input hand-assembled, not produced by the measuring path): the 'Mời bạn' break case wires the opener-to-submit link by hand instead of reading it from the walker (r1)**
  Người dùng thấy gì: The test that proves the rule against a button whose opener repeats the submit word builds the pairing itself, so it does not prove the live page walk would catch the same break.
  Căn cứ: No user-facing effect; the rule itself is tested, and the live pairing could be tightened later without risk.
  file: `tests/e2e-db/may-giu-nut.spec.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
