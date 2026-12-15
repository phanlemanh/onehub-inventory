# Review findings: du-lieu-thu (round 3)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Trial loader writes its own phone normalization and separator instead of using the contacts module's phone rule**
  Người dùng thấy gì: Nếu quy tắc số điện thoại của app đổi, dữ liệu mẫu có thể lệch mà không ai báo. Với số mẫu hôm nay thì kết quả vẫn đúng.
  Căn cứ: Nhẹ: chỉ ảnh hưởng dữ liệu mẫu, hôm nay đúng, đã được ghi là han chế đã biết ở Cổng Bằng chứng, và chỉ lộ ra khi quy tắc số điện thoại đổi.
  file: `tests/db/du-lieu-thu.ts`
  severity: low
  Đề xuất: known-limits

- **Re-running the loader after the guide's own section 13 (lock «[Tên] Đầu chủ thử») fails on row level security partway through**
  Người dùng thấy gì: Nếu chủ kho khoá người «Đầu chủ thử» theo hướng dẫn rồi chạy lại lệnh nạp, lệnh dừng giữa chừng với một lỗi khó hiểu và chỉ nạp được một phần dữ liệu.
  Căn cứ: Vừa: không mất hay lộ dữ liệu, chủ kho gỡ được bằng cách mở khoá người đó rồi chạy lại, và chỉ gặp khi làm đúng chuỗi thử khoá rồi nạp lại.
  file: `tests/db/du-lieu-thu.ts`
  severity: medium
  Đề xuất: known-limits

- **Guide says #306 (14b) and #315 (18a) are not merged, but both are already in the diff base; the grading script requires the stale text**
  Người dùng thấy gì: Trang hướng dẫn nói hai tính năng chưa có trên bản chính trong khi thực tế đã gộp, nên chủ kho có thể bỏ qua không thử chúng.
  Căn cứ: Nhẹ: chỉ là chữ trên trang hướng dẫn, không đụng dữ liệu, sửa nhanh bằng một lần cập nhật trang sau khi hợp đồng cho phép.
  file: `docs/van-hanh/du-lieu-thu.md`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): «another company exactly as it was» chỉ đo 10 bảng chép tay, trong khi chính file đã khẳng định schema có nhiều bảng của sàn hơn**
  Người dùng thấy gì: Phép kiểm chỉ chứng minh mười bảng của sàn khác không bị đụng; nếu lệnh nạp lỡ ghi vào một bảng khác của sàn đó thì kiểm tra vẫn xanh.
  Căn cứ: Vừa: là lỗ hổng trong lưới an toàn chứ không phải lỗi thật đang xảy ra, nhưng việc ghi lọt sang sàn khác sẽ khó thấy; mở rộng phép kiểm khá rẻ.
  file: `tests/db/du-lieu-thu.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert một con số trong khi lời hứa là QUAN HỆ giữa các giá trị): «exactly as it was» chỉ so số dòng theo company_id, không so nội dung**
  Người dùng thấy gì: Phép kiểm chỉ đếm số dòng của sàn khác, nên nếu lệnh nạp sửa nhầm nội dung một dòng của sàn đó thì không ai biết.
  Căn cứ: Vừa: không có lỗi thật nào đang xảy ra, chỉ là phép đo yếu; sửa bằng cách so nội dung khá rẻ nhưng ngoài lời hứa hiện tại.
  file: `tests/db/du-lieu-thu.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo CHỈ DẪN thay vì ĐẦU RA): «loads every planned row once… a second run adds nothing» đo bộ đếm tự khai của loader, không đọc lại cơ sở dữ liệu**
  Người dùng thấy gì: Phép kiểm tin vào số đếm lệnh nạp tự báo, nên nếu lệnh báo sai mà dữ liệu thật khác thì có thể không bị phát hiện.
  Căn cứ: Nhẹ đến vừa: dữ liệu thật vẫn được đếm sàn, rủi ro thấp vì số đếm và việc ghi đi cùng một đường, và dễ bổ sung đếm lại sau.
  file: `tests/db/du-lieu-thu.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình, không có đối chứng dương): nhánh đọc tên trong cột listings của phép kiểm dữ liệu cá nhân không có đối chứng nào chứng minh nó đọc được gì**
  Người dùng thấy gì: Nếu tên người giữ hàng trong tin rao là tên thật thì phép kiểm dữ liệu cá nhân có thể không bắt được.
  Căn cứ: Vừa: liên quan dữ liệu cá nhân nên đáng chú ý, nhưng dữ liệu mẫu hôm nay đều theo khuôn giả và chỉ là lỗ hổng của phép kiểm, sửa rẻ.
  file: `tests/du-lieu-thu.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert hằng số chép tay trong khi lời hứa là QUAN HỆ với hướng dẫn): ca «reads what the guide promises» không đọc hướng dẫn**
  Người dùng thấy gì: Nếu trang hướng dẫn và dữ liệu mẫu lệch nhau về số lượng thì không có máy nào báo; chỉ người rà lại mới thấy.
  Căn cứ: Nhẹ: chủ kho chỉ thấy một con số trên trang không khớp, không mất dữ liệu, và người rà soát đã có bước kiểm tay cho chỗ này.
  file: `tests/db/du-lieu-thu.db.test.ts`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
