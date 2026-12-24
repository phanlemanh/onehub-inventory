# Thiết kế — danh mục dự án từ VNRE và nối dự án sàn tự tạo (DT-11)

Theo quyết định 0091: nạp dự án của VNRE vào danh mục dùng chung; người dùng gõ thì chỉ đọc danh mục của mình, không gọi VNRE.

## Hôm nay

- Ô Dự án tìm trong danh mục trước, rồi dự án sàn tự tạo. Danh mục chỉ có dự án trong ba tệp `db/danh-muc/`.
- Căn mang dự án danh mục hoặc dự án sàn tự tạo, không mang cả hai. Muốn chuyển sang danh mục thì phải tích từng căn rồi gán.
- Bảng dự án sàn tự tạo đã có cột nối sang danh mục, nhưng chưa ai có quyền ghi cột ấy.

## VNRE cho gì

Nguồn: `https://vnre.io/openapi.json` 0.2.0 và `https://vnre.io/docs`, đọc ngày 22/12/2026; số đếm do phiên sắp mốc thử cùng ngày.

| Điều | Biết được |
| --- | --- |
| Danh sách | `GET /v1/projects`, tối đa 100 dự án mỗi trang; 706 dự án, 8 lượt gọi, 1–2 giây mỗi trang |
| Mã dự án | số nguyên; tài liệu không nói mã có giữ nguyên mãi không |
| `city` | là tên phường, có ở 559 trên 706 dự án |
| Tên trùng | hai tên |
| Chủ đầu tư | có ở 58 dự án |
| Dự án bị gộp, đổi, bỏ | không có trường hay cửa nào báo |
| Tổng số dự án | lược đồ của danh sách không ghi, nên phải đọc tới trang thiếu dòng |
| Hỏng | 401 khoá sai, 403 thiếu lớp, 429 hết lượt trong ngày, 500, 503 |
| Khoá theo lớp | lớp thuộc thoả thuận của tổ chức; tài liệu không nói cách xin khoá chỉ có lớp danh mục |
| Điều khoản | dùng «trong sản phẩm hay quy trình nội bộ của tổ chức bạn», cấm phát hành lại thành bộ dữ liệu; không nói gì về lưu lại, hiện cho khách, hay xoá khi hết thoả thuận |

## Cách làm

### 1. Lệnh nạp

- Lệnh mới `make nap-du-an-vnre`, và một bước ngay sau bước nạp danh mục mỗi lần đưa bản lên. Máy chủ web không giữ khoá VNRE.
- Đọc hết mọi trang và kiểm từng dòng trước khi ghi. Ghi trong một giao dịch bằng quyền chủ bảng, như lệnh nạp danh mục hôm nay.
- Bảng mới `catalog_project_sources` giữ: khoá dự án của mình, nguồn, mã của VNRE, tên, phường, chủ đầu tư, số toà, lần đầu thấy, lần
  cuối thấy, lúc vắng khỏi danh sách. Không lưu giá, tồn kho hay tình trạng bán.
- Khoá dự án mới là `vnre-<mã>`, không lấy từ tên, nên VNRE đổi tên không làm đứt căn nào.
- Tên trùng đúng một dự án đang có từ tệp của mình, và VNRE cũng chỉ có một dự án tên ấy: gắn mã VNRE vào dự án đang có, giữ tên của
  mình. Mọi trường hợp khác tạo dự án mới. So tên bằng đúng luật bỏ dấu của ô Dự án.
- Tệp của kho tới sau mà trùng tên một dự án VNRE: lệnh nạp tệp bỏ qua tệp ấy, nói tên và khoá `vnre-<mã>` phải dùng trong tệp. Chạy tay
  thì báo đỏ; lúc đưa bản lên thì bản vẫn lên. VNRE đổi tên thành trùng thì để hai dự án, phân biệt ở ô chọn.
- Nạp xong, lệnh liệt các dự án từ tệp của kho chưa gắn được mã VNRE, để thấy ngay hai dự án khác chữ mà cùng một nơi.
- Lần đọc thiếu trang, dòng sai khuôn, danh sách trống, hay vắng quá 10% số dự án VNRE đang có: không ghi gì, giữ bản cũ và nói lý do. Ca vắng nhiều có cờ `--nhan-giam` để người vận hành xem rồi nhận bằng tay.
- Lúc đưa bản lên, nạp hỏng không chặn bản lên. Chạy tay thì lệnh báo đỏ. Chưa có khoá thì bước này bỏ qua và nói một dòng.
- Khoá chỉ gửi tới địa chỉ https của VNRE, hoặc máy chủ giả trên chính máy đang chạy bài kiểm. Khoá không hiện ở dòng in nào. Khoá mở
  hơn lớp danh mục thì lệnh nói một dòng cảnh báo; không chặn, vì VNRE có thể không cấp được khoá hẹp hơn.

### 2. Dự án vắng khỏi danh sách VNRE

Không xoá. Sàn chưa dùng dự án ấy thì không thấy nó trong ô chọn nữa. Sàn đang có căn ở đó, hoặc đã nối tên của mình vào đó, vẫn chọn
được, để căn thứ 51 không phải nằm ở một dự án khác. Căn đang có giữ nguyên. Dự án có lại trong danh sách thì hiện lại cho mọi sàn.
Dự án có trong tệp của kho thì không bao giờ ẩn: tệp của kho là nguồn của chính mình, VNRE không tắt được nó.

### 3. Ô Dự án

Cùng một ô ở Thêm căn, hồ sơ và hộp «Gán dự án». Dòng dự án VNRE thêm phường. Hai dự án cùng tên mà phường chưa phân biệt được thì
thêm chủ đầu tư, rồi số toà, rồi mã VNRE. Số toà bằng 0 coi như trống. Đây là chữ của màn nội bộ, không ra trang khách.

### 4. Nối một dự án sàn tự tạo

- Phần «Dự án chờ khớp» ở Cài đặt: mỗi dự án sàn tự tạo một dòng, có số căn và dự án danh mục đã nối. Có dự án danh mục trùng tên thì
  dòng nói «Có trong danh mục». Máy không tự nối (AC-7 của `du-an-cho-khop`).
- Bấm «Nối danh mục» mở hộp có ô Dự án chỉ gồm dự án danh mục, và số căn sẽ chuyển. Lưu thì trong một giao dịch: dự án của sàn trỏ sang
  dự án danh mục; mọi căn đang dùng của nó mang dự án danh mục và nhớ mình đến từ đâu; rồi chạy phép khớp của «Gán dự án», trừ căn mà
  căn danh mục của nó đang có lần chào mở khác: căn ấy chuyển dự án, còn chờ khớp và được đếm riêng. «Gán dự án» hôm nay cũng thiếu chỗ
  chặn này; hai lối dùng chung phép khớp nên cùng được chặn.
- Tên của sàn ở lại làm tên gọi riêng: gõ tên ấy ra dự án danh mục, gửi tên ấy vào cửa thêm căn thì căn vào dự án danh mục và cũng nhớ
  mình đến qua tên ấy. Dòng gợi ý tìm ra nhờ tên cũ ghi cả tên ấy và gửi mã dự án của sàn, không gửi khoá danh mục; máy chủ đổi sang dự án
  danh mục và ghi dấu. Gửi thẳng khoá danh mục là người tự chọn dự án ấy, không có dấu. NT-D đọc dự án từ tệp thì gọi đúng luật này.
- Tên gọi riêng thắng khi trùng tên với một dự án danh mục khác, vì người của sàn đã nói rõ. Ô chọn vẫn liệt cả hai.

### 5. Gỡ nối

- «Gỡ nối» đưa mọi căn đến qua chỗ nối ấy về dự án của sàn, kể cả căn thêm sau bằng tên gọi riêng và căn vừa khớp nhờ chỗ nối.
- Ở nguyên: căn người dùng đã tự đổi dự án sau khi nối, và căn có lần chào đã chuyển hẳn sang căn danh mục. Dòng kết quả nói cả hai số.
- Lần chào vào thẳng căn có sẵn của danh mục không có căn chờ nào để ghi dấu, nên ở nguyên; hộp hỏi lại nói trước điều ấy.
- Dự án vừa gỡ mang dấu «đã gỡ»: nó hiện trong ô Dự án và thắng khi trùng tên với danh mục, tới khi được nối lại. Thiếu dấu này thì luật
  «trùng tên thì chỉ đưa ra dự án danh mục» của DT-5 sẽ đẩy căn mới về đúng dự án vừa gỡ.
- Luật «căn khớp một lần, không trỏ lại» của mô hình được mở đúng một ngoại lệ là việc gỡ nối này.

### 6. Vùng làm việc đã nhớ và lần nhập đang dở

NT-D nhớ dự án ở hai chỗ: bảng vùng làm việc, để đoán cho lần nạp sau, và bản ghim của lần nhập, để mọi lượt ghi đọc cùng một bối cảnh.

- Vùng làm việc giữ mã dự án của sàn, không ghi đè khi nối hay gỡ. Lúc đọc, máy đi qua chỗ nối để ra dự án danh mục. Vùng nhớ bằng tên cũ
  trong lúc đang nối cũng ghi mã dự án của sàn. Nhờ vậy gỡ nối không phải sửa gì ở bảng này.
- Không ghi đè vì hai lẽ: Quản trị sàn nối được nhưng không có quyền sửa bảng ấy; và bảng chỉ cho một dòng mỗi cặp dự án và phân khu, nên
  đổi khoá sẽ đụng dòng đã có của dự án danh mục. Hai dòng cùng ra một nơi thì gợi ý gộp làm một, lấy lần dùng gần nhất.
- Bản ghim của lần nhập nhớ cả mã dự án của sàn. Mỗi lượt ghi hỏi chỗ nối lúc ấy, trong cùng giao dịch và có khoá dòng với việc nối hay gỡ.
  Vì vậy không căn nào rơi vào một dự án của sàn đang nối, nơi không còn nút để chuyển nó đi.

### 7. Dọn phần DT-5 để lại

- `listings` thôi đọc thẳng hai bảng tên dự án, đi qua cửa của `catalog` và `company-config`.
- Cài đặt thôi tải trọn danh sách dự án danh mục mà không phần nào dùng.
- Phép tìm vẫn đọc tên rồi lọc trong ứng dụng. Với 1.000 dự án phép đo giữ thời gian trả lời; nhiều nghìn dự án thì mới chuyển việc lọc
  xuống cơ sở dữ liệu.

## Đặc tả UX

<!-- <<<UX-SPEC-TEMPLATE -->
### 1. Luồng

- Suôn sẻ: Cài đặt → Dự án chờ khớp → «Nối danh mục» ở một dòng → chọn dự án danh mục → lưu → dòng kết quả nói bao nhiêu căn đã chuyển.
- Biên: chưa có dự án nào sàn tự tạo thì phần này trống và nói vì sao; người không có quyền nối thì đọc được, không có nút.
- Lỗi & quay lại: lưu hỏng thì hộp còn nguyên lựa chọn; nối nhầm thì «Gỡ nối» ngay ở dòng ấy.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Settings (company-layer) | Nối mỗi dự án sàn tự tạo với danh mục một lần, và gỡ khi nhầm | Cài đặt, cột trái / Bảng hàng |
| Inventory (inventory) | Chọn được dự án VNRE cho một căn, ở bản nháp và hồ sơ | Bảng hàng / hồ sơ căn |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-company-layer-loading | company-layer | khung lưới chờ tải như các phần khác | chờ |
| ST-company-layer-empty | company-layer | «Sàn chưa tự tạo dự án nào.» | không cần làm gì |
| ST-company-layer-error | company-layer | câu lỗi của lưới, có «Thử lại» | thử lại |
| ST-company-layer-no-results | company-layer | câu không có dòng khớp bộ lọc | bỏ lọc |
| ST-company-layer-dang-sua-o | company-layer | không đổi: phần này không sửa trên ô | — |
| ST-company-layer-sua-o-loi | company-layer | không đổi: phần này không sửa trên ô | — |
| ST-company-layer-chon-nhieu | company-layer | không đổi: phần này không tích nhiều dòng | — |
| ST-company-layer-vua-khop | company-layer | «Đã nối. 12 căn chuyển sang [MAU] Sông Xanh.»; gỡ thì «Đã gỡ. 12 căn về dự án của sàn, 1 căn ở nguyên.» | xem Bảng hàng, hoặc gỡ |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Hộp nối không chọn sẵn dự án nào, kể cả khi có đúng một dự án trùng tên; dự án trùng tên đứng đầu danh sách ngay khi mở hộp.
- «Gỡ nối» hỏi lại một lần, nói số căn sẽ về.
- Dùng trọn bằng bàn phím; ở 360 px phần mới vừa khổ, cùng kiểu với các phần khác của Cài đặt.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| Lưới của Cài đặt (`layer-screen.tsx`) | dùng | thêm một phần, cùng khuôn với «Căn chờ khớp» |
| Hộp `LayerForm` | dùng | cùng hộp với «Gán dự án» |
| Ô Dự án (`project-field.tsx`) | mở rộng | thêm phường ở dòng, và chế độ chỉ liệt dự án danh mục |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: phần Cài đặt đang dùng nhóm khuôn `luoi`; màn này là một danh sách dự án, mỗi dòng một việc, nên không cần khuôn mới.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ, Trưởng nhóm, Quản trị sàn |
| Việc chính | Nối dự án sàn tự tạo với danh mục một lần để mọi căn chuyển theo |
| Tần suất | hiếm |
| Số bản ghi | vài chục |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

## Mô hình nghiệp vụ và cơ sở dữ liệu

| Chỗ | Đổi gì |
| --- | --- |
| Migration 069 | bảng `catalog_project_sources` (dùng chung, vai API chỉ đọc); quyền sửa đúng các cột nối và dấu «đã gỡ» của `company_pending_subdivisions`; cột «đến qua dự án nào» của `company_pending_units`, khoá ngoại theo cặp với sàn |
| `Subdivision` | thêm mã nguồn, phường, chủ đầu tư, số toà, lúc vắng khỏi nguồn |
| `PendingSubdivision` | luật «một tên một mục» nói thêm tên gọi riêng và gỡ nối |
| `CompanyWorkArea`, `ImportRun` (của NT-D) | nói rõ vùng và bản ghim giữ mã dự án của sàn, đọc qua chỗ nối; không thêm cột |
| `PendingUnit` | thêm liên kết «đến qua dự án nào»; ngoại lệ gỡ nối của luật khớp một lần |
| Thao tác mới | nối và gỡ nối, cho Đầu chủ, Trưởng nhóm, Quản trị sàn, cùng quyền với «Gán dự án» hôm nay |
| Nhãn mới | «Nối danh mục», «Gỡ nối» |
| Quyết định 0089 | nguồn VNRE, luật vắng khỏi danh sách, tên gọi riêng |
