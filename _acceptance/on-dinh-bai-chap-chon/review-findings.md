# Review findings: on-dinh-bai-chap-chon (round 2)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **kiem-diff misses a spec file moved into wiki/ or _acceptance/ (rename detection hides the deleted path)**
  Người dùng thấy gì: Nếu có người chuyển một tệp bài kiểm sang thư mục tài liệu, phép kiểm tự động vẫn báo xanh dù bài kiểm đó đã biến mất khỏi nơi chạy. Hiện chưa ai làm vậy; người dùng cuối không bị ảnh hưởng.
  Căn cứ: Hậu quả nhẹ và chỉ xảy ra khi có người cố ý chuyển tệp; không mất dữ liệu, người xem lại thay đổi vẫn thấy được, và sửa sau không tốn kém.
  file: `_acceptance/on-dinh-bai-chap-chon/rang/kiem-diff.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): danh sách cấm 8 từ khoá ADDED_BAD không có chiều đỏ nào thật sự đo nó**
  Người dùng thấy gì: Danh sách từ bị cấm (thử lại, nới thời gian chờ, bỏ qua bài kiểm) chưa được thử riêng từng từ, nên nếu luật phụ trợ hỏng, phép kiểm có thể không nhận ra. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Hiện lớp lọc thứ hai vẫn chặn các dòng này nên chưa có nguy cơ thực tế; chỉ là độ tin cậy của phép kiểm thấp hơn tuyên bố, và bổ sung ca thử về sau không tốn kém.
  file: `_acceptance/on-dinh-bai-chap-chon/rang/kiem-diff.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): luật riêng của tệp canh tests/dang-nhap-giu-loi.test.ts và việc soi dòng mở đầu bằng --/++ không có chiều đỏ**
  Người dùng thấy gì: Hai luật của phép kiểm (tệp canh đăng nhập chỉ được đổi đúng một chỗ, và dòng bắt đầu bằng dấu gạch vẫn phải được soi) chưa từng được thử ở chiều sai, nên chưa chứng minh được chúng bắt lỗi. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ làm giảm độ tin cậy của phép kiểm nội bộ, không ảnh hưởng người dùng hay dữ liệu, và có thể thêm ca thử sau với chi phí thấp.
  file: `_acceptance/on-dinh-bai-chap-chon/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **E7 (kiem-diff.mjs) passes green when a spec file is deleted: the catch swallows diff's error exit (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm 'không nới khẳng định' có thể vẫn báo xanh nếu một tệp bài kiểm bị xoá hẳn. Hôm nay không có tệp nào bị xoá nên kết quả đúng, nhưng về sau một lần xoá nhầm có thể lọt qua mà không ai thấy.
  Căn cứ: Không ảnh hưởng người dùng cuối vì chỉ là bài kiểm nội bộ, và hôm nay kết quả vẫn đúng; lỗi chỉ lộ khi có người xoá tệp bài kiểm, và sửa sau không tốn kém.
  file: `_acceptance/on-dinh-bai-chap-chon/rang/kiem-diff.mjs`
  severity: medium
  Đề xuất: known-limits

- **Dossier card still promises AC-1, AC-2 and AC-5, which were cut on 21/12 (r1)**
  Người dùng thấy gì: Tấm thẻ người ký đọc vẫn nói sẽ làm ba việc đã bị cắt, nên người đọc có thể tưởng bản này làm nhiều hơn thực tế.
  Căn cứ: Chỉ gây hiểu nhầm khi đọc thẻ, không mất hay lộ dữ liệu, và vẽ lại thẻ hoặc ghi chú việc cắt là rẻ, người ký có thể tự đối chiếu với hợp đồng.
  file: `_acceptance/on-dinh-bai-chap-chon/card-plain.json`
  severity: low
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình (hình dạng 4): kiem-diff coi 'không có dòng diff' là 'không bỏ dòng nào', kể cả khi diff không chạy được, nên xoá hẳn một tệp spec vẫn xanh (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm có thể báo 'không bỏ dòng nào' ngay cả khi cả một tệp bài kiểm đã bị xoá, vì nó không phân biệt 'không có khác biệt' với 'không so sánh được'.
  Căn cứ: Chỉ là bài kiểm nội bộ, kết quả hôm nay đúng và không ảnh hưởng người dùng cuối; rủi ro chỉ có khi sau này ai đó xoá tệp bài kiểm, sửa sau không đắt.
  file: `_acceptance/on-dinh-bai-chap-chon/rang/kiem-diff.mjs`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
