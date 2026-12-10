# Trang khách (hàng 17) — thiết kế

Ngày: 2026-12-10 · Hạng T3 (migration, đường công khai) · Dãy I · Ô cơ hội: `_acceptance/trang-khach/opportunity.md`
(Cổng Đáng: lời chủ kho «Mở hàng 17» 10/12, giám sát trả I-5 «duyet»).

Câu giao: Khách mở link trên điện thoại, kể cả trong Zalo, và chỉ thấy các căn được gửi với thông tin công khai. Mã phạm
vi: K2 (dựng từ luật ẩn), K3 (mở đúng trong trình duyệt của Zalo), K8 (báo rõ khi link không mở được), và K7 (thẻ xem
trước trên Zalo) mà hàng 16 đẩy sang đây (`_acceptance/gui-link/contract.md:105`, Hỏi-3 của hàng 16).

## Đứng trên gì

- **Hàng 16 (gửi link, đã ở main):** bảng `share_link`, `share_link_listing` (migration 029, luật theo dòng ép), mã 22 ký
  tự ngẫu nhiên, link `<gốc>/s/<mã>`. Chưa có trang nào ở `/s/`.
- **Hàng 15 (ảnh căn):** ảnh Công khai và Nội bộ; ảnh Nội bộ không bao giờ ra trang khách (`photo-internal-hidden`, SP-4);
  máy chủ giữ bản 2560 px và 480 px.
- **Quỹ hàng hàng 35** (`qh:design/patterns/trang-khach.md`, `qh:docs/superpowers/specs/2026-11-04-trang-khach-rieng-design.md`):
  trang không vỏ, không đăng nhập; danh sách `wishlist-3`, chi tiết `product-detail-5`; mọi chữ và ảnh khách thấy dựng từ
  một luật ẩn ở lõi, có bài kiểm rò rỉ; không lưu đệm; căn không còn bán mờ đi; link không mở được cùng một câu, không lộ
  sàn.

## Luồng

1. Khách chạm link trong Zalo → trình duyệt trong Zalo mở `/s/<mã>`. Không phiên, không App Shell, không cookie.
2. Máy chủ của trang gọi **một** hàm đặc quyền của cơ sở dữ liệu `app.share_page(code)` (migration 036): hàm tìm link theo
   mã và trả **chỉ phần công khai**: cấp link là ngày gửi (`PUBLIC_SHARE_FIELDS`), cấp căn là, theo thứ tự người gửi chọn — vị trí, toà, dự án, loại hình, số phòng ngủ,
   diện tích, hướng, nội thất, nấc tầng, giá (chỉ khi căn đang bán), trạng thái công khai, số ảnh Công khai. Không trả mã
   sàn, mã căn, mã link nội bộ, người gửi, người nhận, chủ nhà, người phụ trách hay ảnh Nội bộ.
3. Trang dựng bằng **một** hàm lõi TypeScript `toPublicShare` (mô-đun `sharing`): nó là nguồn duy nhất của luật ẩn ở phía
   ứng dụng — danh sách trường công khai, cách đổi tầng thành nấc, trạng thái công khai — và kiểu `PublicShare` chỉ mang
   các trường ấy. Hàm SQL trả đúng tập cột mà `PUBLIC_UNIT_FIELDS` khai; một bài cơ sở dữ liệu so hai bên, lệch là đỏ có
   tên cột (điều kiện 2 của G-1012-29: không chép danh sách lần hai mà không ai so).
4. Trang hiện danh sách căn (lối bố cục chủ kho chọn ở Hỏi-3), chạm một căn mở chi tiết ở `/s/<mã>/<vị trí>` — trang thật,
   nút Lùi của Zalo đưa về danh sách. Không id nội bộ nào nằm trong đường dẫn hay trong HTML: căn gọi theo vị trí, ảnh theo
   vị trí căn và thứ tự ảnh (`/s/<mã>/anh/<vị trí>/<thứ tự>/<cỡ>`).
5. Link không mở được (mã sai dạng, mã không có; hàng 18 thêm «đã tắt»): cùng một trang «Link không còn mở được — hỏi lại
   người gửi», mã 404, không tên sàn, không căn. Hàm trả rỗng cho mọi ca ấy, không phân biệt (điều kiện 3).
6. Lỗi máy chủ: «Chưa mở được — thử lại sau», mã 503, nút «Thử lại».
7. Thẻ xem trước trên Zalo: `og:title`, `og:description`, `og:image` (Hỏi-5) dựng từ cùng phần công khai.

## Quyết định máy (căn cứ ở sổ quyết định)

- Căn không còn bán (khác Active) giữ chỗ trong danh sách, mờ đi, một nhãn «Không còn bán» cho mọi trạng thái (không lộ trạng thái nội bộ, SP-4), không giá, không mở chi tiết
  giá — `docs/tri-thuc/wiki/chu-de/da-gui-va-trang-khach.md` «căn đã cọc mờ đi».
- Không lưu đệm: trang và route ảnh `no-store`, `force-dynamic` — cùng trang tri thức «Không lưu đệm».
- Link không mở được một câu, không lộ sàn — cùng trang tri thức.
- Không nút «Quan tâm», không đếm lượt mở ở hàng này: K2, K3, K8, K7 không có; lượt mở là K6 của hàng 18; «Quan tâm» chưa
  có mã phạm vi MVP nào (ghi Ngoài vòng, không làm).
- Không id nội bộ ra trang: căn và ảnh gọi theo vị trí — điều kiện 3 của G-1012-29 và SP-4.
- Mở nhóm khuôn mới `trang-khach` trong `design/patterns/` — `bat_khi` của hàng 17 (chủ kho 29/11 «Chuẩn hoá đi trước»).
- Hàm đặc quyền viết theo khuôn `app.contact_members` (migration 028): `security definer`, `search_path` khoá, chủ là vai
  identity, chỉ vai ứng dụng được chạy, vào danh sách `REVIEWED_DEFINERS` và ca cách ly 19.

## Hỏi chủ kho (Cổng Phạm vi)

- **Hỏi-1 — Cửa đọc không phiên (SP-1, khó đảo).** Trang khách không có phiên nên không đi qua `withCompany`. Khuyến nghị:
  một hàm đặc quyền `app.share_page(code)` là cửa duy nhất, chỉ trả phần công khai, trang quyết định 0077. Lối khác: hàm
  chỉ đổi mã → sàn rồi đọc căn bằng `withCompany` dưới danh tính người gửi (như Quỹ hàng) — đọc được cả cột nội bộ vào bộ
  nhớ ứng dụng rồi mới ẩn, và cần một danh tính đọc thay.
- **Hỏi-2 — Trường nào là công khai (chính luật ẩn).** Khuyến nghị: toà, dự án, loại hình, phòng ngủ, diện tích, hướng,
  nội thất, nấc tầng (thấp ≤ 10 · trung 11–20 · cao từ 21, theo chữ số đầu của tầng), giá khi đang bán, ảnh Công khai.
  Không: mã căn, tầng đúng, pháp lý, tài chính, bao phí, người ở, chủ nhà, người phụ trách, cột riêng của sàn. Lối khác:
  thêm pháp lý và tầng đúng — khách đủ thông tin hơn nhưng toà + tầng + hướng + diện tích đủ để tìm ra căn và đi vòng
  người gửi.
- **Hỏi-3 — Bố cục danh sách (ảnh, 360 và 414).** Lối A: `wishlist-3` — thẻ ảnh vuông xếp một cột, tên và giá dưới ảnh
  (Quỹ hàng chọn). Lối B: `product-grid-4` — thẻ ngang, ảnh trái, tên, giá và ba thông số phải. Chi tiết dùng
  `product-detail-5` ở cả hai lối. Khuyến nghị A: ảnh là thứ khách lướt đầu tiên trên điện thoại.
- **Hỏi-4 — Đầu trang có tên sàn và người gửi không.** Khuyến nghị: không — đầu trang «<n> căn gửi bạn» và ngày gửi; khách
  mở từ tin Zalo của người gửi nên đã biết ai gửi; không đọc dữ liệu của mô-đun identity (dấu hiệu SP-4). Lối khác: tên
  sàn và tên người gửi như Quỹ hàng — khách tin hơn, nhưng thêm hai trường nội bộ ra ngoài và trang phải đọc identity.
- **Hỏi-6 — Căn không còn bán hiện thế nào.** Khuyến nghị: mọi căn khác Đang bán giữ chỗ trong danh sách, mờ đi, một nhãn
  chung «Không còn bán», không giá, không mở chi tiết — khách thấy người gửi đã chọn căn ấy mà không biết vì sao (SP-4:
  Tạm ngừng hay Chưa đủ để rao là chuyện nội bộ). Lối khác: ẩn hẳn căn tạm ngừng, ngừng hẳn, chưa đủ để rao, chỉ giữ căn đã
  bán và đang giao dịch với hai nhãn công khai «Đã bán», «Đang giao dịch» — khách hiểu rõ hơn nhưng số căn trên trang khác số
  người gửi đã báo.
- **Hỏi-5 — Ảnh của thẻ xem trước trên Zalo.** Khuyến nghị: một ảnh chung 1200×630 dưới 300 KB (khuôn ADR-0003 của Quỹ
  hàng), chữ tiêu đề nói số căn. Lối khác: ảnh bìa của căn đầu (bản 480 px) — thấy căn thật, nhưng không đúng cỡ 1200×630
  và căn đầu không có ảnh thì rơi về ảnh chung.

## Ngoài vòng

- Tắt link, lượt mở thật, lưu khách — hàng 18 (hàm để chỗ cho trạng thái link, không làm phần của 18).
- Nút «Quan tâm» — chưa hàng nào nhận; ghi ra để chủ kho xếp.
- Link hết hạn tự động — chưa xác nhận (trang tri thức «chưa xác nhận»).
- Thử trên Zalo thật bằng điện thoại — chủ kho làm một lần (luật đợt 16, yêu cầu `can-nguoi` gom ở Cổng Bằng chứng); máy đo
  bằng trình duyệt giả chuỗi nhận dạng của Zalo.

## Luật sản phẩm chạm

SP-1: hàm đặc quyền đi ngoài `withCompany` — Hỏi-1, trang 0077, ca cách ly 19, `REVIEWED_DEFINERS`. SP-4: trang và hai
route dưới `/s/` dựng từ `toPublicShare`; bài rò rỉ gieo giá trị nội bộ có dấu rồi quét HTML, dữ liệu RSC và thẻ meta.
SP-3: trang không gửi gì.

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: chạm link trong Zalo → danh sách căn → chạm một căn → chi tiết, lướt ảnh → Lùi về danh sách (điểm ra: tin Zalo
  để nhắn người gửi).
- Biên: một căn không ảnh Công khai (ô ảnh trống có chữ); căn không còn bán (mờ, không giá, không mở chi tiết); link 30 căn.
- Lỗi & quay lại: mã sai hay không có → «Link không còn mở được — hỏi lại người gửi»; máy chủ lỗi → «Chưa mở được — thử lại
  sau» với nút Thử lại; vị trí căn sai → cùng trang «Link không còn mở được».

### 2. Kiểm kê màn

| Màn             | MỘT việc của màn                                    | Vào từ / ra tới                    |
| --------------- | --------------------------------------------------- | ---------------------------------- |
| share-page      | Khách lướt các căn người gửi chọn cho mình          | link trong Zalo / chi tiết một căn |
| share-page-unit | Khách xem đủ ảnh và thông tin công khai của một căn | danh sách / Lùi về danh sách       |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                 | Màn             | Hiển thị gì                                                   | Người làm gì tiếp |
| -------------------------- | --------------- | ------------------------------------------------------------- | ----------------- |
| ST-share-page-list         | share-page      | «<n> căn gửi bạn», ngày gửi, các thẻ căn theo thứ tự gửi      | chạm một căn      |
| ST-share-page-unavailable  | share-page      | thẻ căn mờ, nhãn «Không còn bán», không giá                   | lướt tiếp         |
| ST-share-page-no-photo     | share-page      | ô ảnh trống «Chưa có ảnh»                                     | chạm căn          |
| ST-share-page-not-openable | share-page      | «Link không còn mở được» + «Hỏi lại người gửi», không tên sàn | quay về Zalo      |
| ST-share-page-error        | share-page      | «Chưa mở được — thử lại sau»                                  | Thử lại           |
| ST-share-page-loading      | share-page      | khung xương đúng bố cục thẻ                                   | chờ               |
| ST-share-page-unit-detail  | share-page-unit | ảnh lớn lướt được, thông số công khai, giá                    | Lùi               |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Điện thoại trước: 360 và 414 là khổ chính, 1024 và 1440 giữ một cột hẹp giữa trang. Vùng chạm 44 px.
- Trang dựng ở máy chủ: nội dung đọc được khi trình duyệt của Zalo chưa chạy JavaScript; không cookie, không phiên.
- Không lưu đệm; giá và trạng thái của lúc mở. `noindex`.

### 5. Xuất xứ component

| Component                                     | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng)                                      |
| --------------------------------------------- | --------------------------------- | ---------------------------------------------------- |
| wishlist-3 (lối A) hay product-grid-4 (lối B) | ghép                              | khối Pro cho danh sách thẻ căn, chủ kho chọn ở Hỏi-3 |
| product-detail-5                              | ghép                              | chi tiết một căn; bỏ hộp mua, màu, cỡ, đánh giá      |
| Badge (@reui/badge), Empty, Button            | dùng                              | trạng thái công khai, trang không mở được, Thử lại   |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: Quỹ hàng chọn danh sách → chi tiết trên điện thoại cho đúng việc này (`qh:design/patterns/trang-khach.md`); chỉ
một khuôn khả dĩ cho «lướt vài căn rồi xem một căn».

### 7. Thẻ việc

| Trường     | Giá trị                                                 |
| ---------- | ------------------------------------------------------- |
| Ai dùng    | Khách (người ngoài sàn, không đăng nhập)                |
| Việc chính | Khách lướt các căn người gửi chọn và xem một căn kỹ hơn |
| Tần suất   | hiếm                                                    |
| Số bản ghi | vài chục                                                |
| Thiết bị   | điện thoại                                              |

<!-- UX-SPEC-TEMPLATE>>> -->
