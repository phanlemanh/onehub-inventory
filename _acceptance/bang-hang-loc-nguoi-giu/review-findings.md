# Review findings: bang-hang-loc-nguoi-giu (round 4)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Việc KeeperChanged được dựng ngoài events.ts, chỗ duy nhất quy định một thay đổi ghi những việc nào**
  Người dùng thấy gì: Luật ghi lần nhận hay đổi người giữ vào Lịch sử của căn nằm ở hai chỗ. Người dùng chưa thấy lỗi nào, nhưng sau này sửa một chỗ mà quên chỗ kia thì Lịch sử có thể ghi lệch.
  Căn cứ: Hiện chưa ảnh hưởng người dùng và không mất dữ liệu; chỉ là rủi ro lệch khi sửa về sau, và dọn lại rẻ khi có dịp chạm vào Lịch sử.
  file: `src/modules/listings/keeper.ts`
  severity: low
  Đề xuất: known-limits

- **Mô tả ListingEvent.change trong ontology không nói gì về việc KeeperChanged**
  Người dùng thấy gì: Tài liệu mô tả nghiệp vụ chưa nói rõ lần đổi người giữ ghi những gì. Người dùng không thấy khác biệt; chỉ người làm tiếp có thể hiểu sai.
  Căn cứ: Chỉ là thiếu chữ trong tài liệu, không ảnh hưởng người dùng và không mất dữ liệu; bổ sung sau rất rẻ.
  file: `ontology/entities/ListingEvent.yaml`
  severity: low
  Đề xuất: known-limits

- **The 18d case counter counts skipped browser cases as passed, so a browser eval can go green with none of its cases run**
  Người dùng thấy gì: Bộ đo của hàng nhận và đổi người giữ có thể báo xanh dù các ca trên trình duyệt thực ra bị bỏ qua. Người dùng không thấy ngay, nhưng một lỗi ở màn ấy có thể lọt qua mà không ai biết.
  Căn cứ: Không ảnh hưởng người dùng trực tiếp nhưng làm mất độ tin cậy của phép đo; sửa nhỏ và rẻ nên nên mở việc riêng cho hồ sơ 18d.
  file: `_acceptance/nhan-can-va-doi-nguoi-giu/rang/dem-ca.mjs`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 4 (thông điệp ghim không in ra được): câu báo đỏ mà E1 hứa cho ô «chưa ai giữ» bị một phép so đứng trước chặn mất**
  Người dùng thấy gì: Nếu ô của căn chưa ai giữ bị trống, bài kiểm tra vẫn báo đỏ nhưng bằng thông báo chung chứ không bằng câu đã hứa. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Lỗi vẫn bị bắt, chỉ khác câu chữ báo; chi phí sửa vượt hậu quả nên chấp nhận.
  file: `tests/bang-hang-loc-nguoi-giu.test.ts`
  severity: low
  Đề xuất: wont-fix

⚠ Cụm ngoài vùng phủ: 2/4 lỗi rơi vào file không bộ đo nào phủ (ontology/entities/ListingEvent.yaml, _acceptance/nhan-can-va-doi-nguoi-giu/rang/dem-ca.mjs) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
