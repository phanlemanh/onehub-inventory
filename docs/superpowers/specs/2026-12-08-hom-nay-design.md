# Thiết kế: Hôm nay (hàng 14 `hom-nay`)

Hồ sơ: `_acceptance/hom-nay/` (hợp đồng, tiêu chí, sổ quyết định, chứng minh màn). Ô cơ hội đã ký:
`_acceptance/hom-nay/opportunity.md` (Cổng Đáng `build`, PR #215).

## 1. Việc và người

Đầu chủ (`ListAgent`) mở Hôm nay mỗi sáng, thấy những căn mình giữ có giá đứng yên đủ lâu để nên gọi chủ nhà, gọi, rồi ghi
chủ nhà nói gì: hạ giá, giữ giá, đã cọc hay bán, hoặc không nghe máy. Mục tiêu của hàng là giữ hàng luôn tươi: giá trên
Bảng hàng là giá chủ nhà vừa xác nhận, không phải giá cũ một tháng.

Chủ kho chốt hướng ở phiên bàn ngày 2026-12-09: Hôm nay là viên gạch đầu của Trang chủ theo chuỗi Mục tiêu → Kết quả → Hành
động. Đơn vị gốc là «một căn và người giữ nó»; mọi chỉ số và mọi danh sách việc là một phép tính trên tập căn ấy với một
tham số là phạm vi (căn tôi giữ; về sau căn của nhóm, căn của sàn). Hàng này dựng phần Hành động cho Đầu chủ, kèm chỉ số
đầu tiên ở dạng một dòng (mục 3.8) và các khe để hàng sau gắn vào (mục 3.6, mục 3.9).

## 2. Hiện trạng (đo trên `main` 870dec6d)

- Hôm nay ở đường `/` (`src/app/(app)/page.tsx`), chỉ có tiêu đề. `design/screens/today.yaml` ghi `family: null`.
- Module `workspace` («Today queues, navigation and team views») chưa có mã và chưa được phụ thuộc module nào.
- Căn đã có đủ dữ liệu cho luật: `priceSetAt` (trigger `listings_price_set_at` đặt khi giá hay điều kiện phí đổi),
  `lastConfirmedAt` (hàng 3c), `standardStatus`, `listAgentKey`.
- Cửa ghi đã có: `PATCH /api/v1/listings/[id]` với `listPrice`, `standardStatus` (kèm `closePrice`, `closeDate`,
  `withdrawnReason`) và `ownerConfirmed`; mọi sửa giá hay trạng thái đều tính là đã xác nhận với chủ nhà
  (`src/modules/listings/save-door.ts`). Luật giá «Hiểu là», hỏi lại trên 20% ở `src/modules/listings/edit-rules.ts`.
- Cửa mở số chủ nhà có ghi vết (hàng 13): `src/app/api/v1/listings/[id]/owners/[ownerId]/reveal/route.ts`.
- Khe `record-footer` («Đáy hồ sơ», đúng một nút) giữ cho hàng 3e và 14 ở `design/patterns/ho-so-can.md`; mã khe chưa có
  trong `src/modules/listings/ui/record-parts/order.ts`.

Không cần migration, không đổi `ontology/`.

## 3. Phương án

### 3.1 Luật của danh sách «Gọi chỉnh giá» (một chỗ)

Tên danh sách là «Gọi chỉnh giá» (Hỏi-11): 13 ký tự, vừa luật T-1 của `design/ia.md` để về sau làm được mục cột thứ hai;
nhóm tương ứng ở Quỹ hàng tên «Nên gọi điều chỉnh giá».

Một hàm thuần trong `listings` (khuôn tệp `src/modules/listings/today-queue.ts`) nhận một tập người giữ và ngày hôm nay:
căn vào danh sách khi người giữ thuộc tập ấy, trạng thái `Active`, và số ngày lịch Việt Nam (UTC+7) từ lần muộn hơn giữa `priceSetAt` và
`lastConfirmedAt` tới hôm nay ≥ 10. Không có mốc nào thì căn vào danh sách với lý do «Chưa từng xác nhận giá». Xếp dòng
chưa mở số hôm nay trước dòng đã mở số (mục 3.7), trong mỗi phần giá giữ lâu nhất trước. Ngưỡng là một hằng số tên
`PRICE_HELD_DAYS = 10` (Hỏi-2). Cùng hàm trả số căn `Active` của tập người giữ, để dòng kết quả (mục 3.8) không có định
nghĩa thứ hai.

Đọc qua `withCompany` (SP-1) bằng một hàm của `listings/server.ts`. Cửa đọc của hàng này chỉ truyền một người: người của
phiên; không tham số nào của địa chỉ hay thân yêu cầu đổi được tập người giữ (AC-2). Người không phải Đầu chủ nhận câu
«dành cho Đầu chủ», không truy vấn danh sách.

### 3.2 Ghi kết quả

Ngăn kết quả bốn lối, phím H · G · B · K, Esc đóng không ghi:

| Lối                               | Ghi qua cửa có sẵn                                                                      | Căn rời danh sách vì  |
| --------------------------------- | --------------------------------------------------------------------------------------- | --------------------- |
| Hạ giá                            | `listPrice` (luật «Hiểu là X · trước Y · −z%», trên 20% hỏi lại, giá bằng cũ không lưu) | `priceSetAt` mới      |
| Giữ giá                           | `ownerConfirmed`                                                                        | `lastConfirmedAt` mới |
| Đã cọc / bán → 1 Đã cọc           | `standardStatus: Pending`                                                               | không còn `Active`    |
| Đã cọc / bán → 2 Sàn mình bán     | `standardStatus: Closed` + giá chốt (bắt buộc) + ngày chốt (mặc định hôm nay)           | không còn `Active`    |
| Đã cọc / bán → 3 Chủ bán nơi khác | `standardStatus: Withdrawn`, `withdrawnReason: sold_elsewhere`                          | không còn `Active`    |
| Không nghe máy                    | không ghi (Hỏi-3)                                                                       | —                     |

Lưu bị từ chối (409, 403, mất mạng) thì ngăn giữ nguyên phần đang chọn và nói vì sao.

### 3.3 «Gọi» một chạm trên điện thoại

Dưới 768 mỗi căn là thẻ hai tầng với nút «Gọi»: mở số chủ nhà qua cửa hàng 13 (có ghi vết), mở `tel:`, và mở sẵn ngăn kết
quả của căn ấy; ngăn đang mở giữ trong `sessionStorage` để quay lại từ cuộc gọi vẫn thấy. Căn chưa có số: «Chưa có số chủ
nhà». Mất mạng: «Cần mạng để mở số».

### 3.4 Khe đáy hồ sơ căn — ranh hàng 14 / 14a (Hỏi-4)

Hàng 14: Đầu chủ giữ căn «Đang bán» thấy một nút «Ghi cuộc gọi» ở khe `record-footer`, mở cùng ngăn bốn kết quả của Hôm
nay. Hàng 14a (`ghi-cuoc-goi`): đổi chính nút ấy thành màn lúc gọi — giá chủ báo quy về tay theo thuế phí của sàn, phần
còn thiếu, ghi chú bằng phím, lưu một lần vào lịch sử căn, kể cả «Không nghe máy» (Hỏi-3). Hàng 14b (`can-cu-tra-gia`):
dải giá trong toà và giá đáy trên màn ấy.

### 3.5 Chỗ đặt mã (Hỏi-5)

Khuyên: `workspace` được phụ thuộc `listings` (`architecture/modules.yaml` + một trang `wiki/decisions/`), giao diện Hôm
nay ở `src/modules/workspace/ui/`, luật và đọc ở `listings`. Lối khác: giao diện ở `src/modules/listings/ui/`, `workspace`
để trống. Giám sát cho sửa `modules.yaml` chỉ sau Cổng Phạm vi và sau khi lấy main có #238.

### 3.6 Họ trang «Trang chủ» và nhóm khuôn

Hàng để lại `design/patterns/trang-chu.md` cho họ trang thứ sáu «Trang chủ» (khoá họ `home`, Hỏi-6): khung `FramedList`;
khe bắt buộc là khung việc có tên và số đếm, dòng việc có lý do, một nút mỗi dòng, ngăn kết quả; khe không bắt buộc là
dải kết quả (hàng này điền bằng một dòng); màn mẫu `today`. Nhóm khuôn ghi một luật thêm mới: mỗi danh sách việc khai chỉ
số nó làm nhích, mỗi chỉ số khai danh sách làm nó nhích. Hai bảng của nhóm khuôn (danh sách việc, chỉ số) trỏ nhau; cặp
đầu tiên là «Gọi chỉnh giá» ↔ «Hàng tươi», và một bài kiểm đọc hai bảng để bắt khai báo một chiều. `design/screens/today.yaml` ghi họ ấy; luật C-7 của
`design/ia.md` đổi từ năm họ thành sáu, bằng chữ quyết của chủ kho.

### 3.7 Dấu «Đã mở số hôm nay» (Hỏi-9)

Mỗi lần mở số chủ nhà để lại một vết `OwnerPhoneReveal` (hàng 13): ai mở, căn nào, lúc nào, không có số hay tên. Module
liên hệ thêm một hàm đọc: vết của một người trong ngày hôm nay theo lịch Việt Nam, theo danh sách căn, trả lần mở muộn
nhất của mỗi căn. `listings` đã phụ thuộc `contacts`, nên cửa đọc Hôm nay gọi hàm ấy trong cùng `withCompany`. Dòng có vết
mang dấu «Đã mở số hôm nay · giờ:phút» và xếp dưới các dòng chưa mở số. Chỉ tính vết của chính người đang xem; vết của
người khác, của ngày hôm trước hay của sàn khác không cho dấu. Dấu là số liệu suy ra: không bảng mới, không migration.

«Không nghe máy» vẫn không ghi gì (Hỏi-3). Trên điện thoại «Gọi» đã mở số nên thẻ nhận dấu và dời xuống ngay khi ngăn
đóng, không cần tải lại. Từ khổ 768 «Ghi cuộc gọi» không mở số: căn chỉ xuống phần đã mở số khi Đầu chủ mở số ở hồ sơ căn,
rồi mở lại Hôm nay. Đầu chủ gọi bằng số đã lưu trong máy riêng thì không có vết, căn giữ nguyên chỗ; đây là giới hạn đã
khai của dấu và của số đối chứng ở «Đường đo».

### 3.8 Dòng kết quả «Hàng tươi» (Hỏi-10)

Đầu màn, trên khung việc: «Hàng tươi N−M/N căn · còn M căn nên gọi», với N là số căn `Active` người xem giữ và M là số
dòng của danh sách. M = 0 thì chỉ còn «Hàng tươi N/N căn»; N = 0 thì không có dòng. Hai số lấy từ kết quả của hàm luật ở
mục 3.1 nên luôn khớp số đếm của khung; ghi một kết quả thì dòng đổi cùng lúc với danh sách: «Hạ giá» và «Giữ giá» giảm
M, ba lối «Đã cọc / bán» đưa căn khỏi «Đang bán» nên giảm cả N và M. Người không có vai Đầu chủ không thấy dòng này. Dưới 768 dòng nằm gọn một
hàng.

### 3.9 Chỗ nối cho các hàng sau

- Ngăn kết quả là một khối nhận mã căn và một hàm gọi lại khi lưu xong, đặt ở `src/modules/listings/ui/record-parts/call*`;
  Hôm nay và khe đáy hồ sơ cùng dùng. Hàng 14a gắn màn lúc gọi vào đúng chỗ ấy, mở tại chỗ trên Trang chủ.
- Hàm luật nhận tập người giữ: phạm vi Sàn và Nhóm sau này truyền tập khác, không viết luật mới.
- Nhóm khuôn khai khe dải kết quả: hàng «Kết quả của tôi» điền ba, bốn số vào khe, không dựng lại khuôn.

Hướng về sau, máy đề xuất cho lộ trình và chủ kho quyết: (1) hàng 14a ngay sau hàng này; (2) «Kết quả của tôi» — khi
ấy mục dải đổi «Hôm nay» thành «Trang chủ», gốc dời sang `/home`, cột thứ hai có «Tổng quan» rồi nhóm «Việc hôm nay» mỗi
danh sách một địa chỉ, theo đúng khuôn «tất cả, rồi các lát» của Bảng hàng và Liên hệ, không mục nào mang số (C-3); (3)
chỗ «Sàn» rồi «Nhóm» trong nhóm «Theo phạm vi», chỉ vẽ với vai có quyền (C-4); (4) mục tiêu là một ngưỡng trên chỉ số.

## 4. Câu hỏi cho chủ kho (Cổng Phạm vi)

Mười hai câu ở hợp đồng, mục «Câu hỏi cho chủ kho»: Hỏi-1 dáng màn · Hỏi-2 ngưỡng cố định · Hỏi-3 Không nghe máy ·
Hỏi-4 khe đáy hồ sơ · Hỏi-5 chỗ đặt mã · Hỏi-6 họ trang «Trang chủ» · Hỏi-7 mốc đếm ngày · Hỏi-8 ba lối Đã cọc / bán và
trạng thái đích · Hỏi-9 dấu «Đã mở số hôm nay» · Hỏi-10 dòng kết quả «Hàng tươi» · Hỏi-11 tên danh sách · Hỏi-12 «Giữ giá» khi chưa mở số.

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: thanh bên «Hôm nay» → dòng kết quả «Hàng tươi» → danh sách «Gọi chỉnh giá» → «Ghi cuộc gọi» (máy tính) hay
  «Gọi» (điện thoại) → chọn H · G · B · K → lưu → căn rời danh sách, dòng kết quả đổi theo (điểm ra: dòng kế tiếp, hay
  trống khi hết).
- Gọi mà chủ không nghe máy: chọn K, ngăn đóng không ghi; căn đã mở số nên mang dấu «Đã mở số hôm nay» và xuống dưới.
- Biên: không còn căn nào → «Hôm nay không còn việc» với «Mở Bảng hàng»; người không phải Đầu chủ → «Hôm nay dành cho Đầu
  chủ»; căn chưa có số chủ nhà → nút «Gọi» nói «Chưa có số chủ nhà».
- Lỗi & quay lại: đọc danh sách lỗi → câu ba phần với «Thử lại»; lưu lỗi (409 người khác đã sửa, 403, mất mạng) → ngăn giữ
  nguyên lựa chọn, nói vì sao, «Thử lại» hay đóng.

### 2. Kiểm kê màn

| Màn                   | MỘT việc của màn                                        | Vào từ / ra tới                                |
| --------------------- | ------------------------------------------------------- | ---------------------------------------------- |
| Today (today)         | Gọi chủ nhà của căn giá giữ lâu và ghi kết quả          | thanh bên, đường `/` / ngăn kết quả, Bảng hàng |
| Inventory (inventory) | Nút «Ghi cuộc gọi» ở đáy hồ sơ căn mở cùng ngăn kết quả | hồ sơ căn / ngăn kết quả                       |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                     | Màn       | Hiển thị gì                                                            | Người làm gì tiếp    |
| ------------------------------ | --------- | ---------------------------------------------------------------------- | -------------------- |
| ST-today-loading               | today     | dưới 1 giây không chỉ báo; từ 1 giây khung chờ năm dòng đúng bố cục    | chờ                  |
| ST-today-empty                 | today     | «Hôm nay không còn việc» và vì sao; dòng «Hàng tươi N/N căn» nếu N > 0 | «Mở Bảng hàng»       |
| ST-today-error                 | today     | câu ba phần: không đọc được danh sách, vì sao, «Thử lại»               | Thử lại              |
| ST-today-khong-quyen           | today     | «Hôm nay dành cho Đầu chủ», không lộ căn nào                           | mở Bảng hàng         |
| ST-today-ngan-ket-qua          | today     | ngăn bốn lối H · G · B · K của một căn, tên căn và giá hiện tại        | chọn một lối hay Esc |
| ST-today-luu-loi               | today     | ngăn giữ lựa chọn, nói 409 / không đủ quyền / mất mạng                 | Thử lại hay đóng     |
| ST-today-chua-co-so            | today     | thẻ điện thoại: «Chưa có số chủ nhà» thay «Gọi»                        | mở hồ sơ căn         |
| ST-today-mat-mang-goi          | today     | «Cần mạng để mở số»                                                    | chờ mạng             |
| ST-inventory-loading           | inventory | không đổi — trạng thái của lưới (hàng 10)                              | chờ                  |
| ST-inventory-empty             | inventory | không đổi — trạng thái của lưới (hàng 10)                              | như hàng 10          |
| ST-inventory-error             | inventory | không đổi — trạng thái của lưới (hàng 10)                              | Thử lại              |
| ST-inventory-no-results        | inventory | không đổi — trạng thái của lưới (hàng 10)                              | Xoá lọc              |
| ST-inventory-ho-so-khe-rong    | inventory | khe đáy trống với người không giữ căn hay căn không mở bán             | —                    |
| ST-inventory-ho-so-khe-da-dien | inventory | một nút «Ghi cuộc gọi» ở đáy hồ sơ cho người giữ căn                   | mở ngăn kết quả      |
| ST-inventory-ho-so-khong-quyen | inventory | không có nút; cửa ghi trả 403 nếu gọi thẳng                            | —                    |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Phím trong ngăn: H · G · B · K chọn lối, 1–3 chọn lối con của «Đã cọc / bán», Esc bỏ lựa chọn; tiêu điểm về nút của dòng
  vừa ghi, hay dòng kế khi dòng ấy rời danh sách.
- Dưới 768: thẻ hai tầng và ngăn mở từ đáy; từ 768: một dòng mỗi căn trong khung.
- Ngày đếm theo lịch Việt Nam (UTC+7), không theo múi giờ máy; «hôm nay» của vết mở số cũng theo lịch ấy.
- Thứ tự dòng: chưa mở số hôm nay trước, đã mở số sau; trong mỗi phần giá giữ lâu nhất trước, hoà thì theo mã căn.
- Hôm nay là một chỗ nên không có cột thứ hai (C-2); số đếm nằm ở đầu khung, không nằm trên mục điều hướng (C-3).

### 5. Xuất xứ component

| Component              | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng)                                                                |
| ---------------------- | --------------------------------- | ------------------------------------------------------------------------------ |
| FramedList             | dùng                              | khung danh sách của kho, nhập ở hàng 9c (hướng A)                              |
| Sheet                  | dùng                              | ngăn kết quả, thành phần nhà cung cấp                                          |
| ngăn kết quả cuộc gọi  | ghép                              | bốn lối và lối con ghép từ Button, Field có sẵn; luật giá dùng `edit-rules.ts` |
| dòng kết quả           | ghép                              | một dòng chữ và số ở đầu màn, không thêm thành phần mới                        |
| dấu «Đã mở số hôm nay» | dùng                              | chữ phụ của dòng trong `FramedList`, kèm một biểu tượng có sẵn                 |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: một-cột-cuộn
Căn cứ: một nhóm vài chục dòng của một người, mỗi dòng một việc; không có chi tiết cạnh bên (màn lúc gọi hai cột là hàng
14a), nên không phải danh-sách-chi-tiết; Quỹ hàng chọn cùng dạng danh sách (trang `docs/tri-thuc/wiki/chu-de/hom-nay.md`).

### 7. Thẻ việc

| Trường     | Giá trị                                                    |
| ---------- | ---------------------------------------------------------- |
| Ai dùng    | Đầu chủ                                                    |
| Việc chính | Gọi chủ nhà của căn giá đứng yên lâu và ghi chủ nhà nói gì |
| Tần suất   | mỗi ngày                                                   |
| Số bản ghi | vài chục                                                   |
| Thiết bị   | cả hai                                                     |

<!-- UX-SPEC-TEMPLATE>>> -->

## 5. Kiểm

Tiêu chí và ô đo ở `_acceptance/hom-nay/evals.yaml` (E1–E12c); ma trận luật, cách ly và các cặp phá thử ghi ở đầu tệp.
