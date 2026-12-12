# Review findings: vong-doi-them-do-he-thong (round 1)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E3 expects a red line for a Listing.sua_ngoai_gia case that no test runs**
  Người dùng thấy gì: Phần mô tả bằng chứng nói một ca cụ thể (ô riêng của tin rao) mà bài chạy thật lại thử ca khác (ô riêng của bản phí). Người dùng không bị ảnh hưởng, chỉ là bằng chứng ghi không khớp với thứ đã chạy.
  Căn cứ: Hậu quả nhẹ: chỉ lệch chữ giữa mô tả và bài thử, không mất dữ liệu, quy tắc vẫn được kiểm trên một ô riêng khác, sửa lại câu chữ rất rẻ.
  file: `_acceptance/vong-doi-them-do-he-thong/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **E1 names a red case (missing FeeScheduleVersion block drops the --json entry) that no test runs**
  Người dùng thấy gì: Bằng chứng hứa một ca phá (bỏ cả khối vòng đời thì mục biến mất) mà không bài nào chạy ca ấy. Hệ quả là bằng chứng nói nhiều hơn những gì đã đo.
  Căn cứ: Hậu quả nhẹ: không ảnh hưởng người dùng cuối, chiều xanh vẫn được đo; chỉ thiếu một ca phá phụ, bỏ câu hứa hoặc thêm ca sau đều rẻ.
  file: `_acceptance/vong-doi-them-do-he-thong/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **E3 expects the line 'Listing.sua_ngoai_gia: luu_cua chi dung o them', but no test produces it**
  Người dùng thấy gì: Dòng báo lỗi mà bằng chứng nêu tên không xuất hiện trong kết quả chạy, vì bài thử dùng ô khác. Người dùng không thấy gì khác đi.
  Căn cứ: Hậu quả nhẹ: chỉ là lệch giữa lời mô tả và bài thử, quy tắc thực tế vẫn được kiểm, sửa chữ rất rẻ.
  file: `_acceptance/vong-doi-them-do-he-thong/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **E1 claims a failing-direction case ('ca ghim mục vắng') that does not exist in the tests**
  Người dùng thấy gì: Bằng chứng hứa một phép đo chiều đỏ mà thực tế không có bài nào làm. Người dùng không bị ảnh hưởng, chỉ là độ tin cậy ghi trong hồ sơ cao hơn thực tế một chút.
  Căn cứ: Hậu quả nhẹ: không mất dữ liệu, chiều xanh chính vẫn được đo, thiếu chỉ là một ca phá phụ và thêm sau không đắt.
  file: `_acceptance/vong-doi-them-do-he-thong/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3: chỉ kiểm dòng báo cáo «có mặt» trong khi lời hứa là quan hệ vị trí (dòng phải nằm ngay dưới tiêu đề nhóm)**
  Người dùng thấy gì: Bài thử chỉ kiểm dòng có trong báo cáo, không kiểm nó nằm ngay dưới tiêu đề. Hiện báo cáo vẫn đúng nên người dùng không thấy khác biệt.
  Căn cứ: Hậu quả rất nhẹ: hiện đang đúng và chỉ sai nếu sau này ai đó thêm nhóm mới vào báo cáo, khi đó dễ nhận ra; sửa không đáng công.
  file: `tests/vong-doi-thao-tac.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 5: tuyên «một ca mỗi khoá» nhưng ma trận viết tay thiếu khoá duyet và không suy từ KEYS**
  Người dùng thấy gì: Bài thử chưa có ca riêng cho một trong các khoá lạ, nên nếu sau này có người bỏ sót khoá ấy thì bài vẫn xanh. Hiện người dùng không gặp vấn đề gì.
  Căn cứ: Hậu quả nhẹ và chỉ xảy ra khi sửa công cụ sau này; lỗi chỉ lộ ra ở khâu kiểm nội bộ, không tới người dùng, thêm một ca là rẻ.
  file: `tests/vong-doi-thao-tac.test.ts`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
