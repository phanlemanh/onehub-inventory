# Review findings: xoa-du-lieu-khong-sot (round 3)

## Trong hợp đồng

- **Closing the erase box while a send is in flight skips the row 18e reread** — `src/modules/contacts/ui/erase-dialog.tsx:145` · medium · AC: AC-1
  `doubt` is set only after `door.erase` returns with why === "fault". FormDialog.changeOpen (src/components/candidate/form-dialog.tsx:176-186) does not block a close while `busy`: `askBeforeDiscard` is skipped and `onOpenChange(false)` still fires. So Esc or «Thôi» pressed while an erase is in flight calls `onClose(false)`. In contacts-grid.tsx the new branch `if (!doubt && !closeNeedsReread(step)) said("held")` then reads nothing from the server. If that send then breaks (network error or 5xx, mapped to "fault"), `setDoubt(true)` runs on an unmounted dialog and nobody hears it. The erase may have gone through, but the grid never reads who is due again. Before this change the grid reread on every close, so this is a regression of the row 18e guarantee (an erase whose answer was lost). Possible fixes: treat a close during `busy` as `doubt`, for example `onClose(doubt || busy)`, or keep a ref that is set when the send starts. Add a test that closes the box while a send hangs and then fails.
- **Closing the erase box while its erase is still in flight skips the reread of who is due (doubt is still false)** — `src/modules/contacts/ui/erase-dialog.tsx:145` · medium · AC: AC-1
  `doubt` only becomes true once `submit` has an answer with `why === "fault"` (line ~124). The box still closes while `busy`: `onOpenChange={(open) => (open ? undefined : onClose(doubt))}` has no busy guard. FormDialog.changeOpen calls `onOpenChange(false)` even when `busy` (the `!busy` test only skips the discard prompt), and the «Thôi» DialogClose is never disabled. So pressing Esc or «Thôi» after «Xoá» but before the answer arrives calls `onClose(false)` while an erase has been sent and its fate is unknown, which is exactly the row-18e case. In contacts-grid.tsx (lines ~1584-1585), when `!doubt && !closeNeedsReread(step)` is true the grid calls `said("held")` with no GET. It then reports `leftAt(step)`, a count that includes the contact being erased right now, or nothing at all when `!step.follows`. If the answer then comes back as a fault (a dropped connection becomes `why: "fault"` in contacts-door `send`'s catch), `setDoubt(true)` runs on an unmounted dialog and is lost, so nothing ever reads the due rows again. Before 1c89dc85 every close reread the list, so this path did not exist. Fix: count a send still in flight as doubt (for example `onClose(doubt || busy)`, or set doubt before the await and clear it only on an answer that says nothing was done). Add a test that closes the box during a pending POST that then fails.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Shape 5 (claims a whole class, measures only point cases): the scan promises a positive control in every table but plants one in owner_calls only (r1)**
  Người dùng thấy gì: Phép quét tìm số đã xoá ở 30 bảng chỉ được chứng minh là nhìn thấy số ở hai bảng. Nếu một bảng khác giữ số dưới dạng lạ, phép quét có thể bỏ sót mà vẫn báo sạch.
  Căn cứ: Hợp đồng chỉ yêu cầu chứng minh ở bảng liên hệ và hai bảng đã được kiểm, nên rủi ro là sót số ở bảng ít dùng; không làm mất dữ liệu ngay và bổ sung sau không đắt.
  file: `tests/db/xoa-du-lieu-khong-sot.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 2 (fixture written by hand in the reader's shape): the matrix cells for «tải lại trang» re-implement page.tsx instead of running it (r1)**
  Người dùng thấy gì: Các ô thử tải lại trang trong bảng bài thử dùng bản mô phỏng của trang, nên nếu ai đó xoá dòng nối danh sách người đến hạn vào màn, bảng vẫn xanh. Lỗi ấy chỉ bắt được ở bài chạy trên trình duyệt thật.
  Căn cứ: Bài chạy trình duyệt thật vẫn bắt được lỗi này nên người dùng ít khả năng gặp; mất dữ liệu thì không, nhưng sửa cho bảng chạy trang thật khá tốn công.
  file: `src/modules/contacts/ui/erase-paths.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion with no control in the same run): the e2e check that nothing of the screen is kept in the browser (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra trình duyệt không giữ bản sao màn Liên hệ có thể báo sạch ngay cả khi nó đọc nhầm chỗ hoặc bỏ sót một khoá. Nếu sau này màn lỡ lưu tên hay số trên máy, bài này có thể không phát hiện.
  Căn cứ: Hiện chưa có dấu hiệu màn lưu gì trên máy và bài đơn vị khác đã có đối chứng cho phần lưu trữ; rủi ro thấp, thêm đối chứng sau rẻ.
  file: `tests/e2e-db/xoa-du-lieu-khong-sot.spec.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
