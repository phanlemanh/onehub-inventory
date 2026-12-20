# Review findings: cwv-nguoi-dung-that (round 2)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **sendOnce skips the keepalive fetch when sendBeacon throws instead of returning false**
  Người dùng thấy gì: Ở một số trình duyệt, nếu lệnh gửi nền bị từ chối bằng lỗi thì lô số đo của lần tải trang đó mất lặng lẽ. Người dùng không thấy gì khác đi, chỉ thiếu vài số đo.
  Căn cứ: Hậu quả nhẹ: chỉ mất một lô số đo tốc độ của một lần tải trang, không lộ dữ liệu, không ảnh hưởng thao tác của người dùng, và các lần tải sau vẫn gửi bình thường.
  file: `src/modules/metrics/web-vitals-batch.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp): chuỗi ghim của chiều đỏ E5 «man doi khi gui hong» trùng với tên ca nên mọi kiểu đỏ đều khớp**
  Người dùng thấy gì: Phép thử xác nhận «gửi hỏng không hiện thông báo» có thể báo đã bắt được lỗi dù lỗi thật là chuyện khác. Người dùng không bị ảnh hưởng trực tiếp, nhưng lần sau có người làm hiện thông báo lỗi thì phép thử có thể không phân biệt đúng.
  Căn cứ: Chỉ làm phép kiểm yếu đi chứ không làm hỏng sản phẩm; người dùng không gặp gì, và sửa lại sau cũng rẻ, nên ghi nhận là hạn chế đã biết.
  file: `_acceptance/cwv-nguoi-dung-that/rang/chay.sh`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 4 (phép khẳng định chỉ âm, không đối chứng dương): nhánh «cửa trả 500» và «mạng đứt» của AC-5 không chứng minh trang đã thật sự gửi rồi bị hỏng**
  Người dùng thấy gì: Phép thử «gửi hỏng thì màn không đổi» có thể xanh dù trang chưa từng gửi gì. Người dùng không bị ảnh hưởng, nhưng ta chưa chắc đã thử đúng tình huống gửi hỏng.
  Căn cứ: Không ảnh hưởng người dùng và không lộ dữ liệu; chỉ làm bằng chứng kiểm thử kém chắc, bổ sung sau có chi phí thấp.
  file: `tests/e2e-db/cwv-nguoi-dung-that.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (phép khẳng định chỉ âm, không đối chứng dương): ca đơn vị «man doi khi gui hong» không khẳng định lần gửi hỏng đã xảy ra**
  Người dùng thấy gì: Bài thử «gửi hỏng không làm màn đổi» có thể xanh dù thành phần đo không còn gửi gì. Người dùng không thấy khác biệt, nhưng việc mất số đo có thể không bị phát hiện.
  Căn cứ: Chỉ là khoảng hở trong bằng chứng kiểm thử, không gây hại cho người dùng, và đã có ca khác chạy ở lần chạy riêng bù một phần.
  file: `src/modules/metrics/ui/web-vitals-reporter.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét cả lớp mà chỉ có vài ca): bộ quét dữ liệu riêng của AC-7 thiếu mã căn, còn số điện thoại không có trong dữ liệu mẫu**
  Người dùng thấy gì: Phép quét «đầu ra lệnh số đo không chứa dữ liệu riêng» chưa thử với mã căn và số điện thoại thật. Hiện chưa có dấu hiệu lộ, nhưng phép kiểm chưa đủ rộng để bảo đảm.
  Căn cứ: Chưa có bằng chứng lộ dữ liệu và bảng chỉ lưu số đo, nên rủi ro thực thấp; mở rộng phép quét sau là việc rẻ và không cần sửa sản phẩm.
  file: `tests/db/cwv-nguoi-dung-that.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **E4 expects a failure message the script never prints (r1)**
  Người dùng thấy gì: Người dùng không thấy gì khác đi: sổ ghi chép nghiệm thu chỉ ghi sai câu báo lỗi của bản thử hỏng. Việc cách ly giữa các sàn vẫn được kiểm đúng.
  Căn cứ: Chỉ lệch chữ trong tài liệu nghiệm thu, không ảnh hưởng dữ liệu hay người dùng, và sửa lại sau rất rẻ.
  file: `_acceptance/cwv-nguoi-dung-that/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Another row's frozen-test guard was loosened so this branch can add lines (r1)**
  Người dùng thấy gì: Một phép kiểm của hàng khác nay chỉ chặn việc xoá hay sửa bài cũ chứ không chặn việc thêm dòng mới. Người dùng không thấy khác biệt, nhưng người quyết nên xác nhận việc nới này.
  Căn cứ: Không ảnh hưởng dữ liệu hay người dùng; chỉ là câu hỏi quản trị cần một người xác nhận ở bản gộp.
  file: `_acceptance/so-do-bo-nguoi-da-khoa/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **The isolation check's failure message in evals.yaml does not match what the script and SQL case print (r1)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng: chỉ là câu báo lỗi ghi trong sổ nghiệm thu khác với câu phép kiểm thật in ra.
  Căn cứ: Lệch chữ thuần tài liệu, không mất hay lộ dữ liệu, sửa sau rất rẻ.
  file: `_acceptance/cwv-nguoi-dung-that/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (negative assertion with no positive control): 'a send that throws throws nothing back' can never fail (r1)**
  Người dùng thấy gì: Một bài kiểm nhỏ về việc gửi số đo hỏng không thể đỏ, nên nếu sau này việc gửi làm hỏng trang thì bài này không báo. Hiện người dùng vẫn không thấy lỗi.
  Căn cứ: Hậu quả nhẹ vì chỉ là gửi số đo nền, người dùng không mất dữ liệu; nhưng lưới an toàn yếu đi nên nên ghi lại.
  file: `src/modules/metrics/ui/web-vitals-reporter.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion with no positive control): the AC-5 'cửa trả 500' and 'mạng đứt' branches never confirm a send actually failed (r1)**
  Người dùng thấy gì: Bài kiểm với trường hợp máy chủ trả lỗi hay mạng đứt có thể xanh mà thật ra chưa hề có lần gửi nào. Người dùng vẫn không thấy gì lạ, nhưng bằng chứng nghiệm thu yếu hơn vẻ ngoài.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, chỉ làm bằng chứng nghiệm thu kém chắc; bổ sung sau không đắt.
  file: `tests/e2e-db/cwv-nguoi-dung-that.spec.ts`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
