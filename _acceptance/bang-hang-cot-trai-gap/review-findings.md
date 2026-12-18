# Review findings: bang-hang-cot-trai-gap (round 1)

## Trong hợp đồng

- **Returning to an earlier place brings back an old manual fold and hides the open place** — `src/components/templates/app-shell/second-column.tsx:222` · medium · AC: AC-5
  FoldedPlaces keeps the person's fold as `own = { here, at }` and applies it whenever `own.here === here`. When the open place changes, `own` is ignored but never cleared. So after the sequence X -> Y -> X (browser Back, or pressing X again), the fold made while at X becomes active again. That breaks the stated rule: what the person opened holds only until the open place changes, then the column follows the open place. I confirmed it with a temporary vitest probe built on the helpers in tests/bang-hang-cot-trai-gap.test.ts (the file was deleted afterwards). Steps: open D12-03, press the arrow of «[MAU] Dự án 3», move to D36-09, then back to D12-03. Result: open projects = [«[MAU] Dự án 3»], and the lit entry D12-03 is not drawn in the column (shown = false), when «[MAU] Dự án 1» should be open. The existing E5 case does not catch this because it only goes X -> Y. Fix: clear `own` when `here` changes (for example, reset it while rendering whenever `here` differs from the last `here` stored in a ref or in state), instead of only ignoring it.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **BH-1 changes how the inventory's left column behaves but adds no wiki log entry**
  Người dùng thấy gì: Người dùng không thấy gì khác; chỉ là lịch sử thay đổi của cột trái chưa được ghi lại cho đội.
  Căn cứ: Không ảnh hưởng người dùng, không mất dữ liệu, và bổ sung nhật ký lúc nào cũng rẻ trước khi mở PR.
  file: `src/components/templates/app-shell/second-column.tsx`
  severity: low
  Đề xuất: known-limits

- **geoSections still takes `words.all` but no longer uses it, and uses `emptyTitle` as the heading for every project**
  Người dùng thấy gì: Người dùng không thấy khác biệt; chỉ làm người sửa mã sau này dễ hiểu nhầm.
  Căn cứ: Không có hậu quả nào với người dùng, và việc dọn tên có thể làm khi chạm lại vùng này.
  file: `src/modules/listings/ui/geo-tree.ts`
  severity: low
  Đề xuất: wont-fix

- **Shape 4 (negative assertion with no positive control): AC-9 'contacts column has no fold' passes even if the scope it reads is empty**
  Người dùng thấy gì: Nếu cột Liên hệ về sau bỗng hiện mũi tên gập, bài kiểm tra có thể không báo vì chưa chắc đã đọc đúng cột.
  Căn cứ: Màn hình hiện tại vẫn đúng; rủi ro chỉ là lỗi tương lai lọt qua bài kiểm tra, sửa bài kiểm tra rẻ nhưng không cấp bách.
  file: `tests/e2e-db/bang-hang-cot-trai-gap.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion with no positive control): AC-5 (e), (c) and (d) never confirm the action happened before asserting 'nothing changed'**
  Người dùng thấy gì: Bài kiểm tra có thể báo xanh dù thao tác lọc hay bấm mũi tên chưa thật sự xảy ra, nên lỗi tương lai ở các tình huống này có thể lọt.
  Căn cứ: Người dùng không bị ảnh hưởng ngay; chỉ làm lưới bảo vệ lỏng hơn mức hứa và có thể siết sau.
  file: `tests/e2e-db/bang-hang-cot-trai-gap.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 3 (presence or count measured where the promise is a relation): bai-cu.sh counts `expect(` lines to prove that every old expectation is kept**
  Người dùng thấy gì: Phép kiểm đếm chưa đủ để chứng minh bài cũ giữ nguyên từng phép so, nên có thể có phép so cũ bị nới mà không ai thấy.
  Căn cứ: Không ảnh hưởng người dùng ngay; cần người xem lại tay vài bài cũ đã đổi, việc này rẻ hơn dựng lại công cụ.
  file: `_acceptance/bang-hang-cot-trai-gap/rang/bai-cu.sh`
  severity: medium
  Đề xuất: known-limits

- **Shape 3 (constant check where the promise is a relation): AC-7 'sheet default same as desktop' never compares with the desktop column's state**
  Người dùng thấy gì: Ngăn cột trên điện thoại có thể mở sẵn khác máy tính mà bài kiểm tra vẫn không phát hiện trong một số đường dẫn.
  Căn cứ: Hậu quả nhẹ, chỉ là cách mở sẵn lệch giữa hai khổ, người dùng tự gập lại được; sửa bài đo rẻ.
  file: `tests/e2e-db/bang-hang-cot-trai-gap.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (message not pinned): the 'building <tên> has a fold' break that E2 promises does not exist in the spec**
  Người dùng thấy gì: Nếu toà hay dự án rỗng bỗng có mũi tên gập thừa, bài kiểm tra có thể không báo đúng câu đã hứa.
  Căn cứ: Người dùng không bị ảnh hưởng hiện giờ; chỉ là bằng chứng kiểm thử thiếu một ca và có thể bổ sung sau.
  file: `tests/e2e-db/bang-hang-cot-trai-gap.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 5 (claims the whole class but asserts point cases): the 'rights break' test claims to name every link gained but checks a subset with toContain**
  Người dùng thấy gì: Một bài kiểm tra quyền của việc gán căn có thể bỏ sót vài đường mở quyền thêm nếu có lỗi về sau.
  Căn cứ: Là bài đo quyền dữ liệu của hàng khác, nên cần xử lý ở hợp đồng riêng của hàng ấy thay vì trong hàng này.
  file: `tests/db/gan-can-tra-mot-tin.db.test.ts`
  severity: low
  Đề xuất: new-contract

⚠ Cụm ngoài vùng phủ: 2/9 lỗi rơi vào file không bộ đo nào phủ (_acceptance/bang-hang-cot-trai-gap/rang/bai-cu.sh, tests/db/gan-can-tra-mot-tin.db.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
