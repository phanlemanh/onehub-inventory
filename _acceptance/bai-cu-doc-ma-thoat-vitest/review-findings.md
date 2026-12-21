## Trong hợp đồng

- **readReport checks the shape of each test file but not of its cases, so a malformed case still throws an unnamed TypeError** — `_acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs:59` · low · AC: AC-3
  readReport treats the report as data from outside the script. It checks that `testResults` is an array, and that every file has a string `name` and an array `assertionResults`. It then hands the report to countsOf, which runs `t.assertionResults.filter((a) => a.status === status)`. If any case is not an object (for example `{"testResults":[{"name":"x","assertionResults":[null]}]}`), `a.status` throws a TypeError. That happens in main before oldSuitesVerdict runs, so the run ends with a stack trace instead of «vitest wrote a report that cannot be read (…) — old suites not trusted». AC-3 as rewritten this round promises «không ném lỗi đọc tệp không tên (SyntaxError, TypeError)» for «một báo cáo không đúng dạng của vitest». The exit is still non-zero, so this is never a false green, and decision d-20261221T124139Z-10 accepts it as a leftover risk. Still, the check at the boundary stops one level short of what AC-3 says. Fix: in the `every` predicate, also check `t.assertionResults.every((a) => a && typeof a.status === "string")`, or wrap countsOf in the same try that returns `{ unreadable }`.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The contract's Coverage section was not updated for the new 'report that cannot be read' outcome**
  Người dùng thấy gì: Phần Coverage của hợp đồng còn nêu thiếu một kết cục so với các tiêu chí. Người đọc hợp đồng có thể tưởng phép đo xử lý ít trường hợp hơn thực tế. Phép đo vẫn chạy đúng.
  Căn cứ: Chỉ là chỗ ghi chép chưa khớp, không ảnh hưởng người dùng hay kết quả đo, và sửa lại một dòng chữ là xong.
  file: `_acceptance/bai-cu-doc-ma-thoat-vitest/contract.md`
  severity: low
  Đề xuất: known-limits

- **E7 'expected' says four allowed paths, but AC-7 and vung.mjs allow three (r1 · tệp đã đổi)**
  Người dùng thấy gì: Một dòng mô tả trong bảng đo ghi sai số tệp được phép đổi (bốn thay vì ba). Phép đo vẫn chạy đúng, chỉ người đọc mô tả có thể hiểu nhầm một chút.
  Căn cứ: Nhẹ: chỉ là câu chữ trong tài liệu, không ảnh hưởng kết quả đo hay người dùng, và sửa lại sau rất rẻ.
  file: `_acceptance/bai-cu-doc-ma-thoat-vitest/evals.yaml`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
