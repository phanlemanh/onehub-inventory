---
schema_version: 1
feature: "Nhân viên sàn xem hồ sơ của mình và các sàn mình thuộc, và đổi sàn từ đó, trong nhóm «Cá nhân» của Cài đặt"
slug: ho-so-va-cac-san-cua-toi
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui]
screens: [profile, my-companies, appearance]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-08
design_doc: _acceptance/ho-so-va-cac-san-cua-toi/design.md
---

# Acceptance Contract: ho-so-va-cac-san-cua-toi

## Context

Hàng IA-2 của lộ trình (mốc «Bỏ Sheet» 14/12), phần cá nhân của lối A trên trang Kiến trúc thông tin chủ kho duyệt
2026-12-04. Hàng IA-1 đã dựng mục Cài đặt cuối dải biểu tượng với hai nhóm «Cá nhân» và «Sàn»; nhóm «Cá nhân» hôm nay chỉ
có Giao diện. Hàng này thêm hai chỗ vào nhóm ấy: **Hồ sơ của tôi** (tên, email) và **Các sàn của tôi** (các sàn mình thuộc, chuyển
sang sàn khác). Thêm hai khái niệm vào bảng nhãn: `Profile` «Hồ sơ của tôi», `MyCompanies` «Các sàn của tôi» (Hỏi-3). Ba trang
của nhóm dùng chung khối «hàng cài đặt» tách từ Giao diện (luật 32 của đợt). Không đổi cơ sở dữ liệu.

Thiết kế: `_acceptance/ho-so-va-cac-san-cua-toi/design.md`. Luật sản phẩm: không luật nào bị chạm.

«Vai» = bốn vai của bảng quyền: Đầu chủ (ListAgent), Đầu khách (BuyerAgent), Trưởng nhóm (TeamLead), Quản trị sàn
(CompanyAdmin). «Bốn khổ» = 360, 414, 1024, 1440. Người mẫu: «[Tên] Hai Sàn» là Quản trị sàn ở «[Sàn A]» và Đầu khách ở
«[Sàn B]»; «[Tên] Một Sàn» chỉ thuộc «[Sàn A]».

## Criteria

- **AC-1 — Nhóm «Cá nhân» có ba chỗ.** Given người đã đăng nhập, mỗi vai · When mở Cài đặt ở bốn khổ · Then nhóm «Cá nhân»
  của cột thứ hai (ở 360 và 414: trong ngăn ☰) có đúng ba mục theo thứ tự Hồ sơ của tôi, Giao diện, Các sàn của tôi, cùng một kiểu,
  không mục nào mang số; nhóm «Sàn» giữ nguyên như IA-1.
- **AC-2 — Cài đặt mở Hồ sơ của tôi.** Given người đã đăng nhập · When mở `/settings`, hay bấm «Cài đặt» trong menu tài khoản ·
  Then màn mở `/settings/profile`, mục Hồ sơ của tôi sáng. (Theo Hỏi-1; chủ kho chọn giữ Giao diện mở đầu thì tiêu chí đổi thành
  `/settings/appearance` và thứ tự AC-1 đổi theo.)
- **AC-3 — Hồ sơ của tôi cho thấy mình là ai.** Given «[Tên] Hai Sàn» đã đăng nhập · When mở `/settings/profile` · Then đầu trang
  đọc «Cài đặt › Hồ sơ của tôi», thẻ trình duyệt «Hồ sơ của tôi»; có hàng «Tên» mang tên của người và hàng «Email» mang email đăng nhập,
  chỉ xem, không ô sửa; người chưa đăng nhập mở địa chỉ ấy thì qua đăng nhập rồi về đúng `/settings/profile`.
- **AC-4 — Các sàn của tôi liệt kê mọi sàn mình thuộc.** Given «[Tên] Hai Sàn» đang làm ở «[Sàn A]» · When mở
  `/settings/companies` · Then đầu trang đọc «Cài đặt › Các sàn của tôi»; có đúng hai hàng, theo thứ tự của danh sách đổi
  sàn ở thanh trên; hàng «[Sàn A]» mang «Đang làm» và không có nút; hàng «[Sàn B]» có nút «Đổi sang» với tên truy cập
  «Đổi sang [Sàn B]»; người chưa đăng nhập qua đăng nhập rồi về đúng `/settings/companies`.
- **AC-5 — Chuyển sàn từ trang ra đúng sàn, giữ quyền của vai ở sàn mới.** (cross-layer) Given «[Tên] Hai Sàn» đang ở
  `/settings/companies` của «[Sàn A]», thấy mục Thành viên ở nhóm «Sàn» · When bấm «Đổi sang [Sàn B]» · Then phiên trên
  máy chủ đổi sang «[Sàn B]»; màn vẫn ở `/settings/companies`, «Đang làm» sang hàng «[Sàn B]», hàng «[Sàn A]» có nút
  «Đổi sang»; tên sàn ở thanh trên là «[Sàn B]»; nhóm «Sàn» theo vai Đầu khách — không còn Thành viên, Nạp tệp; mở thẳng
  `/settings/members` thì nhận «Không đủ quyền»; chuyển lại «[Sàn A]» thì Thành viên trở lại.
- **AC-6 — Thuộc một sàn: thấy trang, không thấy lối đổi.** Given «[Tên] Một Sàn» · When mở `/settings/companies` · Then có
  đúng một hàng «[Sàn A]» mang «Đang làm», không nút «Đổi sang» nào trên trang; mục Các sàn của tôi vẫn có trong nhóm
  «Cá nhân». Phiên chưa chọn sàn thì mọi hàng có «Đổi sang», không hàng nào «Đang làm»; danh sách rỗng thì trang có câu
  «Bạn chưa thuộc sàn nào. Nhờ quản trị sàn mời bạn.»
- **AC-7 — Chuyển hỏng thì nói ra, không đổi gì.** Given trang Các sàn của tôi · When bấm «Đổi sang» mà máy chủ trả lỗi ·
  Then hàng nào vẫn ở hàng ấy, «Đang làm» không đổi, dưới danh sách hiện một câu nói chuyện gì xảy ra, vì sao và làm gì
  tiếp, theo lý do: máy chủ lỗi «Chưa đổi được sàn — máy chủ báo lỗi. Bạn thử lại sau ít phút.»; không còn thuộc sàn ấy
  «Chưa đổi được sàn — bạn không còn thuộc [Sàn B]. Tải lại trang để thấy danh sách mới.»; phiên hết «Chưa đổi được sàn —
  phiên đăng nhập đã hết. Bạn đăng nhập lại rồi đổi lại.»; mất mạng «Chưa đổi được sàn — mất kết nối mạng. Có mạng lại thì
  bấm «Đổi sang» lần nữa.»; trong lúc chờ máy chủ, mọi nút «Đổi sang» tắt.
- **AC-8 — Chữ lấy từ bảng nhãn.** Given mã nguồn · When kiểm chữ · Then «Hồ sơ của tôi» và «Các sàn của tôi» đọc từ
  `ontology/labels.yaml` (`Profile`, `MyCompanies`) ở cột thứ hai, đầu trang, thẻ trình duyệt; câu và chữ không phải tên
  khái niệm («Tên», «Email», «Đang làm», «Đổi sang», câu báo) nằm trong `src/app/(app)/settings/copy.ts`; không nhãn nào
  gõ cứng trong `src`.
- **AC-9 — Ba trang cùng một khối hàng cài đặt.** Given ba chỗ của nhóm «Cá nhân» · When mở từng chỗ · Then mỗi hàng là
  khối dùng chung `settings-row` (tiêu đề và mô tả bên trái, giá trị hay điều khiển ở cuối hàng); Giao diện qua khối ấy vẫn
  cho đúng những gì IA-1 đã đo (một hàng «Chế độ màu», ba lựa chọn, giữ qua tải lại).
- **AC-10 — Đọc được ở bốn khổ, sáng và tối.** Given Hồ sơ của tôi và Các sàn của tôi · When mở ở bốn khổ, sáng và tối, với tên
  người và tên sàn dài 60 ký tự · Then axe (wcag2a, wcag2aa) không lỗi serious hay critical; ở 360 và 414 không cuộn ngang;
  tên dài xuống dòng, không bị cắt; nút «Đổi sang» đủ 44 px chiều cao chạm ở 360 và 414.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| profile | được — xem tên và email của mình, không ô sửa | được — xem tên và email của mình, không ô sửa | được — xem tên và email của mình, không ô sửa | được — xem tên và email của mình, không ô sửa |
| my-companies | được — xem các sàn mình thuộc, chuyển sang sàn khác | được — xem các sàn mình thuộc, chuyển sang sàn khác | được — xem các sàn mình thuộc, chuyển sang sàn khác | được — xem các sàn mình thuộc, chuyển sang sàn khác |
| appearance | được — chọn Sáng, Tối, Theo thiết bị như IA-1 | được — chọn Sáng, Tối, Theo thiết bị như IA-1 | được — chọn Sáng, Tối, Theo thiết bị như IA-1 | được — chọn Sáng, Tối, Theo thiết bị như IA-1 |

## Coverage

Trục (quét không gian AC theo khuôn entity-feature: chỗ × lối vào × số sàn × kết cục × khổ):

- Chỗ: Hồ sơ của tôi · Giao diện · Các sàn của tôi → AC-1, AC-3, AC-4, AC-9.
- Lối vào: cột thứ hai · gốc `/settings` · menu tài khoản · gõ địa chỉ · chưa đăng nhập → AC-1, AC-2, AC-3, AC-4.
- Số sàn của người: 0 · 1 · 2+ · phiên chưa chọn sàn → AC-4, AC-6. Người thuộc 0 sàn không đăng nhập được (cửa đăng nhập
  trả «no-company»); 0 sàn chỉ tới được khi người bị gỡ khỏi sàn cuối cùng lúc phiên còn sống — E2 dựng đúng ca ấy.
- Kết cục đổi sàn: được · hỏng · đang chờ → AC-5, AC-7.
- Vai ở sàn mới khác vai ở sàn cũ → AC-5 (cross-layer).
- Khổ × giao diện: 4 khổ × sáng/tối, chữ dài → AC-10.
- Chữ: nhãn mới, câu → AC-8.

[CE chưa kiểm chứng] Vai ở từng sàn (không chỉ sàn đang làm) không có trên trang — xem Out of scope.

## Out of scope

- Sửa tên, ảnh đại diện, email trên trang Hồ sơ của tôi (sửa tên là việc của Quản trị sàn ở Thành viên).
- Hiện vai của mình ở từng sàn trên Các sàn của tôi (cần truy vấn mới qua cửa `identity`).
- Rời sàn, tạo sàn mới, xin vào sàn.
- Thông báo (để sau MVP, theo ô cơ hội).
- Đổi cách đổi sàn ở thanh trên và trong menu tài khoản (giữ nguyên).

## Đường đo

- Ngưỡng sống của ô cơ hội («Ở 360, 414, 1024, 1440, sáng và tối: nhóm của người có hồ sơ (tên, thư), Giao diện và các
  sàn mình thuộc; đổi sàn từ trang ấy ra đúng sàn và giữ quyền của vai ở sàn mới; người thuộc một sàn vẫn thấy trang, không
  thấy lối đổi; chữ lấy từ bảng nhãn») · số từ bài trình duyệt có Postgres của dãy (E2, E4) và ảnh (E5) · AC-1, AC-3,
  AC-4, AC-5, AC-6, AC-8, AC-10 bảo đảm.

## Notes

- Known limits — chọn ở Cổng Bằng chứng 2026-12-08:
  - Ngoài-1: nếu người thuộc một sàn bỗng thấy nút «Đổi sang», bài trình duyệt vẫn đỏ nhưng câu báo lỗi không nói rõ lý do.
  - Ngoài-2: tên người hay tên sàn rất dài bị cắt theo chiều dọc thì bài kiểm chưa bắt được.
  - Ngoài-3: lối tắt «Cài đặt» trong menu tài khoản có thêm một bài kiểm đọc mã nguồn, có thể báo sai khi định dạng mã đổi; bài trình duyệt vẫn bảo vệ lối tắt.
  - Ngoài-4: tên thẻ trình duyệt của trang Các sàn của tôi chưa có bài kiểm riêng.
