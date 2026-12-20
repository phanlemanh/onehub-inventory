# Thiết kế — BH-5: kéo giãn cột, dựng ở khung chung, bật cho Bảng hàng

Hàng BH-5 của `docs/plan/lo-trinh.json`, đợt `bo-cuc-bang-hang`, mốc «Ra mắt» 21/12. Mã phạm vi `KG1`, `KG2` của
`docs/plan/pham-vi-bo-cuc-bang-hang.md`.

## Lời chủ kho (nguồn: `docs/tri-thuc/raw/2026-12-17-bo-cuc-bang-hang/loi-chu-kho.md`)

- 16/12 17:24: «với data grid thường cho người dùng kéo giãn các cột?» — câu hỏi ấy sinh ra phần kéo cột của bản thử
  `2d58bedf` (nhánh `claude/ban-thu-bo-cuc-bang-hang`).
- Chủ kho **chưa nói tới** ba chi tiết của bản thử: nhớ theo máy, cột đứng yên dừng ở 35 %, bấm đúp trả bề rộng
  (`dau-bai.md` mục 1b). Hồ sơ này không ghi chúng là «đã chốt»: nhớ bề rộng là Hỏi-1, chữ và chỗ trả bề rộng là Hỏi-2,
  mức 35 % là lựa chọn của máy ghi ở sổ quyết định.
- 19/12, gõ ở phiên giám sát, trả lời câu kéo cột áp cho một bảng hay mọi bảng: «Mọi bảng, cùng BH-7» (giám sát chuyển,
  G-1912-76). BH-5 dựng phần kéo ở khung bảng dùng chung và bật cho Bảng hàng; BH-7 bật cho bảy bảng còn lại.

## Hôm nay (main `c4ebf743`, đã có BH-4)

Mỗi cột rộng theo luật «Bề rộng cột» của `design/behaviors.md`: nhãn, kiểu và chuỗi dài nhất vùng đang giữ. Người dùng
không đổi được. Tên dự án dài bị cắt «…»; muốn đọc trọn thì rê chuột.

## Sẽ làm

1. **Kéo bằng chuột** (KG1). Mép phải của mỗi đầu cột là chỗ kéo: rê vào thì hiện vạch màu chính và con trỏ kéo. Kéo thì
   một vạch dọc bảng đi theo; **thả ra cột mới đổi**, như trên Sheet. Bấm mà không kéo thì không có gì đổi, không sắp xếp,
   không mở menu đầu cột.
2. **Kéo bằng bàn phím.** Mép cột là một chỗ dừng Tab ngay sau ô lọc của cột ấy, tên đọc được «Đổi bề rộng cột <tên>» và
   bề rộng hiện tại. Mũi tên trái phải đổi 16 px mỗi lần, Home về hẹp nhất, End tới rộng nhất, Enter trả cột ấy về mặc
   định. Cùng cách với mép của cột trái (IA-3, chủ kho đã duyệt).
3. **Trả về mặc định** (KG2). Bấm đúp mép cột trả một cột. Menu «Hiển thị» có dòng «Trả bề rộng cột về mặc định», chỉ hiện
   khi đang có cột đã kéo; bấm là trả mọi cột và dòng ấy rời menu.
4. **Nhớ bề rộng** (Hỏi-1, khuyến nghị: nhớ trên máy). Bề rộng giữ trong trình duyệt của máy, dùng chung cho mọi nơi, trạng
   thái và góc nhìn của Bảng hàng; tải lại hay mở thẻ mới vẫn còn. Chỉ giữ tên trường, số điểm ảnh, bề ngang bảng và một
   số đại diện cho các cột đang hiện (chủ kho đồng ý 20/12), không có dữ liệu
   của sàn. Kéo cột không làm góc nhìn đang mở báo «đã đổi».
5. **Giới hạn.** Hẹp nhất bằng mức hôm nay của cột (còn gõ được ô lọc, đọc được nút sắp xếp). Rộng nhất 640 px. Hai cột đứng
   yên (Căn, Toà) mỗi cột dừng ở 35 % bề ngang bảng, và mọi phần đứng yên cộng lại ở 80 %, để mép của nó luôn còn trên màn
   và cột khác còn chỗ; bảng hẹp lại (hồ sơ mở cạnh, thu cửa sổ) thì mức ấy tính lại, số đã nhớ giữ nguyên và trở lại khi bảng rộng ra.
6. **Chưa kéo thì không đổi gì:** mọi bề rộng như main, cột Về tay vẫn trong khung nhìn đầu ở 1440.
7. **Khung chung, bảng nào khai mới có** (AC-10). `DataRegion` nhận `resizeName`, tên của bảng: khai thì bảng có mép kéo, dòng
   trả bề rộng và chỗ nhớ riêng `onehub:column-widths:<tên>`; không khai thì không có gì. Một khai báo làm cả hai việc nên
   không bảng nào bật được mà quên chỗ nhớ. Không suy từ dòng công cụ hay `arrangement` như bản thử: BH-7 sắp đưa «Hiển
   thị» vào mọi bảng, suy như vậy thì bảng tự kéo được khi chưa ai đo. Không có nhánh riêng cho Bảng hàng trong phần kéo;
   `inventory-grid.tsx` chỉ khai `resizeName="inventory"`.
8. **Bảng có cột «…».** Hôm nay phần đứng yên quá 70 % bề ngang thì cột thứ hai thôi đứng yên. Phép xét ấy giữ theo bề rộng
   tự tính, không theo bề rộng đã kéo, để kéo cột không làm cột thứ hai đột ngột rời chỗ. Bảng hàng không có cột «…»; đo ở
   một bảng thử có cột ấy, vì năm bảng Cài đặt và Liên hệ của BH-7 có.

Phần dư: khi mọi cột cộng lại hẹp hơn bảng (đã ẩn nhiều cột), các cột bên trái mép vừa kéo giữ nguyên nên mép đứng đúng
chỗ vạch; phần dư vào các cột chưa kéo ở bên phải, không có thì để trống sau cột cuối.

## Sẽ không làm

- Kéo để đổi chỗ cột; kéo cột số dòng và cột «…».
- Lưu bề rộng vào góc nhìn (trừ khi chủ kho chọn lối B của Hỏi-1) hay đồng bộ giữa hai máy.
- Bật kéo cột ở bảy bảng khác: BH-7 bật (danh sách ở «Màn cùng khối» của `contract.md`).
- Điện thoại: dưới 768 px Bảng hàng là danh sách thẻ, không có cột.
- Tự giãn cột vừa nội dung khi bấm đúp (kiểu Excel). Bấm đúp ở đây **khác Excel**: nó trả cột về bề rộng tự tính, mà bề
  rộng ấy có trần nên tên dự án dài vẫn cắt «…». Muốn đọc trọn thì kéo rộng ra. Lối Excel là lối B của Hỏi-2.

## Đặc tả UX

<!-- UX-SPEC:START -->

### Thẻ việc

Đầu chủ giãn cột đang bị cắt chữ hay thu cột ít dùng để đọc bảng theo ý mình, và trả về như cũ khi cần.

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | Đầu chủ xem, lọc và sửa danh sách hàng thay cho bảng tính |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | hàng trăm trở lên |
| Thiết bị | máy tính |

### Khuôn IA đã chọn + căn cứ

Khuôn `luoi` (`design/patterns/luoi.md`): màn danh sách nhiều dòng xem, lọc, sửa như bảng tính. Kéo mép đầu cột là thói
quen của Sheet và Excel; «trả mọi cột» nằm cùng chỗ với ẩn hiện cột trong «Hiển thị».

### Kiểm kê màn

| Màn | Đường | Phần đổi |
| --- | --- | --- |
| Bảng hàng | `/inventory` | mép đầu cột, menu «Hiển thị» |

### Bảng trạng thái

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Đầu chủ xem, lọc và sửa hàng như bảng tính | từ thanh biểu tượng, cột trái, đường dẫn / tới hồ sơ căn |

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | khung lưới đang tải như hôm nay, chưa có mép kéo | chờ |
| ST-inventory-empty | inventory | sàn chưa có căn: khối trống như hôm nay, không có lưới nên không có mép kéo | nạp tệp theo liên kết trong câu |
| ST-inventory-error | inventory | khối lỗi như hôm nay | bấm «Thử lại» |
| ST-inventory-no-results | inventory | đầu cột giữ bề rộng đã kéo; khối «không khớp» với «Xoá lọc» | xoá lọc |
| ST-inventory-chua-keo | inventory | mọi cột ở bề rộng tự tính; «Hiển thị» không có dòng trả bề rộng | rê mép cột |
| ST-inventory-dang-keo | inventory | vạch dọc theo con trỏ, dừng ở mức hẹp nhất hay rộng nhất; cột chưa đổi | thả |
| ST-inventory-da-keo | inventory | cột ở bề rộng đã kéo; «Hiển thị» có «Trả bề rộng cột về mặc định» | kéo tiếp, bấm đúp mép, hay trả mọi cột |
| ST-inventory-dien-thoai | inventory | danh sách thẻ như hôm nay, không có mép kéo | — |
<!-- UX-STATE-TABLE>>> -->

### Bàn phím và trợ năng

Mép cột là `separator` đứng dọc có tên, giá trị hiện tại, nhỏ nhất, lớn nhất (điểm ảnh); viền tiêu điểm nhìn thấy được.
Thân bảng vẫn là một điểm dừng Tab. Giá phải trả: mỗi cột đang hiện thêm một chỗ
dừng Tab trên đường từ thanh công cụ xuống bảng (14 cột: từ 28 lên 42 ở hàng đầu cột). Máy chạm: vùng bắt của mép rộng gấp đôi (20 px), kéo mép không cuộn bảng.

<!-- UX-SPEC:END -->

## Vì sao không dùng chế độ kéo cột có sẵn của ReUI

ReUI ghi mỗi bề rộng vào một biến CSS mang tên cột; mã cột của kho có dấu chấm (`Listing.unitNumber`) nên biến hỏng, và mọi
cột thành rộng bằng nhau mà không báo lỗi. Dùng trạng thái bề rộng của TanStack Table, mép kéo viết riêng như bản thử.

## Hồ sơ đã ký bị đổi lời (mục 3c của đầu bài, soát lại cho hàng này)

| Hồ sơ | Tiêu chí | Đổi gì |
| --- | --- | --- |
| `luoi-va-o-theo-kieu` | AC-3 và mục ngoài phạm vi | công thức bề rộng thành bề rộng **mặc định**; «không kéo cột» nay chỉ còn đúng với các bảng khác Bảng hàng |
| `bang-hang-ban-doc` | AC-11 | bề rộng theo dữ liệu là bề rộng mặc định, đúng khi chưa kéo |
| `thue-phi` | AC-6 | Về tay trong khung nhìn đầu ở 1440: giữ nguyên, tính ở bề rộng mặc định |
| `bang-hang-dung-tay-nhu-sheet` | AC-9 | danh sách điểm dừng Tab thêm mép cột sau ô lọc của từng cột |
| `bang-hang-mot-dong-cong-cu` | AC-6, OOS-4 | «Hiển thị» có thêm dòng trả bề rộng khi có cột đã kéo |
| `luu-goc-nhin-cot-hai` | AC-1 | không đổi lời (góc nhìn vẫn giữ lọc, sắp, nhóm, cột ẩn) nếu chọn lối A của Hỏi-1 |

Trạng thái mở trang của mọi bài cũ là «chưa kéo», nên số đo bề rộng và nội dung «Hiển thị» của bài cũ không đổi.

## Tệp dự kiến chạm

- Mã: `src/components/candidate/data-region.tsx`, `display-menu.tsx`, `grid-copy.ts`, `column-resize-handle.tsx` (mới),
  `column-sizes.ts` (mới); `src/modules/listings/ui/inventory-grid.tsx` (một dòng khai tên).
- Sổ màn: `design/screens.yaml`, mục `inventory`, thêm ba trạng thái `chua-keo`, `dang-keo`, `da-keo` trong cùng lần sửa với mã
  (bảng trạng thái ở trên là nguồn).
- Tài liệu: `design/behaviors.md` mục «Bề rộng cột» và «Ẩn hiện cột»; `design/intake/` một tệp mới cho mép kéo;
  `design/export/**`, `design/component-registry.json` do máy vẽ lại.
- Bài mới: `tests/column-resize*.test.ts*`, `tests/e2e/bang-hang-keo-gian-cot*`.
- Bài cũ: danh sách ở mục «Vùng và làn ghim» của `contract.md`.
