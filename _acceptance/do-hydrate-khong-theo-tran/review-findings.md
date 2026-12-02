# Review findings: do-hydrate-khong-theo-tran (round 1)

## Trong hợp đồng

- **E1 (AC-1, green side) never runs the two /sent tests: the line numbers point to blank lines after the fix** — `_acceptance/do-hydrate-khong-theo-tran/rang/linux-four.sh:23` · high · AC: AC-1
  linux-four.sh picks tests by line number: `tests/e2e/screens/sent.spec.ts:68` and `:89`. Those numbers came from 47a61c12. This change adds `import { gridTable } from "../phone-list";` plus a blank line, and turns the 3-line probe into 2 lines, so sent.spec.ts grows by one line. At HEAD the two tests start on line 69 (`test("the recipient opens the link's record...`) and line 90 (`test("break: a record of another link is caught"`). Lines 68 and 89 are now blank. Playwright matches `file:line` exactly against the line where a test or describe starts (node_modules/playwright/lib/common/index.js:2180: `parsed.line === line`), so neither /sent test is picked. I checked with `npx playwright test <same args> --project=1440 --list` at HEAD. It lists only 3 tests, all in ghim-ngan.spec.ts (135 on /inventory, 135 on /sent, 355). sent.spec.ts is not listed. As a result, `linux-four.sh HEAD` exits 0 on Linux without running two of the four broken tests that AC-1 is about. It quietly prints 3 passed, not the '4 passed' that evals.yaml E1 expects, and the script itself never checks the count. On 47a61c12 the line numbers still match, so the red side (E2) does run them. That makes the two runs uneven: red is checked on 5 tests, green only on 3. contract.md:28 and the design spec cite the same old :68/:89. Fix: pick tests by name (`-g`), or use :69/:90 at HEAD, and have the script fail if the passed count is not the expected number.
- **Shape 6 (measures the author's checkout, not the tree under test): linux-four.sh selects sent.spec.ts by line numbers from 47a61c12, and at HEAD those lines match no test** — `_acceptance/do-hydrate-khong-theo-tran/rang/linux-four.sh:23` · high · AC: AC-1
  The script runs `npx playwright test tests/e2e/ghim-ngan.spec.ts:135 tests/e2e/ghim-ngan.spec.ts:355 tests/e2e/screens/sent.spec.ts:68 tests/e2e/screens/sent.spec.ts:89 --project=1440` for both HEAD (E1) and 47a61c12 (E2, through linux-four-red.sh). The fix added an import line to sent.spec.ts, so at HEAD its two E7 tests moved to lines 69 and 90, and lines 68 and 89 are now blank. Playwright's file:line filter needs an exact match (`parsed.line === line` in playwright/lib/common/index.js:2180). I ran `--list` at HEAD with these filters and got 'Total: 3 tests in 1 file': ghim-ngan /inventory, ghim-ngan /sent and five ways. Neither sent.spec test runs. Filters at :69 and :90 do select them. On the green side, E1 never runs the two tests that use the changed `openSent` probe, and its '4 passed' cannot come out (it will read '3 passed' with exit 0). On the red side, 47a61c12 still selects them, so the two sides of AC-1 measure different sets of tests. The same stale line numbers are written into AC-1 of contract.md.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Seven OneHub colour primitives in onehub.css are now defined but never used**
  Người dùng thấy gì: Tệp màu chung còn vài màu thương hiệu đã khai nhưng chưa màn nào dùng. Người dùng không thấy gì khác, chỉ có người đọc tệp sau này dễ tưởng đó là các màu đang dùng.
  Căn cứ: Không ảnh hưởng gì tới màn hình hay dữ liệu của người dùng, chỉ gây nhầm cho người sửa sau và dọn lúc nào cũng rẻ.
  file: `src/styles/onehub.css`
  severity: low
  Đề xuất: known-limits

- **Shape 1 (measures the instruction, not the output): man-mau.pw.mjs compares the CSS variable through a probe div, not the colours the screen actually paints**
  Người dùng thấy gì: Phép kiểm màu của bản thiết kế khác chỉ xác nhận màu đã khai, chưa chứng minh màn hình vẽ đúng màu đó. Nếu một khối vẽ sai màu thì phép kiểm vẫn báo qua.
  Căn cứ: Chỉ có thể để lọt một lệch màu nhỏ, người dùng không mất dữ liệu và việc này thuộc đợt thiết kế khác nên xử lý ở đó.
  file: `_acceptance/dung-he-theo-figma/rang/man-mau.pw.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims to sweep a whole class but checks hand-picked points): every-difference-asked only covers roles in the hand-written QUESTIONS list and never checks the type scale**
  Người dùng thấy gì: Phép kiểm xem mọi khác biệt với bản Figma đã có câu hỏi chưa, nhưng mới chỉ quét các mục đã liệt kê sẵn, bỏ sót vài màu và cỡ chữ. Có thể còn khác biệt chưa ai được hỏi.
  Căn cứ: Hậu quả nhẹ, chỉ là một vài khác biệt thiết kế có thể chưa được hỏi chủ kho, và bổ sung sau không tốn nhiều.
  file: `_acceptance/dung-he-theo-figma/rang/every-difference-asked.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 3 (checks that a string is present when the promise is a relation): escape-row.mjs only checks that the words 'Mac', 'Linux' and '#161' appear**
  Người dùng thấy gì: Phép kiểm sổ lỗi lọt chỉ xem dòng có nhắc Mac, Linux và #161, chưa kiểm ý Mac xanh còn Linux đỏ. Nếu ai sửa dòng đó thành ý ngược lại thì phép kiểm vẫn qua.
  Căn cứ: Dòng sổ hiện đúng và chỉ là ghi chép nội bộ, không ảnh hưởng người dùng, nên không đáng tốn công siết thêm.
  file: `_acceptance/do-hydrate-khong-theo-tran/rang/escape-row.mjs`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
