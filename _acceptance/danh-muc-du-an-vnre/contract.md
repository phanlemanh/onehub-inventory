---
schema_version: 1
feature: Đầu chủ chọn được dự án từ danh mục dự án của VNRE, và dự án sàn đã tự tạo được nối với danh mục một lần là mọi căn của nó chuyển theo
slug: danh-muc-du-an-vnre
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api, ui, cli]
screens: [company-layer, inventory]
status: signed-off
design_doc: _acceptance/danh-muc-du-an-vnre/design.md
approved_by: Phan Le Manh
approved_at: 2026-12-22
---

# Acceptance Contract: danh-muc-du-an-vnre

## Context

Hàng DT-11 của `docs/plan/lo-trinh.json`, mốc «Đưa hàng vào» 25/12/2026; Cổng Đáng đã quyết «build» (`opportunity.md`). Chủ kho nói ngày
19/12 ở Cổng Phạm vi của DT-5: sàn chọn dự án có sẵn từ VNRE trước, không có mới tạo mới. Quyết định 0091 chốt hướng: nạp dự án VNRE vào
danh mục dùng chung, không gọi VNRE lúc người dùng gõ.

Hôm nay danh mục chỉ có ba dự án từ tệp của kho. Dự án sàn tự tạo đã có cột nối sang danh mục nhưng chưa ai ghi được, nên muốn chuyển căn
sang dự án danh mục thì phải tích từng căn rồi gán.

«Dự án sàn tự tạo» là dự án một sàn gõ vào vì danh mục chưa có. «Căn chờ khớp» là căn sàn đã thêm mà danh mục chưa có căn ấy.

Source input: hàng DT-11 · quyết định 0091 · DA3, DA4 của `docs/plan/pham-vi-dung-thu-1512.md` · `https://vnre.io/docs` đọc 22/12/2026.

## Criteria

- AC-1 (cross-layer): Given VNRE trả danh sách dự án nhiều trang, When chạy lệnh nạp, Then mỗi dự án có tên thành một dự án của danh mục
  dùng chung, kèm mã VNRE, phường, chủ đầu tư và số toà nếu có; dự án không tên bị bỏ qua và được đếm. Chạy lại không sinh thêm dự án
  nào; VNRE đổi tên thì dự án đổi tên, căn đang mang nó không đứt. Tên trùng đúng một dự án đã có từ tệp của kho, và VNRE cũng chỉ có một
  dự án tên ấy, thì gắn mã vào dự án đang có chứ không tạo thêm. Tệp của kho tới sau mà trùng tên một dự án VNRE thì tệp ấy không được nạp
  thành dự án thứ hai: lệnh nạp nói tên dự án và khoá phải dùng, các tệp khác vẫn vào.
  Nạp xong, lệnh liệt tên những dự án từ tệp của kho chưa gắn được mã VNRE.
- AC-2 (cross-layer): Given VNRE từ chối khoá, hết lượt, lỗi, trả lời quá lâu, đứt giữa chừng, trả dữ liệu sai khuôn, danh sách trống hay
  thiếu quá 10% số dự án VNRE đang có, When nạp, Then danh mục giữ nguyên từng dòng và lệnh nói lý do. Riêng ca thiếu nhiều, người vận
  hành xem rồi chạy tay kèm một cờ nhận thì nạp được. Lúc đưa bản lên, lỗi ấy không chặn
  bản lên; chưa có khoá thì bước nạp bỏ qua và nói một dòng. Khoá không hiện ở dòng in nào và không gửi tới địa chỉ nào ngoài VNRE.
- AC-3 (cross-layer): Given một dự án không còn trong danh sách của VNRE, When nạp xong, Then sàn chưa dùng nó không thấy nó trong ô Dự án
  nữa; sàn đang có căn ở đó hoặc đã nối tên của mình vào đó vẫn chọn được; căn đang mang nó giữ nguyên dự án và vẫn lưu được các trường
  khác. Dự án có lại trong danh sách thì hiện lại cho mọi sàn. Dự án có trong tệp của kho không bao giờ bị ẩn vì VNRE bỏ nó.
- AC-4 (cross-layer): Given danh mục đã có dự án VNRE, When Đầu chủ gõ tên ở ô Dự án của bản nháp, hồ sơ và hộp «Gán dự án», Then dự án ấy
  hiện cùng nhóm «Trong danh mục», kèm phường khi có; chọn, lưu, tải lại thì căn mang đúng dự án. Hai dự án cùng tên thì hai dòng luôn
  phân biệt được: phường, rồi chủ đầu tư, rồi số toà, cuối cùng là mã VNRE. VNRE hỏng hay hết lượt thì ô vẫn chạy, vì ô không gọi VNRE.
- AC-5 (cross-layer): Given một dự án sàn tự tạo đang có nhiều căn, When người có quyền nối nó với một dự án danh mục ở Cài đặt, Then hộp
  nói trước số căn sẽ chuyển và không chọn sẵn dự án nào; lưu một lần thì mọi căn đang dùng của dự án ấy mang dự án danh mục, căn nào danh
  mục có đúng một mã thì khớp như khi «Gán dự án». Căn mà căn danh mục của nó đang có lần chào mở khác thì chuyển dự án nhưng còn chờ khớp,
  và dòng kết quả nói số căn ấy. Hỏng giữa chừng thì không căn nào đổi; hai người nối cùng lúc thì người sau được báo dự
  án đã nối với đâu. Máy không tự nối, kể cả khi trùng tên; dòng ấy chỉ nói «Có trong danh mục».
- AC-6 (cross-layer): Given dự án sàn tự tạo đã nối, When người của sàn gõ hay gửi lại đúng tên cũ, ở cách viết khác dấu hay hoa thường,
  Then tên ấy ra dự án danh mục đã nối, dòng gợi ý nói cả tên của sàn, và căn thêm bằng dòng ấy nhớ mình đến qua tên của sàn; không sinh dự
  án tự tạo thứ hai, kể cả khi danh mục có dự án khác trùng tên ấy; sàn khác gõ cùng
  tên thì không ra chỗ nối này.
- AC-7 (cross-layer): Given một chỗ nối nhầm, When người có quyền bấm «Gỡ nối» và xác nhận, Then mọi căn đến qua chỗ nối ấy về lại dự án
  của sàn, gồm căn thêm sau bằng tên cũ và căn vừa khớp nhờ chỗ nối; căn đã được người đổi dự án sau đó, và căn có lần chào đã chuyển sang
  căn danh mục, ở nguyên; dòng kết quả nói đúng hai số ấy. Lần chào vào thẳng căn có sẵn của danh mục cũng ở nguyên, và hộp hỏi lại nói
  trước điều ấy. Dự án vừa gỡ hiện lại trong ô Dự án và nhận căn mới, kể cả khi danh mục có dự án trùng tên. Nối lại được sang dự án khác. Không lần chào nào mất hay đổi giá, trạng thái.
- AC-8 (cross-layer): Given bốn vai và hai sàn, When mở màn và gọi thẳng cửa nối, gỡ, tìm, Then Đầu chủ, Trưởng nhóm, Quản trị sàn nối và gỡ
  được; Đầu khách chỉ đọc; sàn này không thấy, không nối, không gỡ được dự án tự tạo của sàn kia, và chỗ nối của sàn này không đổi căn hay
  ô chọn của sàn kia; vai của ứng dụng không ghi được danh mục dùng chung. Trang khách và bản chép không mang phường, chủ đầu tư, số toà,
  mã VNRE, tên gọi riêng của sàn hay chữ «VNRE».
- AC-9: Given các lối đã có, When hàng này xong, Then thêm căn, sửa hồ sơ, gán dự án, nạp tệp và nạp danh mục từ tệp chạy như cũ, bài cũ
  chỉ đổi ở bảng «Bài cũ đổi»; `listings` không còn đọc thẳng bảng tên dự án của module khác; Cài đặt không còn tải trọn danh sách dự án
  danh mục; danh mục có 1.000 dự án thì trung vị 20 lượt tìm không quá 300 ms trên máy chấm; phần mới và hộp nối dùng được bằng bàn phím,
  không lỗi nặng của axe, không cuộn ngang ở 360, 414, 1024 và 1440, nền sáng và tối.
- AC-10 (cross-layer): Given sàn đã nạp tệp cho một dự án tự tạo, nên máy nhớ vùng làm việc ấy, When dự án được nối rồi gỡ nối, Then lần nạp
  tệp sau khi nối đoán dự án danh mục, và lần nạp sau khi gỡ đoán lại dự án của sàn, kể cả vùng được nhớ trong lúc đang nối; không vùng nào
  mất hay lặp trong gợi ý. Lần nhập đang ghi dở mà có người nối hay gỡ thì theo chỗ nối ở lúc ghi từng lượt: xong lần nhập, mọi căn của
  dự án ấy, ghi trước hay sau lúc bấm, cùng nằm ở một dự án, và gỡ nối vẫn trả đủ chúng về.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| company-layer | được — nối và gỡ nối (AC-5, AC-7) | được — chỉ xem danh sách (AC-8) | được — như Đầu chủ (AC-5, AC-7) | được — như Đầu chủ (AC-5, AC-7) |
| inventory | được — chọn dự án VNRE cho căn chờ khớp (AC-4) | được — thấy dự án, không sửa (AC-8) | được — như Đầu chủ (AC-4) | được — thấy dự án, không sửa ở đây (AC-8) |

## Đường đo

- Thước: dự án VNRE vào danh mục kèm mã, chạy lại không trùng · số từ: E1, E2 · bảo đảm bởi: AC-1
- Thước: ô Dự án thấy dự án mới mà không phải sửa màn · số từ: E7 · bảo đảm bởi: AC-4 · dòng gợi ý có thêm phường là phần đổi duy nhất
- Thước: nối một lần thì mọi căn chuyển theo · số từ: E8, E9 · bảo đảm bởi: AC-5
- Thước: nối nhầm có đường chữa · số từ: E11, E9 · bảo đảm bởi: AC-7
- Thước: tên sàn được giữ để lần nạp tệp sau nhận ra · số từ: E10, E21, E22 · bảo đảm bởi: AC-6, AC-10 · đọc dự án từ tệp là việc của
  NT-D; hai phép đo sau chạy trên mã NT-D đã vào nhánh chính
- Thước: VNRE hỏng hay hết hạn mức thì ô vẫn chạy · số từ: E3, E7 · bảo đảm bởi: AC-2, AC-4
- Thước: sàn khác không thấy, bộ kiểm cách ly xanh · số từ: E12 · bảo đảm bởi: AC-8

## Coverage

Quét hình thái trên năm trục.

- Trục một dự án VNRE giữa hai lần nạp: mới · như cũ · đổi tên · vắng · có lại · không tên [thước CE: lược đồ dự án trong
  `https://vnre.io/openapi.json` 0.2.0, mọi trường được trống] → AC-1, AC-3. VNRE gộp hai dự án: OOS-3
- Trục trùng tên: với dự án từ tệp của kho · hai dự án VNRE · với dự án sàn tự tạo · với tên gọi riêng [thước CE: ba nguồn tên dự án của
  thiết kế] → AC-1, AC-4, AC-5, AC-6
- Trục VNRE trả lời: đủ · 401 · 403 · 429 · 500 và 503 · quá lâu · đứt giữa chừng · sai khuôn · trống · thiếu nhiều [thước CE: trang lỗi
  `https://vnre.io/docs/errors`, thêm bốn ca của đường mạng] → AC-1, AC-2
- Trục căn của dự án được nối: đang chờ · khớp nhờ chỗ nối · căn danh mục đang có lần chào mở khác · lần chào vào thẳng căn danh mục · người đổi dự án sau đó · lần chào đã chuyển sang căn danh mục · thêm sau bằng
  tên cũ · đã ngừng dùng [thước CE: các cột của `company_pending_units` và `listing_pending_units`] → AC-5, AC-6, AC-7
- Trục thời điểm nối so với nạp tệp: vùng nhớ trước khi nối · vùng nhớ trong lúc nối · nối giữa lần nhập · gỡ giữa lần nhập [thước CE: hai
  chỗ NT-D ghi dự án, `company_work_areas` và `import_runs.contexts`] → AC-10
- Trục người: bốn vai · hai sàn · hai người cùng lúc · trang khách [thước CE: `ontology/actions.yaml`] → AC-5, AC-8
- Cắt ngang: bàn phím, bốn khổ, sáng và tối, 1.000 dự án → AC-9

## Out of scope

- OOS-1 — Toà, căn, giá, tồn kho, tin rao và liên hệ người bán của VNRE. Hàng này chỉ lấy danh sách dự án.
- OOS-2 — Đọc dự án từ tệp nạp và nhớ vùng làm việc: NT-D; hàng này chỉ làm cho hai việc ấy theo đúng chỗ nối (AC-10). Căn danh mục không có dãy: DT-9.
- OOS-3 — VNRE đổi tên một dự án thành trùng tên dự án khác: danh mục có hai dự án cùng tên, phân biệt như AC-4. VNRE gộp hai dự án làm một: VNRE không báo nên máy chỉ thấy một dự án vắng đi. Căn giữ dự án cũ, người của sàn tự gán lại.
- OOS-4 — Nạp theo lịch hằng ngày, và màn quản lý danh mục dùng chung cho người vận hành.
- OOS-5 — Thêm tay một mã căn vào dự án sàn tự tạo khi danh mục có mã ấy ở dự án khác: giới hạn DT-5 để lại, theo Hỏi-5.
- OOS-6 — Phân khu, và lọc hay tìm căn theo phường.

## Notes

- Hạng T3: có migration 069, đổi mô hình nghiệp vụ và chạm dữ liệu của sàn. Còn Cổng Kế hoạch trước khi viết mã.
- Luật sản phẩm: SP-1 — bảng nguồn VNRE là danh mục dùng chung, không chứa dữ liệu sàn; nối và gỡ đi qua cửa của sàn (AC-8). SP-4 — trường
  mới của VNRE không ra trang khách (AC-8). SP-3 không chạm.
- Đổi nghĩa mô hình, người duyệt cần thấy: luật «căn khớp một lần, không trỏ lại» có đúng một ngoại lệ là gỡ nối (AC-7).
- Đổi lời hồ sơ đã ký `du-an-cho-khop`, AC-7: máy vẫn không tự chuyển căn, và ô vẫn chỉ đưa ra dự án danh mục khi trùng tên. Một ngoại
  lệ mới: dự án của sàn đã từng gỡ nối thì vẫn hiện và chọn được, vì người của sàn đã nói hai dự án ấy khác nhau. Dấu phân biệt hai
  dự án cùng tên đổi từ khoá nội bộ sang phường.
- Khoá: biến `VNRE_API_KEY`, chỉ lệnh nạp đọc. Chủ kho đặt bằng `make dat-khoa`. Bài kiểm dùng máy chủ VNRE giả trên chính máy, tên dự án
  mang nhãn [MAU]; không phản hồi thật nào vào kho.
- `.github/workflows/deploy.yml` cần thêm một dòng truyền khoá cho hai môi trường. Phiên này bị chặn sửa thư mục ấy, nên dòng đó đi PR riêng
  và cần chủ kho làm hoặc cho phép. Thiếu dòng ấy thì mọi phép đo vẫn chạy được, nhưng bản thử chưa có dự án VNRE.
- Tên hai dự án trùng nhau của VNRE khác nhau ở trường nào thì chưa biết; luật ở AC-4 đúng cho cả ca giống hết.

- AC-10 thêm ngày 22/12, trước khi chủ kho duyệt, theo tin của dãy làm NT-D. Phần này viết sau khi NT-D vào nhánh chính, vì bảng vùng làm
  việc do migration 066 của NT-D tạo. NT-D ghim dự án lúc mở lần nhập; hàng này giữ bản ghim nhưng cho nó đi qua chỗ nối ở mỗi lượt ghi.
- Chưa biết VNRE ghi tên ba dự án Vinhomes Ocean Park ra sao. Khác chữ thì danh mục có hai dự án cho một nơi. Dòng liệt cuối AC-1 làm ca ấy
  lộ ra ở lần nạp đầu trên bản thử; cách ghép trình ở Cổng Kế hoạch.

- Known limits — chọn ở Cổng Bằng chứng 2026-12-24:
  - Ngoài-1: Sửa màn nạp tệp thì phép đo chữ bị cắt (E7) không tự chạy lại, vì phần khai tệp của nó thiếu màn ấy; E9 và E17 cũng thiếu tệp dùng chung của bài đo.
  - Ngoài-2: Việc xuống dòng ở danh sách đã nối dựa vào cách lưới dùng chung dựng ô; lưới đổi thì tên dự án dài có thể bị cắt trở lại.
  - Ngoài-3: Danh sách đã nối có vài chục dự án thì khi cuộn các dòng có thể xê dịch và thanh cuộn sai độ dài; suy từ mã, chưa chạy thử.
  - Ngoài-4: Ở khổ 768, khi cột Cài đặt đang mở, cột giữa chỉ còn 85 px; phải cuộn ngang hoặc bấm «Toàn màn hình» mới phân biệt được hai dự án trùng tên. Bài đo ở 768 đo khi đã mở toàn màn hình.
  - Ngoài-7: Phần nạp tệp đọc thẳng dấu gỡ nối của phần cấu hình sàn; đổi cách ghi dấu ấy thì phải sửa cả hai nơi.
  - Ngoài-10: Phần cấu hình sàn đọc thẳng bảng nguồn VNRE của danh mục; đổi bảng ấy thì phải sửa cả hai nơi.
  - SP-1: Lệnh nạp dự án VNRE mở kết nối quyền chủ bảng, chỉ để ghi danh mục dùng chung; chủ kho chấp nhận có tên.
  - Thẻ, dòng 1: Sau khi chọn, ô Dự án chỉ còn tên, nên không soát lại được đã chọn dự án nào trong hai dự án trùng tên; hộp gỡ nối cũng chỉ nêu tên dự án của sàn.
  - Thẻ, dòng 4: Hai dự án trùng tên dùng chung một mục ở cây vị trí, bộ lọc và nhóm; cây bỏ trống phân khu khi hai dự án danh mục trùng tên đứng ở hai phân khu khác nhau. Bộ lọc đã lưu theo tên dự án sẽ rỗng sau khi nối hoặc gỡ.
  - Thẻ, dòng 5: VNRE đổi tên dự án thì tên trên trang khách của mọi sàn đổi ở lần đưa bản kế tiếp, không có bước người xem lại.
  - Thẻ, dòng 6: Phép đo E10 của DT-6 đỏ nếu chạy lại sau khi hàng này vào nhánh chính, vì chứng cũ của nó hết hạn. Hàng làm lại chứng ấy: `chung-pha-do-dt6-lam-lai`.

- Mã đổi sau chữ ký, ngày 24/12 (CI đỏ thật ở hai chỗ mà máy Mac không lộ; chữ ký giữ, ghim lại làn máy):
  - Khung hộp thoại chừa chỗ cho nút đóng: tiêu đề «Gỡ nối …?» từng chạy xuống dưới nút ở máy có chữ rộng hơn. Mọi hộp dùng chung khuôn này đổi theo.
  - Cột nút của danh sách dự án sàn tự tạo hẹp đi một chữ số: ở khung 1024, lưới từng rộng quá chỗ và mọc thanh cuộn ngang.
  - Bốn ảnh `hoi-go-*` trong gói bằng chứng chụp trước bản sửa, nên chỗ ngắt dòng của tiêu đề có thể khác bản đang chạy.
  - Tên dự án viết liền, không dấu cách nào, từ 45 chữ (khổ 360 và 414) hay 60 chữ (mọi khổ) thì tràn ra ngoài hộp «Gỡ nối».
    Ở 120 chữ, mức tối đa, chuột không bấm được «Thôi» và «Gỡ nối»; chỉ nút × còn bấm được.
    Có từ trước hàng này; tám hộp khác cùng khuôn, chưa đo. Cách sửa đã thử trên trang tĩnh với 432 ca: thêm lớp `wrap-anywhere` vào thẻ bọc phần đầu của `form-dialog.tsx`. Để sau 25/12.
  - Dự án đã nối mà tên trong danh mục dài 22–32 ký tự thì ở khung 1024 danh sách cuộn ngang bên trong, kể cả trên máy Mac (658–747 px trong chỗ 653). Cột nút ghim ở cuối nên vẫn thấy; bản trước còn rộng hơn 9 px.
  - Trên máy vẽ chữ rộng như CI, từ 10 dự án trở lên danh sách ở khung 1024 lại rộng 655 px và cuộn ngang bên trong; máy Mac vẫn vừa.
  - E17 chỉ đo cuộn ngang của cả trang, không đo cuộn ngang bên trong danh sách.
  - Màn Liên hệ ở khung 1440 (không thuộc hàng này): nới giả 0,2 px mỗi chữ thì vùng dòng còn 653 px trong chỗ 665, ở cả bản trước và sau hai bản sửa. Đúng bề rộng chữ số của CI thì đủ 665. Không sửa ở hàng này.

### Nếu chọn khác khuyến nghị

| Câu | Chọn | Hợp đồng đổi gì |
| --- | --- | --- |
| Hỏi-1 | chỉ thêm phường khi trùng tên | AC-4 bỏ vế phường ở dự án không trùng; E6, E7, E16 đổi theo |
| Hỏi-2 | nối ở «Căn chờ khớp» | AC-5, AC-7 và E9, E16 đổi chỗ bấm; thêm cách tìm lại chỗ đã nối để gỡ |
| Hỏi-3 | nạp hằng ngày | bỏ OOS-4; thêm một tiêu chí cho lịch chạy và nơi giữ quyền ghi danh mục |
| Hỏi-4 | lên cả hai môi trường ngay | không đổi tiêu chí; chủ kho đặt khoá cho cả bản chính thức |
| Hỏi-4 | chờ VNRE rồi mới lên bản thử | không đổi tiêu chí; mốc 25/12 không có dự án VNRE |
| Hỏi-5 | làm luôn | bỏ OOS-5, thêm một tiêu chí; vùng mở thêm `add-listing.ts` đang do DT-6 giữ |

### Bài cũ đổi

| Tệp | Được đổi gì |
| --- | --- |
| tests/db/ten-du-an-can-cho.db.test.ts | thôi đọc danh sách dự án mà Cài đặt không dùng |
| tests/du-an-cho-khop.test.ts, tests/du-an-cho-khop-o.test.tsx, tests/du-an-cho-khop-gan.test.tsx, tests/db/du-an-cho-khop.db.test.ts | dấu phân biệt hai dự án cùng tên; cột nối không còn luôn trống |
| tests/vp13-trong.test.tsx, tests/mot-cho-cai-dat.test.ts, tests/cot-trai-mot-kieu-vai.json, tests/e2e-db/mot-cho-cai-dat.spec.ts, tests/company-layer-route.test.ts, src/modules/company-config/ui/layer-screen.test.tsx, src/modules/company-config/ui/layer-cell-edit.test.tsx | danh sách phần của Cài đặt có thêm «Dự án chờ khớp» |
| tests/db/bang-quyen.db.test.ts, tests/db/bang-quyen-api.db.test.ts, tests/db/danh-muc.db.test.ts, tests/db/du-lieu-thu.db.test.ts, tests/lop-rieng-ontology.test.ts | bảng mới, hai thao tác mới, quyền sửa hai cột nối |
| tests/db/khoa-ban-giao-scene.ts | danh sách cửa của Đầu chủ có thêm nối và gỡ nối, và cảnh có thêm một dự án sàn tự tạo để hai cửa ấy chạm tới một dòng |
| tests/support/customer-output.ts | thêm giá trị thử cho khoá dự án của căn, để bài trang khách đo cả nó |
| db/tests/cach-ly.sql | danh sách bảng dùng chung có thêm `catalog_project_sources`, bảng không thuộc sàn nào và vai ứng dụng chỉ đọc (SP-1); luật sửa của hai thao tác nối và gỡ nối |
| tools/deploy/deploy.test.ts, tools/deploy/dat-khoa.test.ts, tools/deploy/so-tay-khop.test.ts, tests/so-tay-lui-ban.test.ts | bước nạp mới và khoá tuỳ chọn mới |
| src/modules/identity/permission-table.test.ts, src/modules/identity/permissions.test.ts, src/modules/identity/permitted-action.test.tsx, tests/vong-doi-thao-tac.test.ts | số ô quyền và số thao tác tăng vì có thêm nối và gỡ nối |
| tests/khuon-tao-moi-nav.test.ts, tests/luoi-mot-kieu.test.tsx, tests/e2e/luoi-mot-kieu-buoc.ts, tests/e2e-db/luoi-mot-kieu.spec.ts | danh sách màn và danh sách lưới có thêm «Dự án chờ khớp»; ba ca đếm lưới vẫn đo đủ bảy lưới cũ |
| tools/e2e_templates/e2e-templates.test.ts | chỉ số dòng của ba chỗ chờ có sẵn trong `tests/e2e-db/luoi-mot-kieu.spec.ts`, vì tệp ấy thêm dòng ở trên |
| src/components/candidate/row-actions.test.tsx | chỉ thêm ca: nút hiện thẳng ở dòng, và lưới không dùng nút ấy vẫn như cũ |
