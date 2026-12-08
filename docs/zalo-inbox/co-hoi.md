# Cơ hội nối Inventory với Zalo

Phân tích của máy, ngày 2026-12-08, theo lời chủ kho: «Khám phá các cơ hội khác liên kết các tính năng của OneHub Inventory
với Zalo mà hữu dụng cho người dùng.» Nền là các lời đã chốt ở [quyet-dinh.md](quyet-dinh.md): hộp thư chung trên **một
số Zalo của sàn**, làm trước cho **chủ nhà**. Chưa có hàng lộ trình nào; trang này để chủ kho chọn.

## 1. Cách tìm

Đặt hai danh sách cạnh nhau rồi ghép:

- **Việc người dùng làm hôm nay với Zalo**, theo các trang tri thức: ảnh chủ gửi trôi trong Zalo cá nhân
  ([hồ sơ căn](../tri-thuc/wiki/chu-de/ho-so-can.md)); gọi quên hỏi thì phải kết bạn Zalo hỏi lại chủ nhà
  ([liên hệ](../tri-thuc/wiki/chu-de/lien-he.md)); đầu chủ giữ hàng trăm căn, quên căn nào gọi ngày nào
  ([Hôm nay](../tri-thuc/wiki/chu-de/hom-nay.md)); trên iPhone chia sẻ «link + tin» sang Zalo mất tin, Zalo Web không dựng
  thẻ xem trước ([gửi](../tri-thuc/wiki/chu-de/gui.md)); bảng «cập nhật 14h» trôi trong nhóm Zalo
  ([sản phẩm](../tri-thuc/wiki/nen/san-pham.md)).
- **Việc một số Zalo cá nhân làm được qua thư viện `zca-js` 2.4.0** (danh sách hàm của gói): tìm người theo số
  (`findUser`, `getMultiUsersByPhones`), kết bạn (`sendFriendRequest`), gửi tin, ảnh, link có thẻ xem trước
  (`sendMessage`, `sendLink`), danh thiếp (`sendCard`), nhắc hẹn trong cuộc trò chuyện (`createReminder`), ghi chú ghim
  (`createNote`), câu trả lời nhanh (`getQuickMessageList`), nhãn hội thoại (`getLabels`, `updateLabels`), đồng bộ lịch sử
  (`syncMessages`), đọc nhóm (`getGroupChatHistory`), danh mục sản phẩm trên hồ sơ Zalo (`createProductCatalog`), và cả
  trả lời tự động, tạo nhóm, đăng nhóm.

Mọi cơ hội đều đi qua ba luật: **SP-3** (mỗi tin đi khi một người bấm gửi; không tự trả lời, không đăng nhóm), **SP-4**
(phần nội bộ không ra ngoài), **SP-1** (dữ liệu Zalo là của sàn, cách ly theo sàn).

## 2. Các cơ hội

Bậc giá trị: **cao** khi chạm việc hằng ngày của vai đông người; **vừa** khi đỡ một bước có sẵn; **thấp** khi hiếm dùng.

| Mã  | Cơ hội                                                                                                                                                                                                                          | Ai, khi nào                      | Chạm tính năng                             | Giá trị | Luật                                                                                  | Phụ thuộc                                        |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ------------------------------------------ | ------- | ------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Z1  | **Hỏi chủ qua Zalo từ Hôm nay.** Ở việc «Nên gọi điều chỉnh giá», «Cần gọi lại», bên cạnh «Gọi» có «Nhắn»: ô soạn điền sẵn câu hỏi về căn ấy, người sửa rồi bấm gửi. Chủ trả lời lúc rảnh; câu trả lời hiện ngay ở việc ấy.     | Đầu chủ, mỗi ngày, hàng chục căn | Hôm nay (hàng 14), xác nhận lúc            | Cao     | Hợp: mỗi tin một lần bấm. Không có nút «hỏi tất cả»                                   | Hộp thư, kết nối thật                            |
| Z2  | **Trả lời của chủ thành kết quả gọi, một chạm.** Chủ nhắn «vẫn giữ giá» hay «bớt còn 3,3 tỷ»: máy đọc tin, gợi ý «Còn» hay «Đổi giá chào thành 3,3 tỷ» cho căn đúng; người bấm thì ghi như kết quả gọi và tính là vừa xác nhận. | Đầu chủ, mỗi lần chủ trả lời     | Ghi kết quả gọi (14, 14a), giá, trạng thái | Cao     | Hợp: máy chỉ gợi ý, người bấm mới ghi; không gửi gì ra                                | Z1 hay hộp thư; một lần gọi Claude qua lớp `llm` |
| Z3  | **Số này có Zalo không, và kết bạn một chạm.** Ghi số chủ nhà (hàng 13) thì thấy ngay số ấy có Zalo, tên và ảnh đại diện Zalo để đối chiếu; chưa là bạn thì «Kết bạn» kèm lời chào người soạn.                                  | Đầu chủ, mỗi chủ nhà mới         | Liên hệ, số chủ nhà (13), phát hiện trùng  | Cao     | Hợp: lời mời là một lần bấm. Tên, ảnh Zalo hiện tại chỗ, không lưu (dữ liệu cá nhân)  | Kết nối thật                                     |
| Z4  | **Ảnh chủ gửi vào ảnh của căn** (đã chốt 08:37, có trong mẫu).                                                                                                                                                                  | Đầu chủ, mỗi căn mới hay đổi     | Ảnh của căn (hàng 15)                      | Cao     | Hợp: vào nhóm Nội bộ trước                                                            | Hộp thư                                          |
| Z5  | **Hẹn xem nhà bằng nhắc hẹn của Zalo.** Hẹn lịch xem với chủ nhà trên hồ sơ căn thì tạo luôn nhắc hẹn trong cuộc trò chuyện: chủ nhà và sàn cùng thấy, Zalo tự nhắc chủ.                                                        | Đầu chủ, mỗi lịch xem            | Lịch xem trên hồ sơ căn (chưa có hàng)     | Vừa     | Cần chủ kho xét: nhắc hẹn do người tạo, nhưng Zalo tự nhắc vào giờ hẹn                | Hộp thư; lịch xem chưa có trong Inventory        |
| Z6  | **Câu mẫu của sàn.** Quản trị sàn soạn vài câu hay dùng (hỏi giá, xin ảnh, hẹn xem); ô soạn chèn được, người sửa rồi bấm gửi.                                                                                                   | Mọi người nhắn                   | Cài đặt sàn, mẫu                           | Vừa     | Hợp: chỉ chèn chữ vào ô soạn                                                          | Hộp thư                                          |
| Z7  | **Gửi link khách bằng số của sàn.** Ở màn Gửi, ngoài bảng chia sẻ của máy có «Gửi qua Zalo của sàn»: link và tin đi cùng nhau, thẻ xem trước dựng từ máy chủ; Đã gửi biết tin đã đến.                                           | Đầu khách, mỗi lần gửi           | Gửi, Đã gửi (16, 17)                       | Cao     | Hợp: một lần bấm mỗi khách. Ngược lời «Chủ nhà trước» nên để sau                      | Hộp thư mở cho khách; quan hệ khách thuộc ai     |
| Z8  | **Nhãn Zalo theo người được giao.** Người mở Zalo của sàn trên điện thoại thấy nhãn «[Tên] D» trên cuộc trò chuyện, khỏi trả lời trùng.                                                                                         | Người cầm điện thoại của số sàn  | Hộp thư (giao người)                       | Thấp    | Hợp                                                                                   | Hộp thư                                          |
| Z9  | **Đọc nhóm môi giới thành căn chờ khớp.** Số của sàn ở trong các nhóm môi giới; máy đọc bài đăng, đề xuất căn mới hay đổi giá vào hàng căn chờ, người duyệt.                                                                    | Đầu chủ, hằng ngày               | Căn chờ khớp, nhập, «hàng tự chảy về»      | Cao     | SP-3 không cấm đọc; nhưng dữ liệu cá nhân của người ngoài sàn và điều khoản Zalo nặng | Kết nối thật; AI; quyết định của chủ kho         |
| Z10 | **Báo nội bộ qua Zalo.** Số của sàn nhắn cho thành viên khi được giao cuộc mới hay chủ nhà vừa trả lời.                                                                                                                         | Mọi người                        | Hộp thư                                    | Vừa     | **Ngược SP-3** nếu tự động; dồn tin vào một số làm tăng nguy cơ bị hạn chế            | —                                                |
| Z11 | **Danh mục căn trên hồ sơ Zalo của sàn.** Ai xem Zalo của sàn thấy vài căn đang chào.                                                                                                                                           | Khách lạ                         | Trang khách                                | Thấp    | Chạm SP-4: dữ liệu công khai phải dựng từ luật che, và tự cập nhật là máy đăng hộ     | —                                                |
| Z12 | **Trả lời tự động, tạo nhóm, đăng nhóm, đăng nhập bằng Zalo.**                                                                                                                                                                  | —                                | —                                          | —       | **Cấm** (SP-3); đăng nhập bằng Zalo Quỹ hàng đã bỏ                                    | —                                                |

## 3. Đánh giá

Ghép theo vòng việc của Đầu chủ — vai đông nhất và vai chủ kho chọn làm trước:

1. **Gặp chủ mới:** Z3 (có Zalo không, kết bạn) → Z4 (ảnh vào căn).
2. **Giữ hàng tươi mỗi ngày:** Z1 (nhắn từ Hôm nay) → Z2 (câu trả lời thành kết quả gọi). Đây là chỗ đỡ việc nhiều nhất:
   hôm nay xác nhận một căn là một cuộc gọi, phải đúng lúc chủ nghe máy; nhắn thì chủ trả lời lúc rảnh, và một chạm ghi lại
   như kết quả gọi. Đầu chủ giữ hàng trăm căn nên mỗi ngày là hàng chục lần.
3. **Hẹn xem:** Z5, khi Inventory có lịch xem.

Z6, Z8 là phần thêm nhỏ của hộp thư, làm cùng lúc được. Z7 đáng làm nhưng thuộc phía khách, để sau lời «Chủ nhà trước».
Z9 giá trị cao nhất về lâu dài (đúng ý «hàng tự chảy về») nhưng nặng về dữ liệu cá nhân của người ngoài sàn và điều khoản
Zalo; cần chủ kho xét riêng, không gộp vào bản đầu. Z10, Z11, Z12 không làm.

**Một rủi ro nêu một lần:** Z1 làm số của sàn nhắn nhiều chủ nhà trong ngày. Giữ an toàn bằng chính luật SP-3 (mỗi tin một
lần bấm, không có «hỏi tất cả») và chỉ nhắn chủ nhà đã là bạn Zalo của sàn hay đã nhắn với sàn (Z3 làm việc ấy).

## 4. Đề xuất

Thứ tự máy khuyên sau hộp thư: **Z1 + Z2 trước**, rồi Z3, Z6, Z8 đi kèm; Z5 khi có lịch xem; Z7 khi mở phía khách; Z9 là
câu hỏi riêng.

Căn cứ: Z1 + Z2 chạm thẳng vòng việc hằng ngày đã có trong lộ trình (Hôm nay, ghi kết quả gọi), biến hộp thư từ «chỗ đọc tin»
thành «chỗ giữ hàng tươi», và không cần màn mới: chỉ thêm «Nhắn» cạnh «Gọi» và một gợi ý một chạm trong cuộc trò chuyện.

Câu hỏi cho chủ kho: có lấy Z1 + Z2 làm phần kế sau hộp thư không. Nếu có, máy dựng mẫu bấm được trên Hôm nay và hộp thư
với dữ liệu mẫu, chụp ảnh như các phần trước.

## 5. Gửi căn từ Bảng hàng qua Zalo (ý chủ kho, 09:07)

Chủ kho nêu: hôm nay chép thông tin từ Bảng hàng gửi khách hay đối tác đi bằng **link**; nếu nối Zalo thì Bảng hàng có thể
gửi luôn **cả thông tin và hình ảnh**. Đây là Z7 mở rộng: không chỉ link, mà nội dung.

### Ba cách gửi

| Cách                                | Người nhận thấy                                      | Sàn được gì                                                       | Mất gì                                                                                                                                     |
| ----------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Chỉ link** (hàng 16, như hôm nay) | Một tin có link; phải bấm mới thấy ảnh               | Giá và trạng thái sống; biết lượt mở, lượt quan tâm; thu hồi được | Người nhận ngại bấm; trên iPhone chia sẻ «link + tin» mất tin; Zalo Web không dựng thẻ xem trước                                           |
| **Ảnh và tin**                      | Ảnh và thông tin từng căn ngay trong Zalo            | Đúng thói quen «ảnh + chữ» của môi giới; không cần bấm            | Không biết họ đã xem; giá cũ đi mà không ai sửa; ảnh đã ra khỏi sàn thì không thu hồi được; nhiều ảnh từ một số dễ bị coi là gửi hàng loạt |
| **Ảnh, tin và link** (máy khuyên)   | Ảnh và thông tin ngay, link cuối để xem giá mới nhất | Cả hai: người nhận thấy ngay, sàn vẫn đếm lượt mở qua link        | Tin dài hơn một chút                                                                                                                       |

Trong cả ba, thông tin dựng từ **luật che của trang khách** (SP-4): không mã căn, chỉ tầng cao hay thấp, không giá chốt,
không số chủ; chỉ ảnh nhóm «Gửi được». Đối tác (môi giới sàn khác) có thể thấy nhiều hơn khách theo **Thoả thuận** của hai
sàn; mẫu dùng luật của khách cho cả hai. Mỗi lần bấm «Gửi» đi cho **một người** (SP-3); gửi vào nhóm đối tác vẫn không có.

### Mẫu

Bản đầu vẽ một màn riêng; chủ kho chọn làm **cùng ngăn «Gửi cho khách»** (10:02). Mẫu ở §7.

### Đường không cần nối Zalo

Bảng chia sẻ của điện thoại nhận được cả tệp ảnh, không chỉ link: Inventory có thể đưa ảnh và tin của các căn đã chọn vào
bảng chia sẻ, người chọn Zalo của chính mình rồi bấm gửi. Đường này chạy được trước khi có số của sàn, nhưng chưa thử trên
iPhone (lần trước «link + tin» mất tin) và không có trên máy tính. Đáng một lần thử trên máy thật.

### Câu hỏi

Gửi khách qua **số của sàn** thì cuộc trò chuyện với khách cũng vào hộp thư chung, tức là mở phía khách mà lời «Chủ nhà
trước» để sau. Máy khuyên: lấy **«Ảnh, tin và link»** làm cách gửi mặc định của Bảng hàng; làm sau Z1 + Z2, cùng lúc mở
hộp thư cho khách; trong lúc chờ, thử đường bảng chia sẻ có ảnh vì nó không cần nối Zalo.

## 6. Đối chiếu với hàng 16 «Gửi link cho khách» (PR #238), 09:55

Chủ kho hỏi PR #238 có đồng nhất trải nghiệm với các quyết định Zalo mới nhất không. Máy đọc hợp đồng, mã ngăn «Gửi cho
khách» và ảnh pha B của nhánh `claude/gui-link-07f9ff` (bản 7eb649a6).

**Không lệch quyết định nào.** Hàng 16 ghi rõ «gửi qua hộp thư Zalo trong sản phẩm, gửi nhóm» là ngoài phạm vi; nó gửi bằng
bảng chia sẻ của máy, qua Zalo của chính người gửi.

| Quyết định Zalo                               | PR #238                                                                             | Đồng nhất |
| --------------------------------------------- | ----------------------------------------------------------------------------------- | --------- |
| Chủ nhà trước, phía khách để sau              | Gửi khách bằng Zalo của người, không qua số của sàn                                 | Có        |
| Người bấm gửi, một người nhận, không gửi nhóm | «Gửi» mở bảng chia sẻ trong cú bấm; không gửi nhóm                                  | Có        |
| Tên người gửi chỉ trong sổ                    | Lần gửi đứng tên người gửi ở Đã gửi; tin không ký tên                               | Có        |
| Ảnh chủ gửi vào nhóm Nội bộ trước             | Link mở trang khách (hàng 17), chỉ ảnh «Gửi được»: ảnh Zalo chưa duyệt không lọt ra | Có        |
| Thông tin ra ngoài dựng từ luật che           | Lời nhắn không mang mã căn, giá, số chủ (AC-10)                                     | Có        |
| Chọn căn trên Bảng hàng (lối C2)              | Tích dòng ở cột #, dải chọn, ngăn «Gửi cho khách»                                   | Có        |

**Chỗ lệch nằm ở mẫu Zalo của phiên này, không ở PR #238:**

1. **Một nhu cầu, hai chỗ.** Mẫu vẽ «Gửi căn qua Zalo» thành một màn riêng; hàng 16 đã là chủ của nhu cầu «gửi căn đã chọn
   cho một người» bằng ngăn «Gửi cho khách». Khi làm thật, gửi qua Zalo của sàn nên là **một cách gửi trong chính ngăn ấy**
   (cạnh «bảng chia sẻ của máy»), cùng nút «Gửi», cùng Lần gửi, cùng Đã gửi — không phải màn thứ hai.
2. **Chữ.** Mẫu viết «Đã chuyển … ; lần gửi vào Đã gửi», hàng 16 viết «Đã gửi 3 căn cho [Tên]» kèm «Xem ở Đã gửi», và nhãn
   «Gửi cho ai». **Đã sửa mẫu theo hàng 16**.
3. **Người nhận.** Hàng 16 gõ tên tự do, không bắt buộc (chỉ để nhận ra ở Đã gửi). Gửi qua Zalo của sàn cần một người có
   Zalo thật: ô ấy sẽ thành chọn từ liên hệ. Đây là việc của hàng làm Zalo, không phải sửa hàng 16.
4. **Giới hạn.** Hàng 16 cho tối đa 30 căn một link. Gửi kèm ảnh qua một số Zalo, 30 căn là hơn 100 ảnh một lần: cần trần
   thấp hơn cho cách có ảnh (máy đề xuất khoảng 10 căn, chưa ai duyệt số này).
5. **Quyền.** Hàng 16 không cho Quản trị sàn tạo Lần gửi. Gửi qua Zalo của sàn nên dùng lại đúng dòng quyền ấy, không mở
   quyền mới.

PR #238 không cần đổi gì vì các điểm trên; nó đang chạy lượt nặng, phiên này không chạm nhánh ấy.

## 7. Mẫu cùng ngăn «Gửi cho khách» (chủ kho, 10:02)

Chủ kho: «Dựng thử cho tôi cùng ngăn». Mẫu ở `/proto/zalo-inbox?loi=g` vẽ ngăn «Gửi cho khách» của hàng 16 trên Bảng hàng
thật, thêm một mục **«Gửi qua»** ở đầu ngăn:

- **Bảng chia sẻ của máy** — đúng như hàng 16: «Tạo link», link cho khách, «Gửi cho ai» gõ tên tự do, lời nhắn nói «xem ở
  link dưới», nút «Gửi» mở bảng chia sẻ (`&qua=may`).
- **Zalo của sàn** — cùng các mục, đổi ba chỗ: «Gửi cho ai» thành chọn liên hệ đã là bạn Zalo của sàn (chưa là bạn thì chỉ
  có «Kết bạn»); thêm «Cách gửi» (ảnh, tin và link · ảnh và tin · chỉ link); thêm «Người nhận sẽ thấy» ở cuối ngăn. Không
  cần «Tạo link»: một lần bấm «Gửi» đi cho một người, link (nếu có) tạo cùng lúc.
- Gửi xong: ngăn đóng, Bảng hàng bỏ chọn, thông báo «Đã gửi 3 căn cho [Tên] K» kèm «Xem ở Đã gửi» — cùng chữ với hàng 16.

Tích dòng ở cột # là việc của hàng 16 (PR #238), không có trên nhánh này: mẫu thay bằng một dải «3 căn đã chọn · Gửi cho
khách (3)» ở đáy để mở lại ngăn. Ba căn trùng các dòng «Đang bán» của Bảng hàng mẫu (1101, 1303, 1603).

![Ngăn, gửi qua Zalo của sàn, 1440 sáng](anh/ngan-zalo-1440-sang.png)

![Người nhận sẽ thấy, cuối ngăn](anh/ngan-zalo-xem-truoc-1440-sang.png)

Cùng ngăn, gửi qua bảng chia sẻ như hàng 16: [ngan-may-1440-sang.png](anh/ngan-may-1440-sang.png). Gửi xong:
[ngan-zalo-da-gui-1440-sang.png](anh/ngan-zalo-da-gui-1440-sang.png). Tối: [ngan-zalo-1440-toi.png](anh/ngan-zalo-1440-toi.png).
Điện thoại: [sáng](anh/ngan-zalo-360-sang.png), [tối](anh/ngan-zalo-360-toi.png).

**Mặc định** (chủ kho, 10:11, «Mở sẵn như vậy»): khi sàn đã nối Zalo, ngăn mở sẵn ở «Zalo của sàn · Ảnh, tin và link»;
bảng chia sẻ của máy vẫn ở ngay cạnh.

Khi làm thật, việc này là một hàng mới sau hộp thư, sửa ngăn của hàng 16 trong mô-đun chia sẻ; không đụng tới bản đang chạy
của PR #238. Trần «tối đa 10 căn khi gửi kèm ảnh» trong mẫu là đề xuất của máy, chưa ai duyệt.
