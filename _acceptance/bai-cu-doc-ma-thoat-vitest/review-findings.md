# Review findings: bai-cu-doc-ma-thoat-vitest (round 3)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Stale count in the E5 comment: says 'ten in all', but the check now covers 17 names (12 runs + 5 reads)**
  Người dùng thấy gì: Một dòng ghi chú trong tập lệnh tự kiểm còn ghi số cũ (mười ca) trong khi thực tế đã kiểm mười bảy. Người dùng không thấy gì khác đi, kết quả kiểm vẫn đúng.
  Căn cứ: Chỉ là lời ghi chú lệch số, không làm sai kết quả hay mất dữ liệu, sửa lúc nào cũng được nhưng không đáng mở thêm việc.
  file: `_acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh`
  severity: low
  Đề xuất: wont-fix

- **The contract's Coverage section was not updated for the new 'report that cannot be read' outcome (r2 · tệp đã đổi)**
  Người dùng thấy gì: Phần Coverage của hợp đồng còn nêu thiếu một kết cục so với các tiêu chí. Người đọc hợp đồng có thể tưởng phép đo xử lý ít trường hợp hơn thực tế. Phép đo vẫn chạy đúng.
  Căn cứ: Chỉ là chỗ ghi chép chưa khớp, không ảnh hưởng người dùng hay kết quả đo, và sửa lại một dòng chữ là xong.
  file: `_acceptance/bai-cu-doc-ma-thoat-vitest/contract.md`
  severity: low
  Đề xuất: known-limits

- **E7 'expected' says four allowed paths, but AC-7 and vung.mjs allow three (r1 · tệp đã đổi)**
  Người dùng thấy gì: Một dòng mô tả trong bảng đo ghi sai số tệp được phép đổi (bốn thay vì ba). Phép đo vẫn chạy đúng, chỉ người đọc mô tả có thể hiểu nhầm một chút.
  Căn cứ: Nhẹ: chỉ là câu chữ trong tài liệu, không ảnh hưởng kết quả đo hay người dùng, và sửa lại sau rất rẻ.
  file: `_acceptance/bai-cu-doc-ma-thoat-vitest/evals.yaml`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
