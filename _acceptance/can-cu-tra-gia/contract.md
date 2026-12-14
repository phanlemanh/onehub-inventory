---
schema_version: 1
feature: "Đầu chủ đang gọi chủ nhà thấy dải về tay của căn cùng loại trong toà và giá đáy chủ từng nói, và ghi giá đáy mới kèm ngày"
slug: can-cu-tra-gia
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api]
screens: [inventory]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-12
design_doc: docs/superpowers/specs/2026-12-12-can-cu-tra-gia-design.md
---

# Acceptance Contract: can-cu-tra-gia

## Context

Hàng 14b của lộ trình (hạng T3), dựng trên hàng 14a `ghi-cuoc-goi` (trạng thái Gọi của hồ sơ căn, bố cục B, một lần
«Lưu cuộc gọi», bảng `owner_calls` — chưa gộp vào main lúc viết) và hàng 13 `so-chu-nha` (ô quyền `viewOwnerPhone`, ở
main). Hàng này thêm tab thứ tư «So giá» vào hàng tab «Tính giá · Còn thiếu · Lịch sử» của 14a, gồm một dải ba số đầu tab (**Về tay
căn này** · **Giá đáy chủ nói** · **Mức giữa cùng loại**, mỗi số kèm nhãn lệch), ô «Giá đáy mới» kèm hai lần nói trước, và
**Cùng loại trong toà** (dải thấp · giữa · cao về tay, vị trí căn đang gọi, danh sách căn so) — bố cục gọn chủ kho chọn 12/12.

Hàng này khai một khái niệm mới, **giá đáy chủ nói** (`OwnerFloorPrice`), ở bảng riêng `owner_floor_prices` với luật hàng
thu hẹp theo ô `viewOwnerPhone`, ghi cùng giao dịch với cuộc gọi của 14a. Giá đáy là lớp «nguồn»: không bao giờ ra khỏi
sàn.

Luật sản phẩm hàng này chạm: SP-1 (bảng mới có khoá sàn, luật hàng ép buộc, đi qua `withCompany`; căn so chỉ của chính
sàn), SP-4 (giá đáy và căn so không vào chữ chép hay tin gửi khách; quyết định 0078 đã bỏ trang khách). SP-3 không chạm:
hàng này không gửi gì ra ngoài.

Source input: ô cơ hội `_acceptance/can-cu-tra-gia/opportunity.md` (build, Manh Phan, 2026-12-12) · hàng 14b của
`docs/plan/lo-trinh.json` · hợp đồng 14a (`_acceptance/ghi-cuoc-goi/contract.md`, mục Out of scope giao phần này cho
14b) · Quỹ hàng hàng 28 (PR #84, d1b596ce) và hàng 29 (PR #92, dd8e4545) · quyết định 0057, 0065, 0078 · trang tri thức
`docs/tri-thuc/wiki/chu-de/thoa-thuan-ket-noi.md`.

## Criteria

- AC-1: Given Đầu chủ giữ một căn bán «Đang bán» và hồ sơ căn ấy ở trạng thái Gọi ở khổ 1024 hay 1440, Then hàng tab là
  «Tính giá» · «Còn thiếu» · «Lịch sử» · «So giá» theo đúng thứ tự ấy, mở sẵn tab Tính giá như 14a; tab So giá theo thứ tự
  dải ba số «Về tay căn này» · «Giá đáy chủ nói» · «Mức giữa cùng loại», ô «Giá đáy mới», rồi khối «Cùng loại trong toà»; ngăn đủ hai cột (mỗi cột từ 320) thì tab Tính giá có
  thêm bản gọn bên phải gồm hai số «Giá đáy chủ nói» và «Mức giữa cùng loại» kèm nhãn lệch, rồi thanh dải, ngăn một cột thì không; căn
  cho thuê không có tab So giá; đổi tab không mất giá trị nào đã nhập ở tab khác, kể cả ô «Giá đáy mới»; ở 1024 và 1440,
  sáng và tối, trang không cuộn ngang, không chữ nào bị cắt trong ngăn gọi, và phép quét axe (WCAG 2.2 AA) không báo lỗi nào trên tab
  So giá.
- AC-2 (cross-layer): Given sàn có căn ở nhiều toà, nhiều số phòng ngủ và sáu trạng thái, và sàn khác có căn cùng toà,
  When mở tab So giá của một căn, Then `GET /api/v1/listings/{id}/comparables` trả đúng các căn của chính sàn mà cùng
  toà theo danh mục (cùng `buildingKey` của căn danh mục đã gắn), cùng số phòng ngủ (giá trị riêng của sàn trước, không
  có thì của danh mục), «Đang bán» hay «Đang giao dịch», là căn bán có giá chào và điều kiện phí, trừ chính căn đang gọi;
  không căn nào của sàn khác, kể cả khi gọi thẳng cơ sở dữ liệu dưới vai ứng dụng; căn đang gọi chưa có số phòng ngủ thì
  (theo Hỏi-9) trả mọi căn của toà theo các điều còn lại, màn liệt chúng mà không vẽ dải, đầu khối ghi «Cả toà · n căn», dưới «Mức
  giữa cùng loại» ghi «chưa thành dải» và nút ⓘ nói «Căn này chưa có số phòng ngủ nên liệt cả toà»; số phòng ngủ của căn so đọc giá trị riêng của sàn trước, danh mục sau.
- AC-3: Given một tập căn so, When tính dải, Then về tay mỗi căn bằng đúng kết quả của hàm về tay đã có với mức thuế phí
  còn hiệu lực lúc căn ấy đặt giá (cùng số với cột «Về tay» của Bảng hàng); thấp là nhỏ nhất, cao là lớn nhất, giữa là
  trung vị (số căn chẵn: trung bình hai số giữa, làm tròn xuống tới đồng); căn đang gọi đặt trên dải bằng về tay của nó
  kèm nhãn dưới số «Mức giữa cùng loại»: «căn này cao hơn x,x %», «căn này thấp hơn x,x %» hay «căn này bằng mức giữa», lệch tính
  trên mức giữa (một chữ số thập phân, dấu phẩy, số không mang dấu); giá chào bao phí
  và không bao phí không bao giờ đem so thẳng; căn bao phí chưa tính được về tay vẫn trong danh sách với «chưa tính» ở cột Về
  tay (chạm hay rê chuột hiện «Chưa tính được — thiếu điều kiện phí») và không vào dải; từ 2 căn có về tay mới vẽ dải, 1 căn thì số mức giữa là «—» kèm «1 căn — chưa thành dải», 0 căn thì
  «—» kèm «chưa có căn so» và khối nói «Toà này chưa có căn cùng loại đang chào giá»; câu phạm vi «Đang bán và Đang giao
  dịch · chỉ căn của sàn · tính theo về tay» nằm sau nút ⓘ ở đầu khối, cạnh «S1.05 · 2 phòng ngủ · n căn».
- AC-4: Given tab So giá có căn so, Then mỗi căn một dòng Mã căn · Diện tích · Giá chào kèm điều kiện phí · Về tay ·
  Trạng thái, xếp theo về tay tăng dần, căn chưa tính được về tay cuối; trong cả tab và bản gọn ở tab Tính giá không có
  câu, nút hay số nào gợi ý mức giá nên đưa ra (không «Dải đề xuất», không «Tính với giá giữa», không nút đặt giá từ dải);
  không có dòng giá thị trường hay dữ liệu nào ngoài căn của chính sàn.
- AC-5 (cross-layer): Given chủ nhà của căn đã có giá đáy ghi ở các cuộc gọi trước, When người được xem số chủ nhà của
  căn (Đầu chủ giữ căn, Trưởng nhóm) đọc giá đáy, Then `GET /api/v1/listings/{id}/floor-prices` trả các giá đáy mới nhất
  trước và số «Giá đáy chủ nói» của dải ba số là giá đáy mới nhất (về tay) kèm ngày nói và nhãn «cao hơn / thấp hơn căn
  này x,x %» (lệch tính trên về tay căn này), cạnh nhãn ô «Giá đáy mới» là tối đa hai lần nói trước («Trước: 4,25 tỷ (21/11) ·
  4,3 tỷ (02/11)»); căn chưa có giá đáy thì số là «—» kèm «chủ chưa nói»; When người
  ngoài ô ấy (Đầu khách, Quản trị sàn, Đầu chủ không giữ căn) gọi cùng cửa, Then máy chủ trả 403 không kèm giá trị nào, và
  một câu đọc thẳng bảng dưới vai ứng dụng với người ấy không trả dòng nào.
- AC-6 (cross-layer): Given Đầu chủ đang ở trạng thái Gọi đã chọn một kết quả khác «Không nghe máy», When gõ «Giá đáy
  mới» theo cách nói của nghề («2,6 tỷ», «950 triệu»), Then ô có đuôi «về tay» và dưới ô hiện «= <giá đọc được> · nói hôm nay»
  kèm nhãn «cao hơn / thấp hơn căn này x,x %»; ô trống thì dưới ô là «Lưu cùng cuộc gọi.»; When bấm «Lưu cuộc gọi», Then đúng một yêu cầu `PATCH /api/v1/listings/{id}` kiểu
  `call` gửi đi mang giá đáy, và trong cùng giao dịch với cuộc gọi: `owner_floor_prices` có thêm đúng một dòng mang giá
  ấy, ngày nói là ngày của cuộc gọi theo lịch Việt Nam (UTC+7) (theo Hỏi-8), người ghi và mã cuộc gọi vừa thêm; giá đáy không đổi giá
  trị nào của căn, không tăng phiên bản, không thêm việc nào vào sổ việc; lần mở Gọi sau khối hiện giá ấy là mới nhất.
  Chữ không đọc được thành giá, hay giá dưới 1 triệu hoặc trên 1.000 tỷ, thì lỗi đứng dưới ô và không gửi. Chọn «Không
  nghe máy» thì ô khoá kèm lý do; máy chủ nhận giá đáy kèm «Không nghe máy» thì trả 400 và không ghi gì ở cả bốn bảng
  (căn, sổ việc, cuộc gọi, giá đáy). Máy chủ từ chối bất kỳ phần nào của lần lưu thì không dòng giá đáy nào được ghi.
- AC-7: Given đọc căn so hay đọc giá đáy hỏng (mất mạng, lỗi máy chủ), When tab So giá mở, Then khối hỏng nói lỗi bằng
  chữ («Chưa tải được các căn cùng loại. Thử lại sau ít giây.» với khối căn so) kèm «Thử lại», khối kia và phần còn lại của trạng thái Gọi vẫn dùng được, ô «Giá đáy mới» vẫn gõ được và vẫn lưu
  cùng cuộc gọi; lúc đang tải mỗi khối có khung chờ ở đúng chỗ của nó; lưu cuộc gọi hỏng thì ô «Giá đáy mới» giữ nguyên
  giá trị như mọi ô khác của 14a.
- AC-8 (cross-layer): Given sàn A và sàn B đều có giá đáy đã ghi, When người của sàn A đọc giá đáy hay gọi thẳng cơ sở
  dữ liệu dưới vai ứng dụng, Then không dòng `owner_floor_prices` nào của sàn B trả về và không ghi được dòng mang khoá
  sàn B; bảng có luật hàng theo sàn ép cả chủ bảng, thêm luật hàng thu hẹp theo ô `viewOwnerPhone` khi đọc và theo luật
  ghi cuộc gọi của 14a khi thêm; vai ứng dụng chỉ đọc và thêm, không sửa, không xoá; ngoài vai ứng dụng và chủ bảng không
  vai cơ sở dữ liệu nào đọc được bảng; khái niệm `OwnerFloorPrice` có trong `ontology/` kèm nhãn và dòng từ điển, kiểu
  sinh ra khớp (`make ontology` xanh); căn bị xoá thì giá đáy của nó xoá theo, như cuộc gọi của 14a, và xoá
  một căn không có giá đáy vẫn chạy như trước (theo Hỏi-10); lần chuyển lược đồ của hàng áp sạch trên cơ sở dữ liệu trống và trên cơ sở dữ
  liệu đã có dữ liệu.
- AC-9: Given giá đáy đã đọc về màn, Then không gì được ghi vào `localStorage`, `sessionStorage`, `IndexedDB` hay bộ nhớ
  đệm của trình duyệt và cửa đọc giá đáy trả `Cache-Control: no-store`; module `sharing` và mọi đường dựng chữ ra ngoài
  sàn không tới được câu đọc `owner_floor_prices` hay câu đọc căn so (đi theo các lần nhập bắc cầu từ các tệp ấy không
  tới tệp nào có các câu đọc ấy; cùng phép đi từ tệp của tab So giá thì tới được; một tệp giả trong `sharing` nhập hàm
  đọc giá đáy thì bị bắt); giá đáy không hiện ở trạng thái Xem hay trong tab «Lịch sử» — kiểm sau khi cùng lượt đã thấy
  số ấy trên tab So giá, tìm cả dạng số thô lẫn dạng đã định dạng.

## Vai × Màn

Theo vai `ListAgent` (Đầu chủ), luật «người giữ căn» của hàng 14, ô `viewListings` (căn so) và ô `viewOwnerPhone` (giá
đáy) của bảng quyền.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — căn mình giữ, «Đang bán», trạng thái Gọi: tab So giá, đọc căn so và giá đáy, ghi giá đáy mới khi lưu cuộc gọi. Căn không giữ: không có trạng thái Gọi; cửa đọc giá đáy trả 403 | chặn — không có trạng thái Gọi; cửa đọc giá đáy trả 403 | chặn — không có trạng thái Gọi (người có thêm vai Đầu chủ và giữ căn thì tính theo vai ấy); cửa đọc giá đáy trả giá đáy của mọi căn trong sàn | chặn — không có trạng thái Gọi; cửa đọc giá đáy trả 403 |

## Đường đo

- Ngưỡng của ô cơ hội là câu «bật khi» của hàng 14b, còn chữ «[đề xuất]» chờ chủ kho xác nhận (Hỏi-6). Mỗi vế của câu
  ấy có tiêu chí đo: dải thấp – giữa – cao, cùng toà, cùng số phòng ngủ, Đang bán và Đang giao dịch, chỉ căn của chính
  sàn — AC-2, AC-3; quy về tay, kèm vị trí căn đang gọi — AC-3; toà chưa có căn so được thì nói rõ — AC-3; không gợi ý
  mức hạ — AC-4; giá đáy và ngày nói chỉ hiện cho vai thấy thông tin chủ nhà, vai khác không thấy khối và máy chủ không
  trả giá trị — AC-5; ghi giá đáy mới kèm ngày — AC-6; không lưu trên máy, không ra trang khách — AC-9; khoá sàn — AC-8;
  khái niệm trong mô hình nghiệp vụ — AC-8.
- Thước: số giá đáy ghi mỗi tuần · số từ: đếm dòng `owner_floor_prices` theo sàn và tuần (`recorded_at`), chia cho số
  dòng `owner_calls` cùng tuần có kết quả khác «Không nghe máy» · bảo đảm bởi: AC-6 (mỗi lần lưu có giá đáy thêm đúng
  một dòng) · đã có sẵn: không — bảng sinh ở hàng này; một câu đọc ghi vào phụ lục bản thiết kế ở S3, không thêm màn.

## Coverage

Quét theo preset entity-feature (thực thể: căn cứ trả giá của một căn trong trạng thái Gọi). Chân sản phẩm: hàng 14b,
hợp đồng 14a, khuôn hồ sơ căn, bảng quyền, quyết định 0057, 0065, 0078 [SUY-TỪ-REPO: docs/plan/lo-trinh.json,
design/patterns/ho-so-can.md, ontology/actions.yaml, wiki/decisions/0065-noi-invest-hai-chieu.md]. Chân ngành: Quỹ hàng
hàng 28 «Cùng loại trong toà» và hàng 29 «Giá đáy chủ từng nói · nội bộ» [NGÀNH: Quỹ hàng `cuoc-goi-khai-thac`,
`goi-ep-gia-dot-hai`]; so căn cùng loại để tư vấn giá (CMA) chỉ trên dữ liệu nội bộ [NGÀNH: CMA của môi giới, giới hạn
ở hàng của chính sàn theo 0065].

Trục và thước CE:

- Chọn căn so: toà (cùng · khác · căn chưa gắn danh mục không có) × số phòng ngủ (bằng · khác · căn đang gọi chưa có ·
  căn so chỉ có giá trị danh mục · căn so có giá trị riêng khác danh mục) × sáu trạng thái × bán và cho thuê × có và không
  giá chào × sàn mình và sàn khác. [CE: bảng ca viết trước của AC-2, số ca ghim] → AC-2
- Dải: 0 · 1 · 2 · 3 · 4 căn × có căn lệch xa (trung vị khác trung bình) × bao phí, không bao phí và lẫn × căn bao phí
  không đọc được mức thuế phí × mức thuế phí đổi giữa các lần đặt giá × vị trí căn đang gọi dưới · bằng · trên giữa.
  [CE: hàm thuần, so với cột «Về tay» của Bảng hàng trên cùng dữ liệu; ca chẵn lẻ chặn đổi trung vị thành trung bình
  (Quỹ hàng Ngoài-10)] → AC-3, AC-4
- Giá đáy: chưa có · một · ba lần nói (chỉ hiện mới nhất và hai lần trước) × cao hơn · bằng · thấp hơn căn này
  × người đọc (giữ căn · Trưởng nhóm · Đầu chủ không giữ · Đầu khách · Quản trị sàn). [CE: ma trận 5 vai × có và không
  giá đáy, viết trước] → AC-5
- Ghi giá đáy: sáu kết quả cuộc gọi × có và không giá đáy × chữ đọc được · không đọc được · dưới 1 triệu · trên 1.000 tỷ
  × kết cục lưu (đã lưu · 400 · 409 · 403 · lỗi máy chủ) × ngày ở ranh giới 17:00 UTC. [CE: bảng ca viết trước của
  AC-6] → AC-6, AC-7
- Bố cục và khổ: tab thứ tư × ngăn một cột và hai cột × 1024 · 1440 × sáng và tối × căn bán và cho thuê × đổi tab giữ
  giá trị. [CE: hai khổ máy tính của khuôn hồ sơ căn mà 14a mở trạng thái Gọi; ngưỡng hai cột của 14a] → AC-1
- Tải và lỗi: đang tải · đọc hỏng · thử lại × khối căn so · khối giá đáy × lưu cuộc gọi hỏng. [CE: bảng trạng thái
  `ho-so-goi-so-gia-*` của bản thiết kế] → AC-7
- Ra ngoài và trên máy: bộ nhớ trình duyệt bốn chỗ × `sharing` và các đường dựng chữ ra ngoài × Xem và Lịch sử. [CE:
  phép đi nhập bắc cầu của 14a AC-10, có tệp giả bị bắt] → AC-9
- Cách ly và mô hình: sàn A · B × đọc · thêm × vai ứng dụng · chủ bảng · vai khác × lần chuyển trên cơ sở dữ liệu trống
  và có dữ liệu. [CE: bộ cách ly của kho, có ca của bảng mới] → AC-8

Xuyên mọi ô: giá đáy là lớp nguồn (không ra ngoài sàn, không lưu trên máy) · tương phản AA sáng và tối · không nhãn viết
cứng trong `src/` · không gợi ý mức giá.

- [GIẢ ĐỊNH] Mỗi căn của sàn đã gắn một căn danh mục, nên «cùng toà» luôn đọc được bằng `buildingKey`; căn chưa gắn (nếu
  có ở dữ liệu cũ) không vào tập so và không làm hỏng tab. Kiểm ở S2 trên dữ liệu của sàn mẫu.
- [GIẢ ĐỊNH] Một toà có tối đa vài chục căn cùng loại trên kho của một sàn; cửa đọc căn so trả tối đa 200 căn, không phân
  trang.
- [GIẢ ĐỊNH] Bộ đọc giá «Hiểu là…» của 14a nhận được cả giá đáy; nếu 14a đổi tên hay chỗ của nó trước khi gộp, S2 đọc lại.

## Out of scope

- Không lấy căn Đã bán vào tập so (Hỏi-1, theo câu «bật khi»); giá chốt của căn Đã bán là việc của một hàng sau nếu chủ
  kho muốn.
- Không «Dải đề xuất cho N m²», không nút «Tính với giá giữa» như bản xem trước của 14a (Hỏi-2, câu «bật khi»: không
  gợi ý mức hạ).
- Không dữ liệu thị trường (OneHub Invest, tin rao công khai): quyết định 0065 điểm 3 chỉ cho nhận dữ liệu danh mục.
  Mở lại là một quyết định riêng sửa 0065.
- Không khối «Lịch sử trả giá» riêng (Hỏi-5): tab «Lịch sử» của 14a đã liệt việc «Đổi giá» và các cuộc gọi.
- Không hiện giá đáy ở trạng thái Xem (phần «Chủ nhà») hay ở màn nào ngoài trạng thái Gọi: câu giao nói «đang ở «Ghi
  cuộc gọi»». Trưởng nhóm đọc được giá đáy qua cửa đọc nhưng chưa có màn; màn cho Trưởng nhóm là hàng sau.
- Không ghi giá đáy ngoài lần lưu cuộc gọi, không sửa hay xoá giá đáy từ màn; xoá theo yêu cầu dữ liệu cá nhân làm ở
  tầng quản trị.
- Không ghi câu chủ nói kèm giá đáy: câu ấy vào ghi chú cuộc gọi của 14a.
- Không so giá cho căn cho thuê: về tay chỉ có nghĩa với căn bán.
- Không thêm quyền mới vào bảng quyền: hai cửa đọc mới đi qua `viewListings` và `viewOwnerPhone` đã có.
- Không trên điện thoại và màn Hôm nay: trạng thái Gọi của 14a chỉ có trên máy tính.

## Câu hỏi cho chủ kho

Bản nháp đã soạn theo khuyến nghị ở từng câu. Anh duyệt một lần ở thẻ.

- Hỏi-1 · Căn so gồm những trạng thái nào. Bản xem trước «So giá» của 14a có căn Đã bán 6 tháng; câu «bật khi» của hàng
  14b chỉ nói Đang bán và Đang giao dịch. Khuyên: theo câu «bật khi» — giá chào đang mở là thứ chủ nhà khác đang chấp
  nhận hôm nay, và giá chốt trên kho chỉ có khi người ghi «Sàn mình bán». Lối khác: thêm căn Đã bán 6 tháng với giá chốt
  như bản xem trước — nhiều căn cứ hơn, nhưng thêm một tiêu chí và câu «bật khi» phải sửa.
- Hỏi-2 · Bỏ «Dải đề xuất cho N m²» và nút «Tính với giá giữa» của bản xem trước. Câu «bật khi» nói «không gợi ý mức
  hạ». Khuyên: bỏ — màn chỉ đặt số cạnh nhau, Đầu chủ tự nói giá. Lối khác: giữ như bản xem trước — phạm chính câu «bật
  khi», phải sửa lộ trình.
- Hỏi-3 · Dải tính trên tổng về tay hay về tay mỗi m². Khuyên: tổng về tay — câu «bật khi» nói «quy về tay», Quỹ hàng
  hàng 28 đã ký cách này, và mỗi dòng có cột Diện tích để thấy căn lệch diện tích. Lối khác: về tay mỗi m² như bản xem
  trước — công bằng hơn khi diện tích lệch, nhưng căn thiếu diện tích rơi khỏi dải và chủ nhà ít nói giá theo m².
- Hỏi-4 · Giá đáy ghi theo đơn vị nào. Khuyên: về tay — mọi số của tab đều là về tay, nên giá đáy đặt cạnh được dải và
  về tay hiện tại mà không phải đoán chủ nói bao phí hay không. Lối khác: giá chủ nói kèm điều kiện phí như giá chào —
  đúng lời chủ hơn, nhưng thêm một ô chọn và mỗi lần so phải quy đổi theo mức thuế phí.
- Hỏi-5 · Lịch sử trả giá. Hợp đồng 14a giao «lịch sử trả giá» cho 14b, nhưng câu giao và câu «bật khi» của 14b không
  nói tới. Khuyên: không làm khối riêng — tab «Lịch sử» của 14a đã liệt «Đổi giá» cũ → mới và mọi cuộc gọi, mới nhất
  trước. Lối khác: thêm nút lọc «chỉ giá» vào tab Lịch sử — thêm một tiêu chí và chạm phần lịch sử của hàng 3c.
- Hỏi-6 · Ngưỡng sống và chết của ô cơ hội còn là đề xuất của máy. Khuyên: sống là đạt trọn câu «bật khi» của hàng 14b
  trước mốc 2026-12-14; chết là chưa đạt câu ấy ở mốc đó. Anh xác nhận hay sửa.
- Hỏi-7 · Bản gọn của So giá ở tab Tính giá khi ngăn đủ hai cột. Khuyên: giữ, theo bố cục gọn — hai số Giá đáy chủ nói và
  Mức giữa cùng loại kèm nhãn lệch, rồi thanh dải. Lối khác: bỏ, tab Tính giá nhẹ hơn nhưng phải đổi tab mới thấy dải.
- Hỏi-8 · Ngày nói của giá đáy. Khuyên: ngày của cuộc gọi, không ô chọn ngày. Lối khác: ô ngày mặc định hôm nay, không
  sau ngày gọi — đúng hơn khi chủ đã nhắn giá hôm trước, thêm một ô và một trục kiểm.
- Hỏi-9 · Căn đang gọi chưa có số phòng ngủ. Khuyên: liệt các căn cả toà, không vẽ dải, nói rõ «chưa thành dải». Lối
  khác: (a) so cả toà có dải — có mức giữa nhưng bị căn rộng kéo lệch; (b) không so gì.
- Hỏi-10 · Căn bị xoá thì giá đáy ra sao (khó đảo: xoá dữ liệu). Khuyên: như cuộc gọi của 14a — xoá theo căn, và gỡ lần
  nhập không xoá căn đã có cuộc gọi. Lối khác: chặn xoá căn có giá đáy, gỡ lần nhập báo lỗi có tên căn.
- Hỏi-11 · Chủ nhà yêu cầu xoá giá đáy (khó đảo: xoá dữ liệu cá nhân). Khuyên: vòng này không có nút xoá trên màn; người
  quản trị xoá bằng quyền chủ bảng, ghi vào giới hạn đã biết. Lối khác: nút xoá cho Trưởng nhóm — thêm quyền xoá và một
  tiêu chí.

## Notes

- Lệch so với bản xem trước «So giá» của 14a: không căn Đã bán (Hỏi-1), không dải đề xuất và nút đặt giá (Hỏi-2), không
  chia m² (Hỏi-3), không dòng thị trường (0065). Hàng tab, vị trí tab và bản gọn bên cạnh Tính giá giữ đúng bản xem trước.
- Lệch so với Quỹ hàng: xem bảng «Từ Quỹ hàng» của bản thiết kế.
- Bản bấm được `/proto/can-cu-tra-gia` đứng trên mã chưa gộp của 14a: nhánh của hồ sơ này đã gộp ref cục bộ
  `claude/ghi-cuoc-goi-l14a` chỉ để dựng mẫu, không đẩy. Phần dựng bắt đầu trên nhánh cắt mới sau khi 14a gộp.
- Đường nền của vòng chưa chạy: phiên chưa thuộc dãy nào (luật 40 của đợt), việc nặng chờ giám sát G cho lượt.
- Giới hạn đã biết (chủ kho chọn sau lượt chấm 1, 13/12: «Đồng ý theo khuyến nghị» cho «14b: chọn A, ghi bước 5 của E1U
  vào Giới hạn đã biết, chốt bằng E1 lớp màn.»): căn cho thuê không có trên bản chạy có cơ sở dữ liệu, vì bảng căn chưa
  có loại giao dịch, nên bước «căn cho thuê không có tab So giá» của E1U không chụp được trên bản chạy và đã bỏ khỏi
  E1U. Luật ấy chốt bằng E1 ở lớp màn (`tests/can-cu-tra-gia-man.test.tsx`, «hang-tab-8-o (E1)», căn thuê ở 464 và 768
  px) và ở lớp luật (`tests/can-cu-tra-gia-luat.test.ts:291`, `callTabs("lease")`). Thêm lại bước khi cơ sở dữ liệu có
  căn cho thuê.
- Vế «không chữ nào bị cắt» của AC-1 thu về «trong ngăn gọi» (chủ kho chọn sau lượt chấm 3, 13/12: «14b: chọn A.» cho
  E1U, rồi «h-98: A» cho AC-1): đầu hồ sơ một dòng cắt «…» khi tên dài là thiết kế đã chốt (`design/behaviors.md:55–57`),
  không tính là chữ bị cắt. E1U đổi cùng lời ở commit 63689804.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-14:
  - Ngoài-4: Bộ kiểm lớp luật không ghim đủ số ô đã hứa và thiếu trục cùng toà, nên bỏ bớt một ca thì không có gì báo đỏ; người dùng vẫn thấy đúng căn cùng toà, cùng số phòng ngủ.
  - Ngoài-5: Một nút gợi ý giá thêm sau này với chữ lạ có thể lọt bộ kiểm; hôm nay màn không có gợi ý nào.
  - Ngoài-6: Giá đáy lộ ra ở tab Lịch sử hay màn Xem qua một đường khác có thể lọt phép kiểm nhập tệp; hôm nay hai chỗ ấy không hiện giá đáy.
  - Ngoài-7: Lời từ chối cho người không có quyền xem hàng mới chỉ đo bằng cửa giả, chưa đo bằng một thành viên thật; hôm nay mọi vai đều có quyền ấy.
  - Ngoài-8: Nếu danh sách căn so cùng toà hỏi nhầm quyền thì bộ kiểm hiện có không thấy; hôm nay mọi vai đều có quyền nên người dùng không thấy khác.
  - Ngoài-9: Lời từ chối được chứng bằng cửa giả thay vì một thành viên thật thiếu quyền; hôm nay không thành viên nào thiếu quyền ấy.
  - Ngoài-10: Toà có nhiều căn đã đóng hay đã rút thì tab So giá vẫn đúng nhưng có thể mở chậm dần theo thời gian.
  - Ngoài-11: Cơ sở dữ liệu chưa tự chặn một cuộc gọi mang hai giá đáy; hiện chỉ đường lưu của ứng dụng giữ đúng một giá.
  - Ngoài-13: Khi tải căn so bị lỗi, số đầu của dải ghi «chưa tính», dễ khiến Đầu chủ tưởng căn thiếu điều kiện phí dù chỉ là lỗi mạng.
  - Ngoài-14: Người không được xem số chủ nhà thấy ô «Giá đáy chủ nói» với dấu «—», trông như chủ chưa nói giá.
  - Ngoài-15: Phép thử số phòng ngủ chưa chứng rằng số người dùng nhập được tab So giá đọc đúng; hai bên lệch thì phép thử vẫn xanh.
  - Ngoài-16: Phép thử «không gợi ý giá» kiểm chữ trong mã, chưa thử trên màn thật; câu gợi ý hiện ra bằng đường khác có thể lọt.
  - Ngoài-17: Chưa có phép thử tự động chắc rằng giá đáy không rơi vào IndexedDB hay bộ nhớ đệm của trình duyệt, hay không hiện ở màn Xem.
  - Ngoài-19: Phép thử chọn căn so chỉ thử vài ca cho trục cùng toà và khác toà; lỗi chỉ ở tổ hợp hiếm có thể lọt.
  - Ngoài-20: Như Ngoài-7 (mục mang sang từ lượt 2): lời từ chối mới chỉ đo bằng cửa giả.
  - Ngoài-21: Như Ngoài-8 (mục mang sang từ lượt 2): hỏi nhầm quyền thì bộ kiểm hiện có không thấy.
  - Ngoài-22: Như Ngoài-9 (mục mang sang từ lượt 2): lời từ chối được chứng bằng cửa giả.
  - Ngoài-23: Như Ngoài-10 (mục mang sang từ lượt 1): tab So giá có thể mở chậm dần ở toà nhiều căn đã đóng.
  - Ngoài-24: Như Ngoài-11 (mục mang sang từ lượt 1): cơ sở dữ liệu chưa chặn một cuộc gọi mang hai giá đáy.
  - Ngoài-26: Như Ngoài-13 (mục mang sang từ lượt 1): lỗi tải căn so hiện «chưa tính».
  - Ngoài-27: Như Ngoài-14 (mục mang sang từ lượt 1): ô giá đáy hiện «—» cho người không được xem.
  - Ngoài-28: Như Ngoài-15 (mục mang sang từ lượt 1): phép thử số phòng ngủ chưa đi qua đường nhập thật.
  - Ngoài-29: Như Ngoài-16 (mục mang sang từ lượt 1): «không gợi ý giá» chưa thử trên màn thật.
  - Ngoài-30: Như Ngoài-17 (mục mang sang từ lượt 1): chưa chắc giá đáy không vào bộ nhớ trình duyệt.
  - Ngoài-32: Như Ngoài-19 (mục mang sang từ lượt 1): phép thử chọn căn so chưa phủ mọi tổ hợp toà.
  - Việc tiếp theo «siết phép đo tràn của 14b» (bốn mục còn mở trong hợp đồng ở lượt 5, đều AC-1): ca đo tràn tự động chưa phủ bản gọn bên «Tính giá» ở 1440, có thể đo trước khi nhãn chênh hiện nên xanh mà chưa đo gì, và chưa có ca chứng chiều đỏ ghi trong kho. Việc ấy sửa ca đo (chờ nhãn hiện, đòi số phần tử đã đo lớn hơn 0, phủ bản gọn, thêm ca chứng chiều đỏ) và quét mọi phép đo tràn khác của 14b. Màn thật lượt 5 đo không tràn ở 1024 và 1440, cả hai tab, sáng và tối.
