# Thiết kế: Hôm nay (hàng 14 `hom-nay`)

Hồ sơ: `_acceptance/hom-nay/` (hợp đồng, tiêu chí, sổ quyết định, chứng minh màn). Ô cơ hội đã ký:
`_acceptance/hom-nay/opportunity.md` (Cổng Đáng `build`, PR #215).

## 1. Việc và người

Đầu chủ (`ListAgent`) mở Hôm nay mỗi sáng, thấy những căn mình giữ có giá đứng yên đủ lâu để nên gọi chủ nhà, gọi, rồi ghi
chủ nhà nói gì: hạ giá, giữ giá, đã cọc hay bán, hoặc không nghe máy. Mục tiêu của hàng là giữ hàng luôn tươi: giá trên
Bảng hàng là giá chủ nhà vừa xác nhận, không phải giá cũ một tháng.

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

### 3.1 Luật «Nên gọi điều chỉnh giá» (một chỗ)

Một hàm thuần trong `listings` (khuôn tệp `src/modules/listings/today-queue.ts`): căn vào danh sách khi người giữ là chính
người đang xem, trạng thái `Active`, và số ngày lịch Việt Nam (UTC+7) từ lần muộn hơn giữa `priceSetAt` và
`lastConfirmedAt` tới hôm nay ≥ 10. Không có mốc nào thì căn vào danh sách với lý do «Chưa từng xác nhận giá». Xếp giá giữ
lâu nhất trước. Ngưỡng là một hằng số tên `PRICE_HELD_DAYS = 10` (Hỏi-2).

Đọc qua `withCompany` (SP-1) bằng một hàm của `listings/server.ts`; người không phải Đầu chủ nhận câu «dành cho Đầu chủ»,
không truy vấn danh sách.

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

### 3.6 Nhóm khuôn

Hàng để lại `design/patterns/hom-nay.md` (họ đề xuất `hom-nay`, Hỏi-6) với khung `FramedList`, khe bắt buộc (tiêu
đề nhóm, dòng việc có lý do, một nút việc, ngăn kết quả), màn mẫu `today`; `design/screens/today.yaml` ghi họ ấy.

## 4. Câu hỏi cho chủ kho (Cổng Phạm vi)

Tám câu ở hợp đồng, mục «Câu hỏi cho chủ kho»: Hỏi-1 dáng màn · Hỏi-2 ngưỡng cố định · Hỏi-3 Không nghe máy ·
Hỏi-4 khe đáy hồ sơ · Hỏi-5 chỗ đặt mã · Hỏi-6 nhóm khuôn · Hỏi-7 mốc đếm ngày · Hỏi-8 ba lối Đã cọc / bán và trạng thái đích.

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: thanh bên «Hôm nay» → danh sách «Nên gọi điều chỉnh giá» → «Ghi cuộc gọi» (máy tính) hay «Gọi» (điện thoại) →
  chọn H · G · B · K → lưu → căn rời danh sách (điểm ra: dòng kế tiếp, hay trống khi hết).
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

| Trạng thái                     | Màn       | Hiển thị gì                                                           | Người làm gì tiếp    |
| ------------------------------ | --------- | --------------------------------------------------------------------- | -------------------- |
| ST-today-loading               | today     | dưới 1 giây không chỉ báo; từ 1 giây khung chờ năm dòng đúng bố cục   | chờ                  |
| ST-today-empty                 | today     | «Hôm nay không còn việc» và vì sao (không căn nào giữ giá từ 10 ngày) | «Mở Bảng hàng»       |
| ST-today-error                 | today     | câu ba phần: không đọc được danh sách, vì sao, «Thử lại»              | Thử lại              |
| ST-today-khong-quyen           | today     | «Hôm nay dành cho Đầu chủ», không lộ căn nào                          | mở Bảng hàng         |
| ST-today-ngan-ket-qua          | today     | ngăn bốn lối H · G · B · K của một căn, tên căn và giá hiện tại       | chọn một lối hay Esc |
| ST-today-luu-loi               | today     | ngăn giữ lựa chọn, nói 409 / không đủ quyền / mất mạng                | Thử lại hay đóng     |
| ST-today-chua-co-so            | today     | thẻ điện thoại: «Chưa có số chủ nhà» thay «Gọi»                       | mở hồ sơ căn         |
| ST-today-mat-mang-goi          | today     | «Cần mạng để mở số»                                                   | chờ mạng             |
| ST-inventory-loading           | inventory | không đổi — trạng thái của lưới (hàng 10)                             | chờ                  |
| ST-inventory-empty             | inventory | không đổi — trạng thái của lưới (hàng 10)                             | như hàng 10          |
| ST-inventory-error             | inventory | không đổi — trạng thái của lưới (hàng 10)                             | Thử lại              |
| ST-inventory-no-results        | inventory | không đổi — trạng thái của lưới (hàng 10)                             | Xoá lọc              |
| ST-inventory-ho-so-khe-rong    | inventory | khe đáy trống với người không giữ căn hay căn không mở bán            | —                    |
| ST-inventory-ho-so-khe-da-dien | inventory | một nút «Ghi cuộc gọi» ở đáy hồ sơ cho người giữ căn                  | mở ngăn kết quả      |
| ST-inventory-ho-so-khong-quyen | inventory | không có nút; cửa ghi trả 403 nếu gọi thẳng                           | —                    |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Phím trong ngăn: H · G · B · K chọn lối, 1–3 chọn lối con của «Đã cọc / bán», Esc bỏ lựa chọn; tiêu điểm về nút của dòng
  vừa ghi, hay dòng kế khi dòng ấy rời danh sách.
- Dưới 768: thẻ hai tầng và ngăn mở từ đáy; từ 768: một dòng mỗi căn trong khung.
- Ngày đếm theo lịch Việt Nam (UTC+7), không theo múi giờ máy.

### 5. Xuất xứ component

| Component             | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng)                                                                |
| --------------------- | --------------------------------- | ------------------------------------------------------------------------------ |
| FramedList            | dùng                              | khung danh sách của kho, nhập ở hàng 9c (hướng A)                              |
| Sheet                 | dùng                              | ngăn kết quả, thành phần nhà cung cấp                                          |
| ngăn kết quả cuộc gọi | ghép                              | bốn lối và lối con ghép từ Button, Field có sẵn; luật giá dùng `edit-rules.ts` |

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

Tiêu chí và ô đo ở `_acceptance/hom-nay/evals.yaml` (E1–E10d); ma trận luật, cách ly, năm bài phá thử ghi ở đầu tệp.
