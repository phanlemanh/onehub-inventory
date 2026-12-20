# Review findings: nhan-can-va-doi-nguoi-giu (round 3)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **KeeperChanged event is built outside events.ts, against the ontology rule one-rule-for-events**
  Người dùng thấy gì: Lịch sử căn vẫn hiện đúng việc «Nhận căn» và «Đổi người giữ». Chỉ là luật ghi việc nằm ở hai chỗ nên sau này dễ sửa lệch nhau, người dùng chưa thấy gì sai.
  Căn cứ: Không ảnh hưởng người dùng hôm nay và không mất dữ liệu; chỉ là nợ gọn gàng về sau, sửa lúc nào cũng rẻ.
  file: `src/modules/listings/keeper.ts`
  severity: medium
  Đề xuất: known-limits

- **Change-keeper box gets its candidate list through the importListings door, not changeListAgent**
  Người dùng thấy gì: Hộp đổi người giữ lấy danh sách Đầu chủ qua quyền nạp tệp. Nếu sau này quyền nạp tệp của Trưởng nhóm bị thu hẹp, hộp sẽ chỉ hiện ít người mà không báo lý do.
  Căn cứ: Hôm nay hai quyền trùng nhau nên chưa ai gặp lỗi; chỉ nổ khi đổi bảng quyền, và lúc đó tải lại hay sửa quyền là gỡ được.
  file: `src/modules/listings/ui/record-parts/keeper-change.tsx`
  severity: medium
  Đề xuất: known-limits

- **The word of label KeepingNow is hard-coded in a sentence instead of label()**
  Người dùng thấy gì: Một câu báo lỗi viết cứng chữ «đang giữ», nên nếu sàn đổi tên nhãn thì câu này vẫn dùng chữ cũ.
  Căn cứ: Chỉ lệch chữ trong một câu báo lỗi hiếm gặp, không mất dữ liệu và không cản việc nào.
  file: `src/modules/listings/ui/record-parts/keeper-copy.ts`
  severity: low
  Đề xuất: wont-fix

- **CallFooter's doc comment now sits above the new unkeptFoot**
  Người dùng thấy gì: Người dùng không thấy khác gì; chỉ là một dòng chú thích trong mã đặt nhầm chỗ.
  Căn cứ: Hoàn toàn không ảnh hưởng người dùng, sửa hay không cũng không đổi sản phẩm.
  file: `src/modules/listings/ui/listing-record.tsx`
  severity: low
  Đề xuất: wont-fix

- **E11 có bộ lọc --grep hai tên nhưng không qua lớp chặn đếm ca theo tên (pwdem), nên một ca bị đổi tên vẫn có thể chấm xanh**
  Người dùng thấy gì: Nếu có người đổi tên một ca kiểm giao diện sáng/tối, phép đo có thể vẫn báo xanh dù không còn kiểm phần trợ năng nữa. Hiện chưa xảy ra.
  Căn cứ: Là lỗ hổng tiềm ẩn của công cụ kiểm, người dùng không gặp trực tiếp; bắt được khi xem lại và sửa rẻ.
  file: `_acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **Các bước vitest -t của cot-trai-mot-kieu và ngan-goi-hoi-truoc-khi-bo không có lớp chặn khi không ca nào khớp: vitest thoát 0**
  Người dùng thấy gì: Phép kiểm của hai tính năng khác có thể báo xanh mà không đo gì nếu tên ca bị đổi. Không ảnh hưởng việc nhận căn hay đổi người giữ.
  Căn cứ: Thuộc tính năng khác và chưa gây đỏ giả nào; nên ghi lại để xử lý ở hàng của chúng.
  file: `_acceptance/cot-trai-mot-kieu/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình (hình 4): bộ đếm ca trình duyệt dem-ca --pw tính ca bị skip là ca 'đạt'**
  Người dùng thấy gì: Nếu các ca kiểm ma trận người × căn bị bỏ qua nhầm, phép đo vẫn báo xanh nên có thể che một lỗi quyền thật. Hiện chưa có bằng chứng ca nào bị bỏ qua.
  Căn cứ: Chỉ làm mù phép đo chứ không làm hỏng sản phẩm; nhưng nếu xảy ra thì lỗi quyền có thể lọt, nên cần ghi rõ và sớm siết lại.
  file: `_acceptance/nhan-can-va-doi-nguoi-giu/rang/dem-ca.mjs`
  severity: medium
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 3/7 lỗi rơi vào file không bộ đo nào phủ (_acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh, _acceptance/cot-trai-mot-kieu/rang/chay.sh, _acceptance/nhan-can-va-doi-nguoi-giu/rang/dem-ca.mjs) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
