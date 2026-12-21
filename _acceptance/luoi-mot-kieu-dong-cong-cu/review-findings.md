# Review findings: luoi-mot-kieu-dong-cong-cu (round 1)

## Trong hợp đồng

- **Shape 5 (claims a sweep of a whole class but has only a point case): «Cột» is checked in GRID_COPY by key name, not by value** — `tests/luoi-mot-kieu.test.tsx:180` · medium · AC: AC-8
  E8 (b) promises that no file outside src/components/reui carries a button whose text or name is «Cột», and that GRID_COPY is read too («nơi chữ ấy đã bỏ»). The check on GRID_COPY is only `expect(Object.keys(GRID_COPY.sheet)).not.toContain("columns")`, which tests one key name, not the values. OWN_WORD (line 156) catches only the literal forms `>Cột<`, `aria-label="Cột"` / `title="Cột"`, and the exact identifier `\bsheet\.columns\b`. So a key added as `sheet.columnButton: "Cột"` and drawn as `<Button>{GRID_COPY.sheet.columnButton}</Button>` gets past both checks. `\b` does not match between `columns` and `B`, the copy line has neither `>` nor `aria-label`, and the key is not `columns`. The same file, src/components/candidate/grid-copy.ts, still has the value "Cột" today, at `GRID_I18N.labels.columnsMenu: "Cột"` (line 170). That shows the check reads the key, not the word. None of the red twins in it.each (lines 187-194) puts the word in through a copy key. All of them write the literal inline.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Shape 3 (checks that a count changed when the promise is a relation): unticking a column checks only the column count, not that the header of that column left**
  Người dùng thấy gì: Khi bỏ tích một cột trong «Hiển thị», bài thử chỉ đếm số cột còn lại chứ không kiểm đúng cột đã chọn có biến mất. Nếu có lỗi ẩn nhầm cột thì bài thử có thể không bắt được.
  Căn cứ: Hậu quả nhẹ: lỗi ẩn nhầm cột rất ít khả năng xảy ra, người dùng thấy ngay và tự tích lại được, không mất dữ liệu.
  file: `tests/e2e-db/luoi-mot-kieu.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (negative assertion alone, with no positive control): the «still has a grouping button» branch of oldButtons is never shown to fire**
  Người dùng thấy gì: Bài thử chưa chứng minh được rằng nó sẽ báo khi nút «Nhóm theo …» riêng quay lại trên dòng công cụ. Nếu nút ấy lỡ xuất hiện lại, bài thử có thể im lặng.
  Căn cứ: Hậu quả nhẹ: nếu có lỗi chỉ là một nút thừa hiện trên dòng công cụ, người dùng thấy ngay, không mất dữ liệu; thêm đối chứng sau rẻ nhưng chưa cấp bách.
  file: `tests/e2e-db/luoi-mot-kieu.spec.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
