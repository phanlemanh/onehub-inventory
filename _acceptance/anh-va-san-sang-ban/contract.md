---
schema_version: 1
feature: Đầu chủ tải ảnh lên hồ sơ căn, đổi ảnh bìa, gỡ ảnh và thấy căn thành Sẵn sàng bán khi đủ điều kiện
slug: anh-va-san-sang-ban
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api, ui]
screens: [inventory]
status: approved
approved_by: Manh Phan
approved_at: 2026-11-29
design_doc: docs/superpowers/specs/2026-11-29-anh-va-san-sang-ban-design.md
---

# Acceptance Contract: anh-va-san-sang-ban

## Context

Hàng 15 của `docs/plan/lo-trinh.json`; ô cơ hội `_acceptance/anh-va-san-sang-ban/opportunity.md` đã quyết «build» bởi
Manh Phan ngày 15/11/2026. Dựng trên hàng 10, 3b, 3g. Chủ kho chọn bố cục 27/11: «Theo A cộng C» (ảnh bìa và dải ảnh ở đầu
ngăn hồ sơ; mục «Hình ảnh» quản lý theo quyền; Nội bộ chỉ Đầu chủ giữ căn và Trưởng nhóm thấy; lưới không thêm cột ảnh).
Luật chạm: SP-1 (bảng ảnh và byte mới có `company_id`, luật theo dòng, qua `withCompany`); SP-4 (ảnh Nội bộ không bao giờ
ra trang khách — cửa ra dựng từ luật che). Không chạm SP-3 (người bấm gửi — hàng này không gửi gì). Thiết kế: `design_doc`.

## Criteria

- AC-1 (cross-layer): Given Đầu chủ giữ căn A mở hồ sơ A ở Bảng hàng khổ 1440, When kéo thả, chọn hay dán ba ảnh JPEG,
  PNG, WebP (một ảnh 12 MB chụp điện thoại) vào ngăn Gửi được hay Nội bộ, Then mỗi ảnh hiện «đang tải» rồi vào đúng ngăn
  theo thứ tự tải; ảnh 12 MB được thu nhỏ trên máy (cạnh dài ≤ 2048 px, mỗi yêu cầu ≤ 4 MB) nên vẫn vào; tải lại trang
  và đọc lại ở cơ sở dữ liệu thấy đúng ba dòng ảnh, đúng ngăn, đúng căn A của sàn, mỗi dòng có byte bản gốc và bản nhẹ.
- AC-2: Given một lô tệp gồm tệp đúng và tệp sai, When tải, Then máy chủ xét byte đầu tệp (không xét đuôi tên) và từ chối
  từng tệp theo ma trận viết trước — PDF đổi đuôi `.jpg`, HEIC, tệp 0 byte, tệp quá cỡ sau thu nhỏ, ảnh thứ 31 của một ngăn
  — mỗi tệp từ chối hiện tên tệp và đúng lý do từ tệp chữ của mô-đun; tệp đúng trong cùng lô vẫn lưu; không tệp nào kết
  thúc mà không có «đã lưu» hay «không lưu — lý do».
- AC-3 (cross-layer): Given căn A có ảnh Gửi được, When ảnh Gửi được đầu tiên vào, khi «Đặt làm ảnh bìa» một ảnh khác,
  và khi gỡ ảnh bìa, Then căn luôn có đúng một ảnh bìa nếu ngăn Gửi được có ảnh (ảnh đầu tự là bìa; bìa đổi theo lệnh; gỡ
  bìa thì ảnh Gửi được kế tiếp thành bìa; hết ảnh thì không có bìa); ảnh Nội bộ không bao giờ là bìa; ảnh bìa hiện ở đầu
  ngăn hồ sơ và ở thẻ căn điện thoại.
- AC-4 (cross-layer): Given căn A có ảnh, When Đầu chủ chuyển một ảnh Gửi được ↔ Nội bộ (sang Gửi được phải xác nhận
  một chạm «Ảnh này sẽ gửi được cho khách»), hay «Gỡ ảnh» rồi xác nhận, Then chuyển ngăn đổi đúng một dòng và huỷ xác nhận
  thì không đổi gì; gỡ xoá hẳn byte bản gốc và bản nhẹ, giữ dòng ảnh đánh dấu đã gỡ cùng người và lúc gỡ, và
  ảnh ấy không còn ở bất kỳ lần đọc nào (hồ sơ, thẻ, link ký cũ trả 404).
- AC-5: Given bảng ca viết trước của vai × việc (design doc mục 3: Đầu chủ giữ căn, Đầu chủ khác, Trưởng nhóm, Đầu khách,
  Quản trị sàn × xem Gửi được, xem Nội bộ, tải, gỡ, đặt bìa, chuyển ngăn — mỗi ô trên bốn tình trạng giữ căn: có người giữ,
  chưa ai giữ, lần chào mới nhất đã đóng, vừa đổi người giữ), When từng vai gọi đúng cửa API và đọc thẳng bảng
  bằng vai ứng dụng, Then mỗi ô trả đúng đáp án của bảng; người không được xem Nội bộ nhận 0 dòng và 0 byte Nội bộ từ cơ
  sở dữ liệu (không phải chỉ ẩn trên màn); hàm cơ sở dữ liệu và bản TypeScript đọc cùng một tệp bảng ca.
- AC-6: Given hai sàn X, Y cùng có căn trùng mã, When người của Y đọc, thêm, gỡ, đổi bìa ảnh hay byte của X qua API và qua
  vai ứng dụng, Then đều bị từ chối hay ra 0 dòng; bộ kiểm cách ly `tests/db` có ca cho mỗi bảng mới; link xem ảnh sống 60
  giây; ảnh Nội bộ trả `Cache-Control: private, no-store`.
- AC-7 (cross-layer): Given căn A có ảnh ở cả hai ngăn, When cửa ra cho trang khách `publicPhotosOf` đọc ảnh của A, Then
  chỉ ảnh Gửi được (bìa đứng đầu) ra khỏi hàm, không trường nội bộ nào (người tải, ngăn, ghi chú); phá thử cho hàm đọc cả
  Nội bộ thì bài đỏ với thông điệp ghim.
- AC-8 (cross-layer): Given hồ sơ căn của lần chào Chưa đủ để rao hay Tạm giữ và người xem có `activateListing` trên căn,
  When bấm «Sẵn sàng bán», Then thiếu thì khung «Còn thiếu» liệt đúng các điều thiếu theo `readyToList` (Giá chào, Điều
  kiện phí, Pháp lý, Tình trạng sử dụng — bảng 16 tổ hợp viết trước), mỗi điều đưa tới ô sửa, không đổi trạng thái; đủ thì
  đúng một lệnh đổi sang Đang bán, đọc lại ở cơ sở dữ liệu thấy Đang bán; chuyển sang căn khác thì khung «Còn thiếu» của
  căn trước không còn; người không có quyền không thấy nút.
- AC-9 (cross-layer): Given lần chào thiếu ít nhất một điều kiện, When đưa vào Đang bán qua mọi cửa ghi — `PATCH
  /api/v1/listings/[id]`, trình sửa ô Trạng thái ở Bảng hàng, nhập tệp có dòng «Đang bán» — Then máy chủ từ chối với mã
  `not-ready` kèm danh sách thiếu (ô lưới hiện danh sách ấy, dòng nhập giữ Chưa đủ để rao kèm dấu cần người), cả ba cửa đi
  qua đúng một hàm `readyToList`; lần chào đủ thì cả ba cửa cho vào như trước hàng này; mọi nấc nguồn mà bảng nấc cho
  vào Đang bán đều được thử; căn đang Đang bán mà bị xoá một điều kiện (hay đặt giá trống) thì lệnh sửa bị từ chối
  `not-ready` và căn giữ nguyên (theo Hỏi-2).
- AC-10 (ui-observed): Given bản chạy của dãy với căn mẫu có 0, 1 và 6 ảnh, When mở hồ sơ ở khổ 360, 768, 1280, 1440,
  sáng và tối, Then căn 0 ảnh hiện ô thấp «Chưa có ảnh» (kèm «Tải ảnh» khi có quyền) không đẩy số liệu xuống; căn có ảnh
  hiện ảnh bìa và dải ảnh nhỏ ở đầu ngăn, bấm mở xem toàn màn, phím ← → Esc và vuốt chạy, đóng thì tiêu điểm về ảnh vừa
  mở; mục «Hình ảnh» có hai ngăn với người được xem Nội bộ và một ngăn với Đầu khách; thẻ điện thoại hiện ảnh bìa; không
  cột ảnh trên lưới; bài axe sáng và tối không lỗi.

## Vai × Màn

Chép từ bảng «Ai thấy, ai làm gì» của design doc mục 3, chủ kho duyệt ở Cổng Phạm vi 29/11 (Hỏi-3); không thêm quyết định.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — xem ngăn Gửi được; căn mình giữ: xem Nội bộ, tải, gỡ, đặt bìa, chuyển ngăn, bấm «Sẵn sàng bán»; căn chưa ai giữ: sửa ngăn Gửi được | được — chỉ xem ngăn Gửi được | được — xem cả hai ngăn, tải, gỡ, đặt bìa, chuyển ngăn, bấm «Sẵn sàng bán» ở mọi căn | được — chỉ xem ngăn Gửi được, như Bảng hàng chỉ đọc |

## Coverage

Quét theo khuôn hộp hình thái (trục × giá trị) của `morphological-scan`, phiên tự dựng trục — chưa gọi skill (dòng sổ
`descope` «quét tay»); sáu trục:

- Vòng đời ảnh: tải · xem · đặt bìa · chuyển ngăn · gỡ → AC-1, AC-3, AC-4, AC-10.
- Ngăn × vai: Gửi được / Nội bộ × năm vai × sáu việc → AC-5 (bảng ca toàn phần).
- Tệp vào: loại đúng / sai / rỗng / quá cỡ / quá số → AC-1, AC-2.
- Cửa ra: hồ sơ, thẻ điện thoại, xem toàn màn, trang khách → AC-3, AC-7, AC-10.
- Cửa vào Đang bán: nút · ô lưới · API · nhập tệp × đủ / thiếu từng điều → AC-8, AC-9.
- Cách ly sàn: AC-6. Lưới không cột ảnh, ngăn «Từ danh mục», kéo đổi thứ tự, Zalo chia sẻ: Out of scope.
- [CE chưa kiểm chứng] Ảnh của căn chờ khớp đi theo khi khớp vào căn danh mục: ghi ở design doc mục 1, kiểm trong AC-1
  bằng một ca của bài DB, không thành AC riêng.

## Đường đo

- Tải lên, đặt bìa, gỡ trên bản dev của dãy (byte trong cơ sở dữ liệu) · số từ E1, E4, E5 (bài DB) · AC-1, AC-3, AC-4 bảo đảm.
- Xem ảnh và ảnh bìa ở đầu hồ sơ, thẻ điện thoại, xem ảnh lớn · số từ E2 (bài trình duyệt) và E12 (nhìn) · AC-3, AC-10 bảo đảm.
- Cửa kho ảnh thật (gỡ xoá cả hai bản, link hết hạn, thiếu khoá) · số từ E14 (kho giả ghi lời gọi) · AC-4, AC-6 bảo đảm.
- Bản thật chưa đo cho tới khi chủ kho đặt khoá: lúc ấy một lượt kiểm chỉ đọc trên bản thử (tải, xem, gỡ một ảnh giữ chỗ), ghi ở Cổng Bằng chứng · AC-1, AC-4.
- Vế «pháp lý và tình trạng sử dụng điền ở hàng 3g» đã đo ở hồ sơ 3g; hàng này chỉ đọc hai trường ấy · AC-8, AC-9.

## Out of scope

- Gửi link và trang khách (hàng 16) — hàng này chỉ dựng cửa `publicPhotosOf` và bài của nó.
- Ngăn «Từ danh mục» và ảnh mặt bằng của Danh bạ (Danh bạ chưa có ảnh).
- Kéo đổi thứ tự ảnh (theo khuyến nghị Hỏi-4); chia sẻ thẳng từ app Zalo (Hỏi-5).
- Số ảnh tối thiểu để lên bán do sàn đặt (chỉ khi Hỏi-2 chọn «đòi ảnh»).
- Cột ảnh trên lưới; ảnh khi ngoại tuyến.

## Notes

- Mã chạm `src/modules/listings/**` và migration mới chờ 3h (#137) vào main; số migration do G cấp: hàng này nhận 024 (3h giữ 020, 021; 3c giữ 022; 19b giữ 023).
- Chưa đo đường nền vì máy bận (G-2911-15: dãy R đang chạy làn ghim của 3h); sẽ đo trước lượt chấm, khi G báo máy rảnh.
- Bản thật cần chủ kho tạo bucket riêng tư và khoá S3 của Storage trên hai dự án Supabase (Hỏi-1); thiếu khoá thì mục ảnh
  báo «Kho ảnh chưa sẵn sàng», phần còn lại chạy.
