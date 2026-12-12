---
schema_version: 1
feature: Màn Nạp tệp — báo rõ và thử lại được khi máy chủ lỗi hay mất mạng lúc tải danh sách Đầu chủ
slug: nhap-tep-khi-may-chu-loi
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: []
status: signed-off
design_doc: docs/superpowers/specs/2026-12-04-nhap-tep-khi-may-chu-loi-design.md
approved_by: Manh Phan
approved_at: 2026-12-04
---

# Acceptance Contract: nhap-tep-khi-may-chu-loi

## Context

Hàng lộ trình 11a. Trưởng nhóm nạp tệp cho một Đầu chủ của sàn nên màn Nạp tệp tải danh sách Đầu chủ khi mở. Máy chủ
lỗi thì màn lấy thân lỗi làm danh sách và sập ở bước Xem trước; mất mạng thì ô chọn trống mà không nói gì. Mục Ngoài-16
của hàng 3h, chủ kho chọn «mở hợp đồng mới» ngày 29/11/2026; Cổng Đáng chọn «làm» ngày 04/12/2026.

Source input: `_acceptance/nhap-tep-khi-may-chu-loi/opportunity.md` (hàng 11a của `docs/plan/lo-trinh.json`).

## Criteria

- AC-1: Given Trưởng nhóm mở Nạp tệp và lời tải danh sách Đầu chủ trả lỗi máy chủ (mã khác 200, hoặc 200 mà thân không phải danh sách), When người đi tới bước Xem trước, Then màn không sập; chỗ của ô chọn Đầu chủ hiện câu «Chưa tải được danh sách đầu chủ — lỗi máy chủ…» (role=alert) kèm nút «Thử lại», không ô chọn rỗng hay mục lạ nào.
- AC-2: Given Trưởng nhóm mở Nạp tệp và lời tải danh sách Đầu chủ không tới được máy chủ (mất mạng), When người đi tới bước Xem trước, Then chỗ của ô chọn hiện câu «Chưa tải được danh sách đầu chủ — mất kết nối mạng…» kèm «Thử lại», không hiện danh sách trống.
- AC-3: Given danh sách Đầu chủ đang hỏng ở bước Xem trước (AC-1 hoặc AC-2) và người đã bỏ một dòng trước đó, When người bấm «Thử lại» và lần tải này thành công, Then ô chọn Đầu chủ hiện tại chỗ với các Đầu chủ của sàn; vẫn ở bước Xem trước với đúng số dấu như trước và dòng đã bỏ vẫn bỏ; người chọn một Đầu chủ, bấm «Áp» thì lần nhập ghi căn cho đúng Đầu chủ ấy và không ghi dòng đã bỏ. (cross-layer)
- AC-4: Given danh sách Đầu chủ đang hỏng, When người bấm «Thử lại» và lần tải lại hỏng tiếp, Then câu lỗi nói đúng lý do của lần mới (lỗi máy chủ hay mất mạng) và «Thử lại» vẫn bấm được; trong lúc đang tải lại, câu lỗi cũ vẫn hiện, «Thử lại» tạm không bấm được, không hiện ô chọn rỗng, và bấm thêm không gửi lời gọi thứ hai.
- AC-5: Given danh sách Đầu chủ đang hỏng, When người bấm «Áp», Then không ghi gì lên máy chủ và con trỏ tới nút «Thử lại»; không hiện thêm câu «Chưa chọn Đầu chủ». (cross-layer)
- AC-6: Given Đầu chủ tự nạp tệp cho mình, When người mở Nạp tệp và đi hết các bước, Then màn không tải danh sách Đầu chủ và không có ô chọn hay câu lỗi danh sách — như hôm nay.

## Vai × Màn

Hợp đồng không khai màn sản phẩm: vòng chỉ thêm hai trạng thái lỗi trong thân bước Xem trước của màn Nạp tệp
(`nhap-tep`), không đổi họ, hướng, bố cục hay đường dẫn của màn. Vòng không đổi vai nào vào màn nào.

## Coverage

Bỏ quét không gian tiêu chí bằng công cụ: lỗi một lời gọi, các trục kể đủ từ mã — dòng `descope` «bỏ coverage-scan»
trong `decisions.jsonl`. Trục kiểm: vai {Trưởng nhóm · Đầu chủ (AC-6)} × kết quả lời tải đầu {lỗi máy chủ có mã ·
200 thân không phải danh sách · mất mạng} (AC-1, AC-2) × lần Thử lại {thành công (AC-3) · hỏng tiếp (AC-4)} × bấm «Áp»
khi còn hỏng (AC-5). Khổ {1024 · 1440} × {sáng · tối} cho hai trạng thái mới ở trình duyệt; 360 và 414 không có vì màn
chỉ nói «dùng trên máy tính» dưới 768 px. Ca «200 thân không phải danh sách» và «hỏng tiếp khi thử lại» chỉ đo ở lớp mã
(E1) — dòng `descope` trong sổ.

## Đường đo

- Ngưỡng SỐNG của ô cơ hội (báo lỗi tại bước kèm Thử lại, không sập; mất mạng báo cần mạng; thử lại thành công đi tiếp
  không mất các bước): số từ E1 (8 ca jsdom) và E2 (Trưởng nhóm thật trên Postgres của dãy, 1024 và 1440) — đạt khi cả
  hai xanh; bảo đảm bởi AC-1, AC-2, AC-3, AC-4. Không có đo trên người dùng thật: lỗi máy chủ không gây ra được theo ý
  ở bản chạy thật.

## Out of scope

- Sàn chưa có Đầu chủ nào (danh sách tải được mà rỗng): ô chọn trống như hôm nay; câu riêng cho ca ấy là việc khác.
- Lỗi đọc tệp ở trình duyệt khi tệp quá nhiều dòng — hàng 11b.
- Chữ «Choose File» của trình duyệt — hàng VP13.
- Chỗ đặt màn Nạp tệp, đường dẫn, bố cục bước và bản điện thoại — phiên VP10-4.
- Cửa máy chủ `GET /api/v1/imports/list-agents`: không đổi.

## Notes

- Tự động thử lại hay đợi có mạng rồi tải lại: không làm; người bấm «Thử lại».
- Ngoài-1 (máy định tuyến 2026-12-04, đề xuất S4 known-limits): Khi danh sách đầu chủ hỏng và vẫn còn ô chặn việc áp, người dùng bấm Áp sẽ thấy lời giải thích. Bấm Thử lại thành công thì lời giải thích ấy biến mất dù Áp vẫn bị chặn vì lý do đó; họ phải bấm Áp lần nữa để thấy lại. — `src/modules/imports/ui/import-wizard.tsx`
- Ngoài-2 (máy định tuyến 2026-12-04, đề xuất S4 known-limits): Người dùng bấm Áp khi còn ô chặn và danh sách đầu chủ đang hỏng sẽ thấy cảnh báo ô chặn. Sau khi bấm Thử lại thành công, cảnh báo biến mất mà Áp vẫn không chạy, nên họ không còn thấy vì sao Áp không làm gì cho đến khi bấm lại. — `src/modules/imports/ui/import-wizard.tsx`
- Ngoài-4 (máy định tuyến 2026-12-04, đề xuất S4 known-limits): Người dùng không gặp gì. Chỉ là hồ sơ nghiệm thu nhắc tới một bản ghi cho thấy ca kiểm trên trình duyệt từng đỏ trước khi sửa, mà bản ghi ấy không có trong kho nên người soát không tự kiểm lại được. — `_acceptance/nhap-tep-khi-may-chu-loi/evals.yaml`
- Ngoài-5 (máy định tuyến 2026-12-04, đề xuất S4 known-limits): Nếu người dùng bấm Áp lúc danh sách đang lỗi rồi bấm Thử lại thành công, ô chọn Đầu chủ hiện ra màu đỏ kèm câu «Chưa chọn Đầu chủ» dù họ chưa kịp chọn gì. Họ vẫn chọn được bình thường và nhập được. — `src/modules/imports/ui/import-wizard.tsx`
- Ngoài-6 (máy định tuyến 2026-12-04, đề xuất S4 known-limits): Người dùng không gặp gì. Hồ sơ nghiệm thu trỏ tới một bản ghi không có trong kho, nên người soát không tìm thấy bằng chứng cho ca kiểm trên trình duyệt trước khi sửa. — `_acceptance/nhap-tep-khi-may-chu-loi/evals.yaml`
- Ngoài-1 (máy định tuyến 2026-12-04, đề xuất S4 known-limits): Người dùng màn Nạp tệp không gặp gì. Chỉ là sổ ghi số đo của vòng nghiệm thu thứ 4 ghi thiếu việc bài kiểm đã được thêm, nên người soát hồ sơ thấy số thấp hơn thực tế. — `_acceptance/nhap-tep-khi-may-chu-loi/so-do-vong.json`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-04:
  - Ngoài-1: Sổ số đo của lượt chấm 4 ghi thiếu việc tệp tiêu chí đã đổi; bản ghi sau lượt 5 đã mang số đúng (commit 43c50e67).
  - Ngoài-2: Bấm «Áp» lúc danh sách Đầu chủ hỏng mà còn ô chặn, rồi «Thử lại» thành công, thì dòng giải thích việc còn thiếu biến mất tới lần bấm «Áp» kế.
  - Ngoài-3: Cùng ca ấy, câu «còn ô chặn» biến mất dù «Áp» vẫn bị chặn; bấm «Áp» lần nữa là câu hiện lại. Bản sửa có sẵn ở nhánh `claude/nhap-tep-11a-ngoai-2`.
  - Ngoài-5: Hồ sơ nhắc một nhật ký «đỏ trước khi sửa» của ca trình duyệt mà nhật ký ấy không có trong kho.
  - Ngoài-6: Ô chọn Đầu chủ hiện đỏ sau «Thử lại» — đã sửa từ lượt chấm 1 (commit d84d5bed); ảnh bằng chứng thu-lai-xong không còn đỏ.
  - Ngoài-7: Như Ngoài-5: lời trỏ tới nhật ký «đỏ trước khi sửa» của ca trình duyệt không có tệp đi kèm.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-12:
  - Ngoài-1: Sổ số đo của lượt chấm 6 tính cả việc của các hàng khác đã vào nhánh chính từ 04/12, nên quy mô thay đổi của hàng phình to hàng nghìn lần.
  - Ngoài-2: Cùng sổ ấy khai hàng trăm nghìn dòng thay đổi và 173 lần sửa bài kiểm cho một lượt chỉ sửa hồ sơ.
  - Ngoài-3: Sổ ấy cộng giờ máy cả tuần của các hàng việc khác vào hàng 11a, nên chi phí của hàng bị khai cao hơn thực tế.
  - Ngoài-5: Thẻ nghiệm thu in cả quyết định cũ lẫn quyết định đã thay nó dưới mục «đã duyệt»; quyết định còn hiệu lực vẫn đọc được trong sổ quyết định.
  - Ngoài-6: Thẻ lượt 6 vừa nói không cần chọn lại các mục ngoài hợp đồng, vừa bảo chọn lại từng mục.
  - Ngoài-7: Thẻ lượt 6 nói cả «cửa phủ quyết còn mở» lẫn «không mở», và vừa hướng dẫn cách ký vừa nói không có nút ký.
  - Ngoài-15: Thẻ liệt các dòng sổ đã bị thay là «đã duyệt ở Cổng Phạm vi» và không còn báo chúng đã bị thay.
  - Ngoài-16: Thẻ lượt 6 vừa nói còn chờ chữ ký vừa nói không có cách ký.
  - Ngoài-17: Khối «VIỆC CỦA ANH» của thẻ lượt 6 bảo chọn lại bảy mục đã chọn, trái với phần đầu thẻ.
  - Ngoài-18: Cùng một nhãn Ngoài-n trỏ tới hai mục khác nhau ở các phần khác nhau của thẻ, nên «Treo: phê hết» có thể phê hai lựa chọn trái nhau.
  - Ngoài-20: Thẻ liệt hai hướng xử lý trái nhau cho cùng Ngoài-3 và Ngoài-4 như đang chờ, và «Treo: phê hết» điền sẵn phê cả hai.
