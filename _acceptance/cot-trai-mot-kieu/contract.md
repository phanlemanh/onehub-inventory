---
schema_version: 1
feature: Nhân viên sàn mở Bảng hàng, Liên hệ hay Cài đặt và gặp cùng một kiểu cột trái — tên nhóm in hoa, mỗi mục có biểu tượng hoặc chấm màu, thẳng một lề, không ghi số
slug: cot-trai-mot-kieu
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: []
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-18
design_doc: _acceptance/cot-trai-mot-kieu/design.md
---

# Acceptance Contract: cot-trai-mot-kieu

## Context

Hàng lộ trình BH-3, đợt `bo-cuc-bang-hang`, mốc «Ra mắt» 21/12. Chủ kho 16/12: «Tôi không nghĩ bỏ cột trái nên sắp xếp
lại để đồng nhất giao diện ở Liên Hệ», tên nhóm «IN HOA» như mẫu Verve, cột trái «Không ghi số»; sau khi nhận ảnh ba màn
và được nói tên nhóm in hoa trái hai luật thiết kế, chủ kho trả lời câu «Chốt kiểu cột trái này cho cả ứng dụng?»: «Chốt
như bản thử». Người dùng: mọi nhân viên sàn (Đầu chủ, Đầu khách, Trưởng nhóm, Quản trị sàn) trên máy tính và điện thoại.

Hình mẫu đã chốt: commit `8caf16d1` của nhánh `claude/ban-thu-bo-cuc-bang-hang` (luật đợt «Mọi hàng BH đọc bản thử như
BH-1»). Chỗ bản thử đã trả lời thì theo, không hỏi lại; phần `TRIAL` của bản thử (sàn mẫu thấy mọi màn khi chưa đăng
nhập, Cài đặt mở ở Giao diện) không mang sang.

Hàng đứng trên BH-1 (`bang-hang-cot-trai-gap`, #350): BH-1 dựng dòng dự án có biểu tượng, nhãn «Dự án» và cây gập của
Bảng hàng; BH-3 làm kiểu chung cho mọi cột trái và hai màn còn lại. Mã của hàng chỉ viết sau khi BH-1 gộp.

Source input: hàng BH-3 của `docs/plan/lo-trinh.json` · `opportunity.md` · `design.md` của hồ sơ ·
`docs/tri-thuc/raw/2026-12-17-bo-cuc-bang-hang/{dau-bai,loi-chu-kho}.md` · bản thử `8caf16d1`.

## Criteria

- **AC-1** — Given Bảng hàng, Liên hệ và Cài đặt, When mở màn, Then mọi tên nhóm ở cột trái hiện IN HOA, cỡ 12 px, bằng
  kiểu chữ: chữ trong nhãn giữ nguyên cách viết của `ontology/labels.yaml` (trình đọc màn hình và phép so chữ đọc «Cá
  nhân», «Sàn», «Loại liên hệ», «Bảng hàng», «Dự án» như cũ); không nhãn nào trong `ontology/labels.yaml` bị sửa.
- **AC-2** — Given cột trái của ba màn, When mở màn, Then mỗi mục cấp một bắt đầu bằng một biểu tượng hay một chấm màu
  (chỉ để nhìn, trình đọc màn hình bỏ qua), rồi tên; mọi mục cấp một của một cột đứng thẳng một lề (mép trái biểu tượng
  lệch nhau không quá 1 px, và thẳng lề với tên nhóm); không vạch dọc bên trái mục cấp một; không mục nào mang số.
- **AC-3** — Given Liên hệ, When mở cột trái, Then nhóm thứ hai mang tên nhãn «Loại liên hệ» (`ContactTypes`) thay cho chữ
  viết cứng «Theo loại»; bốn mục Chủ bán, Chủ cho thuê, Người mua, Người thuê đúng thứ tự cũ, mỗi mục một chấm màu riêng
  lấy từ màu biểu đồ của bộ thương hiệu, không hai chấm trùng màu, thấy ở cả sáng và tối; «Tất cả liên hệ» có biểu
  tượng; bấm mục nào mở đúng địa chỉ cũ và mục ấy sáng.
- **AC-4** — Given mỗi vai (Đầu chủ, Đầu khách, Trưởng nhóm, Quản trị sàn) và một phiên không có vai sàn, When mở cột trái
  của ba màn, Then tập mục hiện ra và thứ tự của chúng đúng như trước hàng này (C-4: mỗi mục theo quyền của chính nó, nhóm
  không còn mục thì không vẽ); `/settings` vẫn mở Hồ sơ của tôi.
- **AC-5** — Given ba màn ở 360, 414 (ngăn ☰), 1024 và 1440, sáng và tối, When mở cột trái, Then AC-1 và AC-2 đúng ở cả
  bốn khổ; mục đang mở sáng; chấm và biểu tượng thấy được ở tối; axe không có lỗi nặng mới trên ba màn.
- **AC-6** — Given chỗ nằm trong chỗ (danh sách con của một mục, hàng 2d) và cây nơi của Bảng hàng do BH-1 dựng, When mở
  màn, Then mục bên trong giữ cách lồng của mình (chỉ mục cấp một đổi kiểu); Bảng hàng sau hàng này chỉ khác bản BH-1 ở
  tên nhóm in hoa; đường dẫn, góc nhìn, câu trống của nhóm và nhãn «đã đổi» ở cuối mục vẫn như cũ; bài cũ đọc cột trái
  xanh — bài cũ chỉ được đổi bộ chọn của mục cấp một (từ danh sách con sang danh sách cấp một), không bỏ ca nào, không nới
  phép so nào; mỗi bài đổi ghi ở Notes.
- **AC-7** — Given luật thiết kế của kho, When hàng gộp, Then `design/ia.md` C-2 ghi cột trái là cách chia chính của màn
  (không chỉ liệt kê chỗ; giữ «màn một trang không có cột trái»), C-3 ghi kiểu chung (tên nhóm in hoa, biểu tượng hay
  chấm, một lề, không số); `design/decisions.yaml` sửa `second-column-only-places` theo C-2 mới và thêm một dòng cho kiểu
  cột trái kèm lời chủ kho 16/12; `design/language.md` dòng «Viết hoa» ghi ngoại lệ chỉ cho tên nhóm ở cột trái; luật
  `shadcn/no-restyle` không bị tắt hay nới; một phép kiểm đỏ khi chữ in hoa bằng kiểu chữ xuất hiện ngoài tên nhóm cột
  trái.

## Coverage

Quét không gian (Zwicky) trên năm trục; Core là các AC, ô Later/Never ở Out of scope. Chân ngành: cột thứ hai của mẫu
Verve CRM của ReUI (tên nhóm in hoa, chấm màu cho nhóm) `[NGÀNH: Verve CRM contacts — đối chiếu bằng ảnh ở bản thử]`.

- Màn: Bảng hàng (AC-1, AC-6) · Liên hệ (AC-1…AC-3) · Cài đặt (AC-1, AC-2, AC-4).
- Phần của cột: tên nhóm (AC-1) · mục cấp một (AC-2, AC-3) · mục lồng và cây nơi (AC-6) · câu trống và nhãn «đã đổi» (AC-6).
- Ai xem: bốn vai và phiên không vai (AC-4).
- Khổ và giao diện: 360, 414, 1024, 1440 · sáng, tối (AC-5).
- Luật và sổ: ia.md, language.md, decisions.yaml, lint (AC-7).

## Đường đo

Ngưỡng sống của `opportunity.md` nối sang tiêu chí và bài đo — mỗi điều một bài đỏ khi phá:

- Tên nhóm in hoa cỡ 12 px bằng kiểu chữ, không sửa nhãn — số từ E1 · AC-1 bảo đảm
- Mục cấp một của ba màn thẳng một lề, có biểu tượng hay chấm, không vạch dọc, không số — số từ E2, E3 · AC-2, AC-3 bảo đảm
- Mục vẫn hiện theo quyền như trước — số từ E4 · AC-4 bảo đảm
- Đủ bốn khổ, sáng và tối — số từ E5 · AC-5 bảo đảm
- ia.md C-2, language.md và decisions.yaml ghi ngoại lệ chỉ cho tên nhóm cột trái — số từ E7 · AC-7 bảo đảm

Bỏ có tên: phần UAT của ngưỡng không đo ở vòng này — UAT một lần khi hết lộ trình MVP (lời chủ kho); Cổng Giá trị đọc
bảng này khi ấy.

## Vai × Màn

Hàng không khai màn: nó đổi khuôn App Shell (cột trái dùng chung), không đổi màn nào và không quyết vai nào vào màn nào.
Mọi màn có cột trái mang khuôn ấy — Bảng hàng, Liên hệ, và các chỗ của Cài đặt (Hồ sơ của tôi, Giao diện, Các sàn của
tôi, Thành viên, Bàn giao, Bảng quyền, Nhật ký quản trị, lớp sàn, Nạp tệp). Ai thấy mục nào của cột vẫn như trước, đo ở
AC-4 cho bốn vai (Đầu chủ, Đầu khách, Trưởng nhóm, Quản trị sàn) và phiên không vai; ba màn được đo ở AC-1…AC-6.

## Out of scope

- **OOS-1** — Cây gập của Bảng hàng, biểu tượng dòng dự án, vạch kéo ở mép cột: hàng BH-1.
- **OOS-2** — Chữ in hoa ở chỗ khác ngoài tên nhóm cột trái (nhãn nhóm của lưới, của ô gợi ý, đầu cột bảng): ngoại lệ chỉ
  cho tên nhóm cột trái (lời chủ kho 16/12 21:52).
- **OOS-3** — Sửa chữ nào trong `ontology/labels.yaml`: không sửa; in hoa chỉ là kiểu chữ.
- **OOS-4** — Gập ở cột trái của Liên hệ và Cài đặt: chỉ cột của Bảng hàng gập (BH-1).
- **OOS-5** — Mục Đã gửi trên dải biểu tượng: đã rời dải từ hàng 16a, chờ ZL-8; khi trở lại, nó theo kiểu này.
- **OOS-6** — Phần `TRIAL` của bản thử: sàn mẫu thấy mọi màn khi chưa đăng nhập, `/settings` mở ở Giao diện.

## Notes

- Hàng không có migration, không đọc hay ghi dữ liệu mới; ba luật sản phẩm không bị chạm (chỉ đổi cách vẽ khung).
- Phát hành: BH-1 chỉ ra bản phát hành cùng hàng này (giám sát giữ thứ tự, LUAT đợt 18/12 ~10:00).
- Bản thử đổi `layout.tsx`, `settings/appearance/page.tsx`, `next.config.ts` chỉ cho phần `TRIAL`: không mang sang.
- Bài cũ đổi bộ chọn (soát cả kho 19/12 trên `9b0ef1a9`, sau khi BH-1 gộp): `tests/dia-ly.test.tsx` (tên nhóm nay nằm
  trong `column-group-head`, nên tìm tên nhóm bằng bộ chọn ấy thay cho `group-label`), `tests/e2e-db/khuon-tao-moi.spec.ts`
  (mục của ngăn điện thoại đọc bằng `nav:has(column-group-head)` thay cho danh sách con; phép đếm «thanh dọc không có mục Nạp tệp» loại mục của cột trái bằng `:not(nav:has(column-group-head) *)`, vì mục cấp một của cột trái nay cùng kiểu nút với thanh dọc). `tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts`
  không phải đổi: BH-1 đã đổi bộ chọn của cột Bảng hàng. Bài đọc tên nhóm bằng `textContent` không đổi.
- Sửa sau ký (19/12, trước lượt 4): bài E6 so với bản nhánh chính gộp lần cuối (`535e52d6`), đúng chữ «so với
  merge-base» của eval đã ký; mốc cũ `9b0ef1a9` tính phần #353 đổi `tests/e2e-db/dia-ly.spec.ts` vào hàng này. Lần gộp
  nhánh chính sau dời mốc trong chính commit gộp.
- Sửa sau ký (19/12, trước lượt 4): `paths` của E1–E7 có thêm `_acceptance/cot-trai-mot-kieu/rang/**`, vì bảy eval chạy
  bằng tệp lệnh ở đó: tệp lệnh đổi thì eval chạy lại, không mang kết quả cũ sang.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-19:
  - Ngoài-16: hai trong mười trường hợp vai và màn từng được báo là đã kiểm mà chưa kiểm; có thể cùng gốc với mục đã sửa ở lượt 2, chưa chứng.
