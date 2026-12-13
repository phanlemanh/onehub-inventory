---
schema_version: 1
feature: Đầu khách chọn căn rồi chép phần công khai của từng căn để gửi cho khách, hoặc trên điện thoại bấm gửi qua bảng chia sẻ kèm ảnh Gửi được; không còn tạo link
slug: chep-cho-khach
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui]
screens: [inventory]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-11
design_doc: docs/superpowers/specs/2026-12-11-chep-cho-khach-design.md
---

# Acceptance Contract: chep-cho-khach

## Context

Hàng 16a của lộ trình (K2), quyết định 0078: gửi căn cho khách chỉ còn chép hoặc Zalo, dựng từ luật ẩn. Hàng này đổi ngăn
«Gửi cho khách» của hàng 16: bỏ tạo link, thêm «Chép» trên máy tính và «Gửi» kèm ảnh «Gửi được» trên điện thoại. Chọn
căn ở cột # của Bảng hàng (lối C2), «bấm ô là chọn ô» và một nút «Sửa» giữ nguyên. Hợp đồng viết theo khuyến nghị của bốn
câu Hỏi ở design doc; chủ kho đổi câu nào thì tiêu chí ấy đổi theo trước khi duyệt.

Source input: hàng 16a của `docs/plan/lo-trinh.json`, ô cơ hội `opportunity.md`, quyết định
`wiki/decisions/0078-bo-trang-khach-gui-qua-chep-hoac-zalo.md`, tri thức `docs/tri-thuc/wiki/chu-de/da-gui-va-trang-khach.md`.

## Criteria

- AC-1 (cross-layer): Given một căn có đủ mọi trường của căn, kể cả mã căn, số tầng đúng, người giữ căn, tên và số của
  chủ, ghi chú, ngày xác nhận, giá chốt, pháp lý, trường riêng của sàn, When trang Bảng hàng dựng ngăn «Gửi cho khách»
  cho căn ấy, Then chữ chép của căn được dựng ở máy chủ bằng luật ẩn trong mô-đun gửi khách và chỉ mang các trường của
  danh sách đã duyệt (loại hình, phòng ngủ, toà, dự án, diện tích, hướng, nội thất, nấc tầng, giá); không giá trị nào của
  một trường ngoài danh sách có mặt trong chữ ấy, và máy khách không nhận bản nào khác của phần chép.
- AC-2: Given ô tầng của căn là «7», «15A», «28» hay trống, When luật ẩn dựng phần công khai, Then chữ chỉ ghi nấc tầng
  (theo ngưỡng đã duyệt ở Hỏi-1) và không bao giờ ghi số tầng; ô tầng trống thì bỏ hẳn phần tầng.
- AC-3 (cross-layer): Given một căn có ảnh «Gửi được» và ảnh «Nội bộ», When ngăn xin ảnh gửi kèm của căn, Then máy chủ
  chọn ảnh bằng luật ảnh công khai của mô-đun căn (hàng 15) và trình duyệt chỉ nhận ảnh «Gửi được» đang dùng, ảnh bìa
  trước; không mã nào của ảnh «Nội bộ» tới trình duyệt dù người xem được ảnh nội bộ; gói chia sẻ có nhiều nhất 10 ảnh, tên
  tệp theo thứ tự (`can-1-anh-1.jpg`) không mang mã nào.
- AC-4: Given Đầu khách tích ba căn gửi được trên Bảng hàng ở máy tính, When bấm «Gửi cho khách» rồi «Chép» của một căn
  và «Chép tất cả», Then ngăn hiện trước đúng chữ khách sẽ nhận; bộ nhớ tạm nhận đúng chữ ấy (lời nhắn rồi phần công
  khai các căn theo thứ tự tích, đánh số); ngăn báo «Đã chép — dán vào Zalo để gửi.» và giữ mở; chỉ căn đã chép mang dấu
  «Đã chép»; ngăn không còn ô link, «Tạo link» hay «Chép link»; ở máy tính ngăn nói ảnh gửi kèm trên điện thoại, ở điện
  thoại có «Gửi» thì không có câu ấy.
- AC-5: Given điện thoại chia sẻ được tệp, When Đầu khách mở ngăn rồi bấm «Gửi» của một căn, Then bảng chia sẻ của máy mở
  ngay trong cú bấm với chữ của căn và ảnh «Gửi được» của căn; người chọn người nhận và bấm gửi (SP-3); huỷ bảng chia sẻ thì
  ngăn như cũ, bấm lại được; ảnh chưa tải được thì gửi chỉ chữ kèm câu nói rõ; máy không chia sẻ được tệp thì không có
  «Gửi», chỉ «Chép».
- AC-6 (cross-layer): Given ngăn «Gửi cho khách» mở ở mọi trạng thái, When Đầu khách chép, gửi, bỏ căn hay đóng ngăn, Then
  màn không gửi yêu cầu nào tới cửa ghi Lần gửi, không dòng Lần gửi nào được ghi, và bảng Lần gửi cùng migration 029 không
  đổi.
- AC-7: Given vòng đời của Link đã gửi và lộ trình, When hàng này xong, Then ô «gỡ» của Link đã gửi theo lời chốt ở Hỏi-2
  và không trỏ hàng 18; luật người nhận trỏ hàng ZL-8; lộ trình không còn hàng 18 và không hàng nào dựng trên «18»; bài kiểm
  vòng đời xanh với ô mới và đỏ khi ô trỏ một hàng không có.
- AC-8: Given trình đơn của App Shell, When Đầu khách, Đầu chủ, Trưởng nhóm mở sản phẩm, Then mục «Đã gửi» theo lời chốt ở
  Hỏi-3 (khuyến nghị: không còn trong trình đơn, địa chỉ cũ vẫn mở).
- AC-9: Given Bảng hàng có ngăn «Gửi cho khách» mở ở 360, 414, 1024 và 1440, When ở từng trạng thái của bảng trạng thái
  (sẵn sàng chép, đã chép, chép bị chặn, đang chuẩn bị ảnh, ảnh lỗi, đã huỷ, có căn không gửi được), Then chữ đúng bảng,
  nút cao ≥ 44 px ở điện thoại, axe 0 vi phạm ở sáng và tối.
- AC-10: Given Đầu khách tích hai căn gửi được và một căn đang giao dịch (hoặc chưa Sẵn sàng bán), When mở ngăn, chép tất
  cả hay gửi, Then căn không gửi được chỉ hiện ở câu «… không gửi được vì …» và vắng khỏi xem trước, bộ nhớ tạm và gói
  chia sẻ; một cửa duy nhất của mô-đun gửi khách nhận các căn đã tích, tự bỏ căn không gửi được bằng luật sẵn có (luật
  của cửa ghi) rồi mới qua luật ẩn; màn chỉ gọi cửa ấy.

- AC-11 (cross-layer): Given căn gửi được có ba ảnh «Gửi được» và hai ảnh «Nội bộ», When Đầu khách mở ngăn, Then theo
  lời chốt ở Hỏi-5 (khuyến nghị: thẻ căn hiện hàng ảnh nhỏ «Gửi được» sẽ đi kèm, ảnh bìa trước, nhiều nhất 10, và trên máy
  tính có «Tải ảnh» tải đúng các ảnh ấy tên `can-<n>-anh-<k>.jpg`; lối tối thiểu: chỉ hàng ảnh nhỏ) hàng ảnh, tệp tải và
  gói chia sẻ cùng lấy từ một đường — cửa ảnh `?for=share` của mô-đun căn; không ảnh «Nội bộ» nào, không mã ảnh nào tới
  trình duyệt hay tên tệp; căn chưa có ảnh «Gửi được» nói rõ chỉ gửi chữ.

## Coverage

Bỏ quét không gian — không gian tiêu chí đã do chủ kho cắt ở hàng lộ trình (`bat_khi`) và quyết định 0078; mười một tiêu chí
phủ đúng các vế của `bat_khi` (xem sổ `descope` «bỏ coverage-scan»).

## Vai × Màn

Ngăn «Gửi cho khách» mở cho đúng các vai bảng quyền đã cho gửi ở hàng 16 (ô `createShareLink`); hàng này không đổi ô nào
của bảng quyền, chỉ đổi việc ngăn làm.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| inventory | được — chép hay gửi căn cho khách, như hàng 16 cho gửi | được — chép hay gửi căn cho khách (vai chính của hàng) | được — chép hay gửi căn cho khách, như hàng 16 cho gửi | chặn — bảng quyền không cho vai này gửi căn cho khách |

## Out of scope

- Trang khách, link nội bộ (mục chờ H14).
- Gửi qua Zalo của sàn, ảnh dán cùng chữ khi chép trên máy tính (Hỏi-5 chỉ thêm «Tải ảnh» nếu chủ kho chọn), lưu khách, ghi lần gửi vào Đã gửi (hàng ZL-8).
- Sửa lời SP-4 trong `PRODUCT-INVARIANTS.md` (chỉ chủ kho).
- Migration mới; đóng cửa ghi Lần gửi.

## Notes

- Known limits — chọn ở Cổng Bằng chứng 2026-12-12:
  - Ngoài-1: quy tắc che dữ liệu nội bộ và khái niệm tầng đã có trong mã, nhưng chưa ghi vào từ điển nghiệp vụ.
  - Ngoài-2: quyền chép và gửi cho khách dùng chung tên của quyền tạo link cũ, nên tên ấy nay mang thêm một nghĩa.
  - Ngoài-4: ảnh căn tải ngay khi tick chọn căn rồi tải lại khi mở ngăn gửi; tốn mạng, người dùng không thấy sai.
  - Ngoài-5: ảnh xem trước không được giải phóng khỏi bộ nhớ trình duyệt; chỉ đáng kể khi gửi rất nhiều căn liền nhau.
  - Ngoài-6: phép đo cỡ nút trên điện thoại so tổng số nút với số thẻ căn, chưa so từng thẻ.
