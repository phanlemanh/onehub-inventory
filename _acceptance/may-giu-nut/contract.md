---
schema_version: 1
feature: "Mọi nút hiện ra trên mọi màn nằm trong một chỗ có khuôn, cùng chỗ thì cùng cỡ cùng loại, và có tên đọc bằng tiếng Việt — máy đo trên màn đã vẽ, chỗ lệch mới thì đỏ"
slug: may-giu-nut
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, tooling]
screens: []
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-04
design_doc: docs/superpowers/specs/2026-12-04-may-giu-nut-design.md
---

# Acceptance Contract: may-giu-nut

## Context

Hàng VP12 của `docs/plan/lo-trinh.json`. Chủ kho duyệt ba đề xuất «máy giữ nút» ngày 27/11 (đo trên màn đã vẽ, đọc tên
truy cập của nút, cột «chỗ» của bảng vai × màn do phép đo ghi ra), xếp «Chuẩn hoá đi trước» ngày 29/11, nới tiêu chí ngày
04/12 (44 px cho nút trình đơn, nút tìm, nút đầu màn; nút mở hộp không trùng chữ đầu với nút gửi). Cổng Đáng: build, 04/12.

Hạng: lộ trình ghi T2; máy suy T3 vì hàng sửa `tools/coverage_matrix/**` (khớp `risk_tiers.t3_paths` `tools/**`).

Luật sản phẩm: không chạm SP-1, SP-3, SP-4 — bài đo chỉ đọc màn, việc sửa duy nhất là chữ tên đọc của «…».

## Vai × Màn

Hàng không dựng màn và không đổi quyền của vai nào trên màn nào: máy đo đi mọi màn của sổ màn ở bốn khổ, theo từng vai,
lấy cặp vai × màn từ chính bảng quyền (`pairs()`), không từ bảng này. Việc đổi duy nhất trên màn là tên đọc của nút «…»
(«Việc với <tên bản ghi>»), giữ nguyên chỗ, cỡ và quyền của nút. Vì thế `screens` để trống (chủ kho đồng ý 04/12); danh
sách màn đã đo nằm ở `design/role-screen-buttons.md`, cột «Chỗ».

## Acceptance Criteria

- **AC-1** — Given sổ thiết kế (`design/behaviors.md`, `design/patterns/*.md`) và bản đồ chỗ của máy đo, When chạy bài
  đơn vị của bản đồ, Then mỗi chỗ trong bản đồ trỏ một câu trích nguyên văn còn có trong tệp sổ, mọi chỗ đặt và năm chỗ
  ngoài mô hình mà sổ kể đều có trong bản đồ; xoá câu trích khỏi bản sao tệp sổ thì đỏ gọi tên chỗ.
- **AC-2** — Given sổ màn, When chạy bài đo ở hai làn (không cơ sở dữ liệu; có phiên của bốn vai), Then mọi màn `built`
  được đi ở bốn khổ, mỗi vai vào được màn thì có một lượt, ngăn hồ sơ dòng đầu và mọi nút mở hộp hay trình đơn đã được mở;
  báo số nút đã đo theo màn × vai × khổ; một màn `built` không được đi mà không có lý do bỏ của bộ đọc sổ màn thì đỏ gọi
  tên màn; bài đo không bấm nút ghi nào.
- **AC-3** — Given một nút đang hiện, When nó không nằm trong vùng chứa của chỗ nào trong bản đồ, Then đỏ «ngoài chỗ» kèm
  màn, vai, khổ, tên nút.
- **AC-4** — Given các nút cùng một chỗ trong một khung nhìn, When hai nút phụ khác chiều cao quá 1 px hay khác kiểu tô (đặc,
  viền, không viền — đọc từ kiểu đã tính), hoặc khung nhìn có hơn một nút nền đặc, Then đỏ «khác cỡ», «khác kiểu» hay «hai
  nút chính».
- **AC-5** — Given khổ 360 hay 414, When một nút ở đầu hồ sơ, đầu mục, đáy hồ sơ, thanh công cụ điện thoại, thanh dưới,
  hoặc là nút trình đơn, nút tìm ở thanh trên hay nút đầu màn có hộp bao dưới 44 px chiều cao hay chiều rộng, Then đỏ «dưới
  44 px» kèm số đo.
- **AC-6** — Given một nút đang hiện, When tên đọc rỗng, có một từ của danh mục từ giao diện tiếng Anh, nút không có chữ
  hiện mà rê chuột (1024, 1440) không hiện chữ gợi ý cùng tên, hay nút «…» không đọc «Việc với <tên bản ghi>», Then đỏ gọi
  đúng luật: «tên rỗng», «chữ tiếng Anh», «thiếu chữ gợi ý», «tên «…» sai».
- **AC-7** — Given một nút mở hộp, When chữ đầu của nó trùng chữ đầu của nút gửi trong hộp (nút nền đặc của chân hộp), Then
  đỏ «nút mở trùng chữ nút gửi» kèm hai chữ.
- **AC-8** — Given một chỗ lệch, When nó khớp một dòng `nut_ngoai_le` của màn ấy trong sổ màn (có lý do không rỗng) hay một
  dòng của danh sách lệch (trỏ một mã hàng có trong lộ trình mà chưa xong), Then không đỏ và hiện trong báo cáo với lý do
  hay mã hàng; dòng ngoại lệ thiếu lý do, dòng lệch trỏ mã không có hay hàng đã xong, và dòng (ngoại lệ hay lệch) không
  khớp chỗ lệch nào nữa đều đỏ («gỡ khỏi danh sách»).
- **AC-9** — Given lưới, danh sách khung, Thuế phí, When nhìn nút «…» của một dòng, Then tên đọc và chữ gợi ý là «Việc với
  <tên bản ghi>»; không còn nút nào đọc «Việc khác».
- **AC-10** — Given lượt đo đã ghi tệp chỗ, When sinh bảng vai × màn × nút, Then mỗi nút có cột «Chỗ» ghi chỗ đo được (theo
  khổ khi khác nhau); không có tệp thì cột ghi «chưa đo»; kiểm bảng quyền (`--check`) không đỏ vì cột này.

## Coverage

Trục: luật (năm luật đỏ của AC-3…AC-7 + ngoại lệ, lệch đã biết) × màn `built` × khổ (360, 414, 1024, 1440) × vai (bốn) ×
trạng thái (vừa mở màn, ngăn hồ sơ mở, hộp mở, trình đơn mở).

- Luật: mỗi luật đỏ có ca phá trên trang thật với thông điệp ghim (AC-3…AC-7) và ca lõi trên số đo thật (AC-3…AC-8).
- Màn × vai: AC-2 đếm theo sổ màn, không theo danh sách viết tay; màn thiếu thì đỏ.
- Khổ: luật 44 px chỉ ở 360, 414; chữ gợi ý chỉ ở 1024, 1440 (không rê trên điện thoại) — giới hạn ghi trong Notes.
- Trạng thái: hộp và trình đơn mở qua nút `aria-haspopup`; hộp chỉ hiện sau một lần ghi không mở (Notes).
- Bản đồ chỗ ↔ sổ thiết kế: AC-1 (máy) và một eval phán đoán đối chiếu hai chiều.

## Out of scope

- Sửa các chỗ lệch khác ngoài tên «…»: «Sửa»/«Báo sai» không viền (VP10-4), «Mời người»/nút gửi và 44 px của nút trình
  đơn, nút tìm, nút đầu màn (VP13) — VP12 chỉ đo và ghi vào danh sách lệch.
- Quét mã nguồn tìm nút (chủ kho chọn đo trên màn đã vẽ).
- Đổi luật nút trong sổ thiết kế.
- Mở hộp chỉ hiện sau một lần ghi (hộp xác nhận xoá…).

## Known limits

Chủ kho chọn «thu phạm vi» ngày 04/12 sau hai lượt chấm đỏ cùng hai phép đo. Hai tiêu chí giữ nguyên chữ; chỉ hai phép đo
dưới đây ra khỏi lượt chấm, mỗi phép đo một lý do:

- AC-2, làn có phiên (E4, khai `status: not-run`): lượt chấm chạy bài chụp ảnh song song với làn này, ảnh ghi vào hồ sơ
  đúng lúc bộ canh hồ sơ của làn có phiên đang canh, nên làn đỏ ở bước dọn dù cả 22 ca xanh (lượt 1 và 2). Lượt chấm chỉ
  còn chứng AC-2 bằng làn không phiên (E3); làn có phiên chạy tay bằng `bash _acceptance/may-giu-nut/rang/chay.sh E4`,
  xanh ngày 04/12 (22 ca đạt, 3 bỏ qua).
- AC-9, chữ gợi ý khi rê chuột trên ảnh chụp (E8, gỡ khỏi `evals.yaml`): chữ gợi ý của «…» là chữ gợi ý của chính trình
  duyệt (thuộc tính `title`), không bao giờ hiện trong ảnh chụp trang. Tên đọc và chữ gợi ý «Việc với <tên bản ghi>» vẫn
  được chứng bằng bài kiểm máy (E6), khuôn chỗ đặt bằng E14; không còn bằng chứng bằng hình.

## Đường đo

- Ngưỡng của ô cơ hội = tiêu chí `bat_khi` của hàng: AC-2 (đi mọi màn, bốn khổ, từng vai, ngăn và hộp), AC-3…AC-7 (năm
  luật đỏ), AC-8 (ngoại lệ, danh sách lệch). Số đo: kết quả hai bài trình duyệt (E3, E4) và báo cáo số nút.

## Notes

- Từ tiếng Anh nhận theo danh mục có tên; từ ngoài danh mục lọt.
- Chữ gợi ý không đo ở 360, 414.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-04:
  - Ngoài-1: Bài kiểm nhỏ của dấu «đã đi» tự gõ tên tệp dấu thay vì đi qua hàm ghi thật; đổi cách đặt tên dấu thì bài nhỏ vẫn xanh.
  - Ngoài-2: Tệp chỗ hỏng hay ghi thao tác lạ thì cột «Chỗ» lặng lẽ ghi «chưa đo» hoặc bỏ nút ấy, không ai được báo.
  - Ngoài-3: Ghi chú cách dùng của công cụ bảng vai × màn vẫn nói tệp chỗ hỏng làm kiểm đỏ, nay không còn đúng.
  - Ngoài-4: Tệp chỗ đúng JSON mà sai khuôn làm bộ sinh bảng dừng bằng lỗi khó đọc trên máy người làm.
  - Ngoài-5: Màn nhập tệp báo «chưa chọn tệp» khi tệp đã chọn nhưng xem trước lỗi — lời khuyên sai cạnh thông báo lỗi.
  - Ngoài-6: Số đo mẫu dùng cho bài kiểm luật có thể bị sửa tay mà không bài nào phát hiện.
  - Ngoài-7: Bài «mọi luật đã chạy» không kiểm tập luật, vẫn xanh nếu một luật bị bỏ; từng luật vẫn có bài riêng.
  - Ngoài-8: Bài tự kiểm của làn đăng nhập chưa có ca phá cho thông điệp «màn chưa đi».
  - Ngoài-9: Ca phá «Mời bạn» tự ghép nút mở với nút gửi thay vì đọc từ lượt đi trang thật.
