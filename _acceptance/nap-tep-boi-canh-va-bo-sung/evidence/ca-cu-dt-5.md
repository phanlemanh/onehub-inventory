# Hai ca cũ của DT-5 vẫn đỏ khi bỏ điều kiện nó đo

Tệp `tests/db/du-an-cho-khop.db.test.ts`, ca «a unit given … while a match runs keeps it, and the others are matched» (hai biến
thể), sau khi đổi cách ghi của đồng nghiệp sang ghi thẳng vào cơ sở dữ liệu. Chạy trên Mini M6-01, mã `9ce023357`, 22/12 10:15Z.

| Mã đem đo | Kết quả |
| --- | --- |
| Mã của nhánh | cả tệp xanh, thoát 0 |
| Bỏ điều kiện «căn đã đổi dự án thì lượt khớp bỏ qua» ở câu ghi của `matchInCatalog` | 2 ca đỏ, thoát 1 |

Dòng đỏ, chép nguyên văn:

```text
AssertionError: one unit moved during the match stopped the whole company: expected 'error: new row for relation "company_…' to deeply equal { matched: 1, waiting: 1 }
AssertionError: one unit moved during the match stopped the whole company: expected { matched: 2, waiting: +0 } to deeply equal { matched: 1, waiting: 1 }
      Tests  2 failed | 44 skipped (46)
```
