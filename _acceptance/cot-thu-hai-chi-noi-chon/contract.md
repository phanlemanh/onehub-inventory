---
schema_version: 1
feature: Đầu chủ thấy cột thứ hai của Bảng hàng chỉ có các khu (Tất cả hàng, dự án rồi toà); trạng thái là dải thẻ ngay trên bảng, góc nhìn đã lưu là nút «Góc nhìn» trên thanh công cụ, và nút gập cột thứ hai làm như mẫu Verve
slug: cot-thu-hai-chi-noi-chon
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [inventory]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-08
design_doc: _acceptance/cot-thu-hai-chi-noi-chon/design.md
---

# Acceptance Contract: cot-thu-hai-chi-noi-chon

## Context

Hàng lộ trình IA-3. Chủ kho «chưa hài lòng lắm với cột 2» (2026-12-04); phiên IA đo ở 1440 danh sách của cột cao 884 px
trong khung 836 px với bốn kiểu mục, trái luật «một kiểu mục, không số» của 2c và 2d. Chủ kho chọn lối B ở Cổng Đáng
2026-12-06: cột thứ hai chỉ nơi chốn; trạng thái lên dải thẻ trên bảng; góc nhìn đã lưu vào nút «Góc nhìn»; nút gập làm
như Verve vì Inventory «đang lỗi». Hàng này lật chỗ hiện của 2c (hành vi giữ nguyên), dời sáu lối tắt của 2a, giữ 2d.
Người dùng: Đầu chủ, Đầu khách, Trưởng nhóm trên máy tính và điện thoại.

Source input: hàng IA-3 của `docs/plan/lo-trinh.json` · `opportunity.md` · `design/ia.md` (C-2) · `design.md` của hồ sơ
này.

## Criteria

- **AC-1** — Given Bảng hàng của sàn mẫu ở 1024 và 1440, sáng và tối, When mở trang, Then cột thứ hai liệt «Tất cả hàng»
  rồi mỗi dự án một nhóm với các toà của nó, và không có mục nào khác: không nhóm «Theo trạng thái», không nhóm «Góc
  nhìn của tôi»; mọi mục cùng một kiểu, không số; ở 1440 × 900 danh sách của cột không phải cuộn. Ở 360 và 414 ngăn
  điều hướng có cùng các mục ấy.
- **AC-2** — Given Bảng hàng, When mở trang, Then ngay trên bảng có một dải thẻ «Tất cả hàng» rồi sáu trạng thái theo thứ
  tự trạng thái của kho, nhãn từ bảng nhãn, không số; đúng một thẻ sáng theo bộ lọc Trạng thái — không lọc thì «Tất cả
  hàng», lọc đúng một trạng thái thì thẻ ấy, lọc nhiều trạng thái thì không thẻ nào; When bấm một thẻ trạng thái, Then
  lưới chỉ còn căn của trạng thái ấy, trang không mở lại, nơi đang chọn, ô gõ, bộ lọc khác và góc nhìn đang mở giữ
  nguyên; When bấm «Tất cả hàng», Then chỉ bộ lọc Trạng thái bị bỏ.
- **AC-3** — Given dải thẻ, ô lọc cột Trạng thái và dải «Đang lọc», When đổi trạng thái ở bất kỳ chỗ nào trong ba chỗ
  ấy, Then hai chỗ kia đọc cùng một bộ lọc ngay; When tải lại hay mở đường dẫn đã chép, Then thẻ sáng và lưới đúng như
  trước; thẻ là nút có trạng thái bấm cho trình đọc màn hình, đi bằng Tab, bấm bằng Enter hay Space.
- **AC-4** — Given Bảng hàng ở 360 và 414, When mở trang, Then dải thẻ nằm trên danh sách thẻ căn, một hàng cuộn ngang
  không làm trang tràn ngang, mỗi thẻ có vùng chạm cao ít nhất 44 px, và bấm thẻ lọc danh sách như AC-2.
- **AC-5** — Given người dùng có góc nhìn đã lưu, When bấm nút «Góc nhìn» trên thanh công cụ của Bảng hàng, Then trình
  đơn liệt các góc nhìn của người ấy, góc nhìn đang mở sáng và mang dấu «đã đổi» khi bố cục khác bản lưu; When chọn một
  mục, Then lưới mở bố cục ấy và đường dẫn mang nó; When đổi tên hay xoá từ «…» của một mục, Then theo đúng hộp tên, lời
  xác nhận và câu lỗi của 2c; chưa có góc nhìn thì trình đơn có câu trống của 2c; «Lưu góc nhìn» và hai nút lưu thay đổi
  ở nguyên chỗ; trên điện thoại nút ở thanh công cụ của danh sách thẻ.
- **AC-6** — Given Bảng hàng ở 1024 và 1440, When nhìn mép phải cột thứ hai, Then nút gập nằm trên mép ấy, tâm theo chiều
  dọc trùng tâm cột (±2 px), vùng bấm 28 × 48; When đưa chuột hay đưa tiêu điểm vào nút, Then chữ nhắc «Gập cột thứ hai»
  (cột mở) hay «Mở cột thứ hai» (cột gập) hiện trong 150 ms; When bấm, Then cột gập hay mở và lưới lấy phần còn lại;
  When tải lại, Then cột giữ trạng thái gập.
- **AC-7** — Given cột thứ hai mở, When kéo mép cột bằng chuột hay bấm phím mũi tên trên mép, Then bề rộng cột đổi theo,
  kẹp trong 192–320 px, lưới lấy phần còn lại và không tràn ngang; When tải lại, Then bề rộng giữ như lúc rời (Hỏi-2).
- **AC-8** — Given Bảng hàng ở 1024 và 1440 với cột mở, When rê chuột rồi bấm vào mép cột ở một điểm cách nút gập ít
  nhất 100 px theo chiều dọc, Then cột gập (mép đã sáng như chỗ bấm thì phải bấm được); When rê chuột vào nút gập, Then
  thứ gì sáng quanh nút đều trùng hộp của nút (±1 px mỗi cạnh); như Verve, mép cột sáng một đường mảnh khi trỏ. Bài tái hiện hai lỗi này (`design.md` mục «Lỗi đã tái hiện»,
  L1 và L2) đỏ trên main 870dec6d, được commit trước bản sửa, và xanh sau hàng này.
- **AC-9** — Given toàn bộ kho, When chạy bộ kiểm và bộ trình duyệt bốn khổ sáng và tối, Then xanh: bài cũ của 2a, 2c,
  2d và App Shell đổi chỗ đo, không bài nào bị bỏ hay giảm điều nó khẳng định; Danh bạ, Đã gửi và màn một trang giữ cột
  như hôm nay; Bảng hàng qua bài axe sáng và tối và qua bước chấm khuôn `luoi`.

## Coverage

Quét không gian (Zwicky) trên bốn trục; Core là các AC, ô Later/Never ở Out of scope. Chân ngành: mẫu Verve CRM của
ReUI cho nút gập (wiki/decisions/0050-app-shell-theo-verve.md), cách đặt «Views» trên thanh công cụ của Linear và
Notion `[NGÀNH: Linear, Notion — chưa đối chiếu sâu]`.

- Vùng: cột thứ hai (AC-1) · dải thẻ (AC-2, AC-3, AC-4) · nút «Góc nhìn» (AC-5) · nút gập và mép cột (AC-6, AC-7, AC-8).
- Trạng thái lọc khi vào: không lọc · một trạng thái · nhiều trạng thái · có nơi chốn · có góc nhìn mở · từ đường dẫn
  (AC-2, AC-3) · góc nhìn đổi chưa lưu (AC-5).
- Khổ và giao diện: 360, 414 (AC-1, AC-4, AC-5) · 1024, 1440 (AC-1…AC-3, AC-5…AC-7) · sáng, tối (AC-1, AC-9).
- Màn khác dùng cột thứ hai: Danh bạ, Đã gửi, màn một trang — không đổi (AC-9, OOS-1).

## Đường đo

Ngưỡng sống của `opportunity.md` nối sang tiêu chí và bài đo — mỗi điều một bài đỏ khi phá:

- Cột thứ hai chỉ «Tất cả hàng» và dự án với toà, một kiểu mục, không số, không cuộn ở 1440 × 900 — số từ E1 · AC-1 bảo đảm
- Dải thẻ «Tất cả hàng» và sáu trạng thái, không số — số từ E2 · AC-2 bảo đảm
- Cùng một trạng thái lọc với ô lọc Trạng thái, khớp «Đang lọc», mở lại đúng từ đường dẫn — số từ E3 · AC-3 bảo đảm
- Góc nhìn mở từ nút «Góc nhìn», lưu, đổi tên, xoá, sáng khi đang mở — số từ E5 · AC-5 bảo đảm
- Nút gập giữa chiều cao ở mép cột, vùng bấm 28 × 48, chữ nhắc hiện ngay, giữ qua tải lại — số từ E6 · AC-6 bảo đảm
- Kéo mép đổi bề rộng cột — số từ E7 · AC-7 bảo đảm
- Lỗi chủ kho thấy có bài đỏ trước khi sửa — số từ E8 · AC-8 bảo đảm
- Bài cũ của 2c đổi chỗ đo, không bị bỏ — số từ E9 · AC-9 bảo đảm

Bỏ có tên: phần UAT của ngưỡng không đo ở vòng này — UAT một lần khi hết lộ trình MVP (lời chủ kho); Cổng Giá trị đọc
bảng này khi ấy.

## Vai × Màn

Hàng này không quyết vai nào vào màn nào; khối ghi ai gặp phần đổi trên màn mà hợp đồng chạm.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| inventory | được — cột, dải thẻ, nút «Góc nhìn», nút gập (AC-1…8) | được — như Đầu chủ | được — như Đầu chủ | được — như Đầu chủ khi vai mở Bảng hàng |

## Out of scope

- **OOS-1** — Cột thứ hai của Danh bạ (nhóm «Theo loại») và của Đã gửi: luật «cột chỉ nơi chốn» áp cả ứng dụng, nhưng
  hàng này chỉ nhận Bảng hàng; Danh bạ là một hàng sau.
- **OOS-2** — Đếm số trên thẻ trạng thái hay mục cột (luật «không số» của 2c, 2d).
- **OOS-3** — Thẻ chọn nhiều trạng thái một lúc: dải thẻ là lối tắt một trạng thái; chọn nhiều vẫn ở ô lọc cột.
- **OOS-4** — Đổi cách lưu, mở lại, đổi tên, xoá góc nhìn, hay chia sẻ góc nhìn cho người khác.
- **OOS-5** — Đổi thanh bên của App Shell hay cách cột vào ngăn trên điện thoại.

## Notes

- Sổ luật sản phẩm: hàng này không chạm SP-1, SP-3, SP-4 (không dữ liệu rời công ty, không ghi mới).
- Known limits — chọn ở Cổng Bằng chứng 2026-12-09:
  - Ngoài-1: Mô tả khái niệm góc nhìn đã lưu trong ontology vẫn nói chúng nằm ở cột thứ hai, trong khi màn hình đã đưa chúng vào nút «Góc nhìn».
  - Ngoài-3: Một lần kéo mép cột bị hệ thống ngắt giữa chừng để cột ở bề rộng chưa lưu; tải lại thì cột về bề rộng cũ.
  - Ngoài-4: Bài kiểm «cột chỉ có các khu» của E1 dùng tên dự án gõ tay, không lấy từ dữ liệu sàn thật, nên lưới an toàn mỏng hơn lời hứa.
  - Ngoài-5: Bài kiểm thẻ trạng thái sáng theo địa chỉ tự nối dữ liệu, không đi qua bảng hàng thật.
  - Ngoài-6: Bằng chứng hai lỗi cũ đỏ trước khi sửa chỉ dò sự có mặt của vài câu, không đếm theo từng khổ màn hình.
- Ngoài-1 (máy định tuyến 2026-12-09, đề xuất S4 known-limits): Mô tả nội bộ về góc nhìn đã lưu vẫn nói chúng nằm ở cột thứ hai, trong khi màn hình thật đã đưa chúng vào nút «Góc nhìn». Người dùng không thấy gì sai; chỉ người đọc tài liệu khái niệm bị hiểu nhầm. — `ontology/entities/SavedView.yaml`
- Ngoài-3 (máy định tuyến 2026-12-09, đề xuất S4 known-limits): Nếu việc kéo mép cột bị hệ thống ngắt giữa chừng, cột ở lại bề rộng đang kéo nhưng khi tải lại lại quay về bề rộng cũ. Người dùng thấy cột nhảy bề rộng một lần. — `src/components/templates/app-shell/second-column.tsx`
- Ngoài-5 (máy định tuyến 2026-12-09, đề xuất S4 known-limits): Bài kiểm tra việc thẻ trạng thái sáng đúng theo đường dẫn tự nối dữ liệu thay vì đi qua bảng hàng thật. Nếu bảng đưa sai bộ lọc cho dải thẻ thì bài kiểm tra này vẫn xanh. — `tests/app-shell-status-shortcuts.test.tsx`
- Ngoài-6 (máy định tuyến 2026-12-09, đề xuất S4 known-limits): Phần kiểm chứng rằng hai lỗi cũ đã đỏ trước khi sửa chỉ dò sự có mặt của vài câu, không đếm theo từng khổ màn hình. Người dùng không bị ảnh hưởng, chỉ là bằng chứng lỗi cũ kém chặt hơn. — `_acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh`
