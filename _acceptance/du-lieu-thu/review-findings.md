# Review findings: du-lieu-thu (round 5)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The trial loader writes sent links whose listings are not Active or ready, which the ShareLink rule up-to-30-ready-units forbids**
  Người dùng thấy gì: Trên bản thử, màn «Đã gửi» có thể hiện những link chứa căn đã bán hoặc đã rút, điều mà app thật không bao giờ tạo ra. Chủ kho thử có thể thấy dữ liệu lạ so với thực tế.
  Căn cứ: Chỉ làm dữ liệu mẫu trông khác thực tế trên bản thử, không lộ hay mất dữ liệu thật, và trang khách đã bị gỡ nên không ai bên ngoài thấy.
  file: `tests/db/du-lieu-thu.ts`
  severity: medium
  Đề xuất: known-limits

- **Some evals.yaml expected outputs no longer match what the tests and chay.sh print**
  Người dùng thấy gì: Người chấm có thể thấy số ca và thông báo in ra khác với mô tả trong hồ sơ nghiệm thu, nên phải chạy lại vòng chấm. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ là chữ mô tả trong hồ sơ lệch với kết quả chạy thật, không ảnh hưởng người dùng, và sửa lại rẻ bằng cách cập nhật số và thông báo.
  file: `_acceptance/du-lieu-thu/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **A label retired from the settings page comes back on the next run, unlike a pending unit**
  Người dùng thấy gì: If the owner retires one of the three sample labels while trying the settings page, running the sample-data command again adds it back and reports it as newly added. The guide promises a re-run adds nothing, so the report would be wrong in that case. No step in the guide leads to this.
  Căn cứ: Low impact: it needs an action outside the guide, nothing is lost or leaked, the label can be retired again, and the only cost is a misleading count on the sample trial company.
  file: `tests/db/du-lieu-thu.ts`
  severity: low
  Đề xuất: known-limits

- **Đo CHỈ DẪN thay vì ĐẦU RA: ca bước «runs-again» chỉ đọc bộ đếm tự báo của trình nạp, không đọc lại cơ sở dữ liệu**
  Người dùng thấy gì: Phép thử sau các bước hướng dẫn có thể bỏ sót trường hợp lệnh nạp chạy lại mà âm thầm ghi đè dữ liệu chủ kho vừa sửa. Khi đó chủ kho có thể mất thay đổi của mình trên bản thử mà không ai báo.
  Căn cứ: Rủi ro chỉ là bỏ sót một lỗi chưa xảy ra, dữ liệu bản thử là dữ liệu mẫu và nạp lại được, nên có thể ghi nhận rồi siết phép đo sau.
  file: `tests/db/du-lieu-thu-buoc.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Assert «chuỗi có mặt» trong khi lời hứa là QUAN HỆ: ca RLS từng vai chỉ đo > 0**
  Người dùng thấy gì: Phép thử không chứng minh được rằng một vai không đọc được dòng không thuộc về mình trên người mẫu có sẵn. Nếu cách ly dòng bị hở ở chỗ này thì phép thử vẫn xanh.
  Căn cứ: Số đếm chính xác theo vai đã được đo ở người mới mời, và cách ly giữa các sàn có phép đo riêng, nên khoảng hở này nhỏ và không làm lộ dữ liệu thật.
  file: `tests/db/du-lieu-thu.db.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
