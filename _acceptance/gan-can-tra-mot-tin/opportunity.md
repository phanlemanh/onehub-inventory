---
schema_version: 1
slug: gan-can-tra-mot-tin
feature: "Nạp một tệp lớn vào sàn có nhiều tin không còn lúc nhanh lúc rất chậm vì máy hỏi quyền lại cho từng tin của sàn"
owner: phanlemanh@gmail.com
stage: discovery                # discovery | decided | archived
decision:          # build | iterate | park | kill — người ký Cổng 0 điền
decided_by:
decided_at:
prototype:
  base_commit:
  disposition:
---

## Vấn đề & ai gặp

Người nạp tệp lớn ở vai «của mình» (Đầu chủ) có lúc phải chờ lâu ở bước Áp, cùng một tệp, cùng một bản. Trên mini ngày
17/12, bài `tests/e2e-db/nhap-excel.spec.ts:1293` ở khổ 1440 chạy 16,2 giây rồi 55,0 giây trên cùng mã. Lượt chậm hỏi quyền
750.144 lần, lượt nhanh 37.926 lần. Cùng bài ấy đã đỏ trên CI của `main` và hai lần trên PR 298 vì quá giờ.

Việc do giám sát đợt giao ngày 17/12, ngoài lộ trình; chủ kho chưa duyệt.

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: thêm một liên kết căn có còn tốn theo số tin của sàn không?
- Kết quả nào là SỐNG: số lần hỏi quyền cho một liên kết không đổi khi sàn có 1.200 tin, đúng trong tình trạng của lượt chậm;
  không ai được thêm hay mất quyền gắn căn nào.
- Kết quả nào là CHẾT: vẫn còn tình trạng thống kê làm một liên kết hỏi quyền theo số tin, hoặc một vai gắn được căn vào tin
  không phải của mình.
