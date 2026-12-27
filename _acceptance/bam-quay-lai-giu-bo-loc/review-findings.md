# Review findings: bam-quay-lai-giu-bo-loc (round 2)

## Trong hợp đồng

- **Back to a history step left before «Bảng hàng» was pressed keeps the newer filter when that step had a record open: the list no longer matches the address** — `src/modules/listings/ui/grid-visit.tsx:138` · medium · AC: AC-10
  On popstate, `beside` only means that the non-filter part of the address (record=) differs, and `now.seen.includes(at)` only means that the current visit once had the same filter words. Together they are read as «Back that only closes or opens a record», so the grid is kept. A step that belongs to an earlier visit also passes the test when a record was open on it and its filter words equal any address the current visit had, including the plain address the visit starts with (`seen: [at]`).  Reproduced in a scratch copy with the real inventory page and grid (harness of tests/bam-quay-lai/page.test.tsx, with a router kept in React state and transitions, as Next does it): (a) Open /inventory with no filter, open a unit, press the «Bảng hàng» navigation entry, pick «Tạm ngừng» (Hold), press Back. The address is `?record=<id>` with no filter, but the status button still says Hold and the list shows 1 of 3 units. (b) Open `?status=Active`, open a unit, press «Bảng hàng», pick Active then Hold, press Back. The address is `?status=Active&record=<id>`, but the list is still filtered by Hold. Control for (b), the same steps without opening a unit: Back shows Active correctly.  This breaks AC-10 («chọn bộ lọc khác ở đó rồi quay lại thì về đúng bộ lọc trước khi bấm»). The limit in the contract Notes covers only a filter changed beside an open record and then Back closing that record; here the person went through the navigation entry in between. orders.test.tsx does not reach it because its steps never carry a record.
- **After Back closes a record with a filter picked beside it, pressing «Bảng hàng» does not clear the filter and the old filter is written back to the address** — `src/modules/listings/ui/grid-visit.tsx:146` · medium · AC: AC-10
  When Back only closes a record, line 138 sets the visit's `at` to the plain address while the grid keeps the filter picked beside the record. From then on the visit believes it stands at the plain address. Pressing the «Bảng hàng» entry navigates to that same plain address, so `moved` (`at !== now.at`) is false, no new visit is drawn, and the list stays filtered.  Reproduced in a scratch copy with the real inventory page and grid: open /inventory, open a unit, pick «Tạm ngừng» (address `?record=<id>&status=Hold`, 1 unit), press Back (address empty, still Hold, 1 unit), press «Bảng hàng». Expected: all 3 units at an address with no filter. Actual: still Hold with 1 unit, and the address becomes `?status=Hold` again. The visit.test.tsx harness shows the same: `drawn` is 1, expected 2.  This breaks AC-10 («Given Bảng hàng đang lọc, When bấm mục «Bảng hàng» ... Then danh sách về đủ căn, khớp với địa chỉ không ghi lọc»). The contract Notes accept that the list and the address differ right after Back, but not that the navigation entry then fails to clear the filter. The person can still clear it with the status button.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **faults.py copies node_modules with an absolute self-link now in this worktree, so page-level cases fail in the copy before any fault is put in**
  Người dùng thấy gì: Người dùng không gặp gì. Lượt tự kiểm độ nhạy của các bài đo có thể báo đỏ vì môi trường máy chứ không phải vì sản phẩm.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu; chỉ cần nhớ kiểm lại môi trường máy trước khi tin một kết quả đỏ.
  file: `_acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (so bằng nhau mà không có đối chứng dương): ca «a type tab» so thẻ sáng và cột đang hiện với chính nó, không khẳng định thẻ đã sáng hay cột đã đổi**
  Người dùng thấy gì: Chưa thấy lỗi nào với người dùng. Nếu sau này quay lại mà thẻ loại hình hay các cột hiển thị sai, bài kiểm tự động có thể không phát hiện.
  Căn cứ: Rủi ro là bỏ sót một lỗi hiển thị về sau, không mất hay lộ dữ liệu, tải lại trang là xem lại được.
  file: `tests/e2e-db/bam-quay-lai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (điểm-case rỗng, còn nguyên từ lượt 1): ca «the first read that works, after one that failed» không đi qua bước hỏng rồi đọc được**
  Người dùng thấy gì: Người dùng không gặp gì. Một bài kiểm tự động mang tên tình huống đọc hỏng rồi đọc được nhưng thực ra không thử tình huống ấy.
  Căn cứ: Tình huống này đã có bài kiểm khác canh, nên sửa thêm mang lại rất ít cho người dùng.
  file: `tests/bam-quay-lai/visit.test.tsx`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 5 (tuyên quét lớp, không có phép đếm, còn nguyên từ lượt 1): E3 hứa «bài đếm đúng số ca của bảng» và «đúng ca của vế ấy đỏ, ca khác xanh» nhưng không bước nào đo**
  Người dùng thấy gì: Người dùng không gặp gì. Nếu ai đó bớt một loại bộ lọc khỏi danh sách kiểm, sẽ không có cảnh báo tự động.
  Căn cứ: Chỉ là độ chặt của việc kiểm, không chạm sản phẩm hay dữ liệu.
  file: `_acceptance/bam-quay-lai-giu-bo-loc/evals.yaml`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 5 (tuyên quét lớp, thiếu ma trận, còn nguyên từ lượt 1): WAYS_OUT ghi «Every way out of an address» nhưng là danh sách viết tay, không có phép đếm**
  Người dùng thấy gì: Chưa thấy lỗi nào với người dùng. Vài cách đổi danh sách khi đang gõ dở trong hồ sơ chưa được kiểm tự động, nên nếu về sau chúng làm mất chữ thì có thể không ai thấy.
  Căn cứ: Hậu quả xấu nhất là mất đoạn chữ chưa lưu và phải gõ lại, nhưng hiện chưa có bằng chứng nào là đang xảy ra.
  file: `tests/e2e-db/bam-quay-lai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (ô ma trận trùng ô khác, còn nguyên từ lượt 1): ca «building» bấm liên kết nơi chốn thứ hai mà không khẳng định đó là toà**
  Người dùng thấy gì: Chưa thấy lỗi nào với người dùng. Việc quay lại khi đang lọc theo một toà có thể chưa thật sự được kiểm riêng so với lọc theo dự án.
  Căn cứ: Lỗi nếu có chỉ làm danh sách hiện sai bộ lọc, không mất dữ liệu, chọn lại toà hoặc tải lại là được.
  file: `tests/e2e-db/bam-quay-lai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (điểm-case thiếu, còn nguyên từ lượt 1): E5(b) khai hai kịch bản khác nhau theo khổ và «đúng một lần ghi đã đi», nhưng bài chạy một kịch bản và không đếm lần ghi**
  Người dùng thấy gì: Chưa thấy lỗi nào với người dùng. Trên điện thoại, trường hợp đang gõ dở rồi mới ghi cuộc gọi chưa được kiểm tự động, và số lần ghi cũng không được đếm.
  Căn cứ: Đây là khoảng trống trong việc kiểm chứ chưa phải lỗi đã thấy; nếu có lỗi thì người dùng mất đoạn chữ đang gõ và phải gõ lại.
  file: `tests/e2e-db/bam-quay-lai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **paths của E7 và E8 thiếu tệp mà chính phép đo phụ thuộc (second-press.ts, pending-address.test.ts) (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy khác gì. Về sau, nếu phần chống bấm đúp bị đổi, hai kết quả kiểm có thể không được đánh dấu phải chạy lại và bị tin là vẫn đúng.
  Căn cứ: Không ảnh hưởng sản phẩm đang dùng và không mất hay lộ dữ liệu; rủi ro chỉ là tin vào một kết quả kiểm cũ, bổ sung sau rất rẻ.
  file: `_acceptance/bam-quay-lai-giu-bo-loc/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (điểm-case rỗng): ca «the first read that works, after one that failed» không hề có lần đọc hỏng (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp gì. Việc lọc đúng dự án sau khi tải lại một lần đọc hỏng chỉ còn một bài kiểm canh, nên nếu sau này hỏng thì dễ lọt hơn.
  Căn cứ: Hành vi vẫn còn một bài kiểm khác canh, không mất dữ liệu, và người dùng tải lại trang được; sửa bài kiểm sau cũng rẻ.
  file: `tests/bam-quay-lai/visit.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (ô ma trận không phân biệt được): loại «a keeper» lọc ra đủ mọi căn, bằng lúc không lọc (r1)**
  Người dùng thấy gì: Người dùng chưa gặp gì. Nếu sau này lọc theo người giữ bị mất khi quay lại, bài kiểm này sẽ không phát hiện.
  Căn cứ: Chưa thấy lỗi nào ở sản phẩm, không mất hay lộ dữ liệu; đổi dữ liệu mẫu của bài kiểm sau này là việc nhỏ.
  file: `tests/bam-quay-lai/page.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (ô ma trận trùng ô khác): ca «building» bấm mục thứ hai của cột, không khẳng định đó là toà (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp gì. Trường hợp lọc theo một toà rồi quay lại có thể chưa thật sự được kiểm, nên nếu hỏng thì không ai hay trước khi phát hành.
  Căn cứ: Lọc theo toà và theo dự án cùng một kiểu bộ lọc, không mất dữ liệu, tải lại được; siết bài kiểm sau này rẻ.
  file: `tests/e2e-db/bam-quay-lai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, thiếu ma trận): WAYS_OUT ghi «Every way out» nhưng thiếu đường, không có phép đếm (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp gì. Một số đường rời hồ sơ đang gõ dở chưa được kiểm, nên nếu đường nào bắt đầu làm mất chữ chưa lưu thì có thể không bị phát hiện.
  Căn cứ: Hậu quả nếu xảy ra là mất chữ chưa lưu và phải gõ lại, nhưng chưa có lỗi nào được chỉ ra; bổ sung ca kiểm sau này được.
  file: `tests/e2e-db/bam-quay-lai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5: E3 hứa «bài đếm đúng số ca» và «đúng ca của vế ấy đỏ, ca khác xanh», nhưng không bước nào đo hai điều đó (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy khác gì. Hồ sơ nói đã đếm đủ số trường hợp lọc và đã chứng minh mỗi lỗi chỉ làm đỏ đúng bài của nó, nhưng hai điều này chưa được đo.
  Căn cứ: Không ảnh hưởng sản phẩm và không đụng dữ liệu; người ký chỉ cần biết hai lời hứa ấy chưa có bằng chứng.
  file: `_acceptance/bam-quay-lai-giu-bo-loc/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5: E5(b) khai ca 360 «gõ ghi chú rồi ghi cuộc gọi», nhưng cả hai khổ chạy cùng một kịch bản gõ SAU khi ghi (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp gì. Trường hợp đang gõ dở rồi mới ghi cuộc gọi trên điện thoại chưa được kiểm, cũng chưa kiểm cuộc gọi chỉ được ghi đúng một lần.
  Căn cứ: Nếu hỏng thì người dùng có thể mất chữ đang gõ hoặc thấy cuộc gọi ghi hai lần, nhưng chưa có lỗi nào được chỉ ra; thêm ca kiểm sau này được.
  file: `tests/e2e-db/bam-quay-lai.spec.ts`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
