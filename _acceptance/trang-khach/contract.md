---
schema_version: 1
feature: Khách mở link trên điện thoại, kể cả trong Zalo, và chỉ thấy các căn được gửi với thông tin công khai
slug: trang-khach
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api]
screens: [share-page, share-page-unit]
status: draft
approved_by:
approved_at:
design_doc: docs/superpowers/specs/2026-12-10-trang-khach-design.md
---

# Acceptance Contract: trang-khach

## Context

Hàng 17 của lộ trình (K2, K3, K8, và K7 hàng 16 đẩy sang). Khách nhận link `<gốc>/s/<mã>` qua Zalo, mở trên điện thoại
không đăng nhập, thấy các căn người gửi chọn theo đúng thứ tự, chạm một căn xem đủ ảnh và thông số công khai. Mọi chữ và
ảnh khách thấy dựng từ một luật ẩn (SP-4), qua một cửa đọc không phiên duy nhất ở cơ sở dữ liệu (SP-1, Hỏi-1). Hàng 18 dựng
tiếp lượt mở thật và tắt link trên cùng cửa ấy.

Source input: hàng 17 của `docs/plan/lo-trinh.json`, ô cơ hội `opportunity.md`, tri thức
`docs/tri-thuc/wiki/chu-de/da-gui-va-trang-khach.md`, Quỹ hàng `design/patterns/trang-khach.md` và thiết kế hàng 35, phán
G-1012-29 (số migration 036, trang quyết định 0077, sáu điều kiện của hàm đặc quyền). Hợp đồng viết theo khuyến nghị của
năm câu Hỏi ở design doc; chủ kho đổi câu nào thì tiêu chí ấy đổi theo trước khi duyệt.

## Criteria

- AC-1 (cross-layer): Given một link của sàn thử mang ba căn đang bán theo thứ tự người gửi chọn 3, 1, 2, When khách mở
  `/s/<mã>` ở 360 và 414 không phiên, không cookie, Then trang trả 200, không App Shell, đầu trang «3 căn gửi bạn» và ngày
  gửi, ba thẻ căn đúng thứ tự 3, 1, 2, mỗi thẻ ảnh bìa Công khai, tên theo toà và dự án, giá, và các thông số công khai của
  luật ẩn; chạm thẻ thứ hai mở `/s/<mã>/2` với đủ ảnh Công khai của căn ấy và thông số công khai; Lùi về danh sách.
- AC-2 (cross-layer): Given căn trong link có giá trị nội bộ có dấu ở mọi cột không công khai (mã căn, tầng đúng, pháp lý,
  tài chính, bao phí, người ở, chủ nhà và số của chủ nhà, người phụ trách, cột riêng của sàn, ảnh Nội bộ, mã sàn, mã căn và
  mã ảnh nội bộ, người gửi, người nhận), When mở danh sách, chi tiết, route ảnh và thẻ meta, Then không dấu nào xuất hiện
  trong HTML, dữ liệu RSC, đầu đáp hay đường dẫn; tầng đúng chỉ ra thành nấc tầng.
- AC-3: Given luật ẩn khai ở một chỗ (`PUBLIC_UNIT_FIELDS` và `toPublicShare` của mô-đun `sharing`), When chạy bài so,
  Then tập cột hàm `app.share_page` trả đúng bằng tập trường của luật ẩn — trường của từng căn (`PUBLIC_UNIT_FIELDS`) cộng trường cấp link (`PUBLIC_SHARE_FIELDS`: ngày gửi), trang không đọc gì ngoài hàm ấy; thêm một cột vào hàm mà không thêm vào luật (hay
  ngược lại) thì bài đỏ nêu tên cột.
- AC-4: Given hai sàn A và B mỗi sàn một link, When gọi `app.share_page` với mã của A dưới vai ứng dụng không phiên, Then
  chỉ căn của A ra; không mã nào trả căn của B; hàm chỉ vai ứng dụng chạy được, `search_path` khoá, có trong danh sách hàm
  đặc quyền đã duyệt và ca cách ly 19; ca phá thử nới hàm (trả thêm cột nội bộ, hay bỏ lọc theo link) làm bộ kiểm đỏ.
- AC-5: Given mã sai dạng, mã đúng dạng không có, vị trí căn không có trong link, When mở trang, chi tiết hay route ảnh,
  Then cùng trang «Link không còn mở được» với «Hỏi lại người gửi», mã 404, không tên sàn, không căn; hàm trả cùng một kết
  quả rỗng cho mọi ca, không lộ link có tồn tại hay không.
- AC-6: Given một căn trong link nay không còn đang bán (Pending, Closed, Hold, Withdrawn, Incomplete), When mở danh sách,
  Then căn hiện theo câu trả lời Hỏi-6 (khuyến nghị: giữ chỗ cũ, mờ đi, một nhãn «Không còn bán» — khái niệm công khai trong ontology/labels.yaml, cùng nhãn cho mọi trạng thái, không lộ trạng thái nội bộ), không giá, không mở được chi tiết; căn đang bán quanh nó vẫn
  bình thường; giá và trạng thái đọc lúc mở (không lưu đệm).
- AC-7 (cross-layer): Given ảnh của các căn trong link, When gọi `/s/<mã>/anh/<vị trí>/<thứ tự>/<cỡ>`, Then chỉ ảnh Công
  khai của đúng căn ở vị trí ấy của đúng link ra, `no-store`; ảnh Nội bộ, ảnh đã gỡ, ảnh của căn ngoài link, cỡ lạ → 404
  như AC-5; căn chỉ có ảnh Nội bộ thì thẻ và trang chi tiết hiện «Chưa có ảnh», trang không trỏ URL ảnh nào cho căn ấy (đối
  chứng: căn có ảnh Công khai có ảnh bìa nạp được).
- AC-8: Given trình duyệt mang chuỗi nhận dạng của trình duyệt trong Zalo ở 360, When mở link với JavaScript tắt và với
  JavaScript bật, Then nội dung danh sách đọc được ở cả hai (trang dựng ở máy chủ), không đòi cookie, `noindex`; máy chủ
  lỗi khi đọc thì «Chưa mở được — thử lại sau», mã 503, nút «Thử lại».
- AC-9: Given một link mở được, When đọc thẻ meta, Then có `og:title` nói số căn, `og:description`, `og:image` trỏ ảnh
  1200×630 dưới 300 KB của kho, và không thẻ nào mang dữ liệu ngoài luật ẩn.
- AC-10 (judgment): Given màn mới không thuộc nhóm khuôn nào, When hàng xong, Then `design/patterns/trang-khach.md` có
  nhận diện trỏ tệp của trang, khe bắt buộc, màn mẫu đang chạy và luật của nhóm; hai màn ghi trong `design/screens.yaml` với
  audience public; mọi chữ người dùng thấy lấy từ `ontology/labels.yaml`; axe sáng và tối không lỗi ở cả hai màn.

## Coverage

Quét không gian bằng `morphological-scan` (preset entity-feature, trục của trang công khai):

- Trục đường vào: danh sách · chi tiết · route ảnh · thẻ meta → AC-1, AC-7, AC-9; mỗi đường có bài rò rỉ ở AC-2.
- Trục mã: đúng · sai dạng · không có · vị trí sai · (đã tắt — hàng 18) → AC-1, AC-5.
- Trục trạng thái căn: Active · Pending · Closed · Hold · Withdrawn · Incomplete · không ảnh → AC-1, AC-6.
- Trục dữ liệu nội bộ: từng cột không công khai của Listing, ảnh Nội bộ, mã nội bộ, người gửi, người nhận → AC-2, AC-3.
- Trục sàn: link của A · căn của B · vai ứng dụng không phiên → AC-4.
- Trục trình duyệt: Zalo không JS · Zalo có JS · lỗi máy chủ → AC-8; thử trên Zalo thật là việc chủ kho làm bằng điện
  thoại (`[GIẢ ĐỊNH]` trình duyệt giả chuỗi nhận dạng gần đủ cho K3).
- Trục khổ: 360 · 414 · 1024 · 1440 → AC-1, AC-10.
- Thước CE: mỗi đường vào × mỗi loại dữ liệu nội bộ có ít nhất một ô trong bài rò rỉ; ô «link đã tắt» là hàng 18.

## Vai × Màn

| Màn | Khách (không đăng nhập) |
|---|---|
| share-page | được — xem các căn của link, không nút ghi nào |
| share-page-unit | được — xem một căn của link, không nút ghi nào |

## Đường đo

- Ngưỡng của ô cơ hội «nhóm khuôn của màn trong `design/patterns/`» — số từ bài khuôn `config:executors.design.khuon` và
  phán AC-10.

## Out of scope

- Tắt link, lượt mở thật, lưu khách (hàng 18); trạng thái «đã tắt» chỉ để chỗ trong hàm.
- Nút «Quan tâm» và đếm quan tâm — chưa mã phạm vi MVP nào nhận.
- Link hết hạn tự động — chưa xác nhận.
- Tên sàn, tên người gửi, số điện thoại người gửi trên trang (Hỏi-4).
- Thử trên Zalo thật bằng điện thoại — chủ kho làm một lần, gom ở Cổng Bằng chứng.

## Notes

- Luật sản phẩm chạm: SP-1 (hàm đặc quyền ngoài `withCompany`, Hỏi-1), SP-4 (trang công khai), SP-3 (trang không gửi gì).
- Số migration 036 và trang quyết định 0077 do giám sát giữ (G-1012-29).
