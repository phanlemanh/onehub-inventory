# Issue #327: Đề xuất: luồng «Thêm căn» theo vị trí, dự án chờ khớp, bộ trường theo loại hình, đất và địa chỉ của thấp tầng

Chép nguyên văn từ <https://github.com/phanlemanh/onehub-inventory/issues/327>, tạo lúc 2026-12-15T11:19:43Z (giờ UTC), chép ngày 17/12/2026.

---

Chủ kho nêu ngày 15/12 khi dùng thử «Thêm căn» trên bản chạy thử. Issue này gom bốn phần đã bàn trong một phiên.

## Vấn đề chủ kho nêu

1. «Mã căn» và «Căn» gây nhầm: người dùng hiểu «mã căn» là thứ máy tự cấp, còn «Căn» mới là thứ mình nhập.
2. Loại hình (căn hộ, nhà đất…) chưa tách: mọi loại dùng chung một bộ trường, trong khi các hệ thống listing thường tách.
3. Không nhập được dự án, cũng không sửa được dự án.
4. Thấp tầng là nhà liền thổ, gắn với đường, hình dạng và diện tích đất, nhưng mô hình chưa có những thứ này.
5. Địa chỉ nhập được hoặc suy được, nhưng với thấp tầng thì số nhà cũng là một cách định danh căn.

## Gốc chung

«Thêm căn» coi căn là một chuỗi mã gõ tự do, không phải một vị trí trong cây Dự án → Phân khu → Toà / Dãy → Căn, kèm một loại hình. Không có vị trí thì không biết dự án; không có loại hình thì không biết căn cần trường nào.

Hiện trạng đã kiểm:
- «Mã căn» là chuỗi người gõ; «Căn» là kết quả khớp, với danh mục hoặc thành «Căn chờ khớp» (`ontology/entities/PendingUnit.yaml`). Định danh thật của căn được giấu.
- Dự án chỉ đi theo căn của danh mục (`ontology/entities/Unit.yaml`). Căn chờ khớp chỉ giữ chữ toà và số căn, không có chỗ giữ dự án, nên căn tạo tay luôn có «Dự án —». Căn đã khớp mà không sửa được dự án là cố ý, nhưng màn không nói lý do.
- Mô hình có loại hình và bốn khái niệm thấp tầng của NT-F: số tầng, hoàn thiện, vị trí lô, kiểu nhà. Màn tạo, hồ sơ và Bảng hàng vẫn dùng chung một bộ trường. Mọi căn chỉ có một ô «Diện tích».
- Mô hình không có địa chỉ ở đâu cả.

## Quét trường hợp

Bốn chiều: A. danh mục biết căn tới đâu (có đủ căn / có dự án và toà-dãy / có dự án, chưa có toà-dãy / chưa có dự án) · B. loại hình (căn hộ / thấp tầng trong dự án / đất nền / nhà phố lẻ ngoài dự án) · C. cách chỉ ra căn (gõ đúng mã / gõ sai / gõ mơ hồ / đi theo cây / dán nhiều dòng) · D. lịch sử căn trong sàn (chưa từng / tin mở của mình / tin mở của người khác / từng rút / từng bán).

- **Làm trước:** căn hộ có đủ trong danh mục; căn hộ có dự án và toà, chưa có căn; thấp tầng có dự án và dãy, chưa có căn (sàn thật đầu tiên có khoảng 1.500 căn thấp tầng, quyết định 0076).
- **Sau:** thấp tầng có đủ trong danh mục (chờ NT-G); có dự án mà chưa có toà-dãy; đất nền trong dự án.
- **Không làm ở MVP:** nhà phố lẻ ngoài dự án (cần danh mục bắt đầu từ địa chỉ); đất nền ngoài dự án.

## Đề xuất

### 1. Luồng Thêm căn theo vị trí, có lối tắt bằng mã
- Một ô tìm duy nhất tên «Căn», gõ được mã, tên dự án, tên toà hay địa chỉ. Gợi ý chia nhóm: «Căn trong danh mục» (mỗi dòng đủ Dự án · Toà · Căn và loại hình; gõ mơ hồ thì liệt kê để chọn), «Có phải căn này?», «Chọn theo dự án…» (cây), «Tạo căn chưa có trong danh mục».
- Chọn xong hiện một dòng vị trí «Dự án › Toà / Dãy › Căn» kèm nhãn «Trong danh mục» hoặc «Chờ khớp». Bỏ chữ «Mã căn» khỏi màn. Vị trí của căn đã khớp thì khoá, kèm «Gắn sang căn khác» và «Báo sai thông tin».
- Tạo căn tay theo thứ tự: Dự án (bắt buộc) → Toà / Dãy (chọn hoặc gõ) → Số căn.
- Căn đang có tin của người khác: nói rõ ai giữ, kèm «Hỏi đầu chủ».
- Dán nhiều dòng: dòng nào chưa ra căn thì hỏi một lần cho cả mẻ «thuộc dự án nào, loại hình gì», giống câu «Tệp này nói về đâu?» của NT-D.

### 2. Dự án: chọn trong danh mục, chưa có thì thành «dự án chờ khớp» của sàn
- Ô Dự án là ô tìm, gõ sai vẫn ra. Không thấy thì cho dùng chữ vừa gõ, sau khi hỏi «Có phải dự án này?» với các dự án gần giống.
- Chữ đã nhận thành một dự án chờ khớp của sàn: người sau chọn lại chứ không gõ lại, nên một dự án chỉ có một cách viết.
- Khi danh mục có dự án ấy, khớp một lần thì mọi căn gắn với nó chuyển theo. Chữ của sàn được giữ làm tên gọi riêng (như `CompanyCatalogAlias` đang làm cho toà và căn), để lần nạp tệp sau tự nhận ra.
- Mỗi dự án chờ khớp cũng là tín hiệu danh mục đang thiếu dự án đó.

### 3. Bộ trường theo loại hình
Giữ một mô hình chung như RESO (`PropertyType` / `PropertySubType`). Mỗi loại hình có một bộ trường khai một lần trong mô hình, dùng chung cho màn tạo, hồ sơ căn và cột Bảng hàng (nối với hàng 3i). Loại hình do máy điền khi dự án hay dãy đã biết.

### 4. Đất của thấp tầng và đất nền

| Nhóm | Trường | Đối chiếu RESO |
|---|---|---|
| Diện tích | Diện tích đất | `LotSizeArea` |
| | Diện tích xây dựng / tổng sàn | `BuildingAreaTotal`; ô «Diện tích» hiện có giữ nghĩa diện tích ở |
| Kích thước lô | Mặt tiền (m) · Chiều sâu (m) | của ta; khi xuất ghép thành `LotSizeDimensions`. Không dùng `FrontageLength` (trong RESO là chữ mô tả) |
| Hình dạng lô | Vuông vức · Nở hậu · Tóp hậu · Méo / khác | của ta |
| Đường | Loại đường: mặt phố · nội khu · ngõ ô tô · ngõ xe máy | của ta. Không dùng `RoadFrontageType` (giá trị là kiểu đường Mỹ) |
| | Độ rộng đường / lộ giới (m) | của ta |
| | Số mặt thoáng (1 / 2 / 3) | của ta, đi cùng «vị trí lô = góc» |

- Đất nằm ở căn của danh mục; tin rao giữ giá trị riêng kèm nguồn, theo luật «tin rao giữ giá trị riêng, danh mục chỉ làm giàu».
- Đường đi theo dãy: dãy giữ «đường trước dãy», căn chỉ ghi khi khác dãy, căn góc ghi thêm đường thứ hai.

### 5. Địa chỉ là một tên gọi của căn, không phải khoá
- Căn thấp tầng có ba cách gọi: mã lô theo dự án (đã có), địa chỉ (có thể đổi: đánh lại số nhà, đổi tên đường, sáp nhập hành chính), số thửa và tờ bản đồ (ổn định nhất về pháp lý, để sau).
- Máy giữ một định danh ẩn bất biến như hiện nay; mã lô, địa chỉ và số thửa là các tên gọi, tìm bằng cách nào cũng ra đúng căn.
- Địa chỉ phần lớn do máy suy: tỉnh/thành và phường/xã từ dự án, tên đường từ dãy, chỉ số nhà là của từng căn. Căn góc có thể có hai địa chỉ.
- Địa giới hai cấp từ 01/07/2025 (tỉnh → phường/xã, bỏ quận/huyện); tệp và giấy tờ cũ vẫn có quận/huyện, nên nạp tệp phải hiểu cả hai dạng.
- Trang khách mặc định chỉ hiện đường và phường; số nhà chỉ trong sàn, theo luật dữ liệu nội bộ không ra trang khách.

## Thứ tự và liên quan
- Hàng NT-G (thấp tầng trong danh mục) chưa mở: đưa khái niệm đất, đường và địa chỉ vào mô hình **trước** khi NT-G chốt phạm vi, để lần nạp danh mục thấp tầng điền luôn, không phải nạp lại.
- Dùng chung khái niệm «dự án và loại hàng» với NT-D; nối với hàng 3i (Loại hình, Tầng, Hướng thành cột) và hàng 12 (Thêm căn).
- Đổi mô hình dữ liệu (dự án chờ khớp, bộ trường theo loại hình, các khái niệm đất, đường, địa chỉ) và cần bản cập nhật cấu trúc mới: người duyệt trước khi gộp.
- Liên quan: #325, #326.

## Chờ chủ kho chốt khi cắt thành hàng
- Bố cục màn Thêm căn: trình bằng ảnh từng lối trên màn thật ở Cổng Phạm vi.
- Tên hiển thị của các khái niệm mới.
- Bộ trường của từng loại hình.
- Trang khách hiện địa chỉ tới mức nào.
- [GIẢ ĐỊNH] Các dự án của sàn khách đầu tiên đều đã có trong danh mục.

Đối chiếu: [RESO DD 2.1 — PropertyType](https://dd.reso.org/DD2.1/Property/PropertyType/) · [RESO DD 2.1 — Property](https://dd.reso.org/DD2.1/Property/) · [RESO DD 2.0 — FrontageType](https://dd.reso.org/DD2.0/Property/FrontageType/)

🤖 Generated with [Claude Code](https://claude.com/claude-code)
