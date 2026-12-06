## Trong hợp đồng

Không có finding.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **so-do-vong.json carries round 3's measuring-stick figures under the round 4 record (thuoc [0,0], nhat 0 instead of thuoc [10,0], nhat 1)**
  Người dùng thấy gì: Người dùng màn Nạp tệp không gặp gì. Chỉ là sổ ghi số đo của vòng nghiệm thu thứ 4 ghi thiếu việc bài kiểm đã được thêm, nên người soát hồ sơ thấy số thấp hơn thực tế.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; chỉ làm số liệu trong hồ sơ nội bộ lệch nhẹ, người soát có thể tự đối chiếu với nhật ký chạy và ghi lại sau.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/so-do-vong.json`
  severity: low
  Đề xuất: known-limits

- **A successful retry also hides the whole-form line about what is missing, not just the mark on the picker (r2)**
  Người dùng thấy gì: Khi danh sách đầu chủ hỏng và vẫn còn ô chặn việc áp, người dùng bấm Áp sẽ thấy lời giải thích. Bấm Thử lại thành công thì lời giải thích ấy biến mất dù Áp vẫn bị chặn vì lý do đó; họ phải bấm Áp lần nữa để thấy lại.
  Căn cứ: Hậu quả nhẹ: không mất dữ liệu, chỉ mất tạm một dòng giải thích và bấm Áp lần nữa là hiện lại.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: low
  Đề xuất: known-limits

- **A successful retry also clears the 'cells still block' alert that the same Áp press raised (r2)**
  Người dùng thấy gì: Người dùng bấm Áp khi còn ô chặn và danh sách đầu chủ đang hỏng sẽ thấy cảnh báo ô chặn. Sau khi bấm Thử lại thành công, cảnh báo biến mất mà Áp vẫn không chạy, nên họ không còn thấy vì sao Áp không làm gì cho đến khi bấm lại.
  Căn cứ: Hậu quả vừa phải nhưng tự gỡ được ngay: không mất dữ liệu, bấm Áp lần nữa là cảnh báo hiện lại, và ca này cần cả hai lỗi cùng lúc nên hiếm gặp.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hinh dang 4 (assertion am-tinh-mot-minh): ky vong "o chon khong bi danh dau sai" sau Thu lai khong co doi chung duong o bat ky dau (r2)**
  Người dùng thấy gì: Người dùng không gặp lỗi nào ở đây. Rủi ro duy nhất là sau này ai đó đổi cách đánh dấu ô chọn thì bài kiểm vẫn xanh dù ô chọn có thể bị đánh dấu sai khi mở ra sau Thử lại.
  Căn cứ: Không ảnh hưởng người dùng hiện tại, chỉ làm lưới an toàn của một chi tiết nhỏ lỏng hơn; phần chính của lời hứa đã có bài kiểm đối chứng ở chỗ khác.
  file: `tests/e2e-db/nhap-excel.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **E2 relies on a before-the-fix log that was never committed (evidence/e2e-do-truoc-khi-sua.txt) (r1)**
  Người dùng thấy gì: Người dùng không gặp gì. Chỉ là hồ sơ nghiệm thu nhắc tới một bản ghi cho thấy ca kiểm trên trình duyệt từng đỏ trước khi sửa, mà bản ghi ấy không có trong kho nên người soát không tự kiểm lại được.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; chỉ làm hồ sơ kém chặt, sửa được sau với giá rẻ bằng cách bổ sung bản ghi hoặc bỏ lời nhắc.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **After a retry that works, the picker opens in red with the 'Chưa chọn đầu chủ' line left over from the Áp press made during the failure (r1)**
  Người dùng thấy gì: Nếu người dùng bấm Áp lúc danh sách đang lỗi rồi bấm Thử lại thành công, ô chọn Đầu chủ hiện ra màu đỏ kèm câu «Chưa chọn Đầu chủ» dù họ chưa kịp chọn gì. Họ vẫn chọn được bình thường và nhập được.
  Căn cứ: Hậu quả nhẹ: chỉ là một câu nhắc đỏ dư, không mất hay ghi nhầm dữ liệu, người dùng chọn một Đầu chủ là hết, và việc sửa nhỏ nên có thể làm ở một việc riêng.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: medium
  Đề xuất: known-limits

- **E2 says its red-before log is at evidence/e2e-do-truoc-khi-sua.txt, but that file is not in the record (r1)**
  Người dùng thấy gì: Người dùng không gặp gì. Hồ sơ nghiệm thu trỏ tới một bản ghi không có trong kho, nên người soát không tìm thấy bằng chứng cho ca kiểm trên trình duyệt trước khi sửa.
  Căn cứ: Không đụng tới người dùng hay dữ liệu, chỉ làm hồ sơ thiếu một bản ghi; bổ sung hoặc bỏ lời nhắc sau là việc rẻ.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/evals.yaml`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
