# Review findings: nap-tep-chon-tep-ro (round 3)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E8 drops the hydration guard by passing --reporter=list, so it is not run 'the way make ci-db runs it'**
  Người dùng thấy gì: Phép kiểm chạy thử trước khi chấm có thể báo xanh dù trình duyệt có cảnh báo lệch giao diện mà bộ kiểm chính thức sẽ bắt. Người dùng không thấy khác biệt, chỉ là lỗi loại này có thể chỉ lộ ra ở bước kiểm cuối.
  Căn cứ: Không ảnh hưởng gì tới người dùng cuối và không làm mất dữ liệu; bộ kiểm chính thức vẫn chặn lỗi này trước khi gộp, nên chỉ cần ghi lại hạn chế của phép đo.
  file: `_acceptance/nap-tep-chon-tep-ro/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **E8 defaults to lane q's database port and container**
  Người dùng thấy gì: Chạy phép kiểm này từ dãy khác mà quên chỉ rõ dãy thì có thể ghi đè cơ sở dữ liệu thử của một dãy khác. Đó chỉ là dữ liệu thử dùng tạm, người dùng thật không bị ảnh hưởng.
  Căn cứ: Chỉ chạm cơ sở dữ liệu thử dùng một lần, không có dữ liệu thật; chạy lại phép kiểm là dựng lại được.
  file: `_acceptance/nap-tep-chon-tep-ro/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **E8 (and E3) replace the Playwright reporters with --reporter=list, so the hydration guard never runs and a hydration mismatch passes green**
  Người dùng thấy gì: Một số phép đo của hàng này có thể bỏ lọt cảnh báo lệch giao diện khi mở trang, nên báo xanh sớm hơn thực tế. Người dùng không thấy gì khác ngay, nhưng độ tin của phép đo thấp hơn lời ghi.
  Căn cứ: Hậu quả nhẹ và gián tiếp, bộ kiểm chung của kho vẫn chạy lại và bắt được; không mất dữ liệu.
  file: `_acceptance/nap-tep-chon-tep-ro/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5: E8 nói quét cả lớp nhưng bỏ sót vp13.spec.ts, một bài trình duyệt của Nạp tệp mà chính hàng này đã sửa**
  Người dùng thấy gì: Phép kiểm tương thích của màn Nạp tệp bỏ sót một bài kiểm cũng dựng màn này, nên nếu nút «Chọn tệp» hỏng ở chỗ đó thì phép kiểm riêng có thể không báo. Người dùng không thấy khác biệt.
  Căn cứ: Bộ kiểm chung vẫn chạy bài ấy trước khi gộp, nên lỗi không lọt tới người dùng; chỉ là độ tin của phép đo riêng thấp hơn lời ghi.
  file: `_acceptance/nap-tep-chon-tep-ro/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **E5 still misses import-screen tests that drive the step-1 file input, though its comment says it runs every one (r2 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm tương thích của màn Nạp tệp bỏ sót hai bài cũ cùng chọn tệp ở bước 1. Nếu sau này bước chọn tệp hỏng, phép kiểm riêng này có thể không báo, nhưng bộ kiểm chung vẫn chạy hai bài ấy.
  Căn cứ: Người dùng không gặp lỗi nào, hai bài vẫn chạy ở bộ kiểm chung trước khi gộp, nên hậu quả nhẹ và chỉ là độ phủ của phép đo.
  file: `_acceptance/nap-tep-chon-tep-ro/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Ảnh E4-step2.png vẫn là ảnh cũ trước bản sửa, trong khi thẻ bằng chứng còn liệt nó vào khung E4 (r2 · tệp đã đổi)**
  Người dùng thấy gì: Một ảnh trong thẻ bằng chứng còn hiện câu giải thích cũ về ô lỗi, dù màn thật đã dùng câu mới. Người ký mở nhầm ảnh này có thể tưởng câu cũ vẫn còn trên màn.
  Căn cứ: Màn hình thật đúng, chỉ ảnh minh hoạ lệch, nên không ai mất dữ liệu hay bị chặn, và chép lại ảnh rất rẻ.
  file: `_acceptance/nap-tep-chon-tep-ro/evidence/E4-step2.png`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims to sweep a whole class but has only point cases): E5 still picks the old import-screen tests by file name, which misses two tests that mount the import screen (r2 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm tương thích chọn bài theo tên tệp nên bỏ sót hai bài cũng dựng màn Nạp tệp. Người dùng không thấy khác biệt, chỉ là độ tin của phép đo thấp hơn lời ghi.
  Căn cứ: Không có lỗi nào chạm tới người dùng và bộ kiểm chung vẫn chạy hai bài ấy, nên chấp nhận và ghi lại là đủ.
  file: `_acceptance/nap-tep-chon-tep-ro/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **stepOneNotes copies the column-keeping rule of tableOfShape into a UI file (r1 · tệp đã đổi)**
  Người dùng thấy gì: Tên cột ở ghi chú bước 1 hiện khớp với bước Ghép cột. Nhưng nếu sau này luật giữ cột đổi ở một nơi mà không đổi ở nơi kia, ghi chú có thể gọi sai tên cột.
  Căn cứ: Hôm nay người dùng không thấy lỗi nào, chỉ là nguy cơ lệch về sau, và sửa lúc đó vẫn rẻ.
  file: `src/modules/imports/ui/read-from-file.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (thiếu ma trận toàn phần viết trước): ca (1)–(7) của E1 lấy danh sách từ chính mã, không từ bảy chữ lỗi viết sẵn (r1)**
  Người dùng thấy gì: Nếu sau này ai đó lỡ bỏ một chữ lỗi bảng tính khỏi danh sách, bài kiểm vẫn xanh và người dùng có thể thấy ô lỗi đó không được giải thích.
  Căn cứ: Hôm nay cả bảy chữ lỗi đều đúng, rủi ro chỉ xuất hiện khi có thay đổi sau này và sửa bài kiểm rất rẻ.
  file: `tests/nap-tep-chon-tep-ro.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt» trong khi lời hứa là QUAN HỆ): tên ở ghi chú bước 1 chỉ được dò như chuỗi con trong toàn bộ chữ của bước Ghép cột (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm có thể báo xanh dù tên cột ở ghi chú bước 1 khác tên cột ở bước Ghép cột, nên người dùng có thể gặp hai tên khác nhau cho một cột mà không ai biết.
  Căn cứ: Hành vi hiện nay đúng, chỉ là phép kiểm lỏng; người dùng không mất dữ liệu và sửa bài kiểm không đắt.
  file: `tests/nap-tep-chon-tep-ro-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert giá trị cố định trong khi lời hứa là QUAN HỆ): E1 (12), (13), (14b) chép chuỗi «Cột 3» hoặc tự viết lại công thức, không đối chiếu với nhãn bước Ghép cột dựng (r1)**
  Người dùng thấy gì: Bài kiểm chưa tự đối chiếu tên «Cột N» ở ghi chú với bước Ghép cột, nên một lệch số thứ tự cột sau này có thể lọt qua.
  Căn cứ: Với tệp thử hiện tại tên đúng; chỉ là phép kiểm yếu hơn lời hứa và sửa rẻ.
  file: `tests/nap-tep-chon-tep-ro.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (đầu vào viết tay đúng khuôn bên đọc): chiều đỏ của E3 «column x drift» chỉ chạy trên dãy toạ độ gõ tay, không đo từ bản xem nhanh cũ (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chưa có bằng chứng rằng phép đo độ thẳng cột sẽ báo đỏ trên bản xem nhanh kiểu cũ, nên khả năng bắt lỗi cột lệch chưa được chứng minh hết.
  Căn cứ: Không ảnh hưởng gì tới người dùng hiện tại, bản cũ đã bị thay hẳn, và dựng lại bản cũ chỉ để chứng minh thì tốn hơn nhiều so với lợi ích.
  file: `tests/e2e/nap-tep-chon-tep-ro.spec.ts`
  severity: low
  Đề xuất: wont-fix

## Chưa adversarial-verify (refuter chết)

Không có.

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
