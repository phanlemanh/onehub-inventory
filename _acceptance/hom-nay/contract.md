---
schema_version: 1
feature: "Đầu chủ mở Hôm nay, thấy một danh sách việc và ghi kết quả cuộc gọi"
slug: hom-nay
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api]
screens: [today, inventory]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-09
design_doc: docs/superpowers/specs/2026-12-08-hom-nay-design.md
---

# Acceptance Contract: hom-nay

## Context

Hàng 14 của lộ trình (hạng T3, dựng trên hàng 13 và VP10-2, cả hai đã ở main). Màn «Hôm nay» (đường `/`) hôm nay chỉ có
tiêu đề. Hàng này dựng G2 «Hôm nay một danh sách việc» và G3 «ghi kết quả cuộc gọi» của phạm vi MVP đợt 1: một danh sách
duy nhất các căn Đầu chủ đang giữ mà giá đã đứng lâu, mỗi căn ghi được một trong bốn kết quả cuộc gọi; trên điện thoại
nút «Gọi» một chạm mở số chủ nhà, quay số và mở sẵn ngăn kết quả; ở hồ sơ căn, khe đáy «Ghi cuộc gọi» cho người giữ căn mở
cùng ngăn ấy. Hàng không thêm bảng hay cột: mọi kết quả đi qua cửa sửa đã có `PATCH /api/v1/listings/{id}` (giá, trạng
thái, «Đã xác nhận với chủ nhà» của hàng 3c), nên sổ việc của căn (hàng 3c) ghi lại đúng như mọi lần sửa khác.

Hướng chủ kho chốt ở phiên bàn ngày 2026-12-09 («Chốt, sửa hồ sơ»): Hôm nay là viên gạch đầu của Trang chủ theo chuỗi Mục
tiêu → Kết quả → Hành động, dựng từ đơn vị gốc là căn và người giữ nó. Hàng này dựng phần Hành động cho Đầu chủ và ba thứ
để phần sau gắn vào mà không dựng lại: một dòng kết quả «Hàng tươi» tính từ chính luật của danh sách (AC-12), dấu «Đã mở
số hôm nay» đọc từ vết mở số của hàng 13 (AC-11), và họ trang «Trang chủ» với các khe khai sẵn (AC-10). Dải kết quả đủ số,
phạm vi Nhóm và Sàn, mục tiêu và việc đổi tên mục dải là các hàng sau (mục «Out of scope»).

Source input: ô cơ hội `_acceptance/hom-nay/opportunity.md` (build, Manh Phan, 2026-12-06) · hàng 14 của
`docs/plan/lo-trinh.json` · trang tri thức `wiki/chu-de/hom-nay.md` · Quỹ hàng PR #70 (386f4fb6), #92 (dd8e4545), #134
(f14cde1c).

## Criteria

- AC-1: Given Đầu chủ đăng nhập sàn A và đang giữ các căn có giá chào, When mở Hôm nay ở 1024 hay 1440, Then thấy một khung
  «Gọi chỉnh giá» kèm số đếm, mỗi dòng một căn mình giữ đang ở «Đang bán» mà số ngày tính từ lần muộn hơn giữa lúc
  đặt giá và lúc xác nhận với chủ nhà đạt 10 ngày trở lên; mỗi dòng có tên căn (toà · mã căn), lý do «Giá giữ N ngày»,
  giá chào kèm điều kiện phí, và đúng một nút viền «Ghi cuộc gọi»; dòng chưa mở số hôm nay đứng trên dòng đã mở số (AC-11), trong mỗi
  phần dòng giữ lâu nhất đứng đầu; ngày đếm theo lịch Việt Nam (UTC+7), không theo múi giờ của máy.
- AC-2: Given sàn A có căn của Đầu chủ khác, căn không ở «Đang bán», căn mới đặt giá hay mới xác nhận dưới 10 ngày, và sàn B
  có căn giá đứng lâu, When Đầu chủ của sàn A mở Hôm nay, Then không căn nào trong số ấy hiện; danh sách đọc qua một cửa
  `withCompany` dưới vai không sở hữu bảng (SP-1), câu đọc của sàn A trả 0 dòng của sàn B; người không có vai Đầu chủ mở
  Hôm nay thấy câu nói rõ màn này dành cho Đầu chủ, không thấy danh sách của ai; luật danh sách nhận một tập người giữ,
  và cửa đọc của hàng này chỉ truyền đúng người của phiên — không tham số nào từ trình duyệt đổi được tập ấy.
  (cross-layer)
- AC-3: Given một dòng trong danh sách, When Đầu chủ bấm «Ghi cuộc gọi», Then mở ngăn «Kết quả cuộc gọi» của đúng căn ấy với
  bốn lựa chọn Hạ giá · Giữ giá · Đã cọc / bán · Không nghe máy, chọn được bằng chuột hay phím (H, G, B, K), Esc đóng ngăn
  không ghi gì; chọn «Không nghe máy» thì không ghi gì vào căn, ngăn đóng với câu nói rõ căn vẫn ở danh sách để gọi lại.
- AC-4: Given ngăn kết quả đang mở, When Đầu chủ chọn «Hạ giá» và gõ giá mới theo cách nói của nghề, Then ngăn hiện «Hiểu
  là …» theo luật đọc giá của ô Bảng hàng, giá lệch quá 20% so với giá cũ thì hỏi lại trước khi lưu, giá bằng giá cũ thì
  không lưu và nói rõ; lưu thì giá chào của căn đổi, sổ việc của căn có một việc «Đổi giá» cũ → mới mang vai Đầu chủ, lúc
  xác nhận với chủ nhà là lúc lưu, và căn rời danh sách. (cross-layer)
- AC-5: Given ngăn kết quả đang mở, When Đầu chủ chọn «Giữ giá», Then căn được ghi «Đã xác nhận với chủ nhà» qua đúng thao
  tác của hàng 3c (một việc xác nhận trong sổ, giá không đổi), căn rời danh sách và chỉ trở lại khi đủ 10 ngày nữa kể từ lần
  xác nhận ấy. (cross-layer)
- AC-6: Given ngăn kết quả đang mở, When Đầu chủ chọn «Đã cọc / bán», Then ngăn hỏi thêm một lần ba lối, chọn được bằng phím
  1–3: «Đã cọc» chuyển căn sang «Đang giao dịch»; «Sàn mình bán» chuyển sang «Đã bán» và đòi giá chốt (bắt buộc) với ngày
  bán (mặc định hôm nay); «Chủ bán nơi khác» chuyển sang «Ngừng hẳn» với lý do bán nơi khác; mỗi lối đi qua luật chuyển trạng
  thái đã có của cửa sửa, ghi việc «Đổi trạng thái» trong sổ, và căn rời danh sách. (cross-layer)
- AC-7: Given điện thoại khổ 360 hay 414 (dưới 768), When Đầu chủ mở Hôm nay, Then mỗi việc là một thẻ hai tầng (tên căn ở
  trên, «lý do · giá» ở dưới) với một nút «Gọi»; bấm «Gọi» một lần thì mở số chủ nhà qua cửa mở số của hàng 13 (lần mở số
  được ghi như mọi lần mở số), quay số bằng liên kết `tel:` và mở sẵn ngăn kết quả của căn ấy, ngăn vẫn mở sau khi trang tải
  lại trong cùng phiên; căn chưa có số chủ nhà thì nút nói «Chưa có số chủ nhà» và vẫn ghi được kết quả; mất mạng thì nút tắt
  với câu «Cần mạng để mở số». (cross-layer)
- AC-8: Given hồ sơ căn của một căn «Đang bán», When Đầu chủ đang giữ căn ấy mở hồ sơ, Then đáy hồ
  sơ có đúng một nút «Ghi cuộc gọi» do khung hồ sơ vẽ qua khe `record-footer`, mở cùng ngăn kết quả của AC-3 – AC-6; người
  không giữ căn, hay căn đã đóng, không thấy nút; nút không vẽ thêm nút chính thứ hai cho hồ sơ.
- AC-9: Given Hôm nay, When danh sách đang tải, không còn việc, tải lỗi, hay một lần lưu kết quả bị từ chối (409 vì người khác
  vừa sửa căn, 403, mất mạng), Then lúc tải có khung chờ cùng chỗ; không còn việc thì «Hôm nay không còn việc» kèm nút «Mở
  Bảng hàng»; tải lỗi thì câu nói rõ cùng nút «Thử lại»; lưu bị từ chối thì ngăn giữ nguyên lựa chọn và giá đã gõ, nói lý do
  bằng chữ của bảng nhãn, không đổi căn nào. (cross-layer)
- AC-10: Given kho sau hàng này, When chạy `make check`, Then `design/patterns/` có nhóm khuôn «trang-chu» của họ trang
  «Trang chủ» (nhận diện trỏ tệp màn Hôm nay; khe bắt buộc: khung việc có tên và số đếm, dòng việc có lý do, một nút mỗi
  dòng, ngăn kết quả; khe không bắt buộc: dải kết quả; luật hai chiều «mỗi danh sách việc khai chỉ số nó làm nhích, mỗi chỉ số khai danh sách làm nó nhích», với
  cặp đầu tiên «Gọi chỉnh giá» ↔ «Hàng tươi»; màn mẫu là màn `today` đang chạy), `design/screens/today.yaml` ghi họ ấy và luật C-7 của `design/ia.md` nêu sáu họ trang; màn Hôm nay
  qua bài axe ở sáng và tối tại 360, 768, 1024, 1440; chữ người dùng thấy lấy từ bảng nhãn hay tệp chữ của module, không
  viết cứng.
- AC-11: Given Đầu chủ đã mở số chủ nhà của một căn trong danh sách trong ngày hôm nay theo lịch Việt Nam, qua cửa mở số của
  hàng 13 (từ nút «Gọi» hay từ hồ sơ căn), When mở hay tải lại Hôm nay, Then dòng của căn ấy mang dấu «Đã mở số hôm nay ·
  giờ:phút» (giờ Việt Nam của lần mở muộn nhất) và đứng sau mọi dòng chưa mở số; mở số bằng «Gọi» ngay trên Hôm nay
  (điện thoại) thì thẻ nhận dấu và dời xuống ngay khi ngăn kết quả đóng, không cần tải lại; ở khổ từ 768, «Ghi cuộc gọi»
  không mở số nên không tạo dấu và không đổi thứ tự; chỉ vết mở số của chính người đang xem
  được tính — người khác mở số căn ấy không làm hiện dấu; vết của ngày hôm trước không tính; dấu không mang số hay tên
  chủ nhà; vết đọc qua cửa của module liên hệ dưới `withCompany` (SP-1), sàn khác trả 0 dòng. (cross-layer)
- AC-12: Given Đầu chủ giữ N căn «Đang bán», trong đó M căn đang ở danh sách, When mở Hôm nay, Then đầu màn có một dòng
  kết quả «Hàng tươi N−M/N căn · còn M căn nên gọi», hai số khớp số đếm của khung; M = 0 thì dòng chỉ còn «Hàng tươi N/N
  căn»; N = 0 thì không có dòng; ghi một kết quả làm căn rời danh sách thì dòng đổi cùng lúc với danh sách — «Hạ giá» và
  «Giữ giá» giảm M, ba lối «Đã cọc / bán» đưa căn khỏi «Đang bán» nên giảm cả N lẫn M; dòng kết quả và danh sách tính từ
  cùng một hàm luật, không có định nghĩa thứ hai; người không có vai Đầu chủ không thấy dòng kết quả. (cross-layer)

## Vai × Màn

Theo vai `ListAgent` (Đầu chủ) và ô `updateListing` của bảng quyền (cửa sửa đã có).

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| today | được — dòng kết quả và danh sách căn mình giữ; ghi kết quả | chặn — câu «dành cho Đầu chủ», không dòng kết quả, không lộ căn nào | chặn — câu «dành cho Đầu chủ» (Hôm nay của Trưởng nhóm ở L8) | chặn — câu «dành cho Đầu chủ» |
| inventory | được — nút «Ghi cuộc gọi» ở đáy hồ sơ căn Đang bán mình giữ | chặn — không có nút ở đáy hồ sơ | chặn — không có nút; nút chỉ theo vai Đầu chủ, người có thêm vai Đầu chủ thì tính theo vai ấy | chặn — không có nút ở đáy hồ sơ |

## Đường đo

- Ngưỡng của ô cơ hội là câu «bật khi» của hàng: màn Hôm nay để lại nhóm khuôn của màn trong `design/patterns/` (nhận diện,
  khe bắt buộc, màn mẫu đang chạy). Đường đo: AC-10, đọc bằng bộ đọc bản đồ khuôn của kit (`design-floor-khuon.mjs --dem`
  đếm thêm một nhóm, «trang-chu», có một màn `today`) và lưới chứng minh màn `tools/proof_gate/check.py`.
- Số sau khi bật (không thêm bảng đếm): đếm việc «Đổi giá», «Đổi trạng thái» và xác nhận trong `listing_events` mà
  `actorRoles` có `ListAgent`, theo tuần, bằng một câu đọc — cho biết Đầu chủ có ghi kết quả gọi trên sản phẩm không.
- Hai số đối chứng, cũng bằng câu đọc, không thêm màn: tỉ lệ lần xác nhận («Giữ giá») của Đầu chủ có một vết mở số của
  chính người ấy trên căn ấy trong cùng ngày (thấp thì nghi bấm cho sạch danh sách); và số căn «Đang bán» giữ giá quá 20
  ngày (hai lần ngưỡng). Đây là số mà màn của Trưởng nhóm cần sau này. Giới hạn: tỉ lệ thứ nhất là cận dưới — ở khổ từ
  768 «Ghi cuộc gọi» không mở số, và Đầu chủ gọi bằng số đã lưu trong máy riêng thì không để lại vết, nên tỉ lệ thấp không
  tự nó nói «bấm cho sạch». Hai số này không phải ngưỡng của ô cơ hội; câu đọc ghi vào phụ lục bản thiết kế ở S3 và
  không có ô đo riêng (bỏ có tên).

## Coverage

Quét theo preset entity-feature trong lúc thiết kế. Trục: vai (bốn vai, người giữ · không giữ) × căn (trạng thái sáu nấc ×
số ngày dưới · đúng · trên 10, mốc là lúc đặt giá hay lúc xác nhận, ngày không có) × sàn (cùng · khác) × kết quả (bốn, cộng
ba lối của Đã cọc / bán) × kết cục lưu (lưu · 409 · 403 · 400 · mất mạng · không đổi gì) × lối vào (dòng Hôm nay · thẻ
điện thoại «Gọi» · đáy hồ sơ) × khổ (360 · 414 · 768 · 1024 · 1440) × trạng thái màn (đang tải · trống · lỗi · có việc) ×
giao diện (sáng · tối) × vết mở số (không có · của mình hôm nay · của mình hôm qua · của người khác hôm nay · của sàn
khác) × dòng kết quả (N = 0 · M = 0 · M = N · ở giữa). Thước CE: luật vào danh sách là một hàm thuần có bảng ca viết trước (sáu trạng thái × ba mốc ngày ×
hai nguồn mốc, cộng ca ranh giới múi giờ lúc 17:00 UTC), số ca ghim.

- [GIẢ ĐỊNH] Một Đầu chủ giữ tối đa vài trăm căn; danh sách không phân trang, đọc một lần, tối đa 500 dòng (vượt thì nói rõ
  «còn nữa» và trỏ Bảng hàng). Chưa đo trên dữ liệu thật.
- [GIẢ ĐỊNH] Căn chưa từng có lúc đặt giá và lúc xác nhận (dữ liệu nhập trước hàng 19b) tính là đã giữ đủ lâu, lý do «Chưa
  từng xác nhận giá» — như Quỹ hàng.

## Out of scope

- Không làm bốn nhóm khác của Quỹ hàng (Lead mới, Cần gọi lại, Thiếu thông tin, Mới đổi) và Hôm nay riêng của Đầu khách,
  Trưởng nhóm: G2 là một danh sách; ba màn theo vai thuộc L8, lead thuộc L2.
- Không cho sàn chỉnh ngưỡng 7–14 ngày ở hàng này: ngưỡng cố định 10 ngày; chỉnh theo sàn cần chỗ lưu cấu hình của sàn
  (hàng sau, xem Hỏi-2).
- Không lưu «Không nghe máy» (Hỏi-3), không đếm số lần gọi, không ghi chú cuộc gọi: khái niệm cuộc gọi là của hàng 14a.
- Không màn lúc gọi trên máy tính (ngăn hồ sơ mở rộng hai cột, tính về tay) — hàng 14a; không dải giá trong toà, giá đáy —
  hàng 14b.
- Không ghi trên máy khi mất mạng, không bản đọc ngoại tuyến (L1).
- Không gợi ý mức hạ giá, không xếp ưu tiên bằng AI.
- Không dải kết quả đủ ba, bốn số, không đổi tên mục dải «Hôm nay» thành «Trang chủ», không cột thứ hai, không dời gốc
  sang `/home`: hàng này chỉ có một chỗ nên theo luật C-2 không vẽ cột thứ hai; các việc ấy thuộc hàng «Kết quả của tôi»
  mà máy đề xuất cho lộ trình.
- Không phạm vi Nhóm hay Sàn, không mục tiêu trên chỉ số: mô hình chưa có khái niệm nhóm; đề xuất thành hàng sau.
- Không chặn «Giữ giá» khi chưa mở số (Hỏi-12, khuyên): nút xác nhận ở hồ sơ căn (hàng 3c) vốn không đòi bằng chứng, chủ
  nhà có thể tự gọi tới; việc này đo bằng số đối chứng ở «Đường đo», không chặn tay người làm.

## Câu hỏi cho chủ kho

Anh đã bàn và chốt hướng ở phiên ngày 2026-12-09 («Chốt, sửa hồ sơ»); các câu dưới ghi lại để anh duyệt một lần ở thẻ.

Cần anh quyết:

- Hỏi-1 · Dáng màn Hôm nay — ba hướng trong ảnh, khuyên hướng A: khung danh sách của kho (`FramedList`), một khung «Gọi
  chỉnh giá», một nút mỗi dòng; lối khác: hàng đợi nhóm gập được như Quỹ hàng (ReUI `solution-agents-2`), hay thẻ
  việc.
- Hỏi-2 · Ngưỡng «giá giữ» cố định 10 ngày ở hàng này — đây là cắt phạm vi: ô cơ hội nêu «sàn chỉnh 7–14». Khuyên cố
  định 10 ngày; phần «sàn chỉnh 7–14» chưa có hàng nhận trên lộ trình, máy đề xuất một hàng mới của mục Cài đặt sàn. Lối
  khác: làm ngay ở hàng này (khái niệm mới trong mô hình và một migration, cần anh mở vùng cấm của đợt).
- Hỏi-3 · «Không nghe máy» chỉ đóng ngăn, không ghi gì — đây là cắt phạm vi: ô cơ hội nêu bốn kết quả cuộc gọi. Khuyên để
  hàng 14a nhận phần lưu (14a «lưu một lần vào lịch sử của căn»); lối khác: ghi ngay ở hàng này (khái niệm mới trong mô
  hình và một migration).
- Hỏi-4 · Ranh hàng 14 / 14a ở khe «Ghi cuộc gọi» đáy hồ sơ căn. Khuyên: hàng 14 dựng khe — một nút «Ghi cuộc gọi» cho
  Đầu chủ giữ căn «Đang bán», mở cùng ngăn bốn kết quả như Hôm nay, ghi được Hạ giá · Giữ giá · Đã cọc / bán, Không nghe máy
  không ghi (AC-8). Hàng 14a đổi chính nút ấy thành màn lúc gọi: tính giá chủ báo ra về tay theo thuế phí của sàn, phần
  còn thiếu, ghi chú bằng phím, lưu một lần vào lịch sử căn (kể cả «Không nghe máy»); 14b thêm dải giá trong toà và giá
  đáy. Lối khác: để trống khe cho 14a dựng từ đầu, bỏ AC-8 — Đầu chủ chỉ ghi được kết quả từ Hôm nay tới khi 14a xong.
- Hỏi-5 · Chỗ đặt mã Hôm nay (đổi phụ thuộc giữa module là đổi thiết kế). Lối (i), khuyên: `workspace` phụ thuộc
  `[identity, company-config, listings]` trong `architecture/modules.yaml`, kèm một trang `wiki/decisions/`; giao diện Hôm
  nay ở `workspace/ui`, luật và cửa đọc ở `listings`. Lối (ii): giao diện Hôm nay nằm trong `listings/ui`, `workspace` để
  trống, không sửa sơ đồ module. Trước chữ duyệt của anh, máy không sửa sơ đồ module và không viết mã dựa vào lối (i).
- Hỏi-6 · Họ trang của màn Hôm nay — khuyên lập họ trang thứ sáu «Trang chủ» (nhóm khuôn `trang-chu` trong
  `design/patterns/`), khai sẵn khe cho dải kết quả và các khung việc; việc này đổi luật C-7 của `design/ia.md` từ năm họ
  thành sáu, là quyết định của anh. Lối khác: nhóm `hom-nay` chỉ cho một danh sách — hàng dải kết quả sau phải đổi tên
  nhóm; hay xếp vào nhóm `danh-sach-khung` (nhóm của người quản trị chỉnh ngay trên dòng).
- Hỏi-7 · Mốc đếm «giá giữ N ngày» — khuyên lần muộn hơn giữa lúc đặt giá và lúc xác nhận với chủ nhà (như Quỹ hàng PR
  #70): giá vừa đổi qua nhập tệp hay đổi điều kiện phí cũng tính là giá mới. Lối khác: chỉ lúc xác nhận với chủ nhà — căn
  đổi giá không qua cuộc gọi vẫn ở lại danh sách tới khi có người gọi.
- Hỏi-8 · Ba lối của «Đã cọc / bán» và trạng thái đích — khuyên như Quỹ hàng PR #92: Đã cọc → «Đang giao dịch»; Sàn mình
  bán → «Đã bán» kèm giá chốt và ngày chốt; Chủ bán nơi khác → «Ngừng hẳn» lý do bán nơi khác. Lối khác: Đã cọc → «Tạm
  ngừng», căn vẫn hiện như đang treo, không phải đang giao dịch.
- Hỏi-9 · Dấu «Đã mở số hôm nay · giờ» trên dòng (AC-11) — khuyên có: đọc vết mở số của chính người xem (hàng 13), dòng
  đã mở số xếp xuống dưới; căn có chủ không nghe máy không kẹt ở đầu danh sách trong lúc chờ hàng 14a ghi «Không nghe
  máy». Giới hạn: trên điện thoại «Gọi» tự mở số; trên máy tính chỉ có dấu khi Đầu chủ mở số ở hồ sơ căn — gọi bằng số đã
  lưu trong máy riêng rồi chọn «Không nghe máy» thì căn vẫn ở đầu danh sách. Giá: một hàm đọc trong module liên hệ (giám
  sát đã mở vùng). Lối khác: không có dấu — danh sách giữ nguyên thứ tự tới khi 14a xong.
- Hỏi-10 · Dòng kết quả «Hàng tươi N−M/N căn · còn M căn nên gọi» ở đầu màn (AC-12) — khuyên có: đây là chỉ số đầu tiên
  của Trang chủ, tính từ chính luật của danh sách; luật nhận một tập người giữ để phạm vi Nhóm, Sàn sau này dùng lại, hàng
  này chỉ truyền người của phiên. Lối khác: chỉ có số đếm ở đầu khung, chỉ số để hàng «Kết quả của tôi».
- Hỏi-11 · Tên danh sách — khuyên «Gọi chỉnh giá» (13 ký tự) thay «Nên gọi điều chỉnh giá» (22 ký tự) của Quỹ hàng: luật
  T-1 cho mục cột thứ hai tối đa 17 ký tự và luật T-5 đòi một thứ một tên ở mọi nơi, mà danh sách này sẽ thành một mục cột
  thứ hai khi Trang chủ có chỗ thứ hai. Lối khác: giữ tên dài, đổi tên khi thành mục cột.
- Hỏi-12 · «Giữ giá» khi chưa có vết mở số trong ngày — khuyên không chặn và không hỏi lại, chỉ đo tỉ lệ ở «Đường đo»: nút
  xác nhận ở hồ sơ căn (hàng 3c) vốn không đòi bằng chứng, chủ nhà có thể tự gọi tới, và trên máy tính «Ghi cuộc gọi» không
  mở số. Lối khác: hỏi lại một câu «Anh đã nói chuyện với chủ nhà chưa?» khi chưa có vết — thêm một chạm cho mỗi lần xác
  nhận trên máy tính, đổi lại «Đã xác nhận với chủ nhà» đáng tin hơn.

Máy đã quyết — anh lật được:

- Hôm nay chỉ nhận một danh sách «Gọi chỉnh giá» (nhóm «Nên gọi điều chỉnh giá» của Quỹ hàng): ô cơ hội đã ký chỉ nêu lý
  do «giá giữ N ngày» của nhóm này; bốn nhóm khác của Quỹ hàng nằm ở L8 và L2.
- Dải kết quả đủ số, đổi tên mục dải thành «Trang chủ», cột thứ hai, phạm vi Nhóm và Sàn, mục tiêu: đề xuất thành hàng sau,
  gửi giám sát đợt để trình anh.
- Màn lúc gọi trên máy tính ở hàng 14a, giá đáy ở 14b (câu giao của hàng 14).

## Notes

- Giám sát đợt duyệt nới vùng (L-0812-39, luật 31): trang `/` ở `src/app/(app)/page.tsx`, `src/modules/listings/today-*`,
  khe ở `src/modules/listings/ui/record-parts/call*`, nhóm khuôn ở `design/patterns/hom-nay.md`, `design/screens/today.yaml`,
  bài kiểm `tests/*hom-nay*`. Sơ đồ module chỉ sửa sau Cổng Phạm vi (Hỏi-5) và sau khi lấy main có #238.
- Đường nền: chạy sau khi #238 gộp và lấy lại main, theo lượt máy của giám sát.
- Không migration, không đổi `ontology/`.
- Giám sát đợt duyệt nới vùng lần hai (L-0912-1, luật 31), mã vẫn chỉ viết sau Cổng Phạm vi:
  - `src/modules/contacts/**`: đúng một hàm đọc vết mở số của chính người xem, một dòng xuất ở `server.ts` và bài kiểm của
    nó; không sửa hàm hay bảng sẵn có, đi qua `withCompany`;
  - `design/patterns/trang-chu.md` thay `design/patterns/hom-nay.md`;
  - `design/screens/_shared.yaml`: chỉ thêm khoá họ `home` (hàng IA-3 của dãy U đang chạm tệp này, giữ cả hai phía);
  - `design/ia.md`: đúng một dòng C-7; chữ quyết «năm họ thành sáu» chép nguyên văn lời anh, máy không viết thay;
  - `design/structure.yaml`: một dòng, chỉ khi lưới đòi và sau khi #238 vào main.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-10:
  - Ngoài-2: Luật «ai có Hôm nay» được viết lại ở một chỗ thứ hai với vai «Đầu chủ» gõ cứng, nên đổi vai sau này phải sửa cả hai chỗ.
  - Ngoài-3: Chữ «Ghi cuộc gọi» và tên danh sách «Gọi chỉnh giá» gõ thẳng trong mã, chưa lấy từ bộ chữ chung, nên công ty chưa đổi tên được.
  - Ngoài-4: Trên công ty mẫu dùng dữ liệu mẫu, lưu kết quả cuộc gọi báo lỗi; công ty thật không bị.
  - Ngoài-5: Bản vá tạm script chấm ở lượt 2 bỏ chốt chạy đúng thư mục cho bài kiểm dài; lần này đã kiểm tay rằng nó chạy đúng thư mục.
  - Ngoài-6: Bài kiểm dấu «Đã mở số hôm nay» chỉ xem dấu có mặt, chưa xem dấu mang giờ của lần mở muộn nhất.
  - Ngoài-7: Bài kiểm «mất mạng» khẳng định không có gì được gửi mà không bấm nút nào trước.
  - Ngoài-8: Bài kiểm «không đọc số chủ nhà» đếm bằng 0 mà chưa có ca chứng bộ đếm đếm được.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-11:
  - Ngoài-1: Bảng số liệu các vòng chấm chỉ được kiểm số vòng, chưa kiểm kết quả từng vòng, nên một vòng bị trả lại vẫn có thể ghi «đạt» mà không ai bắt.
  - Ngoài-2: Ngăn ghi kết quả mở từ đáy hồ sơ căn hiện chữ mặc định, còn mở từ Hôm nay thì hiện chữ sàn đã đổi.
  - Ngoài-6: Chưa có bài kiểm chứng dấu «Đã mở số hôm nay» hiện ra ở khổ màn khoảng 768 đến 1024.
  - Ngoài-7: Một dạng của dòng «Hàng tươi» mới được kiểm trên chữ hàm sinh ra, chưa kiểm trên chữ hiện ra màn hình.
