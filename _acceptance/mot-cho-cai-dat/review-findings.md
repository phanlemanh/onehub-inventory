# Review findings: mot-cho-cai-dat (round 2)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Module company-config still exports the old /company-layer address helpers; two sources of truth for a part's address**
  Người dùng thấy gì: Người dùng không thấy khác biệt: các liên kết cũ vẫn đưa họ tới đúng trang. Chỉ là phần nội bộ còn giữ hai cách ghi địa chỉ, về sau dễ lệch nhau khi đổi địa chỉ.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; dọn sau rẻ và an toàn, chưa cần làm ngay.
  file: `src/modules/company-config/ui/copy.ts`
  severity: medium
  Đề xuất: known-limits

- **The Appearance page builds its own radio group instead of reusing the existing theme choice**
  Người dùng thấy gì: Ở trang Giao diện, người dùng dùng bàn phím phải bấm Tab qua từng nút Sáng, Tối, Theo thiết bị và phím mũi tên không đổi được lựa chọn. Chuột và cảm ứng vẫn dùng bình thường.
  Căn cứ: Ảnh hưởng nhẹ, chỉ với người dùng bàn phím hoặc đọc màn hình, không mất dữ liệu và vẫn chọn được; sửa sau không đắt.
  file: `src/app/(app)/settings/appearance/appearance-choice.tsx`
  severity: medium
  Đề xuất: new-contract

- **Leak check on the members forbidden screen narrowed for a reason the shipped design no longer has**
  Người dùng thấy gì: Người dùng không thấy gì khác. Chỉ là phép kiểm tự động trên màn Không đủ quyền bớt soi cột thứ hai và thanh trên, nên nếu tên hay email người khác lọt vào đó thì có thể không bị phát hiện.
  Căn cứ: Sản phẩm hiện không lộ gì; rủi ro chỉ là bỏ sót lỗi trong tương lai, sửa lại phép kiểm rất rẻ.
  file: `tests/e2e-db/members.spec.ts`
  severity: low
  Đề xuất: known-limits

- **The leak check on the members 'not allowed' page now looks at a smaller area, and its stated reason is out of date**
  Người dùng thấy gì: Người dùng không thấy khác biệt. Phép kiểm tự động trên màn Không đủ quyền soi ít vùng hơn trước nên có thể bỏ sót việc lộ tên người khác ở thanh bên hay thanh trên.
  Căn cứ: Hiện không có dữ liệu bị lộ; chỉ giảm độ chắc của lưới an toàn về sau, sửa rẻ.
  file: `tests/e2e-db/members.spec.ts`
  severity: low
  Đề xuất: known-limits

- **The spec changes roles and names by a display name that every admin in the spec shares**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Bài kiểm tự động có thể thỉnh thoảng đỏ giả nếu sau này chạy song song nhiều luồng.
  Căn cứ: Chỉ gây đỏ giả khi đổi cách chạy, thử lại là qua; không đáng sửa lúc này.
  file: `tests/e2e-db/mot-cho-cai-dat.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Shape 4 (red direction has no pinned message): two of the red-direction messages named in the evals appear in no test**
  Người dùng thấy gì: Người dùng không thấy gì. Người chấm chạy thử chiều đỏ có thể không tìm thấy đúng thông báo lỗi mà tài liệu nêu, nên khó xác nhận lỗi đó là do đúng phép kiểm.
  Căn cứ: Không chạm người dùng; chỉ làm việc chấm kém rõ ràng, sửa lại câu chữ trong tài liệu là rẻ.
  file: `_acceptance/mot-cho-cai-dat/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Shape 1 (measures the instruction, not the output): T-3 checks the `title` field of design/screens/*.yaml, which no page reads**
  Người dùng thấy gì: Hiện đầu trang đúng «Cài đặt › chỗ». Nhưng nếu sau này một trang đổi tiêu đề, bài kiểm nhanh này sẽ không báo, chỉ bài kiểm trình duyệt chậm hơn mới bắt được.
  Căn cứ: Không có lỗi hiển thị hiện tại và vẫn còn một lưới khác bắt được; sửa rẻ nhưng không gấp.
  file: `tests/ia-dat-ten.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims the whole class but checks a few cases): T-3's browser-tab check covers 5 of the 8 places that should be named**
  Người dùng thấy gì: Thẻ trình duyệt của ba phần (Từ điển giá trị, Căn chờ khớp, Mẫu nhập) chưa có phép kiểm tự động, nên nếu sai tên sau này sẽ không bị phát hiện ngay.
  Căn cứ: Hậu quả nhẹ (chỉ sai chữ trên thẻ trình duyệt), người dùng không mất dữ liệu; bổ sung phép kiểm rất rẻ.
  file: `tests/ia-dat-ten.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 1 and Shape 3 (checks for a string in source code when the promise is a relation): T-5 searches layout.tsx for a literal**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Phép kiểm tự động có thể đỏ giả khi ai đó chỉ xuống dòng lại mã, hoặc bỏ sót nếu menu tài khoản dùng tên khác.
  Căn cứ: Rủi ro thấp, chỉ gây phiền cho người phát triển; chi phí đổi cách kiểm vượt hậu quả.
  file: `tests/ia-dat-ten.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Shape 4 (negative-only assert): the leak check reads a narrower region with no positive check on that region**
  Người dùng thấy gì: Người dùng không thấy khác biệt. Nếu vùng được kiểm bị rỗng hoặc đổi chỗ, phép kiểm vẫn xanh mà không thật sự soi gì, nên có thể bỏ sót lộ tên người khác.
  Căn cứ: Không lộ dữ liệu hiện tại; chỉ là lưới an toàn yếu, thêm một khẳng định dương là rẻ.
  file: `tests/e2e-db/members.spec.ts`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

⚠ Cụm ngoài vùng phủ: 8/10 lỗi rơi vào file không bộ đo nào phủ (src/modules/company-config/ui/copy.ts, tests/e2e-db/members.spec.ts, _acceptance/mot-cho-cai-dat/evals.yaml, tests/ia-dat-ten.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
