# Review findings: on-dinh-bai-chap-chon (round 1)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E7 (kiem-diff.mjs) passes green when a spec file is deleted: the catch swallows diff's error exit**
  Người dùng thấy gì: Phép kiểm 'không nới khẳng định' có thể vẫn báo xanh nếu một tệp bài kiểm bị xoá hẳn. Hôm nay không có tệp nào bị xoá nên kết quả đúng, nhưng về sau một lần xoá nhầm có thể lọt qua mà không ai thấy.
  Căn cứ: Không ảnh hưởng người dùng cuối vì chỉ là bài kiểm nội bộ, và hôm nay kết quả vẫn đúng; lỗi chỉ lộ khi có người xoá tệp bài kiểm, và sửa sau không tốn kém.
  file: `_acceptance/on-dinh-bai-chap-chon/rang/kiem-diff.mjs`
  severity: medium
  Đề xuất: known-limits

- **Dossier card still promises AC-1, AC-2 and AC-5, which were cut on 21/12**
  Người dùng thấy gì: Tấm thẻ người ký đọc vẫn nói sẽ làm ba việc đã bị cắt, nên người đọc có thể tưởng bản này làm nhiều hơn thực tế.
  Căn cứ: Chỉ gây hiểu nhầm khi đọc thẻ, không mất hay lộ dữ liệu, và vẽ lại thẻ hoặc ghi chú việc cắt là rẻ, người ký có thể tự đối chiếu với hợp đồng.
  file: `_acceptance/on-dinh-bai-chap-chon/card-plain.json`
  severity: low
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình (hình dạng 4): kiem-diff coi 'không có dòng diff' là 'không bỏ dòng nào', kể cả khi diff không chạy được, nên xoá hẳn một tệp spec vẫn xanh**
  Người dùng thấy gì: Phép kiểm có thể báo 'không bỏ dòng nào' ngay cả khi cả một tệp bài kiểm đã bị xoá, vì nó không phân biệt 'không có khác biệt' với 'không so sánh được'.
  Căn cứ: Chỉ là bài kiểm nội bộ, kết quả hôm nay đúng và không ảnh hưởng người dùng cuối; rủi ro chỉ có khi sau này ai đó xoá tệp bài kiểm, sửa sau không đắt.
  file: `_acceptance/on-dinh-bai-chap-chon/rang/kiem-diff.mjs`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

(không có)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
