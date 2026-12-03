# Review findings: dang-nhap-bao-thieu-ma-lan-sau (round 3)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The saved red-run log includes a red line from the record guard, so the record changed while that run was going**
  Người dùng thấy gì: Người dùng không gặp gì ở màn đăng nhập. Chỉ là bản ghi chứng minh lỗi từng tồn tại trước khi sửa có kèm một dòng báo lỗi của khâu kiểm, nên người đọc hồ sơ phải tự giải thích.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; kết quả đỏ vẫn khớp với sổ, chỉ cần ghi chú trong hồ sơ, còn chạy lại thì tốn công mà ít thêm giá trị.
  file: `_acceptance/dang-nhap-bao-thieu-ma-lan-sau/evidence/e2e-do-truoc-khi-sua.txt`
  severity: low
  Đề xuất: known-limits

- **E3 graded screenshots that the grading run's own E2 then overwrote: the evidence files E3 names no longer hold the images that earned the PASS (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người đăng nhập không bị ảnh hưởng. Chỉ là ảnh trong hồ sơ nghiệm thu không còn đúng là ảnh đã dùng để cho đạt, nên người soát lại có thể thấy hình hơi khác.
  Căn cứ: Không ảnh hưởng người dùng thật, hình khác nhau chỉ vài phần trăm dung lượng, và vòng chấm sau tự chụp lại được nên ghi lại là đủ.
  file: `_acceptance/dang-nhap-bao-thieu-ma-lan-sau/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **The 'failed before the fix' proof cited by E2 and the new E5 came from an older version of the browser test (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người đăng nhập không bị ảnh hưởng. Hồ sơ nói bài kiểm tra đã đỏ trước khi sửa, nhưng bản ghi là của bản nháp cũ và chỉ chạy một khổ màn hình, nên chưa chứng minh trọn vẹn.
  Căn cứ: Lỗi nằm ở độ tin cậy của hồ sơ chứ không làm mất hay lộ dữ liệu; chạy lại bài kiểm tra trước bản sửa là việc rẻ nếu sau này cần, nên ghi lại hạn chế.
  file: `_acceptance/dang-nhap-bao-thieu-ma-lan-sau/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính đứng một mình): ô mã 'không aria-invalid' được kiểm mà không có đối chứng dương (r1)**
  Người dùng thấy gì: Người dùng không gặp gì khác đi: bước nhập mã mới vẫn sạch câu đỏ và ô không bị đánh dấu sai. Chỉ là một phép kiểm tự động chưa chặt, nên nếu sau này cách đánh dấu ô lỗi đổi tên thì phép kiểm đó có thể không còn đo được gì.
  Căn cứ: Không có hậu quả nào cho người dùng, lỗi thật vẫn bị phép kiểm câu báo lỗi bắt được, nên chi phí thêm đối chứng lớn hơn rủi ro hiện tại.
  file: `tests/dang-nhap-bao-thieu-ma.test.tsx`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
