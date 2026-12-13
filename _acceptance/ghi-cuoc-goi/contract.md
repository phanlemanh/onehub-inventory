---
schema_version: 1
feature: "Đầu chủ ghi một cuộc gọi chủ nhà ngay trong hồ sơ căn và lưu một lần"
slug: ghi-cuoc-goi
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api]
screens: [inventory]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-12
design_doc: docs/superpowers/specs/2026-12-11-ghi-cuoc-goi-design.md
---

# Acceptance Contract: ghi-cuoc-goi

## Context

Hàng 14a của lộ trình (hạng T3, dựng trên hàng 14, 19b và 3c, cả ba đã ở main). Hàng 14 đã đặt nút «Ghi cuộc gọi» ở đáy
hồ sơ căn và một ngăn kết quả bốn lựa chọn. Hàng này thay ngăn ấy, trên máy tính và ở hồ sơ căn, bằng trạng thái thứ ba
của hồ sơ, **Gọi**, đứng cạnh Xem và Sửa: người giữ căn nhìn năm dữ kiện ở đầu ngăn, tính giá chủ báo ra về tay và ngược
lại, chọn kết quả bằng phím, hỏi các mục còn thiếu, gõ ghi chú, rồi lưu một lần.

Hàng này khai một khái niệm mới trong mô hình nghiệp vụ, **cuộc gọi chủ nhà** (`OwnerCall`), có bảng riêng
`owner_calls` và lần chuyển lược đồ `034`. Ghi chú cuộc gọi sống ở bảng ấy, không ở sổ việc của căn: quyết định 0057 đã
cấm chữ tự do trong sổ việc vì sổ ấy chỉ thêm và không xoá được. Dòng cuộc gọi vẫn hiện trong phần «Lịch sử» của hồ sơ.

Luật sản phẩm hàng này chạm: SP-1 (sàn cách ly — bảng mới có khoá sàn và đi qua một cửa `withCompany`), SP-4 (dữ liệu nội
bộ không ra ngoài — ghi chú cuộc gọi không vào chữ chép hay tin gửi khách; quyết định 0078 đã bỏ trang khách). SP-3
không chạm: hàng này không gửi gì ra ngoài sàn.

Vùng làm việc hẹp hơn 800 (điện thoại, khổ 768) và màn Hôm nay giữ ngăn kết quả của hàng 14, không đổi.

Source input: ô cơ hội `_acceptance/ghi-cuoc-goi/opportunity.md` (build, Manh Phan, 2026-12-11) · hàng 14a của
`docs/plan/lo-trinh.json` · lời chủ kho ngày 2026-12-11 «Chọn A», «Gộp vào 14a», «A thay hết màn», «Tạm chốt theo khuyến nghị và dựng mẫu cho tôi
để tôi hình dung chính xác» và «Chọn B» (bố cục, vòng 3 của `design-pass.md`) · trang tri thức
`docs/tri-thuc/wiki/chu-de/ho-so-can.md` · Quỹ hàng hàng 28 (PR #84, d1b596ce) và hàng 29 (PR #92, dd8e4545).

## Criteria

- AC-1: Given Đầu chủ đang giữ một căn «Đang bán» và mở hồ sơ căn ấy ở khổ 1024 hay 1440, When bấm «Ghi cuộc gọi» ở đáy
  hồ sơ, Then hồ sơ chuyển sang trạng thái Gọi tại chỗ, không mở ngăn trượt hay hộp thoại; ngăn rộng bằng số nhỏ nhất
  trong ba số 768, ba phần năm vùng làm việc, vùng làm việc trừ 480, và không dưới 320; bảng bên cạnh còn thấy ít nhất
  480; đáy có đúng hai nút «Thôi» và «Lưu cuộc gọi»; «Thôi» hay Esc khi chưa nhập gì thì về Xem ngay, khi đã nhập thì hỏi
  «Bỏ thay đổi?»; rời Gọi thì ngăn về đúng độ rộng trước đó. Vùng làm việc hẹp hơn 800 lúc bấm (320 của ngăn cộng 480 của bảng không
  vừa — khổ 768 thuộc nhóm này) thì nút mở ngăn kết quả của hàng 14 như cũ.
- AC-2: Given hồ sơ căn đang ở trạng thái Gọi, Then ngay dưới đầu ngăn là nhóm Kết quả cuộc gọi, luôn thấy, không nằm
  trong tab nào: bốn nút một hàng khi ngăn rộng từ 672, hai hàng hai nút khi hẹp hơn; dưới nhóm ấy là một hàng tab
  «Tính giá» · «Còn thiếu» · «Lịch sử», mở sẵn tab Tính giá; tab Còn thiếu mang số mục còn thiếu, không mang số khi căn
  đã đủ; ô Ghi chú cuộc gọi đứng ở đáy, ngay trên hai nút, thấy được ở mọi tab; đổi tab không mất giá trị nào đã nhập ở
  tab khác; vào Gọi thì con trỏ đứng ở nhóm Kết quả cuộc gọi; ở 1024 và 1440, sáng và tối, trang không cuộn ngang, không
  chữ nào bị cắt, và phép quét axe (WCAG 2.2 AA) không báo lỗi nào trên trạng thái Gọi.
- AC-3: Given căn có giá chào, điều kiện phí, lúc vào kho, lúc đặt giá, lúc xác nhận và một số mục của mức đủ, When hồ
  sơ ở trạng thái Gọi, Then đầu ngăn hiện tên căn và năm dữ kiện: giá chào kèm điều kiện phí; số ngày lên bảng; «đổi
  giá N ngày trước»; «xác nhận N ngày trước» hoặc «chưa xác nhận» khi căn chưa từng xác nhận; mức đủ «k/5» kèm tên các
  mục còn thiếu; dưới năm dữ kiện một dòng «Gọi lần trước · N ngày trước · <kết quả> · «<ghi chú>»» lấy từ cuộc gọi
  mới nhất của căn, hoặc «Chưa gọi lần nào»; tab Lịch sử liệt kê các việc và các cuộc gọi của căn, mới nhất trước, cùng
  nguồn và cùng luật đọc ghi chú với phần «Lịch sử» của trạng thái Xem; mọi số ngày đếm theo lịch Việt Nam (UTC+7),
  không theo múi giờ của máy.
- AC-4: Given căn bán có giá chào và sàn có bảng thuế phí hiện hành, When người dùng gõ «Giá chủ báo» ở khối Tính giá,
  Then «Về tay» bằng đúng kết quả của hàm về tay đã có với bảng thuế phí ấy, kèm từng khoản và số tiền; When gõ «Về
  tay», Then «Giá chủ báo» là giá nhỏ nhất, làm tròn lên một triệu, mà về tay của nó không dưới số đã gõ; Alt+1 và
  Alt+2 đổi «Bao phí» và «Không bao phí» (không bao phí thì hai số bằng nhau); ô «Môi giới %» nhận 0 tới 5, bước 0,1,
  chỉ đổi lần tính này; sau mọi thao tác ở khối này không có yêu cầu ghi nào gửi đi và bảng thuế phí của sàn không đổi;
  căn cho thuê không có khối Tính giá.
- AC-5: Given hồ sơ ở trạng thái Gọi và con trỏ không ở ô chữ, When bấm H, G, B hay K, Then lựa chọn tương ứng («Hạ
  giá», «Giữ giá», «Đã cọc / bán», «Không nghe máy») được chọn, bấm lại thì bỏ chọn, bấm chuột cho cùng kết quả; chữ
  cái gõ trong ô chữ không chọn gì; chọn H mở ô giá nhận cách nói của nghề («2,7 tỷ», «950 triệu») và hiện «Hiểu là …
  · trước … · ±x%»; ô giá mới và ô «Giá chủ báo» của tab Tính giá là một số: mở ô giá mới thì nó mang sẵn số ở
  «Giá chủ báo», gõ ô này thì ô kia đổi theo; giá mới lệch quá 20 % so với giá chào thì «Lưu cuộc gọi» hỏi lại «Giá đổi … — quá 20%. Đúng giá
  này chứ?» trước khi gửi; chữ không đọc được thành giá thì lỗi đứng dưới ô và không gửi; chọn B mở ba lối chọn bằng 1,
  2, 3 khi con trỏ ở nhóm kết quả, lối «Sàn mình bán» bắt buộc giá chốt.
- AC-6: Given căn còn thiếu một số trong bốn mục thông tin của mức đủ (nội thất, pháp lý, tài chính, hiện trạng), When
  mở tab Còn thiếu, Then tab hiện đúng các mục còn thiếu, mỗi mục một dòng: tên mục bên trái, các câu trả lời đánh số
  bên phải; Tab và Shift+Tab đi giữa các dòng; phím số chọn câu trả lời của dòng đang có con trỏ, Delete bỏ câu trả
  lời; phím số bấm khi con trỏ ở ngoài mọi dòng không chọn gì; căn đã đủ năm mục thì tab là một dòng «Đã đủ năm mục»;
  chưa bấm «Lưu cuộc gọi» thì không yêu cầu ghi nào gửi đi.
- AC-7 (cross-layer): Given Đầu chủ giữ căn đã chọn một kết quả, trả lời một số mục còn thiếu và gõ ghi chú, When bấm
  «Lưu cuộc gọi» hay Ctrl/⌘+Enter, Then đúng một yêu cầu `PATCH /api/v1/listings/{id}` gửi đi và trong một giao dịch:
  căn nhận mọi thay đổi (giá mới, trạng thái, các mục thông tin), phiên bản tăng đúng một; sổ việc của căn có đúng các
  việc mà cùng những thay đổi ấy vẫn sinh ra khi sửa thường («Đổi giá», «Đổi trạng thái», «Đổi thông tin», «Xác nhận
  với chủ nhà» khi giữ giá); bảng `owner_calls` có thêm đúng một dòng mang kết quả, ghi chú, người gọi, vai và lúc gọi;
  hồ sơ về Xem và phần «Lịch sử» có dòng «Gọi chủ nhà · <kết quả>». Kết quả «Không nghe máy» chỉ thêm dòng cuộc gọi:
  giá trị của căn, lúc xác nhận và phiên bản không đổi, sổ việc không thêm việc nào; chọn kết quả này thì tab Còn thiếu
  khoá lại, câu trả lời đã chọn còn hiện nhưng yêu cầu không mang mục thông tin nào; máy chủ nhận «Không nghe máy» kèm
  mục thông tin thì trả 400 và không ghi gì. Thiếu kết quả thì không gửi và báo
  «Chọn kết quả cuộc gọi». Máy chủ từ chối bất kỳ phần nào thì không dòng nào được ghi, ở cả ba bảng.
- AC-8 (cross-layer): Given sàn A và sàn B đều có cuộc gọi đã lưu, When người của sàn A đọc lịch sử một căn, hay gọi
  thẳng cơ sở dữ liệu dưới vai ứng dụng, Then không dòng `owner_calls` nào của sàn B trả về và không ghi được dòng mang
  khoá sàn B; bảng có luật hàng theo sàn ép cả chủ bảng, vai ứng dụng chỉ có quyền đọc và thêm; khái niệm `OwnerCall`
  và tập sáu kết quả có trong `ontology/` kèm nhãn và dòng từ điển, kiểu sinh ra khớp (`make ontology` xanh); lần
  chuyển lược đồ `034` áp sạch trên cơ sở dữ liệu trống và trên cơ sở dữ liệu đã có dữ liệu; ghi chú dài quá 500 ký tự
  bị từ chối ở máy chủ và ở cơ sở dữ liệu; trong lịch sử, ghi chú chỉ trả về cho người được xem số chủ nhà của căn ấy
  (người giữ căn, Trưởng nhóm), người khác nhận dòng cuộc gọi không có ghi chú; ngoài vai ứng dụng và chủ bảng không vai cơ sở dữ liệu nào có quyền
  đọc bảng; gỡ một lần nhập giữ lại căn phiên bản 1 đã có cuộc gọi và nêu tên nó, cuộc gọi còn nguyên (theo khuyến nghị
  của Hỏi-8; chủ kho chọn lối khác thì vế này đổi theo trước khi duyệt).
- AC-9: Given hồ sơ ở trạng thái Gọi đã nhập kết quả, mục thông tin và ghi chú, When «Lưu cuộc gọi» gặp mất mạng, 409,
  403, phiên hết hạn hay lỗi máy chủ, Then hồ sơ ở lại Gọi, mọi ô giữ nguyên giá trị đã nhập, một câu báo đúng lý do
  hiện ra (mất mạng: cần mạng để lưu; 409: căn vừa đổi, kèm nút tải lại); không câu «đã lưu» nào hiện khi máy chủ chưa
  trả đã lưu; không gì được ghi vào `localStorage`, `sessionStorage`, `IndexedDB` hay bộ nhớ đệm của trình duyệt; có
  mạng lại thì bấm «Lưu cuộc gọi» lần nữa lưu được đúng một lần.
- AC-10: Given bốn vai của sàn, người giữ và không giữ căn, căn ở sáu trạng thái, When mở hồ sơ căn, Then chỉ người có
  vai Đầu chủ đang giữ căn «Đang bán» thấy nút «Ghi cuộc gọi»; When một người ngoài nhóm ấy gửi thẳng thay đổi kiểu
  `call` tới API, Then máy chủ trả 403 và không dòng nào được ghi; module `sharing` và mọi đường dựng chữ ra ngoài sàn
  không tới được dữ liệu cuộc gọi (SP-4): đi theo các lần nhập bắc cầu từ các tệp ấy không tới tệp nào có câu đọc
  `owner_calls`; cùng phép đi từ tệp đọc lịch sử của `listings` thì tới được; một tệp giả trong `sharing` nhập hàm đọc
  lịch sử thì bị bắt.

## Vai × Màn

Theo vai `ListAgent` (Đầu chủ), luật «người giữ căn» của hàng 14 và ô `viewOwnerPhone` của bảng quyền (ai đọc ghi chú).

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — căn mình giữ, «Đang bán»: nút «Ghi cuộc gọi», trạng thái Gọi, lưu; đọc ghi chú của căn mình giữ. Căn không giữ: không nút, thấy dòng cuộc gọi không có ghi chú | chặn — không nút; thấy dòng cuộc gọi trong «Lịch sử», không có ghi chú | chặn — không nút (người có thêm vai Đầu chủ và giữ căn thì tính theo vai ấy); đọc được ghi chú của mọi căn trong sàn | chặn — không nút; thấy dòng cuộc gọi, không có ghi chú |

## Đường đo

- Ngưỡng của ô cơ hội là câu «bật khi» của hàng 14a, còn chữ «[đề xuất]» chờ chủ kho xác nhận (Hỏi-6). Mỗi vế của câu
  ấy có tiêu chí đo: mở trạng thái Gọi và độ rộng — AC-1; kết quả luôn thấy, hàng tab, ghi chú ở đáy — AC-2; năm dữ kiện, lần gọi trước và tab Lịch sử — AC-3; tính
  giá hai chiều, đổi điều kiện phí bằng phím, sửa môi giới không lưu — AC-4; bốn kết quả bằng phím, «Hiểu là…», hỏi
  lại quá 20 %, một số cho giá mới — AC-5; mục còn thiếu bằng Tab và số — AC-6; ghi chú và một lần lưu vào lịch sử — AC-7; khoá sàn, khái
  niệm trong mô hình, lần chuyển lược đồ — AC-8; mất mạng giữ trên màn, không lưu trên máy — AC-9; ghi chú không ra
  ngoài, vai không giữ căn không thấy nút — AC-10.
- Số sau khi bật, không thêm màn: số dòng `owner_calls` mỗi tuần theo kết quả; tỉ lệ cuộc gọi có ghi chú; tỉ lệ «Không
  nghe máy». Một câu đọc, ghi vào phụ lục bản thiết kế ở S3. Đây không phải ngưỡng của ô cơ hội và không có ô đo riêng
  (bỏ có tên).

## Coverage

Quét theo preset entity-feature (thực thể: cuộc gọi chủ nhà). Chân sản phẩm: hàng 14a, khuôn hồ sơ căn, bảng quyền,
quyết định 0057 và 0078 [SUY-TỪ-REPO: docs/plan/lo-trinh.json, design/patterns/ho-so-can.md,
wiki/decisions/0057-lich-su-tin-rao.md, wiki/decisions/0078-bo-trang-khach-gui-qua-chep-hoac-zalo.md]. Chân ngành: Quỹ
hàng hàng 28 và 29 [NGÀNH: Quỹ hàng `goi-ep-gia-dot-hai`, `cuoc-goi-khai-thac`]; ghi cuộc gọi kèm kết quả và ghi chú
trong CRM [NGÀNH: HubSpot «Log a call» — call outcome và notes; Salesforce «Log a Call»].

Trục và thước CE:

- Vòng đời của một cuộc gọi: mở Gọi · nhập · lưu · rời không lưu · đọc lại trong lịch sử. Sửa và xoá cuộc gọi: Later.
  [CE: bảng trạng thái của bản thiết kế, sáu trạng thái riêng của Gọi]
- Người × quyền: bốn vai × giữ và không giữ căn × căn ở sáu trạng thái (48 ô, cùng bảng với hàng 14) × sàn cùng và
  khác; đọc ghi chú: người giữ, Trưởng nhóm, người khác. [CE: bảng quyền `permissions.ts`, ma trận 48 ô viết trước]
- Kết quả × phần đi kèm: sáu kết quả × (có và không mục thông tin) × (có và không ghi chú) × kết cục lưu (đã lưu ·
  mất mạng · 409 · 403 · phiên hết · 400 · lỗi máy chủ). [CE: bảng ca viết trước của AC-7 và AC-9, số ca ghim]
- Tính giá: chiều xuôi và ngược × bao phí và không bao phí × môi giới mặc định và sửa × giá biên (0, một triệu, giá
  rất lớn) × căn bán và cho thuê. [CE: hàm thuần, phép thử khứ hồi: về tay của giá tính ngược không dưới số đã gõ, và
  giá thấp hơn một triệu thì dưới]
- Thời gian: ngày lên bảng, đổi giá, xác nhận ở ranh giới 17:00 UTC; mốc trống. [CE: hàm ngày đã có của kho, ca ranh
  giới múi giờ]
- Khổ × giao diện: 360 · 414 · 768 · 1024 · 1440 × sáng và tối × ngăn nổi và ghim; vùng làm việc dưới và từ 800. [CE:
  bốn khổ của `## Khổ so` trong khuôn hồ sơ căn, cộng ngưỡng 672 của hàng bốn nút kết quả và ngưỡng 800 của vùng làm việc]
- Phím × chỗ con trỏ: chữ cái, số, Tab, Delete, Alt+1/2, Ctrl/⌘+Enter, Esc × con trỏ ở nhóm kết quả, dòng còn thiếu, ô
  chữ, hàng tab, ngoài mọi nhóm. [CE: ba lỗi phím đã gặp ở Quỹ hàng viết thành ca]

Xuyên mọi ô: dữ liệu cá nhân trong ghi chú (không ra ngoài sàn, có đường xoá ở tầng quản trị) · không lưu trên máy ·
tương phản AA sáng và tối · không nhãn viết cứng trong `src/`.

- [GIẢ ĐỊNH] Căn «Đang bán» luôn có giá chào, nên mục giá của mức đủ không bao giờ thiếu ở trạng thái Gọi; khối Còn
  thiếu chỉ hỏi bốn mục thông tin. Kiểm ở S2 trên luật sẵn sàng lên bảng.
- [GIẢ ĐỊNH] Một căn có tối đa vài chục cuộc gọi; phần «Lịch sử» đọc cuộc gọi trong cùng giới hạn 500 dòng của sổ việc,
  không phân trang.
- [GIẢ ĐỊNH] Pháp lý và tài chính là chữ tự do trong kho, chưa có tập giá trị. Câu gợi ý chọn bằng số là đề xuất của
  máy (Hỏi-7), không phải chữ đã có ở Quỹ hàng hay ở kho.

## Out of scope

- Không làm lịch sử trả giá, giá đáy chủ từng nói và so giá trong toà: hàng 14b `can-cu-tra-gia`. Tab «So giá» trong
  bản mẫu là phần xem trước của 14b, dữ liệu mẫu; hàng 14b thêm nó vào hàng tab này.
- Không đổi ngăn kết quả của hàng 14 trên điện thoại và ở màn Hôm nay: hai chỗ ấy vẫn ghi như cũ và chưa ghi dòng
  cuộc gọi. Cho mọi lối ghi cùng sinh dòng cuộc gọi là việc của một hàng sau.
- Không sửa, không xoá cuộc gọi hay ghi chú từ màn. Xoá theo yêu cầu về dữ liệu cá nhân làm ở tầng quản trị.
- Không đổi điều kiện phí của căn trong trạng thái Gọi: phím Alt+1, Alt+2 chỉ đổi lần tính ở khối Tính giá. Đổi điều
  kiện phí của căn làm ở trạng thái Sửa.
- Không quay số, không mở số chủ nhà từ trạng thái Gọi: mở số là việc của hàng 13.
- Không lưu tạm trên máy khi mất mạng và không gửi lại tự động: luật kho trước MVP.
- Không thêm quyền mới vào bảng quyền: ai đọc ghi chú theo ô `viewOwnerPhone` đã có.
- Không sau khi lưu tự sang căn kế: lưu xong về Xem của chính căn ấy, như trạng thái Sửa.

## Câu hỏi cho chủ kho

Bản nháp đã soạn theo khuyến nghị ở từng câu. Anh duyệt một lần ở thẻ.

- Hỏi-1 · «Không nghe máy» có ghi một dòng cuộc gọi không. Khuyên: có — dòng ấy cho thấy đã gọi mấy lần mà chủ không
  nghe, là căn cứ cho lý do ngừng «không liên lạc được»; không đổi giá trị nào của căn và không tính là đã xác nhận.
  Lối khác: không ghi gì, như hàng 14 và Quỹ hàng — mất dấu các lần gọi hụt.
- Hỏi-2 · Tên khái niệm mới. Khuyên: `OwnerCall`, tên hiện «Cuộc gọi chủ nhà», dòng lịch sử «Gọi chủ nhà · <kết quả>»,
  bảng `owner_calls`. Lối khác: `ListingCall` «Cuộc gọi của căn» — gắn tên vào căn thay vì người được gọi.
- Hỏi-3 · Ai đọc được ghi chú cuộc gọi. Khuyên: cùng những người được xem số chủ nhà của căn (người giữ căn, Trưởng
  nhóm); người khác thấy dòng «Gọi chủ nhà · <kết quả>» mà không thấy ghi chú — ghi chú thường mang thế thương lượng
  của chủ nhà. Lối khác: cả sàn đọc được như sổ việc — rẻ hơn một phép lọc, nhưng Đầu khách đọc được ghi chú ấy.
- Hỏi-4 · Tính ngược từ về tay ra giá chủ báo làm tròn thế nào. Khuyên: làm tròn lên một triệu — giá nói với chủ nhà
  theo triệu và về tay không bao giờ dưới số chủ muốn. Lối khác: giữ đúng tới đồng như Quỹ hàng — số lẻ khó nói qua
  điện thoại.
- Hỏi-5 · Ghi chú dài tối đa bao nhiêu. Khuyên: 500 ký tự. Lối khác: 200 như các ô chữ của hồ sơ (ngắn cho một cuộc
  gọi), hay 2000 (dễ thành nơi chép cả cuộc nói chuyện, kèm dữ liệu cá nhân).
- Hỏi-6 · Ngưỡng sống và chết của ô cơ hội còn là đề xuất của máy. Khuyên: sống là đạt trọn câu «bật khi» của hàng 14a
  trước mốc 2026-12-14; chết là chưa đạt câu ấy ở mốc đó. Anh xác nhận hay sửa.
- Hỏi-7 · Câu gợi ý chọn bằng số cho hai mục chữ tự do của khối Còn thiếu. Khuyên: pháp lý «Sổ hồng», «Đang chờ sổ»,
  «Hợp đồng mua bán»; tài chính «Không vay», «Đang vay ngân hàng»; chọn là điền đúng chữ ấy, gõ tay vẫn được. Lối khác:
  không gợi ý, hai mục ấy chỉ gõ tay — đúng dữ liệu hôm nay nhưng không còn «chọn bằng số» cho hai trong bốn mục.
- Hỏi-8 · Xoá căn thì cuộc gọi ra sao (chạm xoá dữ liệu). Đường xoá căn duy nhất hôm nay là gỡ một lần nhập Excel: nó
  xoá căn chưa ai đổi (phiên bản 1), mà «Không nghe máy» không tăng phiên bản. Khuyên: căn đã có cuộc gọi coi như đã có
  người đụng tới — gỡ lần nhập giữ căn ấy lại và nêu tên, cuộc gọi còn nguyên. Lối khác: xoá theo căn như sổ việc (mất
  các lần gọi hụt của căn mới nhập), hay chặn cả lần gỡ khi có căn đã gọi. Xoá ghi chú theo yêu cầu dữ liệu cá nhân vẫn ở
  tầng quản trị, không có đường nào ở hàng này.

## Notes

- Lệch so với câu giao: câu giao nói ghi «vào lịch sử của căn». Dòng cuộc gọi hiện trong phần «Lịch sử» nhưng lưu ở
  bảng `owner_calls`, không ở sổ việc `listing_events` — theo quyết định 0057.
- Lệch so với Quỹ hàng: xem bảng «Từ Quỹ hàng» của bản thiết kế.
- Bố cục: bản đầu xếp hai cột (trái Tính giá, phải Kết quả, Còn thiếu, Ghi chú). Chủ kho thấy chưa gọn và chưa cân; máy
  dựng ba phương án A, B, C trên bản bấm được và chủ kho «Chọn B». Ba thay đổi đi cùng đã được «Tạm chốt theo khuyến
  nghị»: dòng «Gọi lần trước» ở đầu ngăn, một số cho giá mới và giá chủ báo, ghi chú ghim ở đáy.
- Sáu trạng thái `ho-so-goi-*` của bảng trạng thái chưa có trong sổ màn `design/screens/inventory.yaml`; S3 thêm
  chúng. Tới lúc ấy phép so bảng với sổ màn báo sáu dòng đỏ, đúng như chờ đợi.
- Chiều đỏ của các phép đo (hai mươi cặp phá thử ở đầu `evals.yaml`) là eval E11 của lượt chấm: `rang/pha-thu.mjs` chạy
  từng cặp trên một worktree tạm dựng từ HEAD, không trên cây đang chấm, nên các eval khác không đọc phải mã bị sửa.
  axe có đối chứng trong cùng lượt thay cặp phá thử.
- Số chuyển lược đồ `034` là số kế trên `origin/main` lúc viết; lúc tạo tệp lấy lại số kế (luật 3 của đợt).
- Dữ liệu mẫu trong bài kiểm dùng `[Tên]` và `0900 000 0xx`.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-12:
  - Ngoài-1: Một dòng mô tả luật trong tài liệu mô hình nói cơ sở dữ liệu cũng kiểm trạng thái «Đang bán», nhưng thực tế chỉ phần mềm kiểm. Người dùng không thấy gì khác, chỉ người đọc tài liệu có thể hiểu nhầm.
  - Ngoài-2: Lời chú giải của cờ báo «lịch sử bị cắt bớt» chưa nhắc tới cuộc gọi. Người dùng vẫn thấy lịch sử đúng, chỉ lập trình viên về sau dễ hiểu nhầm.
  - Ngoài-3: Khối tính giá lấy bảng thuế phí bằng một đường dẫn chép lại và tin dữ liệu trả về mà không kiểm. Hôm nay vẫn chạy đúng; nếu sau này phía bảng phí đổi dạng dữ liệu, khối tính giá có thể hỏng muộn và khó hiểu.
  - Ngoài-5: Ở sàn đã xoá khoản môi giới khỏi bảng thuế phí, ô «Môi giới %» vẫn nhập được nhưng không làm số tiền về tay thay đổi. Người dùng có thể tưởng số đã tính theo tỉ lệ họ gõ.
  - Ngoài-6: Nếu đầu chủ xoá trống ngày chốt rồi lưu lối «Sàn mình bán», hệ thống từ chối nhưng báo một câu không liên quan tới ngày. Người dùng không biết cần điền lại ngày.
  - Ngoài-7: Chưa có phép thử nào kiểm các phím H, G, B, K khi con trỏ đang ở mục Còn thiếu. Nếu phím hành xử sai ở đó, lỗi sẽ chỉ lộ khi người dùng gặp.
  - Ngoài-8: Phép thử chỉ kiểm từ điển có nhắc tên khái niệm cuộc gọi, không kiểm tên hiển thị khớp nhãn. Nếu sau này hai bên lệch nhau, phép thử vẫn xanh.
  - Ngoài-9: Phép thử so các việc ghi vào sổ với một bảng gõ tay thay vì so với lần sửa thường. Nếu sau này đường sửa thường đổi, hai đường có thể lệch mà không ai báo.
  - Ngoài-10: Phép thử «không cuộn ngang» có thể báo xanh dù không tìm thấy vùng cần đo. Nếu sau này có lỗi cuộn ngang, phép thử có thể không bắt được.
