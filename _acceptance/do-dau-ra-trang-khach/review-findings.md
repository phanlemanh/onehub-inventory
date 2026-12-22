# Review findings: do-dau-ra-trang-khach (vòng 3)

## Trong hợp đồng

Không có mục nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **`paths` của E2 không theo kịp phép đo mới: E2 nay đo cả cửa chép, màn và «Chép tất cả» nhưng không khai các tệp ấy**
  Người dùng thấy gì: Sau này có người sửa phần chép gửi khách hay màn Bảng hàng thì kết quả nghiệm thu đã ký của phép đo này có thể vẫn được coi là còn mới, dù nó cần đo lại.
  Căn cứ: Người dùng không thấy gì khác và không lộ dữ liệu nào ở hôm nay; hậu quả chỉ là việc đo lại có thể không được nhắc, nên ghi lại như một hạn chế đã biết.
  file: `_acceptance/do-dau-ra-trang-khach/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **`expected` của E2 nói số khoá in ra bằng 52 + 24, nhưng bài nay in 81**
  Người dùng thấy gì: Người đọc hồ sơ nghiệm thu thấy con số ghi là 76 nhưng kết quả chạy là 81, và một số phép đo mới chưa được mô tả, nên phải tự suy ra vì sao lệch.
  Căn cứ: Phép đo đo nhiều hơn lời mô tả chứ không ít hơn, không ảnh hưởng người dùng hay dữ liệu, sửa chữ sau cũng rẻ.
  file: `_acceptance/do-dau-ra-trang-khach/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp): ca (18) «an allowed read left out so that another fits» đỏ nhờ lần đọc bị bỏ, không gọi tên trường bị lộ**
  Người dùng thấy gì: Một bài thử phòng lộ báo đỏ vì lý do khác chứ không vì phát hiện đúng thông tin nội bộ bị lộ, nên người đọc có thể tưởng phép đo bắt được kiểu lộ này trong khi nó không bắt được.
  Căn cứ: Hôm nay không thông tin nào lộ, và kiểu lộ cố ý chờ một giá trị lạ đã nằm trong phần chủ kho chấp nhận là phép đo không bắt được.
  file: `tests/do-dau-ra-trang-khach.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, số đếm tự so với chính nó): số trường đã so được đối chiếu với cùng bộ đọc fieldsOf/readFields sinh ra nó**
  Người dùng thấy gì: Nếu sau này cách mô tả dữ liệu đổi kiểu trình bày, một thông tin nội bộ mới có thể không được phép đo kiểm tới mà không ai được báo.
  Căn cứ: Theo chính phát hiện này, hôm nay chưa trường nào bị sót và không lộ dữ liệu; rủi ro chỉ xuất hiện khi công cụ tạo dữ liệu thay đổi.
  file: `tests/do-dau-ra-trang-khach.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (ma trận không viết trước): bảng ô của ca (13) sinh từ chính `valuesOf` mà nó phải canh, số ô chỉ in ra chứ không khẳng định (r2 · tệp đã đổi)**
  Người dùng thấy gì: Hôm nay không có gì lộ ra khách. Nhưng nếu sau này ai đó vô tình làm phép đo bỏ bớt vài lựa chọn của một ô nội bộ, bài kiểm vẫn báo xanh và không ai hay.
  Căn cứ: Không lộ dữ liệu ở bản hiện tại, chỉ là phép kiểm chưa tự canh được việc nó bị thu hẹp, nên ghi thành hạn chế đã biết là đủ.
  file: `tests/support/customer-output.ts`
  severity: medium
  Đề xuất: known-limits

- **Lệnh của E3 lọc theo «bản chép» nên khớp cả nhóm chiều đỏ E4: mất hết ca của E3 thì lệnh vẫn xanh (r1)**
  Người dùng thấy gì: Người dùng hôm nay không bị gì. Nhưng nếu sau này phần đo bản chép gửi khách bị gỡ mất, bước nghiệm thu riêng của nó vẫn báo đạt.
  Căn cứ: Hiện không lộ dữ liệu và phần đo vẫn đang chạy; rủi ro chỉ xuất hiện khi có người gỡ phần đo ấy, và sửa thì rẻ.
  file: `_acceptance/do-dau-ra-trang-khach/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **`paths` của E4 thiếu inventory-view.ts dù bài E4 chép và sửa đúng tệp ấy (r1)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Về sau, một thay đổi ở màn Bảng hàng có thể không khiến bằng chứng phép đo biết bắt lỗi được đánh dấu là đã cũ.
  Căn cứ: Không đụng dữ liệu hay hành vi sản phẩm, chỉ ảnh hưởng việc biết lúc nào cần đo lại, và sửa rẻ.
  file: `_acceptance/do-dau-ra-trang-khach/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **The E3 name filter also matches the E4 group, so E3 stays green when its own measure is missing (r1)**
  Người dùng thấy gì: Người dùng hôm nay không bị gì. Nhưng nếu phần đo bản chép gửi khách bị gỡ hay đổi tên, bước nghiệm thu của nó vẫn báo đạt dù không đo gì.
  Căn cứ: Hiện không lộ dữ liệu và phần đo vẫn đang chạy; rủi ro chỉ đến khi phần đo bị gỡ, và sửa thì rẻ.
  file: `_acceptance/do-dau-ra-trang-khach/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **E4 `paths` omits inventory-view.ts, which the E4 measure copies and edits (r1)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Về sau, thay đổi ở màn Bảng hàng hay phần thuộc tính căn có thể không khiến bằng chứng cũ được đo lại.
  Căn cứ: Không đụng dữ liệu hay hành vi sản phẩm, chỉ ảnh hưởng việc biết lúc nào cần đo lại, và sửa rẻ.
  file: `_acceptance/do-dau-ra-trang-khach/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên năm trường, chỉ có một điểm-case): bài «takes the five from there» chỉ khẳng định diện tích (r1 · tệp đã đổi)**
  Người dùng thấy gì: Nếu sau này bản chép gửi khách bị mất tầng, số phòng ngủ hay hướng lấy từ danh mục, phép đo này không báo.
  Căn cứ: Không lộ dữ liệu nội bộ và hôm nay chữ khách đọc không đổi; đây là việc canh mất thông tin, nằm ngoài lời hứa của hàng này, bổ sung sau cũng rẻ.
  file: `tests/do-dau-ra-trang-khach.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): «two floors of one band on Unit give one copy» xanh cả khi tầng không hề tới bản chép (r1 · tệp đã đổi)**
  Người dùng thấy gì: Nếu sau này bản chép gửi khách không còn ghi nấc tầng, phép đo về tầng vẫn báo đạt và không ai được nhắc.
  Căn cứ: Số tầng cụ thể không bị lộ và hôm nay chưa mất thông tin nào; chỉ là phép đo yếu ở chỗ canh mất chữ, bổ sung sau rẻ.
  file: `tests/do-dau-ra-trang-khach.test.ts`
  severity: medium
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/4 lỗi rơi vào file không bộ đo nào phủ (_acceptance/do-dau-ra-trang-khach/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
