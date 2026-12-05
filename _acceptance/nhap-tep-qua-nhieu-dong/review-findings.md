# Review findings: nhap-tep-qua-nhieu-dong (round 1)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The early .xlsx count picks the data sheet by a different rule from the full reader**
  Người dùng thấy gì: Một tệp Excel hiếm gặp, có trang đầu chứa hơn 50.000 dòng toàn dấu cách và dữ liệu thật ở trang sau, sẽ bị báo nhầm là quá nhiều dòng. Người dùng thấy lỗi dù tệp hợp lệ.
  Căn cứ: Tình huống rất hiếm, hậu quả nhẹ: không mất dữ liệu, người dùng tự xoá trang thừa rồi chọn lại được.
  file: `src/modules/imports/read-file.ts`
  severity: low
  Đề xuất: known-limits

- **Hinh dang 2 — fixture viet tay dung khuon bo dem; ca (15) noi la so voi tep do Excel/Google Sheet ghi nhung khong phai**
  Người dùng thấy gì: Phép thử chưa dùng tệp do Excel hay Google Sheet thật lưu ra, nên chưa chắc chắn hoàn toàn rằng tệp thật luôn được đếm đúng.
  Căn cứ: Rủi ro là tệp thật bị báo nhầm hoặc lọt qua, nhưng người dùng chỉ cần chọn lại; nên ghi lại hạn chế này và bổ sung tệp thật khi có dịp.
  file: `_acceptance/nhap-tep-qua-nhieu-dong/evals.yaml`
  severity: high
  Đề xuất: known-limits

- **Hinh dang 5 — ca (9)/(9b) tuyen 'dong chi mang dinh dang khong duoc dem' nhung nam duoi nguong bo dem som, khong cham bo dem**
  Người dùng thấy gì: Phép thử về dòng chỉ có định dạng chưa chạm tới bước đếm sớm, nên nếu bước đó đếm nhầm các dòng này thì phép thử vẫn không báo đỏ. Tệp hợp lệ có nhiều dòng định dạng trống có thể bị từ chối nhầm mà không ai hay.
  Căn cứ: Chỉ ảnh hưởng tệp lớn bất thường có rất nhiều dòng chỉ định dạng, người dùng tự gỡ bằng cách xoá dòng thừa; sửa sau rẻ.
  file: `tests/nhap-tep-qua-nhieu-dong.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hinh dang 4 — AC-2 trong e2e kiem trang thai giong het truoc khi chon tep .xlsx, khong co gi chung minh tep .xlsx da duoc xu ly**
  Người dùng thấy gì: Phép thử trên trình duyệt cho tệp Excel quá lớn có thể vẫn xanh dù tệp Excel không được xử lý, vì màn hình đã sẵn ở trạng thái báo lỗi từ lần chọn tệp CSV trước.
  Căn cứ: Không ảnh hưởng người dùng trực tiếp; các phép thử ở lớp mã vẫn đo đường đọc Excel, nên rủi ro bỏ sót thấp và sửa sau rẻ.
  file: `tests/e2e-db/nhap-excel.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hinh dang 5 — ma tran viet truoc khai 17 ca nhung liet ke va hien thuc 19 ca, nen khong ai doi chieu duoc so ca voi so phan tu**
  Người dùng thấy gì: Ghi chú nói có 17 ca thử nhưng thực tế có 19 ca, gây khó đối chiếu cho người bảo trì. Người dùng không thấy gì khác.
  Căn cứ: Chỉ là con số ghi chú lệch, không ảnh hưởng hành vi hay dữ liệu; chi phí sửa không đáng so với hậu quả.
  file: `tests/nhap-tep-qua-nhieu-dong.test.ts`
  severity: low
  Đề xuất: wont-fix

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
