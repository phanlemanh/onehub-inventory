# Review findings: vong-doi-bao-cao-nhanh-ca (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **PYTHONDONTWRITEBYTECODE vô hiệu vì tiến trình chạy với python3 -I**
  Người dùng thấy gì: Người dùng sản phẩm không thấy gì; phép đo chỉ để lại vài tệp tạm trong cây mã đang chấm, vốn đã được bỏ qua khi lưu mã.
  Căn cứ: Không ảnh hưởng kết quả đo, không mất hay lộ dữ liệu, tệp tạm xoá lúc nào cũng được.
  file: `_acceptance/vong-doi-bao-cao-nhanh-ca/rang/dem-doc.mjs`
  severity: low
  Đề xuất: wont-fix

- **PARTS chép ".cho" ở gốc kho, đường dẫn không tồn tại**
  Người dùng thấy gì: Người dùng không thấy gì; chỉ có một mục thừa trong phép đo có thể làm người đọc mã sau này hiểu nhầm.
  Căn cứ: Hậu quả chỉ là dễ hiểu nhầm khi đọc, không làm sai kết quả và không đụng dữ liệu nào.
  file: `_acceptance/vong-doi-bao-cao-nhanh-ca/rang/so-dau-ra.mjs`
  severity: low
  Đề xuất: wont-fix

- **kiem-diff.mjs bỏ lọt vài cách nới giới hạn giờ mà AC-4 cấm**
  Người dùng thấy gì: Sản phẩm hiện tại không bị ảnh hưởng, nhưng nếu sau này có người nới giới hạn giờ của bài kiểm bằng cách viết khác, phép soát này có thể vẫn báo đạt.
  Căn cứ: Lần này tệp bài không bị đổi nên kết quả đúng, không đụng dữ liệu, và người soát thay đổi vẫn đọc thấy được.
  file: `_acceptance/vong-doi-bao-cao-nhanh-ca/rang/kiem-diff.mjs`
  severity: low
  Đề xuất: known-limits

- **ca-bao-cao.mjs nuốt lỗi của vitest khi tệp JSON không được ghi ra**
  Người dùng thấy gì: Khi công cụ kiểm thử không khởi động được, người chấm chỉ thấy lỗi thiếu tệp mà không thấy nguyên nhân thật, dễ tưởng là bài kiểm sai.
  Căn cứ: Vẫn báo hỏng nên không để lọt gì, chạy lại bằng tay là thấy nguyên nhân, không đụng dữ liệu.
  file: `_acceptance/vong-doi-bao-cao-nhanh-ca/rang/ca-bao-cao.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): bộ luật LOOSEN của kiem-diff bỏ lọt nhiều lối đặt giới hạn giờ và bỏ ca**
  Người dùng thấy gì: Sản phẩm hiện tại không bị ảnh hưởng, nhưng phép soát chỉ nhận ra một số cách viết, nên lần sau có người nới giờ hay bỏ ca bằng cách khác có thể lọt.
  Căn cứ: Kết quả lần này đúng, không mất hay lộ dữ liệu, rủi ro chỉ xuất hiện khi phép đo được dùng cho một thay đổi có sửa bài kiểm.
  file: `_acceptance/vong-doi-bao-cao-nhanh-ca/rang/kiem-diff.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng tập quét rỗng): phép tìm nơi nạp buttons.py ở tests/ và mk/ quét 0 tệp**
  Người dùng thấy gì: Người dùng không thấy gì ngay; phép soát nói đã kiểm cả ba khu mã nhưng thực tế chỉ đọc một khu, nên một chỗ dùng mới ở hai khu kia sẽ không bị phát hiện.
  Căn cứ: Chưa có chỗ dùng thứ hai nào được chỉ ra, không đụng dữ liệu, nhưng người ký nên biết lời bảo đảm này yếu hơn câu chữ.
  file: `_acceptance/vong-doi-bao-cao-nhanh-ca/rang/kiem-diff.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture VIẾT TAY đúng khuôn bên đọc): 13 ca đối chứng diff của kiem-diff không đi qua git diff và bộ tách dòng**
  Người dùng thấy gì: Trên máy có bật màu cho công cụ quản lý mã, phép soát thay đổi có thể không nhìn thấy dòng nào bị sửa mà vẫn báo đạt; máy chấm hiện nay không bật.
  Căn cứ: Chỉ xảy ra với một cài đặt máy chưa được dùng, không đụng dữ liệu, sửa sau không tốn nhiều.
  file: `_acceptance/vong-doi-bao-cao-nhanh-ca/rang/kiem-diff.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
