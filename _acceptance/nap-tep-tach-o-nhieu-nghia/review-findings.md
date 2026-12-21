# Review findings: nap-tep-tach-o-nhieu-nghia (round 4)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The sale proposal shows a blank status line for a row that conflicts only through its reason column (r3)**
  Người dùng thấy gì: When a file's only disagreement with the sale signal is in its reason column, the preview shows an empty line instead of what the file really says. The person cannot see the conflicting reason and a yes changes nothing for that row.
  Căn cứ: Mild: the preview text is confusing but nothing is lost or written wrongly, and the person can still see the row in their own file.
  file: `src/modules/imports/ui/value-questions.tsx`
  severity: medium
  Đề xuất: known-limits

- **Two doc comments sit above the wrong declaration (r3)**
  Người dùng thấy gì: Two explanatory comments in the code sit above the wrong item. Users see no change; only the next developer may be briefly misled.
  Căn cứ: No effect on users or data, and fixing it later costs almost nothing, so it is not worth a work item now.
  file: `src/modules/imports/split-write.ts`
  severity: low
  Đề xuất: wont-fix

- **Proposal box names the status column for rows that are «against» only because of their reason column (r3)**
  Người dùng thấy gì: For rows that conflict only through their reason, the preview line names the status column with an empty value, or an empty column name. The person is not told what really conflicts, and answering yes does nothing for those rows.
  Căn cứ: Mild and visible: no data is lost or wrongly written, the person sees the odd line and can check the file themselves.
  file: `src/modules/imports/ui/value-questions.tsx`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
