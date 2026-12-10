# Review findings: temp-dir-chi-trong-worker

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E1's red copy with no exit cleanup leaves a temporary folder behind on every grading run**
  Người dùng thấy gì: Mỗi lần chấm lại, máy chấm giữ lại thêm một thư mục tạm rỗng không ai dọn. Người dùng sản phẩm không bị ảnh hưởng, chỉ máy chấm tích rác chậm theo số lần chấm.
  Căn cứ: Hậu quả nhẹ: mỗi lần chấm chỉ để lại một thư mục nhỏ trên máy chấm, không mất hay lộ dữ liệu của người dùng, và người vận hành dọn tay được khi cần.
  file: `_acceptance/temp-dir-chi-trong-worker/rang/cham.mjs`
  severity: low
  Đề xuất: known-limits

- **The red-direction message check can pass on an unrelated failure because vitest prints a code frame containing the pinned text**
  Người dùng thấy gì: Bộ chấm có thể báo bản sao hỏng đã đỏ đúng lý do trong khi nó đỏ vì một lỗi khác. Người dùng sản phẩm không thấy gì, nhưng kết luận chấm ở nửa này kém chắc hơn lời hứa.
  Căn cứ: Hậu quả nhẹ với người dùng vì chỉ là công cụ nội bộ; chiều xanh trên mã thật vẫn bắt được bản sửa hỏng, nên chỉ mất một phần độ tin cậy của phép thử ngược.
  file: `_acceptance/temp-dir-chi-trong-worker/rang/cham.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (thông điệp không thật sự được ghim): E3 chấp nhận bản sao đỏ vì sai lý do, do khung mã nguồn của vitest chứa sẵn chuỗi ghim**
  Người dùng thấy gì: Phép thử về việc thư mục tạm của tệp trước phải mất trước khi tệp sau chạy có thể coi một bản hỏng là đỏ đúng lý do dù nó đỏ vì thứ tự chạy sai. Người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Hậu quả nhẹ với người dùng vì chỉ ảnh hưởng độ chặt của phép thử nội bộ, không làm mất hay lộ dữ liệu; bản sửa thật vẫn được kiểm ở chiều xanh.
  file: `_acceptance/temp-dir-chi-trong-worker/rang/cham.mjs`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 4 (thông điệp không thật sự được ghim): ở chiều đỏ của E1, chuỗi ghim lộ qua khung mã nguồn của các assert lân cận trong tests/temp-dir-ngoai-vitest.test.ts**
  Người dùng thấy gì: Bài kiểm về tiến trình con có thể cho là bản hỏng đã đỏ đúng lý do dù nó đỏ vì lỗi khác gần đó. Người dùng sản phẩm không thấy ảnh hưởng nào.
  Căn cứ: Hậu quả nhẹ vì chỉ làm phép thử nội bộ kém chặt hơn; không ảnh hưởng dữ liệu hay trải nghiệm người dùng, và chiều xanh vẫn bảo vệ mã thật.
  file: `tests/temp-dir-ngoai-vitest.test.ts`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
