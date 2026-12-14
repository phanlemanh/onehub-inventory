# Căn cứ trả giá trong «Ghi cuộc gọi» (hàng 14b) — bản thiết kế

Hồ sơ: `_acceptance/can-cu-tra-gia/` · hạng T3 · dựng trên hàng 14a (`ghi-cuoc-goi`, chưa gộp vào main lúc viết) và
hàng 13 (`so-chu-nha`, đã ở main).

## 1. Việc này làm gì

Đầu chủ đang gọi chủ nhà trong trạng thái Gọi của hồ sơ căn (hàng 14a) cần hai căn cứ để nói chuyện giá: các căn cùng
loại trong cùng toà mà sàn đang bán đang ở mức nào, và chủ nhà này từng nói giá đáy bao nhiêu. Hàng này thêm tab thứ tư
«So giá» vào hàng tab của bố cục B mà chủ kho đã chọn cho 14a, theo bố cục gọn chủ kho chọn 12/12:

0. **Dải ba số** — «Về tay căn này» · «Giá đáy chủ nói» · «Mức giữa cùng loại», cùng kiểu nhãn trên số dưới như dải
   «Giá chào · Lên bảng» ở đầu ngăn; độ lệch là một nhãn nhỏ dưới số, không thành câu.
1. **Giá đáy chủ nói** — số giá đáy mới nhất, quy về tay, kèm ngày nói và nhãn lệch với về tay căn này; hai lần nói trước
   cạnh nhãn ô; một ô «Giá đáy mới» (`Field` + `InputGroup`, đuôi «về tay») lưu cùng «Lưu cuộc gọi».
2. **Cùng loại trong toà** — dải thấp · giữa · cao của về tay các căn cùng toà, cùng số phòng ngủ, Đang bán và Đang giao
   dịch, chỉ căn của chính sàn; căn đang gọi đặt trên dải kèm phần trăm lệch so với giữa; danh sách căn so bên dưới.

Không gợi ý mức hạ: màn chỉ đặt số cạnh nhau, người nói chuyện với chủ nhà là Đầu chủ.

## 2. Căn cứ đã có

- Câu giao và câu «bật khi» của hàng 14b (`docs/plan/lo-trinh.json`), đã chép vào ô cơ hội.
- Hợp đồng 14a (`_acceptance/ghi-cuoc-goi/contract.md` trên nhánh 14a): «Không làm lịch sử trả giá, giá đáy chủ từng nói
  và so giá trong toà: hàng 14b … hàng 14b thêm nó vào hàng tab này.» Trạng thái Gọi, một lần «Lưu cuộc gọi» qua
  `PATCH /api/v1/listings/{id}` kiểu `call`, bảng `owner_calls` (lần chuyển 034), luật «ghi chú theo quyền xem số chủ
  nhà».
- Khuôn hồ sơ căn `design/patterns/ho-so-can.md` (ghim ở `khuon-nap.json`): một nút chính ở đáy, không Sheet, Dialog
  hay DataGrid trong hồ sơ.
- Hàm về tay `netToSeller` và mức thuế phí theo lúc đặt giá `feeVersionAt` (hàng 19, 19b) — cùng cách cột «Về tay» của
  Bảng hàng tính.
- Mỗi căn của sàn gắn đúng một căn danh mục (`ListingUnit`, luật `one-unit-per-listing`), căn danh mục mang khoá toà bắt
  buộc (`Unit.buildingKey`).
- Ô quyền `viewOwnerPhone` (hàng 13): Đầu chủ trên căn mình giữ, Trưởng nhóm cả sàn.
- Quyết định 0057 (sổ việc chỉ thêm, không chữ tự do), 0065 điểm 3 (Inventory không nhận số thị trường), 0078 (không
  trang khách; gửi khách chỉ qua chép hay Zalo, dựng từ luật ẩn).
- Trang tri thức `docs/tri-thuc/wiki/chu-de/thoa-thuan-ket-noi.md`: lớp «nguồn» (chủ nhà, số, giá đáy, ảnh sổ) không bao
  giờ ra khỏi sàn; ràng buộc `agreements_never_source` của lần chuyển 001.

### Từ Quỹ hàng

| Quỹ hàng                                                                                                       | Ở đây                                                                                          |
| -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Hàng 28 AC-5: «Cùng loại trong toà» — cùng toà, cùng số phòng ngủ, Đang bán và Đang giao dịch, dải trên về tay | giữ nguyên luật chọn và luật «không so thẳng bao phí với không bao phí»                        |
| Hàng 28: lead chỉ biết toà thì so cả toà và nói rõ                                                             | căn đang gọi chưa có số phòng ngủ thì liệt cả toà, không dải (Hỏi-9)                           |
| Hàng 28 Ngoài-10: bài kiểm dải chỉ thử hai căn, «giữa» đổi thành trung bình vẫn xanh                           | ca viết trước có số căn lẻ và chẵn, có căn lệch xa để trung vị khác trung bình                 |
| Hàng 29 AC-3: giá đáy trên đường chủ nhà, chỉ người thấy nguồn, không lưu trên máy                             | giữ; giá đáy ở bảng riêng có luật hàng theo quyền, đọc qua một cửa riêng                       |
| Hàng 29 Hỏi-3: ghi giá đáy mới kèm câu chủ nói và ngày — để sau                                                | làm ở đây, không kèm câu chủ nói (câu nói vào ghi chú cuộc gọi của 14a)                        |
| Hàng 29: lịch sử trả giá là một khối riêng                                                                     | không làm khối riêng: tab «Lịch sử» của 14a đã liệt «Đổi giá cũ → mới» và các cuộc gọi (Hỏi-5) |

## 3. Các lựa chọn

### 3.1 Chỗ ở: tab thứ tư của bố cục B

Hàng tab của trạng thái Gọi thành «Tính giá · Còn thiếu · Lịch sử · So giá». Tab mới đứng cuối để không đổi phím tắt
hay thứ tự quen của 14a. Không vẽ lại bố cục: tab dùng nguyên `Tabs` của kho như ba tab kia.

Khi ngăn đủ hai cột (mỗi cột từ 320, như 14a), tab «Tính giá» có thêm bản gọn bên phải: hai số
«Giá đáy chủ nói» và «Mức giữa cùng loại» kèm nhãn lệch, rồi thanh dải «thấp · giữa · cao» kèm vị trí căn này. Đây là chỗ bản xem trước của 14a đã đặt, chủ kho
thấy khi «Chọn B». Ngăn một cột thì không có bản gọn; muốn xem thì sang tab «So giá».

Căn cho thuê không có tab «So giá», như không có tab «Tính giá»: về tay chỉ có nghĩa với căn bán (`netToSeller` trả rỗng
cho thuê).

### 3.2 Căn so: chọn thế nào

Căn so là căn của chính sàn (đọc qua `withCompany`, SP-1) mà:

- cùng toà theo danh mục: cùng `buildingKey` của căn danh mục mà hai căn gắn — không so bằng tên toà gõ tay;
- cùng số phòng ngủ: giá trị riêng của sàn trên căn (hàng 3h) trước, không có thì của danh mục;
- trạng thái Đang bán (`Active`) hoặc Đang giao dịch (`Pending`);
- là căn bán, có giá chào và điều kiện phí;
- không phải chính căn đang gọi.

Căn đang gọi chưa có số phòng ngủ (Hỏi-9, khuyến nghị): liệt mọi căn của toà theo ba điều còn lại, không vẽ dải; đầu khối
ghi «Cả toà · n căn», mức giữa ghi «chưa thành dải», nút ⓘ nói «Căn này chưa có số phòng ngủ nên liệt cả toà». Không lấy căn Đã bán (Hỏi-1) và không lấy dữ liệu thị trường (mục 3.7).

### 3.3 Dải: tính thế nào

- Về tay mỗi căn so tính bằng `netToSeller` với mức thuế phí còn hiệu lực lúc căn ấy đặt giá (`feeVersionAt` theo
  `priceSetAt`), đúng như cột «Về tay» của Bảng hàng. Không bao giờ so giá chào bao phí với giá chào không bao phí: mọi
  số trên dải là về tay.
- Căn bao phí mà sàn không đọc được bảng thuế phí: về tay rỗng, căn hiện trong danh sách với «chưa tính» (chạm hay rê hiện «Chưa tính được — thiếu điều kiện phí») và
  không vào dải.
- Thấp = nhỏ nhất, cao = lớn nhất, giữa = trung vị (số căn chẵn: trung bình hai số giữa, làm tròn xuống tới đồng).
- Vị trí căn đang gọi: về tay của chính nó trên dải, kèm nhãn dưới số mức giữa «căn này cao hơn x,x %», «căn này thấp hơn x,x %» hay «căn này bằng mức giữa» (lệch tính trên mức giữa, số không mang dấu, chữ nói chiều);
  phần trăm một chữ số thập phân, dấu phẩy.
- Tổng về tay, không chia m² (Hỏi-3); cột Diện tích ở mỗi dòng để Đầu chủ tự thấy căn lệch diện tích.
- Từ 2 căn so mới vẽ dải. 1 căn: chỉ danh sách, mức giữa «—» kèm «1 căn — chưa thành dải». 0 căn: mức giữa «—» kèm «chưa có căn so» và
  khối nói «Toà này chưa có căn cùng loại đang chào giá». Câu phạm vi nằm sau nút ⓘ ở đầu khối.

### 3.4 Danh sách căn so

Mỗi căn một dòng: Mã căn · Diện tích · Giá chào kèm điều kiện phí · Về tay · Trạng thái. Xếp theo về tay tăng dần; căn
chưa tính được về tay cuối. Không cột người giữ căn, không nút mở căn: tab là căn cứ để nói, không phải lối đi sang căn
khác giữa cuộc gọi.

### 3.5 Giá đáy chủ nói — khái niệm mới

Khái niệm `OwnerFloorPrice`, tên hiện «Giá đáy chủ nói»: một lần chủ nhà nói giá thấp nhất mình chịu bán căn, quy về tay,
kèm ngày nói, người ghi và cuộc gọi đã ghi nó. Riêng của sàn (không RESO). Đi qua `/ontology-add` ở S3, cùng nhãn và
dòng từ điển.

- **Bảng riêng `owner_floor_prices`**, không phải cột của `owner_calls` hay một việc của sổ việc. Lý do: câu «bật khi»
  đòi «vai khác … máy chủ không trả giá trị». `owner_calls` cho cả sàn đọc dòng (ghi chú lọc ở câu đọc); một bảng riêng
  đặt được luật hàng thu hẹp theo quyền xem số chủ nhà ngay ở cơ sở dữ liệu, nên một câu đọc quên lọc vẫn không trả giá
  đáy. Sổ việc không nhận vì nó không xoá được và giá đáy là lớp nguồn.
- Cột: `id`, `company_id` (khoá sàn, luật hàng ép buộc), `listing_id`, `owner_call_id` (cuộc gọi đã ghi nó), `net_amount`
  (số nguyên đồng, từ 1 triệu tới 1.000 tỷ), `stated_on` (ngày, lịch Việt Nam), `recorded_by`, `recorded_at`.
- Vai ứng dụng chỉ đọc và thêm. Không sửa: nói giá đáy khác là một dòng mới.
- Căn bị xoá (Hỏi-10, khó đảo, khuyến nghị): khoá ngoài xoá theo căn và theo cuộc gọi, như `owner_calls` của 14a; gỡ một
  lần nhập không xoá căn đã có cuộc gọi (Hỏi-8 của 14a), nên giá đáy không mất lặng lẽ.
- Xoá theo yêu cầu của chủ nhà (Hỏi-11, khó đảo, khuyến nghị): không có nút trên màn ở vòng này; người quản trị xoá bằng
  quyền chủ bảng, ghi vào giới hạn đã biết.
- Giá đáy theo **về tay** (Hỏi-4): mọi số của tab đều là về tay, nên giá đáy đặt cạnh được dải và về tay hiện tại mà
  không cần đoán điều kiện phí chủ nói.

### 3.6 Ghi giá đáy mới

- Ô «Giá đáy mới» (đuôi «về tay») ngay dưới dải ba số, nhận cách nói của nghề («2,6 tỷ», «950 triệu») bằng bộ đọc giá đã có
  của 14a; dưới ô hiện «= 2,6 tỷ · nói hôm nay» kèm nhãn «thấp hơn căn này 4,2 %»; ô trống thì «Lưu cùng cuộc gọi.».
- Ghi cùng lúc bấm «Lưu cuộc gọi», trong đúng một yêu cầu `PATCH /api/v1/listings/{id}` kiểu `call` của 14a và cùng giao dịch:
  thêm một dòng giá đáy gắn với dòng cuộc gọi vừa thêm. Giá đáy không đổi giá trị nào của căn, không tăng phiên bản,
  không thêm việc nào vào sổ việc.
- Ngày nói = ngày của cuộc gọi theo lịch Việt Nam (Hỏi-8, khuyến nghị). Lối khác còn sống: ô ngày mặc định hôm nay,
  không sau ngày gọi, cho giá chủ đã nhắn hôm trước.
- «Không nghe máy»: ô khoá (chủ không nghe máy thì không nói giá); máy chủ nhận giá đáy kèm «Không nghe máy» trả 400 và
  không ghi gì.
- Chữ không đọc được thành giá: lỗi dưới ô, «Lưu cuộc gọi» không gửi.
- Không hỏi lại khi giá đáy cao hơn về tay hiện tại: chủ đổi ý là chuyện thường; nhãn lệch dưới ô đã nói rõ hướng.

### 3.7 Không dữ liệu thị trường

Bản xem trước của 14a có một dòng giá thị trường từ OneHub Invest. Hàng này bỏ dòng ấy: câu «bật khi» nói «chỉ căn của
chính sàn», và quyết định 0065 điểm 3 chỉ cho nhận dữ liệu danh mục, không nhận số thị trường (khó đảo). Mở lại là một
quyết định riêng sửa 0065, không phải phần của hàng này.

### 3.8 Ai thấy, ai ghi

- Tab «So giá» chỉ có trong trạng thái Gọi, mà trạng thái Gọi chỉ mở cho Đầu chủ giữ căn Đang bán (14a AC-10).
- Căn so: cửa đọc mới `GET /api/v1/listings/{id}/comparables` qua quyền `viewListings` (mọi vai của sàn đã thấy các căn
  ấy trên Bảng hàng; cửa không mở thêm dữ liệu nào).
- Giá đáy: cửa đọc mới `GET /api/v1/listings/{id}/floor-prices` qua ô quyền `viewOwnerPhone` đã có (Đầu chủ trên căn
  mình giữ, Trưởng nhóm cả sàn). Không thêm hàng vào bảng quyền: «vai thấy thông tin chủ nhà» trong câu «bật khi» chính
  là ô này, như 14a dùng nó cho ghi chú cuộc gọi. Người ngoài ô: 403 và không giá trị nào; luật hàng của bảng cũng chặn.
- Ghi giá đáy: chỉ qua lần lưu cuộc gọi, nên theo đúng luật ghi của 14a (Đầu chủ giữ căn, căn Đang bán).
- Khối giá đáy không hiện cho ai cửa đọc trả 403; màn không dựa vào việc ẩn khối để giữ bí mật.

### 3.9 Không ra ngoài, không lưu trên máy

- Giá đáy không vào `localStorage`, `sessionStorage`, `IndexedDB` hay bộ nhớ đệm trình duyệt; cửa đọc trả
  `Cache-Control: no-store`.
- Module `sharing` và mọi đường dựng chữ ra ngoài sàn không tới được câu đọc `owner_floor_prices` (đi theo các lần nhập
  bắc cầu, cùng phép của 14a AC-10). SP-4.
- Bảng không có trong bất kỳ thoả thuận kết nối nào: lớp nguồn đã bị chặn ở `agreements_never_source`.

### 3.10 Lỗi

- Đọc căn so hay giá đáy hỏng (mất mạng, lỗi máy chủ): khối ấy nói lỗi kèm «Thử lại» (khối căn so: «Chưa tải được các căn cùng loại. Thử lại sau ít giây.»); khối kia và phần còn lại của Gọi
  vẫn dùng được; ô «Giá đáy mới» vẫn gõ được và vẫn lưu cùng cuộc gọi.
- Lưu cuộc gọi hỏng: theo 14a AC-9; ô «Giá đáy mới» giữ nguyên giá trị như mọi ô khác.

## 4. Mô hình nghiệp vụ

- Khái niệm mới `OwnerFloorPrice` («Giá đáy chủ nói»), bảng `owner_floor_prices`, lần chuyển lược đồ kế tiếp sau 034 của
  14a. Quan hệ: thuộc `Listing`, ghi bởi một `OwnerCall`. Luật: `net-amount-range`, `stated-on-call-day`,
  `read-by-owner-phone`, `insert-with-call-only`, `no-update`.
- Không khái niệm mới cho căn so: là một cách đọc `Listing`.
- Thao tác: thêm cửa đọc vào `viewListings` (căn so) và `viewOwnerPhone` (giá đáy); ghi đi qua thao tác lưu cuộc gọi của
  14a.

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: hồ sơ căn ở trạng thái Gọi → tab «So giá» → đọc giá đáy chủ từng nói và dải trong toà → nói với chủ → chủ
  nói giá đáy mới → gõ vào «Giá đáy mới» → chọn kết quả, «Lưu cuộc gọi» → về Xem; lần gọi sau tab hiện giá đáy ấy kèm
  ngày (điểm ra: hồ sơ căn ấy).
- Biên: toà chưa có căn so (câu «Toà này chưa có căn cùng loại đang chào giá») · một căn so (không dải) · căn chưa có số phòng ngủ
  (cả toà, không dải, nói rõ — Hỏi-9) · căn so chưa tính được về tay · chủ chưa nói giá đáy (số «—» kèm «chủ chưa nói») · «Không nghe máy»
  (ô khoá) · căn cho thuê (không có tab) · ngăn một cột (không bản gọn ở Tính giá).
- Lỗi & quay lại: đọc hỏng → khối nói lỗi, «Thử lại»; lưu hỏng → theo 14a, ô giữ nguyên.

### 2. Kiểm kê màn

| Màn                   | MỘT việc của màn                                                          | Vào từ / ra tới                                                  |
| --------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Inventory (inventory) | Hồ sơ căn ở trạng thái Gọi, tab So giá: căn cứ trả giá và ghi giá đáy mới | từ hàng tab của trạng thái Gọi / về tab khác, hay «Lưu cuộc gọi» |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                          | Màn       | Hiển thị gì                                                                                                                                                     | Người làm gì tiếp        |
| ----------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| ST-inventory-loading                | inventory | khung bảng đang tải, như hôm nay                                                                                                                                | chờ                      |
| ST-inventory-empty                  | inventory | bảng trống, như hôm nay                                                                                                                                         | thêm căn                 |
| ST-inventory-error                  | inventory | câu báo lỗi của bảng, như hôm nay                                                                                                                               | thử lại                  |
| ST-inventory-no-results             | inventory | không căn nào khớp lọc, như hôm nay                                                                                                                             | bỏ lọc                   |
| ST-inventory-ho-so-goi-so-gia       | inventory | tab So giá: dải ba số (về tay căn này, giá đáy mới nhất kèm ngày và lệch, mức giữa kèm lệch), ô Giá đáy mới kèm hai lần trước, dải thấp · giữa · cao, danh sách | đọc, gõ giá đáy mới, lưu |
| ST-inventory-ho-so-goi-so-gia-tai   | inventory | dải ba số và khối căn so đang tải: khung chờ đúng chỗ, ô Giá đáy mới gõ được                                                                                    | chờ, hay gõ              |
| ST-inventory-ho-so-goi-so-gia-trong | inventory | «Toà này chưa có căn cùng loại đang chào giá»; giá đáy «—» kèm «chủ chưa nói»                                                                                   | gõ giá đáy mới           |
| ST-inventory-ho-so-goi-so-gia-mot   | inventory | một căn so: danh sách một dòng, mức giữa «—» kèm «1 căn — chưa thành dải»                                                                                       | đọc                      |
| ST-inventory-ho-so-goi-so-gia-loi   | inventory | khối đọc hỏng: câu lỗi và «Thử lại»; khối kia và ô Giá đáy mới vẫn dùng được                                                                                    | thử lại                  |
| ST-inventory-ho-so-goi-so-gia-khoa  | inventory | đã chọn «Không nghe máy»: ô Giá đáy mới khoá kèm lý do                                                                                                          | đổi kết quả, hay lưu     |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Phím: hàng tab theo phím của `Tabs` (mũi tên trái phải khi con trỏ ở hàng tab); Ctrl/⌘+Enter lưu cuộc gọi như 14a;
  H G B K không bắt khi con trỏ ở ô «Giá đáy mới» (luật «ô chữ» của 14a).
- Con trỏ: sang tab «So giá» thì con trỏ ở tên tab; ô «Giá đáy mới» không tự giành con trỏ.
- Giới hạn: giá đáy từ 1 triệu tới 1.000 tỷ đồng; phần trăm một chữ số thập phân.
- Khổ: tab «So giá» có ở mọi ngăn Gọi (từ 320); bản gọn ở tab Tính giá chỉ khi ngăn hai cột.
- Không cuộn ngang ở 1024 và 1440; danh sách căn so xuống dòng thay vì cuộn ngang khi ngăn hẹp; sáng và tối đạt AA.
- Số tiền dùng `formatMoney` của kho; số dài dùng chữ số đều (`tabular-nums`).

### 5. Xuất xứ component

| Component                                        | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng)                                              |
| ------------------------------------------------ | --------------------------------- | ------------------------------------------------------------ |
| `Tabs` của kho trong hàng tab của bố cục B (14a) | dùng                              | thêm một tab vào hàng đã có, không vẽ lại bố cục             |
| `Input`, `Field`, bộ đọc giá «Hiểu là…» của 14a  | dùng                              | ô Giá đáy mới cùng cách nhập giá như ô giá mới               |
| `Badge` (ReUI) cho trạng thái căn so             | dùng                              | cùng nhãn trạng thái với Bảng hàng                           |
| Thanh dải thấp · giữa · cao                      | ghép                              | từ khối `div` và token màu; bản xem trước 14a đã có hình     |
| Danh sách căn so                                 | ghép                              | danh sách ngắn, không phải lưới (khuôn hồ sơ cấm `DataGrid`) |
| Khối Giá đáy chủ nói                             | ghép                              | ba dòng chữ và một ô, cùng khối đầu phần của khuôn           |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: tab nằm trong hồ sơ căn ở trạng thái Gọi của 14a (khuôn `ho-so-can`, ghim ở `khuon-nap.json`); không tra mẫu
ngoài: hàng tab đã được chủ kho chọn («Chọn B»).

### 7. Thẻ việc

| Trường     | Giá trị                                                     |
| ---------- | ----------------------------------------------------------- |
| Ai dùng    | Đầu chủ đang giữ căn                                        |
| Việc chính | Có căn cứ để nói giá với chủ nhà và ghi giá đáy chủ vừa nói |
| Tần suất   | mỗi ngày nhiều lần                                          |
| Số bản ghi | một căn, vài tới vài chục căn so                            |
| Thiết bị   | máy tính                                                    |

<!-- UX-SPEC-TEMPLATE>>> -->

## 5. Tệp sẽ chạm (để khai vùng)

Trong vùng của hàng (`src/modules/listings/**`, `src/modules/contacts/**`, `ontology/**`, `db/**`, `tests/db/**`):

- `src/modules/listings/` — luật chọn căn so và dải (thuần, ở `index.ts`), câu đọc căn so, cửa lưu cuộc gọi nhận giá đáy
  (tệp của 14a: `listings-http.ts`, `owner-calls.ts`), khối tab «So giá» ở `ui/record-parts/`.
- `src/modules/contacts/` — câu đọc giá đáy qua `viewOwnerPhone` (cùng chỗ với số chủ nhà).
- `ontology/entities/OwnerFloorPrice.yaml`, `ontology/labels.yaml`, `ontology/relations.yaml`, `ontology/actions.yaml`
  (hai cửa đọc), từ điển.
- `db/migrations/0NN_gia_day_chu_noi.sql` (số kế tiếp sau 034), `db/tests/cach-ly.sql` (tệp trục, chỉ thêm ca của mình),
  `db/scripts/cach-ly.sh` nếu cần nêu bảng mới.

Ngoài vùng của hàng, giám sát đã nhận cho giai đoạn dựng (12/12):

- `src/app/api/v1/listings/[id]/comparables/route.ts`, `src/app/api/v1/listings/[id]/floor-prices/route.ts` — hai cửa
  đọc mới.
- `design/patterns/ho-so-can.md`, `design/screens/inventory.yaml` — tab thứ tư và sáu trạng thái `ho-so-goi-so-gia-*`.
  `design/screens/inventory.yaml` đang do PR #288 giữ: không chạm tới khi giám sát báo #288 đã gộp.
- `design/intake.yaml` — một dòng cho thanh dải và danh sách căn so.
- `tests/can-cu-tra-gia-*.test.ts(x)`, `tests/e2e/can-cu-tra-gia.spec.ts`, `tests/e2e-db/can-cu-tra-gia.spec.ts`.
- `wiki/entities/owner-floor-price.md`, một trang `wiki/decisions/`, mục nhật ký qua `make log`.

## 6. Số sau khi bật

Một câu đọc, không thêm màn: số dòng `owner_floor_prices` mỗi tuần theo sàn; tỉ lệ cuộc gọi có giá đáy trên số cuộc gọi
không phải «Không nghe máy»; tỉ lệ lần mở Gọi mà toà có từ 2 căn so. Câu đọc ghi vào phụ lục ở S3.

Câu đọc «số giá đáy ghi mỗi tuần» (chạy bằng vai chỉ đọc, theo múi giờ Việt Nam):

```sql
select company_id, date_trunc('week', stated_on) as tuan, count(*) as so_gia_day
  from owner_floor_prices group by 1, 2 order by 2 desc, 1;
```

## Phụ lục — bản bấm được

Bản bấm được ở `/proto/can-cu-tra-gia` (chỉ chạy khi phát triển) đứng trên mã chưa gộp của 14a: nhánh này đã gộp ref cục
bộ `claude/ghi-cuoc-goi-l14a` chỉ để dựng mẫu (lời giao của giám sát G), không đẩy. Dữ liệu mẫu, không ghi gì.
