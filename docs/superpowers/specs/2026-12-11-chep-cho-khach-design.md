# Hàng 16a «Chép cho khách» — thiết kế

Hồ sơ: `_acceptance/chep-cho-khach/`. Hạng T3 (chạm `src/modules/sharing/**`, `ontology/**`). Dựng trên hàng 16
(`_acceptance/gui-link/`). Quyết định nền: [0078](../../../wiki/decisions/0078-bo-trang-khach-gui-qua-chep-hoac-zalo.md).

## 1. Việc

Đầu khách chọn căn ở cột # của Bảng hàng (lối C2 của hàng 16, giữ nguyên), bấm «Gửi cho khách», và trong ngăn «Gửi cho
khách» lấy được **phần công khai** của từng căn để dán cho khách — trên máy tính bằng «Chép», trên điện thoại bằng «Gửi»
mở bảng chia sẻ của máy kèm ảnh «Gửi được» của căn. Người vẫn là người bấm gửi trong ứng dụng nhắn tin (SP-3). Không còn
tạo link: ô link, «Tạo link» và «Chép link» rời ngăn.

## 2. Luật ẩn (SP-4) — một chỗ, dựng chứ không giấu

- Một tệp thuần trong mô-đun `sharing` (`src/modules/sharing/public-unit.ts`) giữ **danh sách trường được ra ngoài sàn**
  và hai hàm: dựng phần công khai của một căn từ hàng của căn, và viết phần ấy thành chữ. Trường không có trong danh sách
  thì không bao giờ được dựng — không có chỗ nào «ẩn» nó ở giao diện.
- Danh sách đề xuất (Hỏi-1): loại hình, phòng ngủ, toà, dự án, diện tích, hướng, nội thất, tầng chỉ ghi nấc, giá. Không
  có: mã căn, số tầng đúng, người giữ căn, số điện thoại, tên chủ, ghi chú, ngày xác nhận, trạng thái thật, giá chốt, pháp
  lý, thanh toán, trường riêng của sàn (`customFields`), nguồn của từng trường.
- Tầng: nấc tính từ số đầu của ô tầng. Tri thức Quỹ hàng: «khách riêng không thấy mã căn, chỉ toà và tầng cao hay thấp»
  (`docs/tri-thuc/wiki/chu-de/da-gui-va-trang-khach.md`). Hai nấc hay ba nấc là Hỏi-1.
- Chữ chép dựng **ở máy chủ** khi trang Bảng hàng dựng ngăn (`inventory-send-input`), từ `Listing` thật qua hàm luật ẩn;
  máy khách chỉ nhận chuỗi đã dựng. Ảnh: điện thoại đọc danh sách ảnh của căn qua cửa ảnh sẵn có rồi cho qua hàm luật ẩn
  thứ ba (chỉ ảnh «Gửi được», ảnh bìa trước, tên tệp theo thứ tự `can-1-anh-1.jpg`, không mang mã nào); ảnh «Nội bộ» không
  bao giờ vào gói chia sẻ.
- Bài kiểm đỏ được (viết trước mã): ma trận toàn phần — mỗi trường của `Listing` ngoài danh sách, và các chuỗi nội bộ
  (`[Tên]`, `0900 000 001`, mã căn, số tầng đúng, ghi chú trong `customFields`), được gán một giá trị canh; chữ ra chứa bất
  kỳ giá trị canh nào là đỏ, thông điệp nêu tên trường. Đối chứng dương: căn lành ra đúng chữ mong đợi. Lượt phá thử: thêm
  một trường nội bộ vào danh sách → bài đỏ đúng tên trường.

## 3. Ngăn «Gửi cho khách» (dáng: Hỏi-4, chốt bằng hình)

- Bỏ: ô link, «Tạo link», «Chép link», «Gửi lại» theo link, câu «Đi kèm link…». Bảng lần gửi và migration 029 giữ
  nguyên; ngăn không gọi cửa ghi Lần gửi.
- Giữ: danh sách căn sẽ gửi (bỏ được từng căn), «Gửi cho ai», lời nhắn (lời chào mở đầu, không mang gì của căn).
- Thêm: phần xem trước — đúng chữ khách sẽ nhận (lời nhắn + phần công khai từng căn).
- Lối A — một khối: một nút ở chân ngăn «Chép cho khách» chép cả lời nhắn và mọi căn đánh số; điện thoại: «Gửi» mở bảng
  chia sẻ một lần với toàn bộ chữ và ảnh của mọi căn.
- Lối B — từng căn (máy khuyên): mỗi căn trong danh sách có nút «Chép» (máy tính) hay «Gửi» (điện thoại) cho riêng căn ấy
  — chữ của căn và ảnh của căn đi cùng nhau; chân ngăn «Chép tất cả». Căn đã chép/gửi có dấu «Đã chép».
- Trần ảnh mỗi lần chia sẻ: 10 ảnh (mẫu của ZL-8, cùng số để hai hàng không lệch). Máy tính: chép chỉ mang chữ — ngăn nói
  rõ «Ảnh gửi kèm trên điện thoại»; đường ảnh trên máy tính là hàng ZL-8.
- Máy không có bảng chia sẻ (máy tính, trình duyệt cũ): «Gửi» không hiện; «Chép» vào bộ nhớ tạm và báo «Đã chép — dán vào
  Zalo để gửi».
- Chép hay gửi xong: ngăn GIỮ mở (người còn dán), Bảng hàng giữ dấu chọn tới khi người bấm «Bỏ chọn» hay đóng ngăn. Không
  báo «Đã gửi …» kèm «Xem ở Đã gửi» nữa vì không có dòng Lần gửi nào được ghi.

## 4. Link đã gửi, vòng đời, lộ trình (Hỏi-2)

- Link đã gửi từ hàng 16 không mở ra gì (không có trang khách — 0078). Khuyến nghị: giữ dòng như lịch sử, không tắt gì;
  ô «gỡ» của vòng đời Link đã gửi đổi từ `hang: "18"` sang `khong` với lý do «không còn link mở được để tắt (0078)», dòng
  duyệt trỏ dòng sổ Cổng Phạm vi của hàng này; luật `recipient-is-a-name-only` trỏ ZL-8 thay hàng 18.
- Cửa ghi Lần gửi (`POST /api/v1/share-links`) giữ nguyên, sản phẩm không gọi; ZL-8 quyết dùng lại hay đóng.
- Xoá hàng 18 khỏi `docs/plan/lo-trinh.json`; `dung_tren` nào trỏ «18» thì bỏ phần tử ấy. Bài kiểm vòng đời đổi theo
  (sau khi PR #251 vào main).

## 5. Màn «Đã gửi» (Hỏi-3)

Không ai ghi Lần gửi mới tới khi có ZL-8, nên Đã gửi chỉ còn các link cũ không mở ra gì. Khuyến nghị: ẩn «Đã gửi» khỏi
trình đơn; địa chỉ `/sent` vẫn mở (không phá liên kết đã lưu). Lối khác: giữ trong trình đơn.

## 6. Không làm

Trang khách, link nội bộ (H14), gửi qua Zalo của sàn và ảnh trên máy tính (ZL-8), lưu khách (ZL-8), ghi lần chép vào Đã
gửi, sửa `PRODUCT-INVARIANTS.md` (lời SP-4 «trang khách» → «ra ngoài sàn» chờ chủ kho), migration mới.

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Bảng hàng → tích căn ở cột # → «Gửi cho khách» trên dải chọn → ngăn «Gửi cho khách» → xem trước → «Chép» /
  «Gửi» → dán hay chọn người nhận trong Zalo (điểm ra: ứng dụng nhắn tin).
- Biên: căn không gửi được (đang giao dịch, chưa Sẵn sàng bán) tích được nhưng không vào phần chép, ngăn nêu tên và lý do;
  căn thiếu trường thì dòng ấy bỏ trường thiếu, không in «—»; căn không có ảnh Gửi được thì gửi chỉ chữ; Quản trị sàn
  không có ô chọn.
- Lỗi & quay lại: không chép được (trình duyệt chặn bộ nhớ tạm) → ngăn hiện khối chữ chọn sẵn để chép tay; tải ảnh lỗi →
  «Gửi» chỉ chữ kèm câu «Chưa tải được ảnh — gửi chữ trước»; huỷ bảng chia sẻ → không đổi gì, bấm lại được.

### 2. Kiểm kê màn

| Màn       | MỘT việc của màn                            | Vào từ / ra tới               |
| --------- | ------------------------------------------- | ----------------------------- |
| inventory | Chọn căn và lấy phần công khai để gửi khách | trình đơn / ứng dụng nhắn tin |
| sent      | Xem link đã gửi trước đây (chỉ đọc)         | địa chỉ `/sent` / Bảng hàng   |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                   | Màn       | Hiển thị gì                                                                | Người làm gì tiếp       |
| ---------------------------- | --------- | -------------------------------------------------------------------------- | ----------------------- |
| ST-inventory-loading         | inventory | Bảng hàng đang tải, như hiện có; nút «Gửi cho khách» chưa hiện             | Chờ                     |
| ST-inventory-empty           | inventory | Bảng hàng chưa có căn, như hiện có; không có căn để tích nên không mở ngăn | Thêm căn                |
| ST-inventory-error           | inventory | Bảng hàng tải lỗi, như hiện có; ngăn không mở                              | Tải lại                 |
| ST-inventory-no-results      | inventory | Lọc không ra căn, như hiện có; căn đã tích vẫn giữ, ngăn mở được           | Bỏ lọc                  |
| ST-inventory-copy-ready      | inventory | Ngăn mở: danh sách căn, xem trước chữ khách nhận, nút «Chép»               | Chép hoặc bỏ bớt căn    |
| ST-inventory-copy-done       | inventory | «Đã chép — dán vào Zalo để gửi.»; căn đã chép có dấu                       | Dán vào Zalo; đóng ngăn |
| ST-inventory-copy-blocked    | inventory | Khối chữ chọn sẵn, «Chưa chép được — chọn chữ rồi chép tay.»               | Chép tay                |
| ST-inventory-share-loading   | inventory | Nút «Gửi» chờ, «Đang chuẩn bị ảnh…»                                        | Chờ                     |
| ST-inventory-share-no-photo  | inventory | «Chưa tải được ảnh — gửi chữ trước.»                                       | Gửi chỉ chữ             |
| ST-inventory-share-cancelled | inventory | Ngăn như trước khi bấm                                                     | Bấm «Gửi» lại           |
| ST-inventory-excluded        | inventory | «0905 không gửi được vì đang giao dịch.»                                   | Bỏ căn ấy               |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- «Gửi» chỉ hiện khi máy chia sẻ được tệp (`navigator.canShare({files})`); ảnh tải sẵn khi ngăn mở để bảng chia sẻ mở
  ngay trong cú bấm.
- Tối đa 30 căn một lần như hàng 16; 10 ảnh mỗi lần chia sẻ.
- 360/414: ngăn là tờ đáy toàn màn; 1024/1440: ngăn bên phải như hàng 16.

### 5. Xuất xứ component

| Component                   | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng)                                           |
| --------------------------- | --------------------------------- | --------------------------------------------------------- |
| Ngăn hồ sơ (`record-panel`) | dùng                              | Ngăn «Gửi cho khách» của hàng 16                          |
| Button, Textarea, Label     | dùng                              | Bộ shadcn của kho                                         |
| Khối xem trước              | ghép                              | `pre` chữ thường trong khung viền của kho, không khối mới |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: luồng hiển nhiên — ngăn bên của Bảng hàng do hàng 16 đã chốt (lối C2); hàng này chỉ đổi phần thân và chân ngăn.

### 7. Thẻ việc

| Trường     | Giá trị                                                      |
| ---------- | ------------------------------------------------------------ |
| Ai dùng    | Đầu khách (cả Đầu chủ, Trưởng nhóm)                          |
| Việc chính | Lấy phần công khai của các căn đã chọn để gửi khách qua Zalo |
| Tần suất   | mỗi ngày nhiều lần                                           |
| Số bản ghi | vài chục                                                     |
| Thiết bị   | cả hai                                                       |

<!-- UX-SPEC-TEMPLATE>>> -->
