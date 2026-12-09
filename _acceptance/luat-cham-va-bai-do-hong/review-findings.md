## Trong hợp đồng

- **The edited E3 expectation names a failure message the test can never print** — `_acceptance/chuan-hoa-he-design/evals.yaml:28` · low · AC: AC-5
  This branch changed the signed E3 text. For the red direction it now says that a count other than 32 gives 'measured 31 of 32 cells'. That message cannot happen. checkPlaces in tests/e2e/chuan-hoa-mau.spec.ts loops the comparison list once per theme (light, dark), so removing one entry from the list removes 2 comparisons, and the test itself asserts 'measured 30 of 32 cells' (the COMPARED.slice(1) case). A missing single cell throws 'no <status> badge in …' before the count is checked, so a gap of exactly one never reaches the count line. A grader who checks the red direction against the expected text gets a mismatch on the record this round just re-signed. Fix: write 'measured 30 of 32 cells' in the expectation, the same value the self-test asserts.
  Đã sửa sau lượt 4, commit 13e7cc2a: lời kỳ vọng E3 của chuan-hoa-he-design nay ghi «measured 30 of 32 cells», đúng chữ AC-5(ii) và chữ bài tự kiểm in; khong-noi.diff sinh lại theo. Phép đo không đổi, chỉ đổi lời.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Break case reports the wrong reason when the half-upgraded database cannot be built**
  Người dùng thấy gì: When the test setup itself breaks, the report blames the wrong part, so the person reading it may look in the wrong place first. The check still fails, so nothing passes by mistake.
  Căn cứ: The harm is light: the result is still a clear failure, only the explanation misleads, and a re-run or a look at the exit code shows the real cause.
  file: `_acceptance/migration-vai-chu-khong-sieu-cap/rang/kiem.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3: chỉ kiểm chuỗi 'DB_LANE=' có mặt, trong khi bài hứa mỗi lệnh dùng dãy của chính nó**
  Người dùng thấy gì: A database test command can still quietly fall back to another person's lane when the lane is not set, so one person's run could hit another's test database. It only affects test runs, not company data.
  Căn cứ: The impact is limited to test environments and nothing is lost, but the same incident shape could return unnoticed; the contract already assigns this to a follow-up row.
  file: `tests/db-helpers-lane.test.ts`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 4: kiểm âm một mình, không có đối chứng dương, ở chỗ (v) của E5: biến canh của môi trường thật 'không ra đĩa'**
  Người dùng thấy gì: One safety check, that the machine's real settings are never written to disk during the self-test, could stay green even if that guarantee broke. A leak of real settings into saved files might go unnoticed.
  Căn cứ: The main break case still follows the real path, and this extra leg is a second net; the risk is a missed leak in a test tool, fixable later at low cost.
  file: `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3/1: coi 'có tệp khoang.txt' là 'phép đã neo', thay vì đo mã của phép thôi đọc tham chiếu sống**
  Người dùng thấy gì: A check could be counted as pinned to a fixed commit range just because a marker file exists, even if it still reads a moving reference. Today's flagged spots are harmless, but a future live one would pass unnoticed.
  Căn cứ: Nothing is wrong today and no user data is involved; the weakness only matters if a later change adds a live reference, and the existing scan would still list it.
  file: `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
