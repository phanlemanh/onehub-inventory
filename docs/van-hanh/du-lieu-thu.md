# Dữ liệu thử trên bản thử

Trang này dành cho chủ kho, khi muốn tự bấm qua mọi tính năng đã có trên bản thử (`thu.inventory.onehub.center`). Lệnh
`make du-lieu-thu` dựng **một** sàn mẫu tên «[MAU] Sàn trải nghiệm». Sàn này có sẵn hàng ở đủ sáu trạng thái, chủ nhà,
khách, cuộc gọi, link đã gửi, nhãn riêng và căn chờ khớp. Mỗi mục bên dưới ghi bốn điều: đăng nhập vai nào, mở màn nào,
thử gì, kỳ vọng thấy gì.

Toàn bộ là dữ liệu giả: tên `[Tên] …`, số `0900 000 0xx`, người `@example.test`. Địa chỉ e-mail của chủ kho không nằm
trong kho. Chủ kho gõ nó lúc nạp, và lệnh chỉ in dạng che (`c***@ten-mien`).

## Nạp

| Việc         | Lệnh                                                                                             | Đạt khi                                               |
| ------------ | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| Chạy khô     | `make du-lieu-thu KHO=1`                                                                         | In số đếm từng loại, không nối cơ sở dữ liệu nào      |
| Nạp trên máy | `make du-lieu-thu DB=<cơ sở dữ liệu>` (sau `make db-login`)                                      | In «thêm mới / đã có» từng loại                       |
| Nạp bản thử  | `MIGRATE_DATABASE_URL=… DATABASE_URL=… DU_LIEU_THU_DU_AN=… DU_LIEU_THU_EMAIL=… make du-lieu-thu` | Như trên; dòng cuối là địa chỉ của chủ kho ở dạng che |

- Chủ kho chạy lần nạp bản thử trong terminal của mình. Hai chuỗi nối là chuỗi của bản thử, lấy ở nơi chủ kho giữ khoá,
  giống `make tin-rao-doc-lai`. Máy không giữ và không in chúng.
- `DU_LIEU_THU_DU_AN` là mã dự án của bản thử, không bí mật: phần giữa `https://` và `.supabase.co` của biến
  `SUPABASE_URL` ở môi trường `staging` (`gh variable get SUPABASE_URL --env staging`). Chuỗi nối nào không thuộc dự án
  ấy thì lệnh từ chối trước khi nối, với dòng «từ chối: chuỗi nối không thuộc dự án bản thử». Nhờ vậy lệnh không nạp
  nhầm vào bản thật.
- Chạy lại bao nhiêu lần cũng được. Lần sau không thêm dòng nào, chỉ báo «đã có».
- Lệnh chỉ ghi vào sàn «[MAU] Sàn trải nghiệm»:
  - Chủ bảng chỉ tạo sàn này, người của nó, và những dòng danh mục chung mà hàng mẫu trỏ tới (dự án Ocean Park op1–op3).
    Danh mục dùng chung cho mọi sàn và chỉ được thêm, không sửa dòng đã có.
  - Mọi dòng của sàn đi qua cửa `withCompany`, dưới tên đúng người sở hữu dòng đó. Luật theo dòng kiểm từng dòng.
- Có hai sàn trùng tên «[MAU] Sàn trải nghiệm» thì lệnh dừng, không đoán.
- Lệnh không xoá gì. Muốn bỏ sàn mẫu thì chủ kho quyết, máy không tự xoá.

Số đếm của một lần nạp:

| Loại             | Số  | Ghi chú                                                                           |
| ---------------- | --- | --------------------------------------------------------------------------------- |
| Thành viên       | 11  | Bốn người mẫu, mỗi vai một, và bảy người giữ hàng «[Tên] 0x» (Đầu chủ)            |
| Hàng             | 90  | 60 hàng hiện tại và 30 lần chào cũ của cùng căn, cho phần Lịch sử                 |
| Liên hệ          | 50  | 40 chủ nhà (Phía chủ) và 10 khách (Phía khách); chủ 5 và 6 vừa bán vừa mua        |
| Chủ nhà của căn  | 60  | Bốn căn cuối không có chủ nhà; bốn căn có hai chủ                                 |
| Cuộc gọi chủ nhà | 6   | Mỗi kết quả một cuộc, trên bốn hàng «Đang bán» của «[Tên] Đầu chủ thử»            |
| Link đã gửi      | 14  | Do «[Tên] Đầu khách thử» gửi; có link đã mở, link chưa mở, một tên người nhận dài |
| Nhãn riêng       | 3   | Diện tích, số phòng ngủ, lần gọi chủ gần nhất                                     |
| Căn chờ khớp     | 3   | `A-101`, `A-102` và một mã dài                                                    |

Sáu trạng thái của 60 hàng hiện tại: Đang bán 24, Chưa đủ để rao 8, Đang giao dịch 7, Tạm ngừng 7, Đã bán 7, Ngừng hẳn 7.

## Đăng nhập từng vai

Chủ kho đã chọn cách này ngày 14/12: dùng một địa chỉ của mình làm Quản trị sàn, rồi tự mời các vai khác.

1. Lúc nạp, chủ kho gõ một địa chỉ e-mail của mình cho phiên nạp (`DU_LIEU_THU_EMAIL`). Địa chỉ này thành **Quản trị sàn**
   của sàn mẫu. Nếu địa chỉ đã là tài khoản trên bản thử, tên đang có được giữ nguyên.
2. Đăng nhập bản thử bằng địa chỉ đó. Mã đăng nhập về hộp thư như mọi lần. Vào **Cài đặt › Các sàn của tôi** để chọn
   «[MAU] Sàn trải nghiệm».
3. Vào **Cài đặt › Thành viên**, bấm **Mời người**, mời ba địa chỉ có dấu «+» của chính mình:
   - `ten+dau-chu@…`: **Đầu chủ**
   - `ten+dau-khach@…`: **Đầu khách**
   - `ten+truong-nhom@…`: **Trưởng nhóm**

   Thư của địa chỉ «+» về cùng hộp thư (Gmail và Google Workspace đều làm vậy), nhưng sản phẩm coi đó là ba người khác
   nhau. Mỗi lời mời là một thư thật. Chủ kho bấm gửi.

4. Muốn đổi vai thì đăng xuất, rồi đăng nhập bằng địa chỉ của vai đó.

Bốn người mẫu `@example.test` không nhận được mã nên không đăng nhập được. Họ chỉ là người đứng tên dữ liệu:

- «[Tên] Đầu chủ thử» giữ phần lớn hàng và gọi chủ nhà.
- «[Tên] Đầu khách thử» gửi link.
- «[Tên] Trưởng nhóm thử» thêm hàng và gắn chủ nhà.
- «[Tên] Quản trị thử» thêm phần tuỳ chỉnh của sàn.

Vì vậy Đầu chủ do chủ kho mời lúc đầu chưa giữ hàng nào. Có hai cách để người ấy có hàng:

- Tự nhận: ở Bảng hàng, lọc cột Đầu chủ theo «Chưa ai giữ», mở một căn chưa bán, rồi bấm **Nhận căn** ở hồ sơ.
- Trưởng nhóm chuyển sang, bằng bàn giao ở mục 13.

## Các tính năng

### 1. Bảng hàng và trạng thái

- **Vai:** Trưởng nhóm, Đầu khách hoặc Đầu chủ.
- **Màn:** Bảng hàng.
- **Thử:**
  - lọc theo Trạng thái;
  - lọc theo dự án ở cột trái (ba dự án Vinhomes Ocean Park);
  - lưu một **Góc nhìn**, rồi mở lại.
- **Kỳ vọng:**
  - 60 hàng, đủ sáu trạng thái với số ở bảng trên;
  - hàng «Đã bán» có Giá chốt, hàng «Ngừng hẳn» có lý do;
  - lọc không khớp gì thì thấy trạng thái «không có kết quả».

### 2. Hồ sơ căn và Lịch sử

- **Vai:** Trưởng nhóm.
- **Màn:** Bảng hàng › mở một hàng.
- **Thử:**
  - đọc phần Lịch sử của một căn có lần chào cũ;
  - sửa Giá chào rồi lưu.
- **Kỳ vọng:**
  - Lịch sử có cả lần chào cũ của cùng căn;
  - lần sửa giá hiện thành một dòng mới trong Lịch sử.

### 3. Ảnh của căn

Lệnh không nạp ảnh. Trên bản thử, ảnh nằm trong kho ảnh riêng của Supabase, không nằm trong cơ sở dữ liệu.

- **Vai:** Trưởng nhóm, vì vai này thêm được ảnh cho mọi hàng. Đầu chủ chỉ thêm được cho hàng mình giữ.
- **Màn:** hồ sơ một hàng › Ảnh của căn.
- **Thử:**
  - bấm **Thêm ảnh**, dùng ảnh nội thất bất kỳ, không có người, không có địa chỉ thật;
  - **Đặt làm ảnh bìa**;
  - **Xoá ảnh**.
- **Kỳ vọng:**
  - ảnh hiện ở hồ sơ và ở Bảng hàng;
  - đăng nhập Đầu khách thì không thấy ảnh nội bộ.

### 4. Chủ nhà của căn và Liên hệ

- **Vai:**
  - Trưởng nhóm, vì vai này xem được số chủ nhà ở mọi hàng;
  - Đầu khách, để so sánh.
- **Màn:**
  - hồ sơ một hàng › Chủ nhà của căn;
  - màn **Liên hệ**.
- **Thử:**
  - bấm «Hiện số» của một chủ nhà;
  - ở Liên hệ, lọc Phía chủ và Phía khách;
  - tìm tên dài nhất (`[Tên] [Tên] [Tên] [Tên] [Tên] …`).
- **Kỳ vọng:**
  - hiện số xong thấy đủ `0900 000 0xx`, và có một dòng mới ở Nhật ký quản trị;
  - Đầu khách thấy danh sách Liên hệ nhưng không mở được số chủ nhà;
  - bốn căn cuối không có chủ nhà;
  - tên dài bị cắt gọn trong lưới.

### 5. Cuộc gọi chủ nhà

- **Vai:**
  - Trưởng nhóm, để xem;
  - Đầu chủ do chủ kho mời, để ghi một cuộc.
- **Màn:** hồ sơ một hàng «Đang bán» của «[Tên] Đầu chủ thử» › Lịch sử.
- **Thử xem:** mở lịch sử cuộc gọi của bốn hàng ấy.
- **Thử ghi:**
  1. Đăng nhập Đầu chủ do chủ kho mời.
  2. Thêm một căn của mình.
  3. Gắn chủ nhà cho căn đó.
  4. Đưa căn sang «Đang bán».
  5. Bấm **Ghi cuộc gọi**, rồi chọn một kết quả.
- **Kỳ vọng:**
  - sáu cuộc gọi, đủ sáu kết quả: Hạ giá, Giữ giá, Đã cọc, Không nghe máy, Sàn mình bán, Chủ bán nơi khác;
  - ghi chú chỉ hiện với người được xem số chủ nhà;
  - chỉ Đầu chủ đang giữ hàng mới ghi được cuộc gọi.

### 6. Thuế phí và Về tay

- **Vai:**
  - Quản trị sàn, để đặt mức;
  - Trưởng nhóm, để xem kết quả.
- **Màn:**
  - Cài đặt › Thuế phí;
  - Bảng hàng, cột Về tay.
- **Thử:**
  - đổi Mức thuế phí của Phí môi giới rồi lưu;
  - mở lại Bảng hàng.
- **Kỳ vọng:**
  - cột Về tay tính lại theo mức mới; hàng «Bao phí» và hàng «Không bao phí» ra số khác nhau;
  - lần lưu có trong lịch sử mức thuế phí.

### 7. Căn cứ trả giá — so giá và giá đáy (14b)

Dữ liệu cho phần so giá đã có sẵn: hàng cùng dự án, cùng loại, cùng số phòng ngủ, ở nhiều trạng thái (Đã bán có Giá
chốt). Giá đáy lệnh không nạp, vì giá đáy là thứ Đầu chủ gõ lúc gọi chủ nhà.

- **Vai:** Đầu chủ do chủ kho mời, người giữ một hàng Đang bán ở Vinhomes Ocean Park 1. Chưa có thì nhận S1.01-1603, như ở
  phần Đăng nhập.
- **Màn:** hồ sơ hàng ấy › chế độ gọi như ở mục 5 › tab «So giá» (chỉ có ở căn bán).
- **Thử:**
  1. Mở tab «So giá», đọc dải ba số.
  2. Gõ «Giá đáy mới» rồi lưu cuộc gọi.
- **Kỳ vọng:**
  - dải ba số «Về tay căn này», «Giá đáy chủ nói», «Mức giữa cùng loại»;
  - khối «Cùng loại trong toà» có dải thấp, giữa, cao và vị trí của căn đang gọi;
  - giá đáy vừa gõ hiện ở «Giá đáy chủ nói» sau khi lưu.

### 8. Nạp tệp (Excel)

- **Vai:**
  - Đầu chủ, nạp vào phần của mình;
  - Trưởng nhóm, nạp cho một Đầu chủ do mình chọn.
- **Màn:** Cài đặt › Nạp tệp.
- **Thử:** nạp tệp mẫu của kho `tests/fixtures/nhap-excel/gon.xlsx` (dữ liệu giả của Ocean Park), rồi đi qua:
  1. ghép cột;
  2. xem trước;
  3. ghi;
  4. hoàn tác lần nạp, ngay ở bước Xong. Rời màn thì không còn nút này.
- **Kỳ vọng:**
  - xem trước báo bao nhiêu dòng ghi được và bao nhiêu dòng chờ;
  - ghi xong, hàng mới hiện ở Bảng hàng;
  - hoàn tác thì hàng ấy mất;
  - mã căn lạ đi vào Căn chờ khớp.

### 9. Link đã gửi và «Gửi cho khách»

Trang khách đã bị bỏ (quyết định 0078). Không còn trang công khai cho khách. Gửi cho khách giờ là chép chữ để dán sang
kênh của người gửi.

- **Vai:**
  - Trưởng nhóm, xem link cả sàn;
  - Đầu khách do chủ kho mời, xem phần của mình.
- **Màn:**
  - Đã gửi. Màn này không còn trên thanh bên, mở bằng địa chỉ `/sent`;
  - Bảng hàng › chọn vài hàng › Gửi cho khách › Chép tất cả.
- **Thử:**
  - lọc danh sách Đã gửi;
  - đọc tên người nhận dài;
  - chọn ba hàng «Đang bán», bấm «Gửi cho khách» rồi «Chép tất cả».
- **Kỳ vọng:**
  - Trưởng nhóm thấy 14 link của «[Tên] Đầu khách thử», có số lần mở và lần mở cuối;
  - Đầu khách mới mời thấy Đã gửi rỗng, tức trạng thái rỗng, cho tới khi tự gửi;
  - chữ chép ra không có số chủ nhà, không có ghi chú nội bộ.

### 10. Tuỳ chỉnh của sàn

- **Vai:** Quản trị sàn hoặc Trưởng nhóm.
- **Màn:** Cài đặt › Nhãn riêng, Trường riêng, Từ điển giá trị, Căn chờ khớp, Mẫu nhập.
- **Thử:**
  - đổi một nhãn riêng;
  - thêm một Trường riêng;
  - ở Căn chờ khớp, bấm khớp.
- **Kỳ vọng:**
  - ba nhãn riêng hiện thay tên cột ở Bảng hàng;
  - ba căn chờ (`A-101`, `A-102` và một mã dài bị cắt gọn) còn chờ, vì chúng không có trong danh mục;
  - Quản trị sàn không thấy Liên hệ: vai này quản sàn, không làm hàng. Muốn xem Liên hệ thì đăng nhập Trưởng nhóm.

### 11. Thành viên, Bảng quyền, Nhật ký quản trị

- **Vai:** Quản trị sàn.
- **Màn:**
  - Cài đặt › Thành viên;
  - Cài đặt › Bảng quyền;
  - Cài đặt › Nhật ký quản trị.
- **Thử:**
  - mời người, như ở phần Đăng nhập;
  - đổi vai của một người mẫu;
  - đọc Bảng quyền;
  - đọc Nhật ký quản trị.
- **Kỳ vọng:**
  - 11 thành viên mẫu, thêm chủ kho và người được mời;
  - mỗi lời mời và mỗi lần đổi vai thành một dòng ở Nhật ký quản trị;
  - Đầu khách mở Nhật ký quản trị thì bị chặn, tức trạng thái «không đủ quyền».

### 12. Hôm nay

- **Vai:** Đầu chủ do chủ kho mời.
- **Màn:** Hôm nay.
- **Thử:** mở Hôm nay ngay sau lần đăng nhập đầu, rồi mở lại sau khi nhận căn, hoặc sau bàn giao ở mục 13.
- **Kỳ vọng:**
  - lúc đầu rỗng, vì người ấy chưa giữ hàng nào. Đây là trạng thái rỗng;
  - khi đã giữ hàng, hàng Đang bán từ 10 ngày chưa gọi hiện ở khung «Gọi chỉnh giá»;
  - hàng Đang giao dịch từ 7 ngày và hàng Tạm ngừng từ 30 ngày hiện ở khung «Hỏi lại hàng chờ». Hàng mẫu vào bảng từ
    tháng 10 nên đã quá hạn sẵn.

### 13. Khoá người và bàn giao (18a)

Lệnh không cần thêm gì: người và hàng để thử đã có sẵn.

- **Vai:**
  - Quản trị sàn, để khoá và mở khoá;
  - Trưởng nhóm, để bàn giao và hoàn tác.
- **Màn:**
  - Cài đặt › Thành viên, để khoá và mở khoá;
  - Cài đặt › Bàn giao.
- **Thử:**
  1. Quản trị sàn khoá «[Tên] Đầu chủ thử».
  2. Trưởng nhóm bàn giao hàng và khách của người ấy sang Đầu chủ do chủ kho mời.
  3. Trưởng nhóm hoàn tác lần bàn giao.
  4. Quản trị sàn mở khoá «[Tên] Đầu chủ thử».
- **Kỳ vọng:**
  - người bị khoá không vào được sàn;
  - hàng chuyển sang người nhận;
  - Hôm nay của người nhận có hàng.
- **Lưu ý:** khi còn người mẫu bị khoá, `make du-lieu-thu` từ chối trước khi ghi, nêu tên người ấy. Làm bước 4 rồi
  chạy lại.

### 14. Sửa, gỡ, xoá dữ liệu (18b)

- **Vai:** Trưởng nhóm. Quản trị sàn không mở được Liên hệ và không xoá được căn.
- **Màn:**
  - hồ sơ một hàng › «…» › Xoá căn;
  - Liên hệ › «…» của một dòng › Xoá tên và số.
- **Thử:**
  - xoá một hàng «Ngừng hẳn». Căn đã bán, hay đã gửi cho khách trong một link, thì sản phẩm không cho xoá;
  - xoá tên và số của một liên hệ mẫu.
- **Kỳ vọng:**
  - hàng đã xoá không còn ở Bảng hàng;
  - liên hệ đã xoá không còn tên, không còn số;
  - chủ nhà của căn ấy hiện là đã gỡ.
- **Lưu ý:** việc này xoá thật trên sàn mẫu và không lấy lại được. Dòng đã xoá vẫn được tính là «đã có», nên chạy lại
  `make du-lieu-thu` không dựng lại nó. Muốn giữ nguyên người mẫu thì xoá một liên hệ vừa tự thêm.

### 15. Trạng thái rỗng, đang tải, lỗi

- **Vai:**
  - Đầu chủ hoặc Đầu khách do chủ kho mời, cho trạng thái rỗng;
  - Đầu khách, cho trạng thái không đủ quyền;
  - vai nào cũng được, cho đang tải và lỗi.
- **Màn:** Hôm nay, Đã gửi, Bảng hàng, Nhật ký quản trị, Bảng quyền.
- **Thử:**
  - rỗng: mở Hôm nay hoặc Đã gửi của người mới mời;
  - không có kết quả: ở Bảng hàng, lọc theo một giá trị không có;
  - không đủ quyền: Đầu khách mở Nhật ký quản trị hoặc Bảng quyền;
  - đang tải và lỗi: dữ liệu không tạo ra được hai trạng thái này. Mở DevTools của trình duyệt › Network, chọn «Slow 4G»
    rồi tải lại, sau đó chọn «Offline» rồi tải lại vùng dữ liệu.
- **Kỳ vọng:**
  - rỗng và không có kết quả: màn nói không có gì, không trắng trơn;
  - không đủ quyền: màn nói người này không được xem, không lộ dữ liệu;
  - Slow 4G: thấy đang tải; Offline: thấy lỗi kèm nút thử lại.

## Khi đỏ

| Dòng đỏ                                           | Nghĩa là                                       | Làm gì                                                  |
| ------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------- |
| `có 2 sàn tên [MAU] Sàn trải nghiệm`              | Có người đã tạo trùng tên                      | Chủ kho chọn sàn giữ lại; máy không xoá                 |
| `DU_LIEU_THU_EMAIL không phải một địa chỉ e-mail` | Gõ nhầm                                        | Gõ lại                                                  |
| `cửa từ chối vai nối …`                           | `DATABASE_URL` không phải vai `quy_hang_login` | Dùng chuỗi của vai đăng nhập, không dùng chuỗi chủ bảng |
| `không thêm được nhãn …` / `căn chờ …`            | Luật tuỳ chỉnh của sàn từ chối                 | Mở issue, dán nguyên dòng đỏ                            |
