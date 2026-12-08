# Review findings: clear-lint-warnings

## Trong hợp đồng

Không có finding nào map được vào một AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The wiki log entry names the branch instead of linking the PR**
  Người dùng thấy gì: A note in the change history points to a branch name instead of the pull request number. Once the branch is deleted, a reader has to search to find which change it was. The product itself is not affected.
  Căn cứ: The effect is minor: a reader loses one click of navigation in an internal history note, and no user data or behaviour is touched; fixing it costs more than the harm.
  file: `wiki/log/2026-12-04-01-chore-lint-clear-the-14-lint-warnings-a.md`
  severity: low
  Đề xuất: wont-fix

- **In the test harness, aria-controls points to an element that does not exist**
  Người dùng thấy gì: A test-only stand-in screen has an accessibility attribute that points to nothing. No real user screen is affected and the tested behaviour is the same.
  Căn cứ: It lives only in test scaffolding that end users never see, nothing can be lost or exposed, and the warning is already gone, so the fix is not worth the effort.
  file: `tests/ap-0312/bo-thay-doi.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **probes-untouched cuts the first 3 letters off the 'from' path of a staged rename**
  Người dùng thấy gì: An internal check can wrongly report failure when someone renames a file inside this round's own evidence folder. End users never see it. The worst result is a false alarm for the person running the check.
  Căn cứ: It errs on the safe side (a false alarm, never a missed problem), only in a rare case, and a person can rerun or ignore it; fixing later is cheap.
  file: `_acceptance/clear-lint-warnings/rang/probes-untouched.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 5: the AC-2 matrix claims a whole class of zones, but only one cell covers rang/ outside _acceptance**
  Người dùng thấy gì: The checks that guard where lint rules go quiet do not cover two of the nine combinations. If someone later widened the quiet zone by mistake, those two cases could slip through unnoticed. Nothing is wrong today.
  Căn cứ: There is no harm now, and the gap only matters if the lint settings are changed later by mistake; users lose nothing and extra cases can be added cheaply at that time.
  file: `_acceptance/clear-lint-warnings/rang/scope-matrix.mjs`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
