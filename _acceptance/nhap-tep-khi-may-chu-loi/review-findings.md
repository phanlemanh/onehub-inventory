# Review findings: nhap-tep-khi-may-chu-loi (round 1)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E2 relies on a before-the-fix log that was never committed (evidence/e2e-do-truoc-khi-sua.txt)**
  Người dùng thấy gì: Người dùng không gặp gì. Chỉ là hồ sơ nghiệm thu nhắc tới một bản ghi cho thấy ca kiểm trên trình duyệt từng đỏ trước khi sửa, mà bản ghi ấy không có trong kho nên người soát không tự kiểm lại được.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; chỉ làm hồ sơ kém chặt, sửa được sau với giá rẻ bằng cách bổ sung bản ghi hoặc bỏ lời nhắc.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **After a retry that works, the picker opens in red with the 'Chưa chọn đầu chủ' line left over from the Áp press made during the failure**
  Người dùng thấy gì: Nếu người dùng bấm Áp lúc danh sách đang lỗi rồi bấm Thử lại thành công, ô chọn Đầu chủ hiện ra màu đỏ kèm câu «Chưa chọn Đầu chủ» dù họ chưa kịp chọn gì. Họ vẫn chọn được bình thường và nhập được.
  Căn cứ: Hậu quả nhẹ: chỉ là một câu nhắc đỏ dư, không mất hay ghi nhầm dữ liệu, người dùng chọn một Đầu chủ là hết, và việc sửa nhỏ nên có thể làm ở một việc riêng.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: medium
  Đề xuất: known-limits

- **E2 says its red-before log is at evidence/e2e-do-truoc-khi-sua.txt, but that file is not in the record**
  Người dùng thấy gì: Người dùng không gặp gì. Hồ sơ nghiệm thu trỏ tới một bản ghi không có trong kho, nên người soát không tìm thấy bằng chứng cho ca kiểm trên trình duyệt trước khi sửa.
  Căn cứ: Không đụng tới người dùng hay dữ liệu, chỉ làm hồ sơ thiếu một bản ghi; bổ sung hoặc bỏ lời nhắc sau là việc rẻ.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/evals.yaml`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/3 lỗi rơi vào file không bộ đo nào phủ (_acceptance/nhap-tep-khi-may-chu-loi/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
