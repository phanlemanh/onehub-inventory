## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Round 6 change-size figures in so-do-vong.json count all of main since 04/12, not this row's change**
  Người dùng thấy gì: Người dùng màn Nạp tệp không gặp gì. Chỉ là sổ số đo của vòng nghiệm thu ghi quy mô thay đổi phình to hàng nghìn lần, nên người soát hồ sơ đọc số sai.
  Căn cứ: Chỉ làm sai con số trong hồ sơ nghiệm thu, không ảnh hưởng người dùng hay dữ liệu; cùng loại với han chế đã ghi Ngoài-1, và sửa lại số sau cũng rẻ.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/so-do-vong.json`
  severity: medium
  Đề xuất: known-limits

- **Round 6 thuoc_vat figures count all of main's merged work since 04/12 as this row's change**
  Người dùng thấy gì: Người dùng màn Nạp tệp không gặp gì. Sổ số đo của vòng này khai hàng trăm nghìn dòng thay đổi cho một vòng chỉ sửa hồ sơ, nên số liệu thống kê vòng bị sai.
  Căn cứ: Hậu quả chỉ là thống kê nội bộ sai, không mất hay lộ dữ liệu của người dùng, và có thể chỉnh lại số bất cứ lúc nào.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/so-do-vong.json`
  severity: medium
  Đề xuất: known-limits

- **Round 6 gio_may adds up a week of machine time from other worktrees and charges it to row 11a**
  Người dùng thấy gì: Người dùng màn Nạp tệp không gặp gì. Sổ số đo tính cả giờ máy của các hàng việc khác vào hàng này, nên chi phí của hàng bị khai cao hơn thực tế.
  Căn cứ: Chỉ làm lệch con số chi phí trong báo cáo nội bộ, người dùng không thấy và không mất gì; sửa sau không tốn nhiều.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/so-do-vong.json`
  severity: medium
  Đề xuất: known-limits

- **The stale-evidence line in the card banner leaves out two PRs that changed a measured test file (r6 · tệp đã đổi)**
  Người dùng thấy gì: Dòng cảnh báo bằng chứng đã cũ trên thẻ nghiệm thu thiếu hai thay đổi trong danh sách. Người ký vẫn biết bằng chứng đã cũ; màn Nạp tệp không bị ảnh hưởng.
  Căn cứ: Kết luận «bằng chứng đã cũ» vẫn đúng và người dùng cuối không gặp gì; thiếu hai mục trong danh sách chỉ là sai sót nhỏ, sửa tốn công hơn hậu quả.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/card.html`
  severity: low
  Đề xuất: wont-fix

- **Re-rendered card prints five superseded Gate-1 decisions as approved, next to the decisions that replaced them (r6 · tệp đã đổi)**
  Người dùng thấy gì: Thẻ nghiệm thu in cả quyết định cũ lẫn quyết định thay thế dưới mục «đã duyệt», nên người ký khó biết quyết định nào còn hiệu lực. Người dùng cuối của màn Nạp tệp không gặp gì.
  Căn cứ: Chỉ làm người ký đọc rối chứ không mất hay lộ dữ liệu; quyết định đúng vẫn có trong sổ và đối chiếu lại được.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/card.html`
  severity: medium
  Đề xuất: known-limits

- **Action section asks the owner to choose again for every out-of-contract item, contradicting the banner and the prefilled command (r6 · tệp đã đổi)**
  Người dùng thấy gì: Thẻ vừa nói chủ kho không phải chọn lại bảy mục, vừa yêu cầu chọn lại từng mục, nên người ký có thể phân vân phải làm gì. Màn Nạp tệp không bị ảnh hưởng.
  Căn cứ: Hậu quả nhẹ: người ký chỉ bối rối hoặc ký thừa, các lựa chọn cũ vẫn nằm trong sổ quyết định nên không mất gì.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/card.html`
  severity: medium
  Đề xuất: known-limits

- **Card states contradict each other on whether the veto door is open and whether the card can be signed (r6 · tệp đã đổi)**
  Người dùng thấy gì: Thẻ nói cả «cửa phủ quyết còn mở» lẫn «cửa phủ quyết không mở», và vừa hướng dẫn cách ký vừa nói không có nút ký. Người ký có thể không rõ mình còn quyền gì.
  Căn cứ: Gây hiểu nhầm về trạng thái ký nhưng không ảnh hưởng người dùng cuối hay dữ liệu, và người ký hỏi lại được ngay.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/card.html`
  severity: low
  Đề xuất: known-limits

- **so-do-vong.json carries round 3's measuring-stick figures under the round 4 record (thuoc [0,0], nhat 0 instead of thuoc [10,0], nhat 1) (r5 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng màn Nạp tệp không gặp gì. Chỉ là sổ ghi số đo của vòng nghiệm thu thứ 4 ghi thiếu việc bài kiểm đã được thêm, nên người soát hồ sơ thấy số thấp hơn thực tế.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; chỉ làm số liệu trong hồ sơ nội bộ lệch nhẹ, người soát có thể tự đối chiếu với nhật ký chạy và ghi lại sau.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/so-do-vong.json`
  severity: low
  Đề xuất: known-limits

- **A successful retry also hides the whole-form line about what is missing, not just the mark on the picker (r2 · tệp đã đổi)**
  Người dùng thấy gì: Khi danh sách đầu chủ hỏng và vẫn còn ô chặn việc áp, người dùng bấm Áp sẽ thấy lời giải thích. Bấm Thử lại thành công thì lời giải thích ấy biến mất dù Áp vẫn bị chặn vì lý do đó; họ phải bấm Áp lần nữa để thấy lại.
  Căn cứ: Hậu quả nhẹ: không mất dữ liệu, chỉ mất tạm một dòng giải thích và bấm Áp lần nữa là hiện lại.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: low
  Đề xuất: known-limits

- **A successful retry also clears the 'cells still block' alert that the same Áp press raised (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng bấm Áp khi còn ô chặn và danh sách đầu chủ đang hỏng sẽ thấy cảnh báo ô chặn. Sau khi bấm Thử lại thành công, cảnh báo biến mất mà Áp vẫn không chạy, nên họ không còn thấy vì sao Áp không làm gì cho đến khi bấm lại.
  Căn cứ: Hậu quả vừa phải nhưng tự gỡ được ngay: không mất dữ liệu, bấm Áp lần nữa là cảnh báo hiện lại, và ca này cần cả hai lỗi cùng lúc nên hiếm gặp.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hinh dang 4 (assertion am-tinh-mot-minh): ky vong "o chon khong bi danh dau sai" sau Thu lai khong co doi chung duong o bat ky dau (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp lỗi nào ở đây. Rủi ro duy nhất là sau này ai đó đổi cách đánh dấu ô chọn thì bài kiểm vẫn xanh dù ô chọn có thể bị đánh dấu sai khi mở ra sau Thử lại.
  Căn cứ: Không ảnh hưởng người dùng hiện tại, chỉ làm lưới an toàn của một chi tiết nhỏ lỏng hơn; phần chính của lời hứa đã có bài kiểm đối chứng ở chỗ khác.
  file: `tests/e2e-db/nhap-excel.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **E2 relies on a before-the-fix log that was never committed (evidence/e2e-do-truoc-khi-sua.txt) (r1)**
  Người dùng thấy gì: Người dùng không gặp gì. Chỉ là hồ sơ nghiệm thu nhắc tới một bản ghi cho thấy ca kiểm trên trình duyệt từng đỏ trước khi sửa, mà bản ghi ấy không có trong kho nên người soát không tự kiểm lại được.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; chỉ làm hồ sơ kém chặt, sửa được sau với giá rẻ bằng cách bổ sung bản ghi hoặc bỏ lời nhắc.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **After a retry that works, the picker opens in red with the 'Chưa chọn đầu chủ' line left over from the Áp press made during the failure (r1 · tệp đã đổi)**
  Người dùng thấy gì: Nếu người dùng bấm Áp lúc danh sách đang lỗi rồi bấm Thử lại thành công, ô chọn Đầu chủ hiện ra màu đỏ kèm câu «Chưa chọn Đầu chủ» dù họ chưa kịp chọn gì. Họ vẫn chọn được bình thường và nhập được.
  Căn cứ: Hậu quả nhẹ: chỉ là một câu nhắc đỏ dư, không mất hay ghi nhầm dữ liệu, người dùng chọn một Đầu chủ là hết, và việc sửa nhỏ nên có thể làm ở một việc riêng.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: medium
  Đề xuất: known-limits

- **E2 says its red-before log is at evidence/e2e-do-truoc-khi-sua.txt, but that file is not in the record (r1)**
  Người dùng thấy gì: Người dùng không gặp gì. Hồ sơ nghiệm thu trỏ tới một bản ghi không có trong kho, nên người soát không tìm thấy bằng chứng cho ca kiểm trên trình duyệt trước khi sửa.
  Căn cứ: Không đụng tới người dùng hay dữ liệu, chỉ làm hồ sơ thiếu một bản ghi; bổ sung hoặc bỏ lời nhắc sau là việc rẻ.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **The card lists superseded ledger rows as approved at Gate 1 and no longer shows the superseded notice (r6 · tệp đã đổi)**
  Người dùng thấy gì: Người ký đọc thẻ nghiệm thu có thể nhầm một quyết định đã bị thay thế là còn hiệu lực. Màn Nạp tệp của người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ làm người ký khó đọc hồ sơ, không mất hay lộ dữ liệu của ai, và chỉ cần dựng lại thẻ là hết.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/card.html`
  severity: medium
  Đề xuất: known-limits

- **The card contradicts itself on whether it is waiting for a signature and whether the veto door is open (r6 · tệp đã đổi)**
  Người dùng thấy gì: Thẻ nghiệm thu vừa nói còn chờ chữ ký vừa nói không có cách ký, nên người ký có thể không biết mình phải làm gì. Người dùng màn Nạp tệp không gặp gì.
  Căn cứ: Chỉ gây bối rối cho người ký, không ảnh hưởng người dùng cuối, và dựng lại thẻ là sửa được.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/card.html`
  severity: medium
  Đề xuất: known-limits

- **«VIỆC CỦA ANH» asks the owner to choose all seven Ngoài items again, which contradicts the banner (r6 · tệp đã đổi)**
  Người dùng thấy gì: Thẻ bảo chủ kho chọn lại bảy mục đã chọn rồi, trong khi phần đầu thẻ nói không cần chọn lại. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ tốn thêm công người ký nếu họ làm theo, không mất dữ liệu, và quyết định cũ vẫn nằm trong sổ.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/card.html`
  severity: medium
  Đề xuất: known-limits

- **Ngoài-N labels point to different items in different parts of the card, and «Treo: phê hết» approves conflicting choices (r6 · tệp đã đổi)**
  Người dùng thấy gì: Cùng một nhãn Ngoài-n trỏ tới hai việc khác nhau trên thẻ, nên bấm phê hết có thể ghi nhận hai quyết định trái nhau. Màn Nạp tệp của người dùng không đổi.
  Căn cứ: Làm sổ quyết định mơ hồ và có thể gây hiểu nhầm về sau, nhưng không đụng dữ liệu người dùng và sửa được bằng một ghi chú đính chính.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/card.html`
  severity: medium
  Đề xuất: known-limits

- **The card still says it is waiting for a signature after this branch records the signature (r6 · tệp đã đổi)**
  Người dùng thấy gì: Thẻ nghiệm thu còn ghi chờ chữ ký dù chữ ký đã được ghi ở hồ sơ khác. Người dùng cuối không thấy gì.
  Căn cứ: Rất nhẹ: hồ sơ chính đã đúng, thẻ chỉ là bản xem lại và sẽ được dựng lại ở lượt chấm kế.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/card.html`
  severity: low
  Đề xuất: wont-fix

- **Card lists opposite decisions for the same Ngoài-3 and Ngoài-4 as pending, and the prefilled «Treo: phê hết» approves both (r6 · tệp đã đổi)**
  Người dùng thấy gì: Sổ quyết định có thể ghi cả hai hướng xử lý cho cùng một mục ngoài hợp đồng, và lệnh đảo có thể tác động nhầm mục. Người dùng màn Nạp tệp không gặp gì.
  Căn cứ: Hậu quả nằm ở hồ sơ nội bộ, không mất dữ liệu người dùng, nhưng có thể làm người soát sau này hiểu sai nên nên ghi lại.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/card.html`
  severity: medium
  Đề xuất: known-limits

- **«Máy đã lo» block says the evidence is complete with no errors, while the banner of the same card says it is stale (r6 · tệp đã đổi)**
  Người dùng thấy gì: Một dòng tóm tắt trên thẻ nói bằng chứng đầy đủ trong khi phần đầu thẻ cảnh báo bằng chứng đã cũ. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Nhẹ: cảnh báo đúng vẫn nằm ngay đầu thẻ và lượt chấm mới sẽ làm bằng chứng tươi lại.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/card.html`
  severity: low
  Đề xuất: wont-fix

- **so-do-vong.json carries round 3's measuring-stick figures under the round 4 record (thuoc [0,0], nhat 0 instead of thuoc [10,0], nhat 1) (r5 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng màn Nạp tệp không gặp gì. Chỉ là sổ ghi số đo của vòng nghiệm thu thứ 4 ghi thiếu việc bài kiểm đã được thêm, nên người soát hồ sơ thấy số thấp hơn thực tế.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; chỉ làm số liệu trong hồ sơ nội bộ lệch nhẹ, người soát có thể tự đối chiếu với nhật ký chạy và ghi lại sau.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/so-do-vong.json`
  severity: low
  Đề xuất: known-limits

- **A successful retry also hides the whole-form line about what is missing, not just the mark on the picker (r2 · tệp đã đổi)**
  Người dùng thấy gì: Khi danh sách đầu chủ hỏng và vẫn còn ô chặn việc áp, người dùng bấm Áp sẽ thấy lời giải thích. Bấm Thử lại thành công thì lời giải thích ấy biến mất dù Áp vẫn bị chặn vì lý do đó; họ phải bấm Áp lần nữa để thấy lại.
  Căn cứ: Hậu quả nhẹ: không mất dữ liệu, chỉ mất tạm một dòng giải thích và bấm Áp lần nữa là hiện lại.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: low
  Đề xuất: known-limits

- **A successful retry also clears the 'cells still block' alert that the same Áp press raised (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng bấm Áp khi còn ô chặn và danh sách đầu chủ đang hỏng sẽ thấy cảnh báo ô chặn. Sau khi bấm Thử lại thành công, cảnh báo biến mất mà Áp vẫn không chạy, nên họ không còn thấy vì sao Áp không làm gì cho đến khi bấm lại.
  Căn cứ: Hậu quả vừa phải nhưng tự gỡ được ngay: không mất dữ liệu, bấm Áp lần nữa là cảnh báo hiện lại, và ca này cần cả hai lỗi cùng lúc nên hiếm gặp.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hinh dang 4 (assertion am-tinh-mot-minh): ky vong "o chon khong bi danh dau sai" sau Thu lai khong co doi chung duong o bat ky dau (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp lỗi nào ở đây. Rủi ro duy nhất là sau này ai đó đổi cách đánh dấu ô chọn thì bài kiểm vẫn xanh dù ô chọn có thể bị đánh dấu sai khi mở ra sau Thử lại.
  Căn cứ: Không ảnh hưởng người dùng hiện tại, chỉ làm lưới an toàn của một chi tiết nhỏ lỏng hơn; phần chính của lời hứa đã có bài kiểm đối chứng ở chỗ khác.
  file: `tests/e2e-db/nhap-excel.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **E2 relies on a before-the-fix log that was never committed (evidence/e2e-do-truoc-khi-sua.txt) (r1)**
  Người dùng thấy gì: Người dùng không gặp gì. Chỉ là hồ sơ nghiệm thu nhắc tới một bản ghi cho thấy ca kiểm trên trình duyệt từng đỏ trước khi sửa, mà bản ghi ấy không có trong kho nên người soát không tự kiểm lại được.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; chỉ làm hồ sơ kém chặt, sửa được sau với giá rẻ bằng cách bổ sung bản ghi hoặc bỏ lời nhắc.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **After a retry that works, the picker opens in red with the 'Chưa chọn đầu chủ' line left over from the Áp press made during the failure (r1 · tệp đã đổi)**
  Người dùng thấy gì: Nếu người dùng bấm Áp lúc danh sách đang lỗi rồi bấm Thử lại thành công, ô chọn Đầu chủ hiện ra màu đỏ kèm câu «Chưa chọn Đầu chủ» dù họ chưa kịp chọn gì. Họ vẫn chọn được bình thường và nhập được.
  Căn cứ: Hậu quả nhẹ: chỉ là một câu nhắc đỏ dư, không mất hay ghi nhầm dữ liệu, người dùng chọn một Đầu chủ là hết, và việc sửa nhỏ nên có thể làm ở một việc riêng.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: medium
  Đề xuất: known-limits

- **E2 says its red-before log is at evidence/e2e-do-truoc-khi-sua.txt, but that file is not in the record (r1)**
  Người dùng thấy gì: Người dùng không gặp gì. Hồ sơ nghiệm thu trỏ tới một bản ghi không có trong kho, nên người soát không tìm thấy bằng chứng cho ca kiểm trên trình duyệt trước khi sửa.
  Căn cứ: Không đụng tới người dùng hay dữ liệu, chỉ làm hồ sơ thiếu một bản ghi; bổ sung hoặc bỏ lời nhắc sau là việc rẻ.
  file: `_acceptance/nhap-tep-khi-may-chu-loi/evals.yaml`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

⚠ Cụm ngoài vùng phủ: 3/3 lỗi rơi vào file không bộ đo nào phủ (_acceptance/nhap-tep-khi-may-chu-loi/so-do-vong.json) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
