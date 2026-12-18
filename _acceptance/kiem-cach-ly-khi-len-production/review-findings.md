# Review findings: kiem-cach-ly-khi-len-production (round 1)

## Trong hợp đồng

Không có finding nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 3 (chuỗi có mặt thay cho quan hệ): ca «bộ kiểm cách ly chạy trên chính cơ sở dữ liệu đích» chỉ đếm số biến có mặt, không so giá trị với cơ sở dữ liệu đích**
  Người dùng thấy gì: Bài kiểm chỉ xác nhận bước kiểm cách ly nhận đủ hai chuỗi kết nối, chưa xác nhận chúng đúng là của môi trường đang lên bản. Nếu sau này có chỗ đưa nhầm chuỗi của môi trường khác, bài kiểm vẫn xanh.
  Căn cứ: Hậu quả nhẹ: bước thật chạy trong job production và nhật ký job cho thấy kết quả ngay lượt đầu, không làm mất hay lộ dữ liệu; lỗi nhầm chuỗi hiếm vì cả hai chuỗi lấy từ cùng nguồn đã có; siết bài kiểm sau rẻ nhưng không cấp bách.
  file: `tools/deploy/deploy.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assert âm tính đứng một mình): đối chứng dương của ca E6 không ghim rằng chuỗi kết nối đã được in rồi che**
  Người dùng thấy gì: Bài kiểm về việc không để lộ mật khẩu có thể xanh ngay cả khi bộ kiểm giả không hề in chuỗi kết nối, nên chưa chứng minh được việc che mật khẩu thật sự đang chạy. Nếu có người làm hỏng khâu che, bài này có thể không báo.
  Căn cứ: Hậu quả có thể nặng hơn nếu khâu che hỏng thật vì mật khẩu sẽ lộ trong nhật ký, nhưng đã có lần chạy tay xác nhận bài đỏ khi bỏ khâu che, và người vận hành tự phát hiện được qua nhật ký; thêm một dòng kiểm sau này rẻ nên ghi lại là hạn chế đã biết.
  file: `tools/deploy/deploy.test.ts`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
