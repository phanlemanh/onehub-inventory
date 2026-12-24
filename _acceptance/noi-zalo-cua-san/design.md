# Thiết kế — noi-zalo-cua-san (hàng ZL-1)

Quản trị sàn nối Zalo của sàn bằng quét mã, thấy kết nối còn sống hay đã mất, và ngắt được. Hàng này chỉ dựng kết nối: chưa
có hộp thư, chưa gửi tin (ZL-2 trở đi).

## Cách làm

Vercel không giữ được một kết nối mở suốt ngày, nên phần nối Zalo là một dịch vụ nhỏ chạy riêng.

| Phần | Ở đâu | Làm gì |
| --- | --- | --- |
| Màn «Zalo của sàn», cửa `/api/v1/messaging/*`, bảng trạng thái | sản phẩm (Vercel, Supabase) | Người bấm nối và ngắt; giữ trạng thái; không giữ chìa phiên |
| Dịch vụ `services/zalo` | một máy luôn bật (Hỏi-1) | Giữ kết nối Zalo; giữ chìa phiên đã mã hoá; báo trạng thái về sản phẩm |

- **Dịch vụ gọi vào sản phẩm, không ai gọi vào dịch vụ.** Nó hỏi sản phẩm mỗi 5 giây (mỗi giây khi có người đang quét mã):
  có việc nối hay ngắt nào không, và báo trạng thái trong cùng lần gọi. Máy đặt dịch vụ không mở cổng nào ra mạng và không
  có chuỗi nối cơ sở dữ liệu. `/api/v1` vẫn là đường ghi duy nhất.
- **Thư viện:** `zca-js` 2.4.0 (giấy phép MIT, không chính thức), nằm riêng trong `services/zalo`, không vào gói của sản phẩm.
  Cả dịch vụ chỉ chạm thư viện qua một tệp nối, tệp ấy chỉ mở bốn việc: lấy mã, đăng nhập lại bằng chìa phiên, nghe, đóng.
- **Chìa phiên:** một tệp cho mỗi sàn trên máy đặt dịch vụ, mã hoá AES-256-GCM, gắn với mã sàn, chỉ người chạy dịch vụ đọc
  được. Khoá mã hoá nằm ở biến môi trường của máy ấy. Nhật ký của thư viện tắt hẳn vì nó in mã tài khoản.
- **Mã QR** sống khoảng 100 giây, chỉ Quản trị sàn của sàn ấy đọc được. Cửa đọc không trả mã quá hạn; ảnh mã bị xoá khỏi bảng
  khi quét xong, hết hạn hay huỷ, kể cả khi dịch vụ chết giữa chừng.
- **Mỗi số một chủ, một nơi giữ:** số của sàn nào thì tin chỉ về sàn ấy, và chỉ dịch vụ này giữ kết nối của số ấy.
- **Khi tin tới:** chỉ ghi giờ. Nội dung và người gửi bị bỏ ngay trong dịch vụ (lưu tin là hàng ZL-2).

## Trạng thái của kết nối

| Trạng thái | Khi nào | Ra khỏi bằng |
| --- | --- | --- |
| Chưa nối | Sàn chưa nối lần nào | Người bấm «Nối Zalo» |
| Đã nối | Dịch vụ đang nghe, và báo về trong 90 giây gần nhất | |
| Mất kết nối | Đang «Đã nối» mà rớt mạng Zalo (giờ mất là lúc rớt), hoặc dịch vụ im quá 90 giây (giờ mất là lần báo cuối) | Tự nối lại, không quét mã |
| Hết phiên | Zalo từ chối chìa phiên, đá phiên, hoặc số này vừa mở ở nơi khác | Người bấm «Quét lại mã» |
| Đã ngắt | Người bấm «Ngắt» | Người bấm «Nối Zalo» |

Ba luật giữ cho hai phía không lệch nhau:

1. **Số lần nối.** Mỗi lần nối thành công hay ngắt, sản phẩm tăng một số. Mọi báo cáo và mọi tệp chìa phiên mang số ấy; số cũ
   thì sản phẩm bỏ báo cáo, dịch vụ xoá tệp. Báo cáo tới muộn không làm kênh đã ngắt sống lại.
2. **Lần thuê.** Một bản dịch vụ giữ kênh bằng lần thuê 90 giây, gia hạn ở mỗi lần hỏi. Không gia hạn được trong 75 giây thì
   nó tự đóng kết nối Zalo, nên «Đã ngắt» luôn thành thật trong 75 giây, và hai bản không bao giờ cùng mở. Tên bản nằm trong
   thư mục dữ liệu, nên khởi động lại là nhận lại ngay lần thuê của mình; bản khác bị từ chối thì đứng chờ và hỏi lại.
3. **Chìa phiên chỉ ghi sau khi sản phẩm nhận.** Lần quét đã bỏ mà điện thoại vẫn bấm Đăng nhập thì sản phẩm từ chối, dịch vụ
   đóng phiên ấy và không ghi tệp nào.

| Đang ở | Chuyện xảy ra | Kết quả |
| --- | --- | --- |
| Đã nối, Mất kết nối | Gọi cửa nối | Từ chối; phải ngắt trước |
| Hết phiên | Dịch vụ khởi động lại, hay im quá 90 giây | Vẫn «Hết phiên»: tệp chìa đã xoá lúc hết phiên, không tự nối |
| Hết phiên, đang quét lại | Người khác bấm «Ngắt» | «Đã ngắt», lần lấy mã bị huỷ |
| Đã ngắt lúc dịch vụ tắt | Bấm «Nối Zalo» rồi dịch vụ mới chạy lại | Tệp cũ mang số cũ nên bị xoá; dịch vụ lấy mã mới |
| Đang lấy mã | Không trang nào còn hỏi trong 10 giây (đóng hộp, đóng thẻ) | Huỷ lần lấy mã; người thứ hai còn mở hộp thì mã vẫn dùng được |
| Đang lấy mã | Bấm «Thử lại» hay «Lấy mã mới» | Huỷ lần cũ, mã tới muộn của lần cũ bị bỏ |

- Rớt mạng thì thử lại với khoảng chờ tăng dần, tối đa 60 giây. Chỉ lời từ chối của Zalo mới thành «Hết phiên»; lỗi mạng
  không bao giờ xoá chìa phiên. Một lần nối lại bị treo thì bị bỏ và lần sau tự chạy, không đợi ai.
- Số bị mở ở nơi khác (Zalo trên máy tính, trình duyệt): thành «Hết phiên» kèm lý do (Hỏi-5).
- Quét bằng một số khác số cũ: nhận. Bước «Đã quét» hiện tên trên Zalo vừa quét, để người thấy nhầm số trước khi bấm Đăng nhập.

## Dữ liệu (migration 064)

- `messaging_channels`: `company_id` (mỗi sàn một dòng), loại, trạng thái, lý do, tên trên Zalo, người và lúc nối, người và lúc
  ngắt, lúc đổi trạng thái, giờ tin gần nhất, lúc dịch vụ báo gần nhất, số lần nối, lần thuê. Ngắt thì xoá tên trên Zalo.
- `messaging_channel_codes`: lần lấy mã đang mở của kênh: bước, ảnh mã, hạn dùng, người lấy.
- Cả hai có luật theo dòng ép buộc theo sàn và luật thu hẹp theo bảng quyền. Không cột nào giữ chìa phiên.
- Dịch vụ không phải người của sàn nào, nên nó đi qua đúng hai hàm đặc quyền (khuôn của migration 032): đọc việc đang chờ, và
  ghi báo cáo. Hàm lấy sàn từ dòng của kênh, không từ lời dịch vụ. Quyền của vai chạy hàm chỉ gồm hai bảng này.
- Cửa của dịch vụ là `POST /api/v1/messaging/service`, đòi khoá dịch vụ, so khoá theo thời gian cố định; biến
  chưa đặt hay ngắn hơn 32 ký tự thì cửa luôn từ chối.

## Mô hình

- Thực thể mới `MessagingChannel` (của mình; RESO không có), nhãn «Zalo của sàn». Mô-đun mới `messaging`, phụ thuộc
  `identity`; một trang quyết định cho mô-đun và dịch vụ.
- Ba thao tác mới, chỉ Quản trị sàn: `viewMessagingChannel`, `connectMessagingChannel`, `disconnectMessagingChannel`.
- Biến mới, khai ở `.env.example`: `MESSAGING_SERVICE_KEY` (hai bên), `ZALO_SESSION_KEY` (chỉ máy đặt dịch vụ).

## Luật sản phẩm

- **SP-1:** giữ. Hai bảng có `company_id` và luật ép buộc; mọi truy vấn qua `withCompany`; thêm ca vào bộ kiểm cách ly.
- **SP-3:** không dòng mã nào gửi tin. Chữ của luật còn nói «Người dùng được nối tài khoản Zalo của chính mình», hàng này nối
  Zalo của sàn: Hỏi-4. Dấu hiệu của luật chỉ quét `src/**`, còn mã chạm Zalo nằm ở `services/zalo/**`: cũng Hỏi-4.
- **SP-4:** không chạm trang khách.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Cài đặt › Zalo của sàn → «Nối Zalo» → hộp có mã → quét bằng điện thoại giữ số của sàn → «Đã quét» → bấm Đăng
  nhập trên điện thoại → hộp tự đóng, trạng thái «Đã nối» (điểm ra: mục khác của Cài đặt).
- Biên: đóng hộp giữa chừng thì bỏ lần lấy mã; hai Quản trị sàn cùng bấm thì thấy cùng một mã.
- Lỗi & quay lại: mã hết hạn hay bị từ chối trên điện thoại → «Lấy mã mới»; dịch vụ không trả mã trong 20 giây → nói dịch vụ
  chưa chạy, nút «Thử lại»; hết phiên → dải báo trên mọi màn, nút «Quét lại mã».

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| company-zalo | Nối, xem và ngắt Zalo của sàn | Cài đặt, nhóm Sàn; dải báo hết phiên / mục khác của Cài đặt |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-company-zalo-empty | company-zalo | «Chưa nối», «Sàn chưa nối số Zalo nào.», ba dòng cần biết trước khi nối | «Nối Zalo» |
| ST-company-zalo-loading | company-zalo | Hộp mã: «Đang lấy mã từ Zalo…» | Chờ, hoặc đóng |
| ST-company-zalo-page-loading | company-zalo | Khung chờ của kho | Chờ |
| ST-company-zalo-waiting | company-zalo | Mã và «Mã còn dùng được 1 phút 32 giây» | Quét |
| ST-company-zalo-scanned | company-zalo | «Đã quét bằng [Tên]. Bấm Đăng nhập trên điện thoại để nối xong.» | Bấm trên điện thoại |
| ST-company-zalo-code-expired | company-zalo | Mã mờ đi, «Mã đã hết hạn.» | «Lấy mã mới» |
| ST-company-zalo-declined | company-zalo | Mã mờ đi, «Điện thoại đã từ chối đăng nhập.» | «Lấy mã mới» |
| ST-company-zalo-ready | company-zalo | «Đã nối», tên trên Zalo, người nối, tin gần nhất | «Ngắt» |
| ST-company-zalo-lost | company-zalo | Rớt mạng: «Mất kết nối từ 09:12. Đang tự nối lại, không cần quét lại mã.» Dịch vụ im: «Dịch vụ nối Zalo không phản hồi từ 09:12.» | Chờ, hoặc «Ngắt» |
| ST-company-zalo-expired | company-zalo | «Hết phiên», giờ và lý do | «Quét lại mã» |
| ST-company-zalo-disconnected | company-zalo | «Đã ngắt», ai ngắt, lúc nào | «Nối Zalo» |
| ST-company-zalo-error | company-zalo | Lời báo lỗi của kho; trong hộp mã: dịch vụ nối Zalo chưa chạy | «Thử lại» |
| ST-company-zalo-no-results | company-zalo | Không áp dụng: màn không có ô tìm hay bộ lọc | Không áp dụng |
| ST-company-zalo-forbidden | company-zalo | «Không đủ quyền» của kho | Về trang đầu |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- «Ngắt» hỏi lại một lần, nút đang chọn sẵn là «Giữ kết nối». Hộp nói thêm: «Muốn gỡ hẳn thiết bị này khỏi Zalo, đăng xuất nó
  trong Zalo trên điện thoại.», vì sản phẩm chỉ xoá được chìa phiên ở phía mình.
- Lời báo hiện khi hết phiên, và khi mất kết nối quá 10 phút.
- Màn tự hỏi trạng thái mỗi 2 giây khi hộp mã mở, mỗi 30 giây khi không; dải báo hỏi mỗi 60 giây và khi quay lại thẻ trình
  duyệt, chỉ ở phiên của Quản trị sàn.
- Trạng thái đọc được bằng chữ, không chỉ bằng màu; dòng dưới mã báo cho trình đọc màn khi đổi bước.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| `SettingsGroup`, `SettingsRow`, `Badge`, `Dialog`, `PageState` | dùng | có sẵn trong kho |
| Hộp mã QR | tạo, trong `src/components/candidate/` | ReUI không có khối quét mã (đã tra 22/12); khung vuông, một dòng chữ, một nút. Màn không được tự dựng hộp thoại |
| Hộp hỏi khi «Ngắt» | dùng `useChange` | hộp hỏi lại chung của kho |
| Dải báo hết phiên | mở rộng `ScreenBanner` | dải của kho mới có nút «Thử lại»; thêm nhãn và đích cho nút |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: trung-tâm-toả-nhánh (hub-and-spoke)
Căn cứ: một mục của cột thứ hai trong Cài đặt, theo luật IA-1 của kho (`design/ia.md`); chỗ đặt không phải câu hỏi.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Quản trị sàn |
| Việc chính | Nối số Zalo của sàn và biết nó còn sống |
| Tần suất | hiếm |
| Số bản ghi | một |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

## Thử thật với Zalo

Bài kiểm tự động dùng một Zalo giả, vì máy không được đăng nhập hay quét mã. Bốn điều chỉ Zalo thật trả lời được: quét xong thì
nối, tin tới được ghi, chạy lại thì tự nối, thu hồi phiên thì báo hết phiên. Chủ kho thử một lần, khoảng 10 phút, trước Cổng
Bằng chứng; lệnh thử ghi ba nguồn vào một nhật ký: bước dịch vụ thấy, chữ
trên màn (đọc bằng trình duyệt), và nút «đã nhắn» của người thử. Sau khi gộp, làm lại một lần ngắn trên bản thử (xem Đường đo
của hợp đồng).

## Rủi ro

- Lối nối không chính thức: chủ kho đã ghi nhận 06/12, là việc vận hành.
- Dịch vụ hỏi mỗi 5 giây là khoảng 17.000 lượt gọi mỗi ngày cho mỗi môi trường; xem mức dùng của Vercel sau tuần đầu.
- PR #393 đang mang một migration 063 trùng số với main; hàng này giữ 064 theo sổ đợt.
