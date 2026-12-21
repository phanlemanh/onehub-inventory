## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 5 — tuyên quét LỚP («mọi bài của BH-4 … trong đó có bài AC-9») nhưng không ghim số ca; bộ lọc theo tên mới thêm không có đối chứng số đếm**
  Người dùng thấy gì: Phép kiểm các bài của hàng công cụ có thể báo xanh dù chỉ chạy được rất ít bài, kể cả khi bài về phím điện thoại và phím bấm bị đổi tên hoặc mất. Người dùng không thấy lỗi nào ngay, nhưng sau này có thể lọt một lỗi về tiêu điểm bàn phím mà không ai biết.
  Căn cứ: Nhẹ với người dùng: sản phẩm không hỏng, chỉ là lưới kiểm kém chặt, và chỉ có tác hại nếu sau này ai đó đổi tên hay xoá bài; sửa sau rẻ nhưng chưa cần ngay.
  file: `_acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **A design-ledger row for a rule only one screen follows (r1)**
  Người dùng thấy gì: Sổ thiết kế có thêm một dòng cho quy tắc mà hiện chỉ một màn dùng. Người dùng không thấy gì khác; chỉ là sổ hơi thừa một dòng.
  Căn cứ: Chỉ ảnh hưởng cách ghi sổ nội bộ, không đổi gì người dùng thấy, và chủ kho vẫn sẽ xem dòng này khi xác nhận.
  file: `design/decisions.yaml`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (negative assertion alone, no pinned message): the e2e red case only proves the patch it plants, not the check (r1)**
  Người dùng thấy gì: Một bài kiểm phụ luôn xanh nên không chứng minh thêm được gì. Bản sửa cho người dùng bàn phím vẫn được bài chính kiểm.
  Căn cứ: Người dùng không bị ảnh hưởng; chỉ là một bài kiểm phụ kém giá trị, và bài chính đã đỏ đúng với mã cũ.
  file: `tests/e2e/tieu-diem-ve-nut-trang-thai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 1 (measures the instruction, not the output): break 3 and the control case go red on a readback of the inline style the case writes itself, so the run-growth assertion has no red direction (r1)**
  Người dùng thấy gì: Bài kiểm bộ lọc cột đầu chưa chứng minh được là phần đo kết quả có thể đỏ. Sản phẩm không hỏng, chỉ là bài kiểm có thể kém nhạy hơn mong muốn.
  Căn cứ: Không ảnh hưởng người dùng cuối, chỉ làm bài kiểm kém chặt ở một hướng; ca vẫn đỏ đúng lời khi bỏ cách ẩn cũ.
  file: `tests/e2e/loc-dau-cot-an-dong.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (class sweep claimed, only point cases): the sweep of 'focus given on an animation frame' has no written matrix and no measure (r1)**
  Người dùng thấy gì: Một số chỗ khác trong sản phẩm cũng đưa bàn phím theo khung hình nhưng chưa có bài kiểm riêng. Hiện chưa thấy chỗ nào hỏng.
  Căn cứ: Chưa có lỗi nào được thấy ở các chỗ đó, và nếu có thì người dùng chỉ phải Tab lại, tự khắc phục được.
  file: `_acceptance/tieu-diem-ve-nut-trang-thai/contract.md`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
