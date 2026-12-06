---
schema_version: 1
feature: Đầu chủ bấm một lần lên ô là chọn ô, mở hồ sơ căn bằng mã căn là liên kết thật hay nút ở ô số thứ tự, và khi ngăn đang mở thì ngăn đi theo dòng được chọn — dòng đang mở được tô, ô chọn đi theo, ngăn mở và đổi căn có chuyển động ngắn; Quản trị sàn sửa Tuỳ chỉnh ngay trong ô, vai Thành viên hiện trung tính, chữ gợi ý của bút chì hiện khi rê — lát 2 của «Chuẩn hoá hệ design»
slug: chuan-hoa-he-design-2
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui]
screens: [inventory, company-layer, members]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-05
design_doc: _acceptance/chuan-hoa-he-design-2/design.md
---

# Acceptance Contract: chuan-hoa-he-design-2

## Context

Hàng lộ trình VP11-2. Chủ kho duyệt «Duyệt cả ba lối A» ngày 27/11 (bấm ô và dòng); lát 1 `chuan-hoa-he-design` đã gộp
phần Enter sửa, phím cách mở, bút chì, bấm ra ngoài là lưu, và giao lát này năm điều: mã căn là liên kết thật, nút mở ở
ô số thứ tự, ngăn đi theo dòng đang chọn, Tuỳ chỉnh sửa trong ô, vai Thành viên trung tính. Ngày 04/12 chủ kho chọn trên
ảnh màn thật «Chọn ô (lối A)» và chuyển động lối A (trang «Bảng hàng mở căn»), rồi «Duyệt cả theo khuyên»; audit lượt hai
04/12 thêm chữ gợi ý của bút chì không bao giờ hiện («Ghi vào hai hàng»). Người dùng: Đầu chủ trên máy tính, Quản trị sàn ở
Tuỳ chỉnh của sàn và Thành viên. Dựng sau VP10-4 (#181) đã gộp.

Source input: hàng VP11-2 của `docs/plan/lo-trinh.json` · `_acceptance/chuan-hoa-he-design/design.md` mục «Cắt lát» ·
`opportunity.md` · `design.md` của hồ sơ này.

## Criteria

- **AC-1** — Given Bảng hàng ở 1024 hay 1440 có ngăn đóng hoặc đang mở ở một căn, When Đầu chủ bấm một lần lên một ô
  không phải chữ mã căn và không phải nút mở (ô Toà, Giá chào, ô khoá) của chính dòng đang mở hay khi ngăn đóng, Then ô
  ấy là ô đang chọn và không ngăn nào mở hay đổi căn.
- **AC-2** — Given Bảng hàng có lọc và nơi chốn đang chọn, When Đầu chủ bấm thường lên chữ mã căn, Then ngăn mở đúng
  căn ấy tại chỗ; When ⌘/Ctrl-bấm hay bấm giữa, Then một thẻ mới mở địa chỉ của trang cộng `record=<căn ấy>`
  còn thẻ cũ không đổi; chữ mã căn là một liên kết có địa chỉ ấy, không là chỗ dừng Tab, và mũi tên trên nó vẫn đi ô;
  thẻ điện thoại cũng mang địa chỉ ấy. «Lọc» ở đây là những gì hôm nay đã nằm trong địa chỉ của Bảng hàng: lối tắt trạng
  thái, góc nhìn đã lưu, nơi chốn và từ tìm ở thanh trên; lọc gõ trong ô lọc của cột chưa vào địa chỉ và không thuộc AC
  này (OOS-3). Đường dẫn gửi cho người khác vẫn là «Chép đường dẫn» (chỉ mang căn), không đổi.
- **AC-3** — Given Bảng hàng ở 1024 hay 1440, When Đầu chủ rê lên một dòng, Then ô số thứ tự của dòng ấy hiện một nút mở
  cao ít nhất 24 px, có tên đọc và chữ gợi ý theo câu trả lời Hỏi-2, còn dòng khác vẫn hiện số; When bấm nút, Then ngăn mở
  đúng căn của dòng; trên máy không rê được, nút hiện ở dòng đang chọn.
- **AC-4** — Given ngăn hồ sơ đang mở ở căn X (nổi, hoặc ghim từ 1440), When Đầu chủ chọn một ô của dòng căn Y bằng bấm,
  bằng mũi tên hay Tab, Then ngăn chuyển sang Y và địa chỉ mang `record=Y` theo câu trả lời Hỏi-1; When chọn ô của dòng
  nhóm hay một ô khác trên dòng X, Then ngăn ở lại X; When chọn liên tiếp nhanh, Then thân ngăn chỉ hiện căn của dòng
  cuối; When bấm Lùi sau khi ngăn đã đi theo, Then hệ quả theo câu trả lời Hỏi-1.
- **AC-5** — Given ngăn đang mở ở căn X có chữ đang gõ dở (sửa hồ sơ hay bản nháp), When Đầu chủ chọn ô của dòng Y bằng
  chuột hay bằng phím, Then hộp «Bỏ thay đổi?» hiện; «Ở lại» giữ ngăn và chữ gõ ở X; «Bỏ thay đổi» đưa ngăn sang Y.
- **AC-6** — Given ngăn đang mở, Then dòng của căn đang mở mang nền tô và vạch mép trái, đúng một dòng như vậy; When bấm
  «Sau» hay «Trước», Then dòng tô và ô đang chọn sang dòng mới (cùng cột), và dòng ấy nằm trong vùng nhìn của lưới kể cả
  khi trước đó ở ngoài; When đóng ngăn, Then không dòng nào tô.
- **AC-7** (judgment) — Given ngăn hồ sơ, When mở, Then ngăn mờ dần và trượt 8 px từ phải trong 200 ms theo đường cong
  `cubic-bezier(0.22,1,0.36,1)`; When đóng, Then mờ đi trong 150 ms; When đổi căn, Then khung ngăn đứng yên, thân hiện dần
  trong 150 ms dịch 8 px theo hướng đi; Given người tắt chuyển động, Then không có phần trượt (chỉ mờ hoặc đổi ngay);
  Given điện thoại 360, Then hồ sơ toàn màn chỉ mờ, không trượt; chuỗi 2–3 khung trên bản dựng cho thấy điều ấy.
- **AC-8** (cross-layer) — Given Quản trị sàn ở Tuỳ chỉnh của sàn từ 768 px, When chọn ô chữ của Nhãn riêng, tên Trường
  riêng, giá trị của Cách viết khác hay tên Mẫu nhập rồi Enter, sửa và Enter (hoặc bấm ra ngoài), Then giá trị mới được ghi
  qua cửa ghi của Tuỳ chỉnh và còn sau khi tải lại; Esc huỷ không ghi; máy chủ từ chối thì khung ở lại với câu lỗi dưới ô;
  vai không có quyền sửa Tuỳ chỉnh không thấy bút chì và ô không mở sửa; danh sách lựa chọn vẫn sửa qua «…» → «Sửa».
- **AC-9** — Given màn Thành viên ở sáng và tối, Then mọi nhãn vai cùng một kiểu trung tính, không mang màu chính hay màu
  của một trong sáu trạng thái căn.
- **AC-10** — Given ô sửa được ở Bảng hàng (và ở Tuỳ chỉnh), When rê chuột lên ô và đứng yên, Then chữ «Bấm Enter để đổi ô
  này» hiện thấy được cạnh bút chì; ô khoá, ô của vai không có quyền: không bút chì, không chữ gợi ý.

## Coverage

Quét không gian (Zwicky) trên sáu trục, Core là các AC, ô Later/Never ở Out of scope:

- Cách vào hồ sơ: bấm chữ mã căn (AC-2) · ⌘/Ctrl/giữa (AC-2) · nút ô số thứ tự (AC-3) · phím cách, Enter (lát 1, giữ —
  bộ bài lát 1 chạy trong suite) · chạm thẻ điện thoại (AC-2 phần địa chỉ; hành vi chạm giữ của hàng 2b).
- Cú bấm không mở: ô thường, ô khoá, ô cùng dòng đang mở (AC-1) · dòng nhóm (AC-4).
- Trạng thái ngăn: đóng (AC-1) · nổi, ghim (AC-4) · chữ gõ dở, bản nháp (AC-5) · toàn màn điện thoại (AC-7).
- Đi lại: chọn ô dòng khác bằng chuột, phím (AC-4) · «Sau», «Trước» (AC-6) · dòng ngoài vùng nhìn (AC-6).
- Chuyển động: bật, tắt · máy tính, điện thoại (AC-7).
- Màn và vai: Bảng hàng (AC-1…7, AC-10) · Tuỳ chỉnh có quyền, không quyền, lỗi máy chủ (AC-8, AC-10) · Thành viên sáng,
  tối (AC-9).
- Khổ: 1024 và 1440 cho lưới; 360 cho điện thoại; ghim từ 1440.

## Đường đo

Ngưỡng sống của `opportunity.md` nối sang tiêu chí và bài đo — mỗi điều một bài đỏ khi phá:

- Bấm một lần lên ô chỉ chọn ô — số từ E1, E14 · AC-1 bảo đảm
- Mã căn mở đúng căn như một liên kết — số từ E2 · AC-2 bảo đảm
- Nút mở hiện ở ô số thứ tự khi rê — số từ E3, E4 · AC-3 bảo đảm
- Ngăn đi theo dòng đang chọn; bấm ô dòng khác thì ngăn sang căn ấy — số từ E5, E6 · AC-4, AC-5 bảo đảm
- Dòng đang mở được tô, ô chọn đi theo «Sau», «Trước» — số từ E7 · AC-6 bảo đảm
- Chuyển động mở 200 ms, đóng 150 ms, đổi căn 150 ms; tắt chuyển động; điện thoại chỉ mờ — số từ E8, E9 · AC-7 bảo đảm
- Tuỳ chỉnh sửa trong ô — số từ E10, E11 · AC-8 bảo đảm
- Vai Thành viên không còn màu riêng — số từ E12 · AC-9 bảo đảm
- Chữ gợi ý hiện cạnh bút chì — số từ E13 · AC-10 bảo đảm

Bỏ có tên: phần UAT của ngưỡng không đo ở vòng này — UAT một lần khi hết lộ trình MVP (lời chủ kho); Cổng Giá trị đọc
bảng này khi ấy.

## Vai × Màn

Hàng này không quyết vai nào vào màn nào; khối ghi ai gặp phần đổi trên mỗi màn mà hợp đồng chạm.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| inventory | được — bấm ô là chọn ô, mã căn là liên kết, nút mở ở ô số thứ tự, ngăn đi theo dòng, chuyển động (AC-1…7, AC-10) | được — cùng một lưới và cùng cách mở hồ sơ; ô vai không sửa được thì không bút chì (AC-1…7, AC-10) | được — cùng một lưới và cùng cách mở hồ sơ (AC-1…7, AC-10) | được — cùng một lưới và cùng cách mở hồ sơ (AC-1…7, AC-10) |
| company-layer | chặn — không có quyền sửa Tuỳ chỉnh: không bút chì, ô không mở sửa (AC-8) | chặn — không có quyền sửa Tuỳ chỉnh: không bút chì, ô không mở sửa (AC-8) | chặn — không có quyền sửa Tuỳ chỉnh: không bút chì, ô không mở sửa (AC-8) | được — sửa Nhãn riêng, Trường riêng, Cách viết khác, Mẫu nhập ngay trong ô (AC-8, AC-10) |
| members | không liên quan — hàng này chỉ đổi màu nhãn vai; ai vào màn Thành viên không đổi | không liên quan — hàng này chỉ đổi màu nhãn vai; ai vào màn Thành viên không đổi | không liên quan — hàng này chỉ đổi màu nhãn vai; ai vào màn Thành viên không đổi | được — mọi nhãn vai một kiểu trung tính, sáng và tối (AC-9) |

## Out of scope

- **OOS-1** — Đổi luật phím của lát 1 (Enter sửa, phím cách mở) hay thêm phím tắt cho «Sau», «Trước» (chủ kho 27/11:
  «chưa phím tắt Trước/Sau»).
- **OOS-2** — Sửa danh sách lựa chọn của Trường riêng trên ô; thêm, ngừng dùng mục Tuỳ chỉnh — vẫn qua nút đầu màn và «…».
- **OOS-3** — Lọc bằng lời thường, dải «Đang lọc», lọc vào địa chỉ — lát 3 (VP11-3).
- **OOS-4** — «Thêm căn», «Nạp tệp» và đầu Bảng hàng — đã ở VP10-4.
- **OOS-5** — Thuế phí, trạng thái trống, hộp Mời người — hàng VP13.
- **OOS-6** — Sửa trên thẻ điện thoại (luật hàng 2b giữ: không sửa trên thẻ).

## Notes

- Chủ kho trả «duyệt» ở Cổng Phạm vi ngày 05/12, nhận khuyến nghị của cả hai câu. Hỏi-1: khi ngăn đi theo dòng, địa chỉ
  thay tại chỗ, không thêm bước lịch sử, nên «Lùi» đóng hồ sơ; «Sau», «Trước» giữ mỗi lần một bước. Hỏi-2: nút mở ở ô số
  thứ tự là hình mở ngăn, tên đọc và chữ gợi ý «Mở hồ sơ (phím cách)». AC-3 và AC-4 đọc theo hai câu này.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-06:
  - Ngoài-2: Nếu sau này có màn tự giữ địa chỉ hồ sơ, ngăn hồ sơ có thể không đi theo ô được chọn; hiện chưa màn nào của người dùng gặp.
  - Ngoài-3: Khoảng 1–2% lần kiểm tra tự động có thể báo đỏ oan khi chạy cạnh nhiều lượt thử trình duyệt; người dùng không bị ảnh hưởng.
  - Ngoài-4: Hiếm khi hai lượt thử chạy cùng lúc dọn trùng nhau và một lượt báo đỏ ngay từ đầu; người dùng không bị ảnh hưởng.
  - Ngoài-5: Con số «0 dòng biên dịch» trong báo cáo thử có thể chưa phản ánh đúng việc máy chủ thử có dựng lại hay không.
  - Ngoài-6: Nếu sau này đổi cách đặt tên thư mục lượt thử, các bài vẫn xanh nhưng việc nhận ra lượt chạy cạnh nhau có thể hỏng âm thầm.
  - Ngoài-7: Nếu bước làm nóng bỏ sót một trang thì không bài kiểm tra nào báo; hệ quả chỉ là lượt thử chậm hơn.
  - Ngoài-8: Bài canh việc lượt thử không xoá kết quả của kho có thể vẫn xanh trong vài trường hợp nó không còn nhìn thấy gì.
  - Ngoài-9: Bài kiểm việc hai cấu hình thử không dùng chung thư mục kết quả có thể xanh dù hai bên tính cho hai mã lượt khác nhau.
  - Ngoài-12: Công cụ chạy lại bài đỏ có thể báo không có bài nào đỏ trong khi cả lượt chạy đã hỏng vì lỗi ngoài từng bài.
  - Ngoài-13: Khi một phần báo cáo kiểm tra bị cụt hoặc thiếu, công cụ chạy lại bài đỏ bỏ qua nó và vẫn báo xong êm.
  - Ngoài-14: Bài thử phá của hồ sơ bộ thử đăng nhập dưới trần chưa thật sự kiểm phần đọc thay đổi từ kho mã.
  - Ngoài-16: Ở bước 1 của Nạp tệp, khi tệp đã chọn nhưng kết nối hay máy chủ lỗi, màn có thể vẫn báo «Chưa chọn tệp».
  - Ngoài-17: Bài kiểm tệp quá nhiều dòng có thể xanh nhờ lời báo còn sót từ tệp trước, chưa chắc chứng minh tệp thứ hai bị báo đúng.
  - Ngoài-19: Bài kiểm phím Alt+T chỉ xác nhận con trỏ nhảy vào một vùng có tên, chưa chắc là vùng Thông báo.
  - Ngoài-21: Hai tiện ích thiết kế của người dựng chưa ghim phiên bản, nên kết quả dựng có lúc khác nhau; người dùng sàn không thấy gì.
  - Ngoài-22: Mở Bảng hàng bằng đường dẫn còn cờ thêm căn cũ thì bấm một ô sẽ bật hồ sơ căn dù chỉ định chọn ô.
  - Ngoài-23: Bài kiểm gợi ý của nút «…» ở khoản phí có thể xanh dù nút thật không hiện gợi ý đúng.
  - Ngoài-24: Bài kiểm việc nhập tệp có thể xanh dù hệ thống lỡ ghi căn khi không được phép.
  - Ngoài-25: Bài kiểm việc bỏ thay đổi nhãn có thể xanh dù nhãn lỡ được lưu.
  - Ngoài-26: Bài kiểm thanh điều hướng ở khổ 768 và 1024 có thể xanh dù thanh không vẽ hoặc có nút Đóng thừa.
