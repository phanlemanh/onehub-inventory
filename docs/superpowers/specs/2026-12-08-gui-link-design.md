# Gửi link cho khách (hàng 16, `gui-link`) — thiết kế

Hàng 16 của lộ trình, hạng T3, mốc «Gửi link cho khách» 18/12/2026. Ô cơ hội `_acceptance/gui-link/opportunity.md`
(chủ kho quyết «build» 08/12). Phủ K1 (chọn căn, tạo link, người tự bấm gửi qua bảng chia sẻ của thiết bị); K7 (thẻ xem
trước trên Zalo) đề xuất dời sang hàng 17 — Hỏi-3.

## Việc

Đầu khách chọn một hay nhiều căn đang bán (tối đa 30), ghi tên người nhận nếu muốn, sửa tin soạn sẵn, bấm «Tạo link»:
máy chủ ghi một Lần gửi (`ShareLink`) và trả link `/s/<mã>`. Người bấm «Gửi»: sản phẩm mở bảng chia sẻ của thiết bị
(hay chép tin khi máy không có bảng chia sẻ) và người tự chọn người nhận, tự bấm gửi (SP-3). Lần gửi hiện ở Đã gửi, đọc
từ cơ sở dữ liệu theo dòng quyền mới «xem lần gửi».

## Luật sản phẩm chạm

- **SP-3** — sản phẩm không gửi gì: chỉ ghi Lần gửi rồi gọi `openShare` của `src/lib/share` (không lời gọi mạng ra
  ngoài). Không dấu hiệu SP-3 nào trong mã mới.
- **SP-1** — hai bảng mới bật cách ly theo dòng trong cùng migration; mọi truy vấn qua `withCompany` sau `openDoor`.
- **SP-4** — hàng này không dựng trang khách (`src/app/s/**` là hàng 17). Tin soạn sẵn chỉ mang chữ chung và link; không
  đưa mã căn, số chủ nhà hay nhãn nội bộ vào tin.

## Quyết định của máy (căn cứ trong sổ `decisions.jsonl`)

1. Chỉ căn «Sẵn sàng bán» và đang bán (trạng thái Active) gửi được — hàng 15 «Chỉ căn Sẵn sàng bán mới được gửi cho
   khách». Máy chủ kiểm lại ở cửa ghi, không tin màn.
2. Một Lần gửi 1–30 căn — tri thức Gửi: «Một Lần gửi gồm một căn hay một bộ (tối đa 30)».
3. Hai lần bấm: «Tạo link» (ghi, chờ máy chủ) rồi «Gửi» (mở bảng chia sẻ ngay trong cú bấm). Bảng chia sẻ của điện thoại
   từ chối khi cú bấm đã qua một lần chờ mạng (`src/lib/share`: «Call it inside the person's click and before any
   await»); gộp một nút thì trên iPhone bảng không mở.
4. Mã link 128 bit ngẫu nhiên, mã hoá base64url (22 ký tự), tạo ở máy chủ; đoán mã là lộ hàng.
5. Người nhận chỉ là tên hiển thị, không bắt buộc (luật `recipient-is-a-name-only`; lưu khách là hàng 18).
6. Tin soạn sẵn chỉ mang số căn và link, không mã căn, giá nội bộ, số chủ nhà hay nhãn nội bộ (luật ẩn). Lưu tin hay
   không là Hỏi-5.
7. Huỷ bảng chia sẻ không xoá Lần gửi; nút «Gửi lại» mở lại bảng cho đúng link ấy, không tạo link mới.
8. Đã gửi đọc Lần gửi thật của sàn đang đăng nhập theo phạm vi của dòng quyền (sàn mẫu vẫn dùng dữ liệu mẫu);
   lượt mở và quan tâm là 0 tới hàng 18 — vòng đời `ShareLink.xem: hàng 16`.
9. Mô-đun `sharing` thêm phụ thuộc `identity` (cửa quyền, `withCompany`) và `listings` (kiểm Sẵn sàng bán) — trang quyết
   định mới, `architecture/modules.yaml`.
10. Đã tạo link mà đổi lựa chọn căn thì nút chính về «Tạo link»; bấm lại ra Lần gửi mới, link cũ không vào bảng chia sẻ
    (Lần gửi không sửa — vòng đời đã duyệt ở hàng 1t).
11. Số căn của Lần gửi đọc từ số dòng căn, không cột đếm riêng (`ShareLink.listingCount` là suy ra).

## Câu hỏi cho chủ kho (Cổng Phạm vi)

- **Hỏi-1 · Bảng quyền.** Khuyến nghị: «tạo lần gửi» — Đầu khách, Đầu chủ, Trưởng nhóm, mỗi người của mình; «xem lần gửi» —
  Đầu khách, Đầu chủ: của mình; Trưởng nhóm: cả sàn; Quản trị sàn: không. Lối khác: Đầu chủ không gửi (chỉ Đầu khách và
  Trưởng nhóm) — giá: Đầu chủ đang tự gửi căn mình giữ phải nhờ người khác.
- **Hỏi-2 · Đường vào: lối C2, anh đã chọn ngày 08/12, bản hoàn thiện** (ảnh `figures/c2v3-bang-1..4`):
  - Cột #: mặc định là số thứ tự; rê chuột lên dòng thì số thành ô chọn; có dòng đã chọn thì mọi dòng hiện ô, ô đã tích giữ
    lại; ô đầu bảng chọn hay bỏ mọi dòng đang hiện. Máy tính bảng (không rê chuột): ô chọn luôn hiện.
  - Lệnh trên máy tính: dải chọn ngay trên dòng tiêu đề bảng «n căn đã chọn · k căn không gửi được · Gửi cho khách (m) · Bỏ
    chọn», theo ReUI `data-grid-virtualization-1` và `data-grid-filtering-3` (lối Y). Lối X (thanh nổi ở đáy) che dòng cuối và
    chân bảng.
  - Điện thoại: ô toà ở góc trái trên của thẻ là ô chọn, vùng chạm lớn, tách khỏi mã căn (lối P2); thanh lệnh dính trên thanh
    điều hướng. Lối P1 (ô nhỏ cạnh mã căn) sát chỗ bấm mở hồ sơ nên dễ bấm nhầm.
  - Căn không gửi được vẫn tích được (chọn dòng là việc của bảng, sau này có thể dùng cho lệnh khác); dải chọn đếm riêng,
    ngăn nêu tên và lý do, không đưa vào link. Lọc «Đang bán» ở cột thứ hai giúp chọn nhanh.
  - Ngăn «Gửi cho khách · n căn» theo vỏ ngăn hồ sơ: Gửi cho ai · Căn sẽ gửi (n) · Lời nhắn; «Tạo link» rồi «Gửi»; link
    theo dáng ReUI `c-input-group-40` (biểu tượng link, đường link, nút chép); gửi xong báo bằng thông báo của kho (sonner)
    «Đã gửi n căn cho [Tên]» kèm «Xem ở Đã gửi».
  - Giá: thêm khoảng 1–2 ngày; sửa lưới chung, ngăn và trang Bảng hàng chỉ làm sau khi #221 (Danh bạ) và #235 (hàng 12b)
    vào nhánh chính (G-0712-51, G-0712-52). Lối A (màn Gửi riêng) vẫn là lối khác, không phải chờ gì.
- **Hỏi-3 · K7 dời sang hàng 17.** Thẻ xem trước của Zalo đọc thẻ `og:*` của chính trang `/s/<mã>`, trang ấy là hàng 17;
  dựng ở hàng 16 là dựng nửa trang khách. Giá của lối khuyên: tới khi hàng 17 vào, link mở ra trang «không tìm thấy» —
  chỉ trên bản thử, vì production cần chủ kho duyệt và MVP nghiệm thu một lần khi hết lộ trình; hàng 17 đứng ngay sau 16
  trong cùng mốc 18/12. Lối khác: hàng 16 dựng sẵn đường `/s/[mã]` chỉ có thẻ `og:*` — giá: chạm vùng
  hàng 17 và có một trang trống cho khách tới khi 17 xong.
- **Hỏi-4 · Họ của nơi gửi.** Với lối C2 không cần họ mới: Bảng hàng giữ họ Lưới, thêm chọn dòng bật theo màn; ngăn «Gửi
  cho khách» dùng vỏ ngăn hồ sơ như ngăn «Thêm căn», phần ruột ở mô-đun chia sẻ. Khuyến nghị: không mở họ mới. Chỉ khi
  anh chọn lối A thì câu cũ quay lại: họ mới `gui` với màn Gửi là màn mẫu.
- **Hỏi-5 · Không lưu tin soạn sẵn.** Khuyến nghị: không lưu — Lần gửi chỉ giữ căn, người gửi và tên người nhận. Lối
  khác: lưu tin để Trưởng nhóm đọc lại — giá: giữ thêm chữ tự do có thể mang tên, số khách.

## Dữ liệu

Migration mới (số kế tiếp sau các số đã giữ): bảng `share_link` (id, company_id, code duy nhất, sender_id, recipient_name,
sent_at, open_count, interest_count, last_opened_at) và `share_link_listing` (share_link_id, listing_id, company_id,
position), cả hai `FORCE ROW LEVEL SECURITY` theo `company_id`; đọc `share_link` thêm điều kiện phạm vi: «của mình» =
`sender_id` là người đang đăng nhập. Hai dòng bảng quyền mới trong `app.permissions`: `createShareLink`,
`listShareLinks`. Ca cách ly trong `db/tests/cach-ly.sql`.

Cửa ghi: `POST /api/v1/share-links` (danh sách id căn, tên người nhận) → `{ id, code, url, listingCount }`; `GET
/api/v1/share-links` → các Lần gửi trong phạm vi. Lỗi: 403 không quyền, 422 căn không gửi được (kèm id), 422 quá 30 căn,
0 căn.

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Bảng hàng → tích căn ở cột # → dải chọn «Gửi cho khách» → ngăn «Gửi cho khách»: ghi tên người nhận,
  xem căn sẽ gửi, sửa tin → «Tạo link» → nút chính đổi thành «Gửi» → bảng chia sẻ của thiết bị → người chọn người nhận,
  bấm gửi (điểm ra: ngăn đóng, Bảng hàng bỏ chọn, câu «Đã gửi n căn cho …» kèm «Xem ở Đã gửi»). Đã gửi có nút «Gửi căn»
  mở Bảng hàng.
- Biên: căn không đang bán hay chưa Sẵn sàng bán có ô chọn khoá kèm lý do; chọn tới 30 thì các ô chưa chọn khoá kèm câu
  «Một link tối đa 30 căn»; người không có quyền tạo thì Bảng hàng không có ô chọn để gửi và Đã gửi không có «Gửi căn».
- Lỗi & quay lại: tạo link lỗi mạng → báo trong ngăn, lựa chọn giữ nguyên, bấm lại; căn vừa thôi Sẵn sàng bán → máy chủ
  trả 422, ngăn bỏ căn ấy, Bảng hàng bỏ tích, ngăn nói tên căn; huỷ bảng chia sẻ → nút chính «Gửi lại»; đóng ngăn → về
  Bảng hàng, các căn vẫn tích.

### 2. Kiểm kê màn

| Màn                                    | MỘT việc của màn                    | Vào từ / ra tới                                            |
| -------------------------------------- | ----------------------------------- | ---------------------------------------------------------- |
| Bảng hàng (inventory)                  | Xem, lọc hàng; tích căn để gửi      | từ App Shell, từ «Gửi căn» ở Đã gửi / ngăn «Gửi cho khách» |
| Ngăn «Gửi cho khách» (trong inventory) | Tạo link và mở bảng chia sẻ         | từ thanh lệnh / về Bảng hàng                               |
| Sent (sent)                            | Xem các Lần gửi trong phạm vi quyền | từ App Shell, từ «Xem ở Đã gửi» / tới Bảng hàng            |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái           | Màn       | Hiển thị gì                                                                                                                      | Người làm gì tiếp             |
| -------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| ST-inv-none          | inventory | Cột # là số thứ tự; không dải chọn                                                                                               | rê chuột, tích căn            |
| ST-inv-hover         | inventory | Dòng đang rê chuột: số thành ô chọn                                                                                              | tích                          |
| ST-inv-selecting     | inventory | Mọi dòng hiện ô; dòng tích nền nhạt; dải «n căn đã chọn · Gửi cho khách (n) · Bỏ chọn»                                           | bấm Gửi cho khách             |
| ST-inv-not-sendable  | inventory | Dải thêm «k căn không gửi được»; nút «Gửi cho khách (n−k)»                                                                       | bấm Gửi cho khách hay bỏ tích |
| ST-inv-limit         | inventory | Quá 30 căn gửi được: nút khoá, câu «Một link tối đa 30 căn — bỏ bớt k căn.»                                                      | bỏ tích bớt                   |
| ST-inv-sent          | inventory | Bỏ chọn, thông báo «Đã gửi n căn cho [Tên]» + «Xem ở Đã gửi»                                                                     | xem Đã gửi hay gửi tiếp       |
| ST-send-creating     | inventory | Ngăn: nút «Tạo link» bận, lựa chọn khoá                                                                                          | chờ                           |
| ST-send-create-error | inventory | Ngăn: câu lỗi trên nút chính, lựa chọn giữ nguyên                                                                                | bấm lại                       |
| ST-send-ready        | inventory | Ngăn «Gửi cho khách · n căn»: Gửi cho ai, Căn sẽ gửi (n), câu «0905 không gửi được vì đang giao dịch.», Lời nhắn; nút «Tạo link» | bấm Tạo link                  |
| ST-send-created      | inventory | Ngăn: «Link cho khách» ở đầu ngăn có nút chép, nút chính «Gửi»                                                                   | bấm Gửi                       |
| ST-send-copied       | inventory | Ngăn: «Đã chép tin và link» (máy không có bảng chia sẻ)                                                                          | dán vào Zalo                  |
| ST-send-cancelled    | inventory | Ngăn: nút chính «Gửi lại»                                                                                                        | bấm Gửi lại hay đóng ngăn     |
| ST-sent-loading      | sent      | Lưới đang tải                                                                                                                    | chờ                           |
| ST-sent-empty        | sent      | «Bạn chưa gửi link nào cho khách» + «Gửi căn»                                                                                    | mở Bảng hàng                  |
| ST-sent-error        | sent      | Câu lỗi của Lưới + thử lại                                                                                                       | thử lại                       |
| ST-sent-no-results   | sent      | Lưới không dòng khớp lọc                                                                                                         | bỏ lọc                        |
| ST-sent-denied       | sent      | Màn «Không đủ quyền»                                                                                                             | về trang đầu                  |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Điện thoại trước: thanh lệnh nằm trên thanh điều hướng của App Shell, vùng chạm ≥ 44 px; trên máy tính thanh lệnh giữa đáy
  Bảng hàng, ngăn ở mép phải như ngăn hồ sơ.
- Chọn dòng là tuỳ chọn của lưới chung, tắt sẵn; hàng 16 chỉ bật ở Bảng hàng. Bấm ô vẫn là chọn ô (luật 04/12).
- Tên người nhận tối đa 80 ký tự; tin tối đa 1 000 ký tự.
- «Gửi» gọi `openShare` đồng bộ trong cú bấm, không chờ gì trước đó.
- Sau khi đã tạo link, sửa lựa chọn căn thì link cũ bỏ: nút chính về «Tạo link» (link cũ vẫn là một Lần gửi chưa gửi — nêu ở
  Đã gửi như mọi Lần gửi).

### 4b. Bàn phím và trợ năng

- Ô chọn ở cột # luôn có trong cây trợ năng (vai ô tích, nhãn «Chọn căn <mã>»); mắt chỉ thấy số khi chưa rê chuột. Ô hiện
  khi rê chuột, khi ô của dòng đang được chọn, khi bàn phím đưa tới, khi đã có dòng được chọn, và luôn hiện trên thiết bị
  không rê chuột.
- Phím: Shift+Space chọn hay bỏ dòng của ô đang chọn (như bảng tính); Space vẫn mở hồ sơ căn; Shift+bấm chọn liền một dải
  dòng; ô đầu cột có nhãn «Chọn tất cả căn đang hiện».
- Dải chọn là vùng trạng thái: trình đọc màn hình đọc «4 căn đã chọn, 1 căn không gửi được».
- Điện thoại: ô toà là nút ô tích có nhãn «Chọn căn <mã>», vùng chạm từ 44 × 44 px; bấm phần còn lại của thẻ vẫn mở hồ sơ.
- Ngăn: mở ra thì con trỏ ở ô «Gửi cho ai»; tạo link xong con trỏ về nút «Gửi»; Esc đóng ngăn, con trỏ về dải chọn.

### 4c. Câu chữ (soát theo /design:ux-copy)

| Chỗ                | Câu                                                                                                                         | Vì sao                                                                                                 |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Dải chọn           | «4 căn đã chọn · 1 căn không gửi được» · «Gửi cho khách (3)» · «Bỏ chọn»                                                    | «không» thay «chưa»: căn đang giao dịch không tự gửi được sau; một chữ cho một việc với câu trong ngăn |
| Nút trên dải       | «Gửi cho khách (n)»                                                                                                         | động từ, cùng tên với tiêu đề ngăn; số trong ngoặc là số căn sẽ vào link                               |
| Tiêu đề ngăn       | «Gửi cho khách · 3 căn»                                                                                                     |                                                                                                        |
| Gửi cho ai         | gợi ý «Tên khách, không bắt buộc — để bạn nhận ra lần gửi ở Đã gửi»                                                         | nói vì sao nên ghi                                                                                     |
| Căn không vào link | «0905 không gửi được vì đang giao dịch.» (nhiều căn: «2 căn không gửi được: 0905 (đang giao dịch), 1202 (chưa đủ để rao).») | chuyện gì + vì sao, dùng nhãn trạng thái của bảng nhãn                                                 |
| Lời nhắn           | gợi ý «Đi kèm link khi bạn gửi, không lưu lại.»                                                                             | Hỏi-5 nói thẳng cho người dùng                                                                         |
| Nút ngăn           | «Tạo link» → «Gửi» · «Đóng»                                                                                                 | «Đóng» không phải «Huỷ»: link đã tạo vẫn là một Lần gửi                                                |
| Link               | nhãn «Link cho khách», nút «Chép link», gợi ý «Bấm «Gửi» để chọn Zalo, Tin nhắn hay Mail trên máy của bạn.»                 |                                                                                                        |
| Lỗi tạo link       | «Chưa tạo được link. Kiểm tra mạng rồi bấm «Tạo link» lần nữa.»                                                             | chuyện gì + cách sửa                                                                                   |
| Trần               | «Một link tối đa 30 căn — bỏ bớt 2 căn.»                                                                                    | nói việc phải làm                                                                                      |
| Đã chép            | «Đã chép tin và link — dán vào Zalo để gửi.»                                                                                |                                                                                                        |
| Gửi xong           | «Đã gửi 3 căn cho [Tên]» (không tên: «Đã gửi 3 căn») · nút «Xem ở Đã gửi»                                                   |                                                                                                        |

### 5. Xuất xứ component

| Component                              | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng)                                                              |
| -------------------------------------- | --------------------------------- | ---------------------------------------------------------------------------- |
| Thanh chọn nhiều của ReUI `wishlist-1` | ghép                              | Quỹ hàng chọn khối này cho Gửi; lấy hàng có ô tích và thanh đếm, bỏ giỏ hàng |
| `PageHeader`, Lưới Đã gửi              | dùng                              | có trong kho                                                                 |
| `openShare` (`src/lib/share`)          | dùng                              | một tiện ích mở bảng chia sẻ cho cả kho                                      |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: một-cột-cuộn
Căn cứ: Quỹ hàng (`design/patterns/gui.md`, chủ kho chọn ở hàng 34): một lần cuộn Gửi cho ai · Căn sẽ gửi · Tin, thanh
dính đáy theo `wishlist-1`; khách gửi từ điện thoại nên không dùng thanh bước của Luồng nhiều bước.

### 7. Thẻ việc

| Trường     | Giá trị                                    |
| ---------- | ------------------------------------------ |
| Ai dùng    | Đầu khách                                  |
| Việc chính | Chọn căn, tạo link và tự bấm gửi cho khách |
| Tần suất   | mỗi ngày nhiều lần                         |
| Số bản ghi | vài chục                                   |
| Thiết bị   | cả hai                                     |

<!-- UX-SPEC-TEMPLATE>>> -->

## Ngoài phạm vi

- Trang khách `/s/<mã>`, luật ẩn, bài rò rỉ (hàng 17); thẻ xem trước Zalo nếu Hỏi-3 dời.
- Lượt mở thật, tắt link, lưu khách (hàng 18).
- Gửi qua hộp thư Zalo trong sản phẩm (quyết định 0066 mở đường, không phải hàng này).
- Xem trước trang khách trong ngăn «Gửi cho khách» (cần trang khách của hàng 17).
