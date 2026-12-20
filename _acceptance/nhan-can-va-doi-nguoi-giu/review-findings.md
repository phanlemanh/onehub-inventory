# Review findings: nhan-can-va-doi-nguoi-giu (round 2)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Closed-unit rule copied inline in keeper-change.tsx instead of reusing detailsLocked**
  Người dùng thấy gì: Hai chỗ trong sản phẩm cùng tự kiểm tra căn đã đóng. Nếu sau này đổi danh sách trạng thái đóng, nút Nhận căn và mục Đổi người giữ có thể lệch nhau.
  Căn cứ: Hôm nay hai chỗ cho kết quả giống nhau nên người dùng không thấy gì sai; rủi ro chỉ có khi sửa luật sau này và sửa gộp rẻ.
  file: `src/modules/listings/ui/record-parts/keeper-change.tsx`
  severity: low
  Đề xuất: known-limits

- **New JSDoc for unkeptFoot pushed CallFooter's docstring off its function**
  Người dùng thấy gì: Không ảnh hưởng gì đến người dùng; chỉ là chú thích trong mã nằm lệch chỗ.
  Căn cứ: Người dùng không bao giờ thấy được điều này, không mất dữ liệu, và sửa chỉ là dọn mã nhỏ.
  file: `src/modules/listings/ui/listing-record.tsx`
  severity: low
  Đề xuất: wont-fix

- **Pattern 5 (claims a sweep over the class, checks only a point): the zero-case guard counts per file, but steps filter several named cases with alternation**
  Người dùng thấy gì: Nếu một bài kiểm bị đổi tên hoặc xoá nhầm, bộ kiểm vẫn báo xanh nên một lỗi thật có thể lọt qua mà không ai biết.
  Căn cứ: Người dùng không gặp lỗi ngay, nhưng lưới an toàn của các lần sửa sau yếu đi; chỉ xảy ra khi có người đổi tên bài kiểm và đã ghi nhận được.
  file: `_acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Pattern 1 (measures the declaration, not the output): the 'đổi người giữ căn' cell of 18c no longer reaches the guard of 050; the update branch is now proved only by a pg_trigger lookup**
  Người dùng thấy gì: Việc kiểm người đã bị gỡ khỏi sàn không thể nhận căn chỉ xác nhận có chốt chặn, chưa thử chốt đó chặn thật. Nếu chốt hỏng, bộ kiểm vẫn xanh.
  Căn cứ: Chốt chặn còn nhiều lớp khác (hàm đổi người giữ cũng từ chối người đã khoá) nên khả năng lọt thật thấp; đây là hàng 18c, thuộc hợp đồng khác.
  file: `tests/db/go-thanh-vien-scene.ts`
  severity: medium
  Đề xuất: known-limits

- **Pattern 4 (negative assertion with no discriminating control): the 'nobody sees «Nhận căn» on Z' cell holds for the wrong reason, because Z already has a keeper**
  Người dùng thấy gì: Bài kiểm trên màn không phân biệt được vì sao nút Nhận căn không hiện ở căn đã bán. Nếu luật căn đã đóng hỏng, màn vẫn có thể báo xanh.
  Căn cứ: Căn đã bán đã có người giữ nên nút vẫn không hiện, người dùng không gặp sai; phần API vẫn chặn căn đã đóng nên hậu quả nhẹ.
  file: `tests/e2e-db/nhan-can-doi-nguoi-giu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Pattern 4 (negative assertion alone): 'who sees the box' only asserts the box is absent, synchronously, with no positive control**
  Người dùng thấy gì: Bài kiểm xác nhận Đầu chủ không thấy hộp đổi người giữ có thể xanh dù thực tế chưa đo đúng quyền.
  Căn cứ: Quyền này còn được kiểm ở các lớp khác (API trả 403), nên người dùng không bị lộ chức năng; sửa là chỉnh bài kiểm nhỏ.
  file: `src/modules/listings/ui/record-parts/keeper-change.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Pattern 3 (asserts a string is present while the promise is a relation): 'only nobody is offered' only checks the empty-list line, and its data contradicts the title**
  Người dùng thấy gì: Bài kiểm tên là chỉ còn mục Chưa ai giữ nhưng chỉ xem có dòng giải thích, nên danh sách lựa chọn sai vẫn có thể lọt qua.
  Căn cứ: Không thấy lỗi nào trên màn; chỉ là bài kiểm lỏng hơn lời hứa, và người dùng tự thấy được hộp nếu có sai.
  file: `src/modules/listings/ui/record-parts/keeper-change.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Pattern 4 (red direction with no pinned message): the 'pha' control of e13-doi-chung.sh accepts any non-zero exit**
  Người dùng thấy gì: Bước thử phá có thể báo đỏ vì một lý do khác lỗi cố ý, nên chưa chứng minh được bước chụp ảnh nhận ra nút thừa.
  Căn cứ: Chỉ làm bằng chứng nghiệm thu kém chắc; người dùng không gặp gì và có thể siết lại sau khi cần.
  file: `_acceptance/nhan-can-va-doi-nguoi-giu/rang/e13-doi-chung.sh`
  severity: low
  Đề xuất: known-limits

- **Pattern 2 (hand-written input shaped for the reader): the permission relation of ai-lam-duoc feeds actionVisibility a `mine` the test computes itself, not the UI's real gate**
  Người dùng thấy gì: Bài kiểm quyền nhận căn tự tính điều kiện nên không bắt được lỗi nếu nút thật hiện sai; việc này được bài kiểm khác trên màn bù lại.
  Căn cứ: Cổng thật của nút đã có bài kiểm riêng, nên người dùng không bị lộ nút sai; chỉ là một bài kiểm trùng ít giá trị.
  file: `tests/db/nhan-can-doi-nguoi-giu.db.test.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/9 lỗi rơi vào file không bộ đo nào phủ (_acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh, _acceptance/nhan-can-va-doi-nguoi-giu/rang/e13-doi-chung.sh) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
