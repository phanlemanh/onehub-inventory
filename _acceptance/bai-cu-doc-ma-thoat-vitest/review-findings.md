# Review findings: bai-cu-doc-ma-thoat-vitest (round 1)

## Trong hợp đồng

- **An unreadable vitest report still ends in an unnamed parse error, which hides the stop signal AC-3 promises to name** — `_acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs:106` · low · AC: AC-3
  The fix guards only whether the report file exists: `const ran = existsSync(out) ? countsOf(JSON.parse(readFileSync(out, "utf8")), root) : null;`. The report is data from outside the script, and its contents are not checked. Two cases get through: vitest stopped by SIGTERM while writing the report (a truncated file), and a JSON file with no `testResults` array. In both, `JSON.parse` or `countsOf` throws an unhandled SyntaxError or TypeError before `oldSuitesVerdict` runs. The script exits non-zero, so this is never a false green. But it prints a stack trace instead of «vitest stopped by SIGTERM — old suites not trusted» or «vitest wrote no report — …». That breaks the AC-3 wording («không ném lỗi đọc tệp không tên») for exactly the stop case the row is about. A fix: parse inside try/catch, check that `Array.isArray(report.testResults)`, and treat a bad report as `ran = null`. Then the signal, exit code or «wrote no report» is named, and `--thu`/E3 can carry a matching case. The fake npx (gia-npx.mjs) has no truncated-report mode, so no eval exercises this path.
- **A cut-off or malformed vitest report throws a bare SyntaxError and loses the SIGTERM or exit-code verdict** — `_acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs:106` · medium · AC: AC-3
  main does `const ran = existsSync(out) ? countsOf(JSON.parse(readFileSync(out, "utf8")), root) : null;` with nothing catching the parse. oldSuitesVerdict only covers two cases: no report at all, or a report that reads cleanly. If vitest is stopped while writing outputFile, the file is empty or truncated, and JSON.parse throws. The same happens when the JSON has no `testResults`: countsOf throws a TypeError. Either way oldSuitesVerdict is never called, so the result is an uncaught stack trace instead of «vitest stopped by SIGTERM — old suites not trusted» or «vitest exited N — …».  Reproduced with a fake npx that writes '{"testResults":[{"name":' and then sends itself SIGTERM. The real bai-cu.mjs prints `SyntaxError ... at JSON.parse ... bai-cu.mjs:106` and exits 1. The exit is non-zero, so this is not a false green. But AC-3 promises, for a SIGTERM before or after the report is written, «không ném lỗi đọc tệp không tên» (no unnamed file-read error) and the named message. The ledger also states something the code does not do: decisions.jsonl d-20261221T112839Z-6 says a broken report «rơi vào nhánh không đọc được báo cáo» (falls into the could-not-read-report branch), and it does not. None of the fake npx modes (gia-npx.mjs) writes a broken report, so E3 and E5 cannot catch this.  Fix: wrap the parse and countsOf in try/catch and set ran = null on failure. That way the signal, start-error or exit-code branch names the outcome (or «wrote no report» or a new «unreadable report» message). Add a `--thu` case and a gia-npx mode for it.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E7 'expected' says four allowed paths, but AC-7 and vung.mjs allow three**
  Người dùng thấy gì: Một dòng mô tả trong bảng đo ghi sai số tệp được phép đổi (bốn thay vì ba). Phép đo vẫn chạy đúng, chỉ người đọc mô tả có thể hiểu nhầm một chút.
  Căn cứ: Nhẹ: chỉ là câu chữ trong tài liệu, không ảnh hưởng kết quả đo hay người dùng, và sửa lại sau rất rẻ.
  file: `_acceptance/bai-cu-doc-ma-thoat-vitest/evals.yaml`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Không có.

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
