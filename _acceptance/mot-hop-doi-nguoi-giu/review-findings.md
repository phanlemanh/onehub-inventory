# Review findings: mot-hop-doi-nguoi-giu (round 1)

## Trong hợp đồng

Không có finding nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): E1 nói canh «các câu báo như hôm nay» nhưng 7 mẫu câu của hộp đổi chữ mà 27 ca vẫn xanh**
  Người dùng thấy gì: Hôm nay người dùng không thấy gì khác: các câu báo trong hộp «Đổi người giữ» vẫn như cũ. Nhưng nếu sau này có ai lỡ sửa chữ của một số câu ấy, bộ kiểm tra có thể không phát hiện.
  Căn cứ: Không ảnh hưởng người dùng lúc này và không mất hay lộ dữ liệu; đây chỉ là chỗ kiểm tra còn thưa, bổ sung sau được với chi phí thấp, nên ghi lại là hạn chế đã biết.
  file: `_acceptance/mot-hop-doi-nguoi-giu/evals.yaml`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
