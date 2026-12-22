---
schema_version: 1
feature: "Người dùng thấy mọi bảng của ứng dụng có cùng một dòng công cụ: bên trái là thứ lọc dòng, bên phải là «Hiển thị» rồi «Toàn màn hình», không bảng nào còn nút «Cột» riêng; và kéo giãn được cột ở mọi bảng"
slug: luoi-mot-kieu-dong-cong-cu
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [inventory, contacts, sent, company-layer]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-19
design_doc: _acceptance/luoi-mot-kieu-dong-cong-cu/design.md
---

# Acceptance Contract: luoi-mot-kieu-dong-cong-cu

## Context

Hàng lộ trình BH-7, đợt `bo-cuc-bang-hang`, làm sau BH-5. Chủ kho ngày 19/12, khi xem bản chạy có BH-4: «Tôi thấy logic
đang không nhất quán cần xem lại IA hoặc bố cục sắp xếp ví dụ như bảng hàng thì "hiển thị", Liên hệ thì "Cột" lúc bên
trái lúc bên phải. Thống nhất hết về một nguyên tắc và nằm bên phải.» Cùng ngày, về kéo giãn cột, chủ kho nói ở phiên
giám sát «Mọi bảng, cùng BH-7»: BH-5 dựng khung chung và bật cho Bảng hàng, hàng này bật cho bảy bảng còn lại.

Tám bảng: Bảng hàng, Liên hệ, Đã gửi, và năm phần của Cài đặt — Nhãn riêng, Trường riêng, Từ điển giá trị, Căn chờ khớp,
Mẫu nhập. Nạp tệp chỉ mượn khung này làm khung chờ, không có dòng nào nên không có dòng công cụ.

**Nguyên tắc** (câu sẽ ghi vào `design/behaviors.md`): «Mọi bảng có một kiểu: việc chính của màn đứng ở đầu màn bên phải;
trên dòng công cụ của bảng, bên trái là thứ lọc dòng (trống khi bảng không có), bên phải là cách xem, luôn theo thứ tự
Góc nhìn, Hiển thị, Toàn màn hình. Ẩn hiện cột và nhóm dòng chỉ nằm trong «Hiển thị».»

Source input: hàng BH-7 của `docs/plan/lo-trinh.json` · `opportunity.md` · `design.md` của hồ sơ · hồ sơ đã ký
`bang-hang-mot-dong-cong-cu` (BH-4).

## Criteria

«Mọi bảng» là mọi nơi trong ứng dụng dựng khung bảng và có dòng: hôm nay tám, kể ở «Màn cùng khối». Danh sách do phép kiểm
của AC-8 tự tìm trong mã; bảng thêm sau mà chưa khai thì phép kiểm đỏ, và khai rồi thì mọi phép đo dưới đây chạy cả bảng ấy.

- **AC-1** — Given mỗi bảng của ứng dụng có dòng, When mở ở 1024 × 768 và 1440 × 900, Then mọi công cụ đứng trên đúng
  một dòng; bên trái chỉ có thứ lọc dòng (Bảng hàng: «Trạng thái»; bảng khác: trống); bên phải theo thứ tự góc nhìn
  (nếu bảng có) · «Hiển thị» · «Toàn màn hình», nút cuối sát mép phải của dòng; khoảng cách từ «Hiển thị» tới mép phải
  bằng nhau ở mọi bảng. «Hiển thị» giữ đủ chữ ở mọi bảng; chỉ Bảng hàng ở 1024, nơi nó chung dòng với góc nhìn, và
  bảng đang mở hồ sơ bên cạnh thì còn biểu tượng.
- **AC-2** — Given dòng công cụ của mọi bảng, When tìm nút «Cột» hay «Nhóm theo …», Then không bảng nào có; mở «Hiển thị»
  thì thấy «Hiện cột» với từng cột trừ cột đầu (Bảng hàng có thêm «Nhóm theo Toà» ở trên cùng); tích hay bỏ tích thì cột hiện
  hay ẩn ngay và menu không đóng.
- **AC-3** — Given điện thoại 360 × 800, When mở các bảng không có dạng thẻ, Then «Hiển thị» đứng bên phải, còn đủ chữ, vùng
  bấm cao và rộng ít nhất 44 px, menu nằm trọn trong màn; Bảng hàng trên điện thoại giữ y như hôm nay.
- **AC-4** — Given mọi bảng ở 1024 và 1440, When đo đầu bảng, Then bảng nào cũng có đường kẻ ở cạnh trên cùng màu và cùng
  bề dày với đường kẻ trên chân bảng; trang không cuộn thêm điểm ảnh nào và phần dòng của bảng không thấp đi so với trước.
- **AC-5** — Given các màn có việc chính, When nhìn đầu màn, Then nút việc chính («Thêm căn», «Thêm liên hệ», «Gửi căn», ba
  nút thêm của Cài đặt, «Khớp với danh mục») đứng bên phải, cùng một cỡ, chỉ có chữ, không có biểu tượng; ai thấy nút nào
  giữ như hôm nay. Cùng nút ấy ở màn trống của Liên hệ cũng bỏ dấu cộng.
- **AC-6** — Given Liên hệ và Đã gửi, When mở một hồ sơ (nổi và ghim) ở 1024 và 1440, Then dòng công cụ vẫn một dòng,
  không nút nào của dòng công cụ nằm dưới ngăn hồ sơ (nút việc chính ở đầu màn bị ngăn che là như hôm nay, giống nhau ở
  Bảng hàng, Liên hệ, Đã gửi), «Hiển thị» chỉ còn biểu tượng mà vẫn có tên đọc được; When vào toàn
  màn hình ở bảng nào có việc chính (kể cả Bảng hàng), Then nút việc chính hiện trên dòng công cụ ngay trước nhóm cách
  xem, đúng một nút trong trang, chỉ cho vai được dùng nó, và «Toàn màn hình» vẫn ở cuối.
- **AC-7** — Given bàn phím và trình đọc màn hình ở mọi bảng, When dùng «Hiển thị», Then Tab tới được, Enter hay Space mở,
  mũi tên đi, Space tích, Esc đóng và tiêu điểm về lại nút; tên đọc được là «Hiển thị»; không lỗi trợ năng nào ở nền
  sáng và nền tối.
- **AC-8** — Given kho có thêm một bảng mới, một bảng bị xếp khác kiểu, một bảng chưa bật kéo giãn cột, hay nút «Cột» quay lại, When chạy bộ kiểm chung của
  kho, Then bộ kiểm đỏ và gọi tên bảng ấy; trên cây hiện tại bộ kiểm xanh và in đủ số bảng đã xét.
- **AC-9** — Given các bài thử cũ từng đọc nút «Cột» và các câu cũ của `design/behaviors.md`, When chạy trọn bộ bài, Then
  không bài nào còn bấm nút «Cột»; mỗi bài đổi lời giữ nguyên hoặc tăng số phép so; ngưỡng chiều cao bảng không bị nới;
  `design/behaviors.md` có đúng câu nguyên tắc, ba dòng viết lại cho mọi bảng như `design.md`, và không còn câu nào tả nút «Cột» hay «Nhóm theo …» riêng trên máy tính.
- **AC-10** — Given các bảng ngoài Bảng hàng ở 1024 và 1440, When kéo mép đầu cột bằng chuột, hay đứng ở mép ấy bấm mũi
  tên (16 px mỗi lần, như Bảng hàng), Then cột ấy đổi bề rộng đúng phần đã kéo và các cột bên trái nó đứng yên; theo
  luật của BH-5, khi bảng còn vừa khung thì các cột bên phải chưa kéo chia nhau phần dư hoặc nhường chỗ để bảng luôn đầy
  khung, khi bảng đã rộng hơn khung thì chúng đứng yên; «Hiển thị» có «Trả bề rộng cột về mặc
  định» chỉ khi đang có cột đã kéo, và bấm nó thì mọi cột của bảng về như chưa kéo; tải lại trang trên cùng máy thì bề
  rộng còn, mỗi bảng nhớ riêng; chưa kéo thì mọi cột rộng như trước hàng này; điện thoại không có mép kéo. Vạch dẫn, bấm
  đúp về bề rộng ban đầu, kéo bằng ngón tay và các mức giới hạn là phần dùng chung, BH-5 đo.

## Màn cùng khối

Khối đổi: dòng công cụ của bảng, nút việc chính khi toàn màn hình, kéo giãn cột. Luật «một khối, một kiểu», lời chủ kho
19/12 «Nhận cả ba».

| Bảng | Đổi theo hay khác, vì sao |
|---|---|
| Bảng hàng | là mẫu của dòng công cụ; đổi theo: «Thêm căn» khi toàn màn hình; kéo cột do BH-5 bật |
| Bảng hàng trên điện thoại | khác: ở đó là danh sách thẻ, không có cột để ẩn hay kéo, nên giữ hàng công cụ riêng |
| Liên hệ | đổi theo |
| Đã gửi | đổi theo, kể cả «Gửi căn» khi toàn màn hình |
| Nhãn riêng | đổi theo |
| Trường riêng | đổi theo |
| Từ điển giá trị | đổi theo |
| Căn chờ khớp | đổi theo; riêng nút lọc nhanh theo tình trạng ở hàng NQ-C, sau ra mắt (OOS-1) |
| Mẫu nhập | đổi theo; màn không có việc chính nên không có nút ấy |
| Khung chờ của Nạp tệp | khác: chỉ mượn khung lúc đang đọc tệp, không có dòng nào nên không có dòng công cụ |

## Coverage

Quét không gian (Zwicky) trên năm trục; Core là các AC, ô Later/Never ở Out of scope.

- Bảng: các bảng tìm thấy (AC-1…AC-7, AC-10) · khung chờ của Nạp tệp (không có dòng công cụ) và bảng sau này (AC-8) `[CE: lệnh tìm mọi nơi dựng khung bảng trong src]`.
- Công cụ trên dòng: lọc dòng (AC-1) · góc nhìn (AC-1) · «Hiển thị» (AC-2) · toàn màn hình (AC-1, AC-6) · việc chính (AC-5, AC-6).
- Khổ: 360 (AC-3) · 1024, 1440 (AC-1, AC-4, AC-6).
- Trạng thái của màn: có dòng (AC-1) · hồ sơ nổi, ghim (AC-6) · toàn màn hình (AC-6) · không khớp lọc (AC-2, đo trong E2) · trống, lỗi, chờ tải giữ như hôm nay (Out of scope).
- Cách dùng: chuột (AC-2, AC-10) · chạm (AC-3) · bàn phím, trình đọc (AC-7, AC-10) · sáng, tối (AC-7).

## Đường đo

Ngưỡng sống của `opportunity.md` nối sang tiêu chí:

- Mọi bảng dùng một kiểu dòng công cụ — số từ E1, E3 · AC-1, AC-3 bảo đảm
- Ẩn hiện cột và nhóm dòng chỉ nằm trong «Hiển thị» ở bên phải — số từ E2 · AC-2 bảo đảm
- Một phép kiểm máy đỏ khi một bảng lệch kiểu — số từ E8 · AC-8 bảo đảm
- `design/behaviors.md` ghi nguyên tắc thành một câu — số từ E9 · AC-9 bảo đảm

Bỏ có tên: phần UAT của ngưỡng không đo ở vòng này — UAT một lần khi hết lộ trình MVP (lời chủ kho).

## Vai × Màn

Hàng này không đổi quyền của vai nào; khối ghi ai gặp phần đổi.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| inventory | được — chỉ thêm «Thêm căn» khi toàn màn hình (AC-6) | được — như Đầu chủ | được — như Đầu chủ | được — như Đầu chủ khi vai mở Bảng hàng |
| contacts | được — dòng công cụ mới, kéo cột (AC-1…7, AC-10) | được — như Đầu chủ | được — như Đầu chủ | chặn — «Không đủ quyền» như hôm nay |
| sent | được — dòng công cụ mới, kéo cột (AC-1…7, AC-10) | được — như Đầu chủ | được — như Đầu chủ | chặn — «Không đủ quyền» như hôm nay |
| company-layer | được — năm bảng, dòng công cụ mới, kéo cột (AC-1…5, AC-7, AC-10) | được — như Đầu chủ | được — như Đầu chủ | được — như Đầu chủ |

## Out of scope

- **OOS-1** — Thêm ô lọc nhanh vào bên trái của bảy bảng kia (ví dụ loại liên hệ): chỗ ấy để trống, lọc vẫn ở hàng ô
  dưới tên cột; Căn chờ khớp có tình trạng nên nút lọc nhanh của nó ở hàng NQ-C, sau ra mắt.
- **OOS-2** — Góc nhìn lưu cho Liên hệ, Đã gửi và Cài đặt: sau MVP như đã ghi ở hồ sơ Liên hệ.
- **OOS-3** — Dạng thẻ trên điện thoại cho bảy bảng kia: lượt soát nhất quán 19/12 đã xét, không tính là lệch.
- **OOS-4** — Danh sách trong khung (Thành viên, Bàn giao) và trang khách: không phải bảng nhiều cột.
- **OOS-5** — Màn trống, lỗi, chờ tải, không đủ quyền: giữ như hôm nay, trừ dấu cộng ở nút «Thêm liên hệ» (AC-5).
- **OOS-6** — Đo lại hay đổi phần kéo dùng chung (vạch dẫn, bấm đúp, kéo bằng ngón tay, mức hẹp nhất và rộng nhất, bước
  phím): BH-5 đã chốt ở Cổng Phạm vi của nó và đo ở khung chung (AC-1…AC-6, AC-10 của BH-5); hàng này dùng lại nguyên.
- **OOS-7** — Phép canh mọi thiết lập khác của bảng: hàng NQ-B, sau ra mắt.
- **OOS-8** — Nút đầu màn ở màn không phải bảng (Thành viên, Thuế phí) và nút ở màn trống của Đã gửi: hàng NQ-C, sau ra mắt.

## Notes

- Hàng không có migration, không đọc hay ghi dữ liệu mới. Ba luật sản phẩm không bị chạm.
- Phụ thuộc: AC-10 đứng trên khung chung của BH-5, đối chiếu ngày 19/12 với bản chủ kho đã duyệt phạm vi (`1747896e`, ký ở `8b0ce13d`):
  khai tên thì bảng có mép kéo và chỗ nhớ riêng, nhớ trên máy, bấm đúp về bề rộng ban đầu. Nếu BH-5 gộp mà khung chưa
  dùng được cho bảng khác thì dừng ở đó và báo giám sát, không tự viết lại khung.
- Nguồn của AC-10 là lời chủ kho gõ ở phiên giám sát ngày 19/12, «Mọi bảng, cùng BH-7», trả lời câu kéo giãn cột áp
  cho một bảng hay mọi bảng (giám sát xác nhận, G-1912-76 và G-1912-86); mục «Màn cùng khối» của `design.md` theo luật
  «một khối, một kiểu» chuyển qua G-1912-84. Chủ kho duyệt thẻ là xác nhận.
- Đường nền chưa chạy: mã chỉ viết sau khi BH-5 gộp, nên nền đo lúc ấy, trên main có BH-5.
- Bản nháp bấm được (commit `afe48540`, `1bb9c11d`, `a008e098`) chỉ nằm tại máy, chưa chạy bộ bài; không phải mã đã xong.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-22:
  - Ngoài-1: ghi chú phát hành từng thiếu dòng nói hàng này đổi sổ quyết định thiết kế; dòng ấy đã trả lại ở `36cac750`.
  - Ngoài-2: khi bỏ tích một cột trong «Hiển thị», bài thử chỉ đếm số cột còn lại, chưa kiểm đúng cột ấy biến mất.
  - Ngoài-3: bài thử chưa được chứng minh là sẽ báo khi nút «Nhóm theo …» riêng quay lại dòng công cụ.
  - Ngoài-4: ở Đã gửi, Liên hệ và Bảng hàng, ngăn hồ sơ nổi che nút việc chính ở đầu màn; đóng hồ sơ thì nút hiện lại.
  - Ngoài-5: ở Mẫu nhập và ở Nhãn riêng trên màn 1440, cột đầu chỉ kéo hẹp được; bảng bị ẩn còn hai cột có thể hở một
    khoảng bên phải khi kéo hẹp.
  - Ngoài-6: ở Bảng hàng trên màn 1440, khi không căn nào có toà hay phân khu và mã căn dài, mép phải cột «Về tay» lòi ra
    ngoài khung 2 điểm ảnh; số vẫn đọc được.
