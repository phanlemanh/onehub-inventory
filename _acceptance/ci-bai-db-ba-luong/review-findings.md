# Review findings: ci-bai-db-ba-luong (round 1)

## Trong hợp đồng

- **bai-do thoát 0 với «n/n lenh dat» dù một nửa bài cơ sở dữ liệu không có báo cáo** — `db/scripts/bai-do.sh:118` · low · AC: AC-4
  Khi thiếu một trong hai báo cáo bai-db-1.json / bai-db-2.json (phần ấy hết 90 phút hoặc chết trước khi ghi báo cáo, đúng tình huống chú thích dòng 109 nêu), mã chỉ in một dòng ra stderr. Nó chỉ thoát 2 khi `lenh` rỗng (`[ "${#lenh[@]}" -gt 0 ] || exit 2`). Nếu còn ít nhất một ca đỏ ở bất kỳ báo cáo nào khác, lệnh chạy tiếp. Dòng cuối và mã thoát (`[ "$dat" -eq "${#lenh[@]}" ]`) không còn nhắc tới nửa bị thiếu.  Đã chạy thử bản sao của script với ci-db.sh và npx giả: thư mục chỉ có bai-db-1.json với một ca đỏ, không có bai-db-2.json. Kết quả: dòng đầu «bai-do: thieu bao cao bai-db-2.json», dòng cuối «bai-do: 1/1 lenh dat», mã thoát 0.  Hậu quả: người hoặc script đọc mã thoát hay dòng cuối của `make bai-do RUN=<id>` tưởng mọi ca đỏ của lượt đã xanh lại, trong khi ca đỏ của nửa kia chưa ai biết. Dòng cảnh báo in trước chuan-bi và trước toàn bộ đầu ra của vitest/playwright nên dễ bị trôi. Cùng tình trạng thiếu báo cáo ấy mà không có ca đỏ nào khác thì lại thoát 2, nên hai nhánh không nhất quán.  Các bài mới trong tests/bai-do.test.ts chỉ kiểm nhánh thiếu nửa kèm ca đỏ ở chế độ `--in`, không kiểm chế độ chạy thật. Hướng sửa: ở chế độ chạy, nhắc lại nửa bị thiếu ở dòng cuối và thoát khác 0 khi `thieu_nua` không rỗng.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Phép đo E8 (khong-noi.mjs) đỏ oan trên mọi nhánh mở sau khi hàng này vào main**
  Người dùng thấy gì: Sau khi hàng này vào nhánh chính, ai chạy lại phép kiểm "không nới gì" của nó trên nhánh khác sẽ thấy báo đỏ dù không có gì bị nới.
  Căn cứ: Không chạm người dùng sản phẩm hay dữ liệu, chỉ gây báo đỏ nhầm cho người làm kỹ thuật khi chạy lại về sau, nên ghi vào hạn chế đã biết là đủ.
  file: `_acceptance/ci-bai-db-ba-luong/rang/khong-noi.mjs`
  severity: medium
  Đề xuất: known-limits

- **E6 bỏ qua số lần chạy: lượt CI đã lưu là lần 2, sau khi bai-db-1 đỏ ở lần 1**
  Người dùng thấy gì: Người đọc bằng chứng sẽ tưởng lượt kiểm tự động xanh ngay lần đầu, trong khi lần đầu có một phần đỏ và phải chạy lại mới xanh.
  Căn cứ: Không ảnh hưởng người dùng sản phẩm hay dữ liệu; ghi một dòng vào hạn chế đã biết là người ký nắm được sự thật.
  file: `_acceptance/ci-bai-db-ba-luong/rang/luot-ci.mjs`
  severity: low
  Đề xuất: known-limits

- **PR chia CI kèm một sửa đổi không liên quan ở bài trình duyệt của DT-9**
  Người dùng thấy gì: Đợt thay đổi này có kèm một chỉnh sửa ở bài kiểm trình duyệt của tính năng khác mà bản hợp đồng đã duyệt không nhắc tới.
  Căn cứ: Không đổi hành vi sản phẩm hay dữ liệu và đã được ghi trong nhật ký quyết định cùng mô tả đợt gộp, nên chỉ cần người ký biết.
  file: `tests/e2e-db/ma-can-khong-co-day.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Import trùng cùng một module trong hai tệp bài**
  Người dùng thấy gì: Người dùng không thấy gì khác; chỉ là hai tệp bài kiểm viết hơi thiếu gọn.
  Căn cứ: Chỉ là chuyện trình bày, không có hậu quả, và sửa sẽ đụng tới phép kiểm chỉ cho phép thêm dòng.
  file: `tests/dem-giao-nhan.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): đối chứng của E6 không phân biệt hai nửa**
  Người dùng thấy gì: Nếu sau này ai sửa phép kiểm thời gian khiến nó chỉ đo một trong hai phần, phần tự thử của nó sẽ không phát hiện ra.
  Căn cứ: Hiện cả hai phần vẫn được đo đúng, người dùng và dữ liệu không bị ảnh hưởng, rủi ro chỉ phát sinh khi có người sửa phép kiểm.
  file: `_acceptance/ci-bai-db-ba-luong/rang/luot-ci.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): ba nhánh đỏ của judge() không có đối chứng nào**
  Người dùng thấy gì: Chưa có gì chứng minh phép kiểm kết quả lượt chạy sẽ bắt được ca trượt, ca chạy thừa hay phần lạ.
  Căn cứ: Phép kiểm vẫn có các nhánh ấy, người dùng và dữ liệu không bị ảnh hưởng, chỉ thiếu phần tự thử.
  file: `_acceptance/ci-bai-db-ba-luong/rang/luot-ci.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion một chiều, thiếu đối chứng dương): cảnh báo «thieu bao cao» của bai-do không được kiểm khi đủ cả hai nửa**
  Người dùng thấy gì: Nếu sau này công cụ chạy lại ca đỏ báo nhầm thiếu kết quả dù đã đủ cả hai phần, bộ kiểm sẽ không phát hiện.
  Căn cứ: Công cụ này chỉ người làm kỹ thuật dùng, hiện không được báo là sai, và không chạm dữ liệu.
  file: `tests/bai-do.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): báo cáo nửa «xanh» của bai-do**
  Người dùng thấy gì: Một ca kiểm dùng kết quả mẫu viết tay, nên nếu công cụ kiểm đổi cách ghi kết quả thì ca này có thể không phát hiện ra.
  Căn cứ: Ảnh hưởng nhỏ, chỉ nằm trong bộ kiểm, không chạm người dùng hay dữ liệu.
  file: `tests/bai-do.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): ca «đúng 65 phút thì không cảnh báo»**
  Người dùng thấy gì: Ca kiểm mốc đúng 65 phút vẫn có thể xanh dù lệnh đếm bị dừng giữa chừng, và mốc này chỉ được thử ở một trong hai phần.
  Căn cứ: Chỉ là cảnh báo không chặn lượt chạy, không chạm người dùng hay dữ liệu, và bổ sung sau rất rẻ.
  file: `tests/dem-giao-nhan.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
