# Review findings: ci-bai-db-ba-luong (round 3)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Chú thích đầu bai-do.sh còn nêu luật mã thoát cũ, trái với hành vi vừa sửa (r2)**
  Người dùng thấy gì: Người mở công cụ liệt kê bài đỏ để đọc cách dùng sẽ không thấy nói tới trường hợp kết quả chưa đủ, nên có thể hiểu sai thông báo đó.
  Căn cứ: Hậu quả nhẹ: công cụ vẫn báo đúng khi chạy, không mất hay lộ dữ liệu, và bổ sung lời mô tả sau này rất rẻ.
  file: `db/scripts/bai-do.sh`
  severity: low
  Đề xuất: known-limits

- **Chữ trên thẻ nêu 70,7 phút là của lượt CI cũ, không phải lượt đang lưu làm bằng chứng (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người ký thẻ có thể đọc con số 70,7 phút cho phần lâu nhất, trong khi lượt đang làm bằng chứng chỉ khoảng 50 phút.
  Căn cứ: Không ảnh hưởng sản phẩm hay dữ liệu, chỉ có một con số cũ trên thẻ; nếu thẻ vòng này dùng lại chữ ấy thì sửa rất rẻ. Đối chiếu (dãy L, 24/12): chữ trên thẻ nay nêu cả hai số, khoảng 50 phút ở lượt làm bằng chứng và 70,7 phút ở lượt trước (24b51e9ad).
  file: `_acceptance/ci-bai-db-ba-luong/card-plain.json`
  severity: low
  Đề xuất: wont-fix

- **bai-do vẫn thoát 0 («khong co bai do») khi CẢ HAI nửa bài cơ sở dữ liệu không để lại báo cáo đọc được (r2)**
  Người dùng thấy gì: Khi cả hai phần bài cơ sở dữ liệu đều mất kết quả, lệnh xem bài đỏ vẫn có thể trả lời là không có bài đỏ, khiến người dùng tưởng lượt chạy ổn.
  Căn cứ: Đây là lỗ đã có từ trước, không mất hay lộ dữ liệu, người dùng còn thấy được phần bị hỏng trên trang của lượt chạy; hợp đồng đã chấp nhận ca tương tự ở bước đếm.
  file: `db/scripts/bai-do.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): khong-noi.mjs (E8) có ba nhánh đỏ của AC-8 không có đối chứng nào (r2)**
  Người dùng thấy gì: Phép kiểm rằng hàng này không nới lỏng gì có vài chỗ chưa được thử là sẽ báo đỏ khi có vi phạm; nếu các chỗ ấy hỏng thì một lần bớt bài có thể lọt mà không ai biết.
  Căn cứ: Người dùng sản phẩm không bị ảnh hưởng và hiện không thấy vi phạm nào; đây là độ chắc của phép kiểm trong hồ sơ, có thể ghi lại là hạn chế.
  file: `_acceptance/ci-bai-db-ba-luong/rang/khong-noi.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): đối chứng «puts an old line back» chỉ thử một trong ba dòng cũ của ci.yml (r2)**
  Người dùng thấy gì: Phép kiểm mới chỉ thử một trong ba dòng cấu hình cũ, nên nếu nó hỏng thì việc hai dòng kia quay lại có thể không bị phát hiện.
  Căn cứ: Hậu quả nhẹ, không chạm người dùng hay dữ liệu, và cấu hình hiện tại không có dòng cũ nào bị báo là quay lại.
  file: `_acceptance/ci-bai-db-ba-luong/rang/khong-noi.mjs`
  severity: low
  Đề xuất: known-limits

- **Phép đo E8 (khong-noi.mjs) đỏ oan trên mọi nhánh mở sau khi hàng này vào main (r1)**
  Người dùng thấy gì: Sau khi hàng này vào nhánh chính, ai chạy lại phép kiểm "không nới gì" của nó trên nhánh khác sẽ thấy báo đỏ dù không có gì bị nới.
  Căn cứ: Không chạm người dùng sản phẩm hay dữ liệu, chỉ gây báo đỏ nhầm cho người làm kỹ thuật khi chạy lại về sau, nên ghi vào hạn chế đã biết là đủ. Đối chiếu (dãy L, 24/12): đã sửa ở e4d980699; thử trên một nhánh mở sau thì E8 thoát 0, và năm đối chứng canh ca có nới thật.
  file: `_acceptance/ci-bai-db-ba-luong/rang/khong-noi.mjs`
  severity: medium
  Đề xuất: wont-fix

- **E6 bỏ qua số lần chạy: lượt CI đã lưu là lần 2, sau khi bai-db-1 đỏ ở lần 1 (r1)**
  Người dùng thấy gì: Người đọc bằng chứng sẽ tưởng lượt kiểm tự động xanh ngay lần đầu, trong khi lần đầu có một phần đỏ và phải chạy lại mới xanh.
  Căn cứ: Không ảnh hưởng người dùng sản phẩm hay dữ liệu; ghi một dòng vào hạn chế đã biết là người ký nắm được sự thật. Đối chiếu (dãy L, 24/12): lượt CI làm bằng chứng nay là 51389707778, xanh ngay lần 1; E6 in cả số lần chạy (e4d980699).
  file: `_acceptance/ci-bai-db-ba-luong/rang/luot-ci.mjs`
  severity: low
  Đề xuất: wont-fix

- **PR chia CI kèm một sửa đổi không liên quan ở bài trình duyệt của DT-9 (r1)**
  Người dùng thấy gì: Đợt thay đổi này có kèm một chỉnh sửa ở bài kiểm trình duyệt của tính năng khác mà bản hợp đồng đã duyệt không nhắc tới.
  Căn cứ: Không đổi hành vi sản phẩm hay dữ liệu và đã được ghi trong nhật ký quyết định cùng mô tả đợt gộp, nên chỉ cần người ký biết.
  file: `tests/e2e-db/ma-can-khong-co-day.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Import trùng cùng một module trong hai tệp bài (r1)**
  Người dùng thấy gì: Người dùng không thấy gì khác; chỉ là hai tệp bài kiểm viết hơi thiếu gọn.
  Căn cứ: Chỉ là chuyện trình bày, không có hậu quả, và sửa sẽ đụng tới phép kiểm chỉ cho phép thêm dòng.
  file: `tests/dem-giao-nhan.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): đối chứng của E6 không phân biệt hai nửa (r1)**
  Người dùng thấy gì: Nếu sau này ai sửa phép kiểm thời gian khiến nó chỉ đo một trong hai phần, phần tự thử của nó sẽ không phát hiện ra.
  Căn cứ: Hiện cả hai phần vẫn được đo đúng, người dùng và dữ liệu không bị ảnh hưởng, rủi ro chỉ phát sinh khi có người sửa phép kiểm. Đối chiếu (dãy L, 24/12): đã sửa ở e4d980699; bỏ một trong hai nửa thì đối chứng báo sai.
  file: `_acceptance/ci-bai-db-ba-luong/rang/luot-ci.mjs`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): ba nhánh đỏ của judge() không có đối chứng nào (r1)**
  Người dùng thấy gì: Chưa có gì chứng minh phép kiểm kết quả lượt chạy sẽ bắt được ca trượt, ca chạy thừa hay phần lạ.
  Căn cứ: Phép kiểm vẫn có các nhánh ấy, người dùng và dữ liệu không bị ảnh hưởng, chỉ thiếu phần tự thử. Đối chiếu (dãy L, 24/12): đã sửa ở e4d980699; tắt từng nhánh thì đối chứng báo sai.
  file: `_acceptance/ci-bai-db-ba-luong/rang/luot-ci.mjs`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 4 (assertion một chiều, thiếu đối chứng dương): cảnh báo «thieu bao cao» của bai-do không được kiểm khi đủ cả hai nửa (r1)**
  Người dùng thấy gì: Nếu sau này công cụ chạy lại ca đỏ báo nhầm thiếu kết quả dù đã đủ cả hai phần, bộ kiểm sẽ không phát hiện.
  Căn cứ: Công cụ này chỉ người làm kỹ thuật dùng, hiện không được báo là sai, và không chạm dữ liệu. Đối chiếu (dãy L, 24/12): đã sửa ở e4d980699; có ca đủ hai nửa thì không cảnh báo.
  file: `tests/bai-do.test.ts`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): báo cáo nửa «xanh» của bai-do (r1)**
  Người dùng thấy gì: Một ca kiểm dùng kết quả mẫu viết tay, nên nếu công cụ kiểm đổi cách ghi kết quả thì ca này có thể không phát hiện ra.
  Căn cứ: Ảnh hưởng nhỏ, chỉ nằm trong bộ kiểm, không chạm người dùng hay dữ liệu. Đối chiếu (dãy L, 24/12): đã sửa ở e4d980699; báo cáo xanh nay do Vitest thật ghi.
  file: `tests/bai-do.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (assertion âm tính một mình): ca «đúng 65 phút thì không cảnh báo» (r1)**
  Người dùng thấy gì: Ca kiểm mốc đúng 65 phút vẫn có thể xanh dù lệnh đếm bị dừng giữa chừng, và mốc này chỉ được thử ở một trong hai phần.
  Căn cứ: Chỉ là cảnh báo không chặn lượt chạy, không chạm người dùng hay dữ liệu, và bổ sung sau rất rẻ.
  file: `tests/dem-giao-nhan.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
