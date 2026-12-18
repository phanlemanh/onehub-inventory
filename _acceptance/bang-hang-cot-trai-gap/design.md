# Thiết kế: cột trái của Bảng hàng gập được (BH-1)

Hàng BH-1 của `docs/plan/lo-trinh.json`, đợt `bo-cuc-bang-hang`, phủ CT1, CT2 và câu hỏi CT3. Ô cơ hội: `opportunity.md`.
Lời chủ kho: `docs/tri-thuc/raw/2026-12-17-bo-cuc-bang-hang/loi-chu-kho.md` (16/12 15:59, 17:34, 21:52).

**Hình mẫu đã chốt:** bản thử chủ kho xem ngày 16/12 và chốt lúc 21:52 («Chốt như bản thử»), nay ở nhánh
`claude/ban-thu-bo-cuc-bang-hang` (giám sát G-1812-30). Phần của hàng này là hai commit `211e91f0` (gập ba tầng) và
`a1d0c1de` (vạch mép cột vừa bấm gập vừa kéo). Thiết kế dưới đây theo đúng bản thử; chỗ bản thử đã trả lời thì không hỏi
lại. Ảnh màn thật của bản đã dựng theo bản thử: `figures/ban-thu-cot-trai.jpg`.

## Vấn đề

Cột trái của Bảng hàng bày hết mọi toà của mọi dự án. Tệp thật đầu tiên của sàn có khoảng 1.500 căn thấp tầng, nhiều dãy,
nên cột dài ngay khi nạp. Chủ kho chọn giữ ba tầng dự án, phân khu, toà hay dãy và cho gập, dùng lại kiểu dòng của khối
`@reui/c-sidebar-2`, không ô tìm trong cột vì trùng ô tìm ở thanh trên.

## Đã có, giữ nguyên

- Ba tầng dự án → phân khu → toà hay dãy, toà không thuộc phân khu đứng thẳng dưới dự án (`geo-tree.ts`, hàng 2d).
- Không mục nào mang số (C-3 của `design/ia.md`).
- Mép cột: bấm thì gập cả cột, kéo thì đổi bề rộng 192–320 px, phím mũi tên đổi từng nấc, nhớ sau tải lại (IA-3).
- Ngăn cột trái trên điện thoại dùng cùng thành phần với máy tính (`SecondColumnNav`).
- Đường dẫn `place=` và góc nhìn đã lưu mở đúng nơi (2d, 2c, `dang-nhap-giu-du-bo-loc`).

## Làm mới (theo bản thử)

1. **Một nhóm «Dự án», mỗi dự án một dòng.** Trên cùng là nhóm «Bảng hàng» với «Tất cả hàng» (tên nhóm giữ như mọi cột
   khác, `design/ia.md` C-3); dưới nhãn «Dự án» là mỗi dự án một dòng có biểu tượng toà nhà. Bấm tên dự án là mở cả dự án ấy — thay cho mục «Tất cả» riêng của từng dự án trước đây. Bên trong dự án là
   phân khu và toà đứng thẳng dưới dự án; bên trong phân khu là toà hay dãy của nó.
2. **Gập bằng mũi tên cạnh tên.** Dự án và phân khu có mũi tên ở bên phải tên; toà và dãy không có. Mũi tên là nút hành
   động sẵn có của cột (`SidebarMenuAction`): không nền cả khi mở lẫn khi gập, chỉ có nền khi rê chuột (chủ kho 18/12). Bấm mũi tên thì mở hay
   gập mà không đổi nơi đang mở; bấm tên thì mở nơi ấy và mở luôn nhánh của nó.
3. **Mỗi lúc một dự án và một phân khu mở.** Mở một dự án khác thì dự án đang mở tự gập; mở một phân khu khác thì phân khu
   kia tự gập. Nhờ vậy cột chỉ dài cỡ một dự án, dù sàn có bao nhiêu dự án.
4. **Cột theo nơi đang mở.** Lúc mở trang không nơi, mọi dự án gập: cột chỉ bày «Tất cả hàng» và tên các dự án. Mở từ đường
   dẫn, bấm ở cột, lọc ra đúng một nơi hay mở góc nhìn mang nơi: dự án và phân khu chứa nơi ấy mở, nơi ấy sáng và cột cuộn
   tới nó. Người tự mở hay gập thì giữ tới khi nơi đang mở đổi; khi ấy cột lại theo nơi mới. Không nhớ gì qua lần tải lại
   hay khi rời Bảng hàng rồi quay lại.
5. **Kéo được cả ở vạch «|»** (CT2, lời 17:34 «Cho kéo luôn»): bấm thì gập cột như trước, kéo thì đổi bề rộng trong 192–320 px.
6. **Sàn chưa có căn** vẫn vẽ cùng kiểu: nhóm «Bảng hàng», nhãn «Dự án» và câu «Chưa có căn nào trên Bảng hàng.».
7. **Chỉ Bảng hàng gập.** Nhóm khai `foldable` mới đi đường này; cột trái của Liên hệ và Cài đặt không đổi.

## Đồng nhất IA với các cột trái khác (soát 18/12)

Lời chủ kho 21:52 ngày 16/12: mọi cột trái một kiểu — tên nhóm in hoa, mục cấp một có biểu tượng hay chấm màu, thẳng một lề,
không vạch dọc, không số. Soát cột của Bảng hàng sau BH-1 với Liên hệ và Cài đặt hiện có:

| Điểm | Bảng hàng sau BH-1 | Liên hệ, Cài đặt hiện nay | Ai làm cho đều |
|---|---|---|---|
| Mỗi nhóm có tên nhóm | có («Bảng hàng», «Dự án») | có | — đều |
| Không số, không ô tìm | đều | đều | — đều |
| Sàn trống vẫn cùng kiểu | có (sửa trong BH-1) | — | — đều |
| Tên nhóm in hoa | chưa | chưa | BH-3, cho cả ba màn cùng lúc |
| Mục cấp một có biểu tượng, thẳng lề, không vạch dọc | có (theo bản thử) | chưa: thụt lề, có vạch dọc, không biểu tượng | BH-3 |
| Mũi tên gập | có, không nền | không có (không gập) | — đúng phạm vi |

Hai dòng «BH-3» là lệch thật giữa các màn từ lúc BH-1 vào nhánh chính tới lúc BH-3 vào: BH-3 phải vào trước bản phát hành
21/12 để người dùng không gặp hai kiểu cột.

Phát hành: BH-1 chỉ tới tay người dùng cùng BH-3 (lời 21:52: một kiểu cột trái cho cả ứng dụng). Gộp vào nhánh chính trước
BH-3 thì được; bản phát hành nào có BH-1 mà thiếu BH-3 là trái lời ấy.

## Không làm

- Không ô tìm trong cột (lời chủ kho 15:59).
- Không đổi kiểu cột trái của Liên hệ và Cài đặt, tên nhóm in hoa, chấm màu: đó là BH-3 (CT4, CT5). Hàng này chỉ mang biểu
  tượng của dòng dự án và dòng «Tất cả hàng» như bản thử.
- Ô tìm ở thanh trên tìm cả phân khu và tự mở nơi (cũng ở commit `211e91f0`): ngoài vùng của BH-1, báo giám sát xếp hàng.
- Không nhớ trạng thái gập qua lần tải lại hay sang máy khác (bản thử cũng không nhớ).
- CT3 — nơi thành phạm vi riêng thay cho ô lọc và chip «Đang lọc» — theo Hỏi-2.

## Câu hỏi cho chủ kho (Cổng Phạm vi)

- **Hỏi-1 · Giữ cách gập của bản thử?** Khuyên giữ như bản thử: mở trang không nơi thì mọi dự án gập (sàn một dự án cũng
  vậy); mỗi lúc một dự án và một phân khu mở, mở cái khác thì cái kia tự gập; không nhớ gì khi rời Bảng hàng. Đường dẫn mang
  nhiều nơi: chỉ một mục sáng như trước (mục đứng sau cùng trong cột), cột mở nhánh của mục ấy, các nơi khác vẫn lọc lưới và
  hiện ở dải «Đang lọc». Lời anh 21:52 chốt kiểu cột, chưa có câu riêng về cách gập, nên máy hỏi lại một lần. Lối khác: mở
  được nhiều dự án cùng lúc, sàn một dự án thì mở sẵn — đổi lại cột dài lại khi người mở nhiều dự án.

- **Hỏi-2 · CT3 làm trong hàng này không?** Khuyên tách thành hàng riêng sau BH-1: chưa có lời chủ kho, đổi lời năm hồ sơ đã
  ký (`bang-hang-theo-dia-ly`, `chuan-hoa-he-design-3`, `bo-chip-cho-nha-dia-chi`, `dang-nhap-giu-du-bo-loc`, IA-3), chạm
  dải «Đang lọc» dùng chung mọi lưới, và không cần để cột hết dài. Lối khác: làm luôn — thêm khoảng ba tiêu chí, rủi ro trễ
  mốc 21/12 của cả chuỗi BH-1 → BH-4 → BH-5.



## Thành phần

| Phần | Nấc | Vì sao |
|---|---|---|
| `SidebarMenu`, `SidebarMenuButton`, `SidebarMenuSub*` của `components/ui/sidebar` | dùng | Dòng của `c-sidebar-2`, đúng như bản thử |
| `SidebarMenuAction` + `ChevronRightIcon` | dùng | Mũi tên gập; bản thử dùng nút ghost có nền khi mở, chủ kho 18/12 muốn không nền ở cả hai trạng thái |
| `FoldedPlaces`, `PlaceList`, `FoldRow` (trong `second-column.tsx`) | ghép | Chép từ commit `211e91f0`, bỏ chữ «TRIAL» |

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: mở Bảng hàng (từ thanh biểu tượng hay đường dẫn) → thấy tên các dự án, nhánh của nơi đang mở đã mở → bấm mũi
  tên của dự án rồi của phân khu cần → bấm dãy → lưới lọc theo dãy (điểm ra: lưới của dãy ấy).
- Biên: sàn chưa có căn — nhóm «Bảng hàng», nhãn «Dự án» với câu trống, không mũi tên; dự án không có phân khu — toà đứng thẳng dưới dự án;
  dự án không có gì bên trong — không mũi tên.
- Lỗi & quay lại: gập nhầm thì bấm lại mũi tên; không có lỗi máy chủ nào vì gập không đọc hay ghi dữ liệu.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Đầu chủ tới đúng toà hay dãy để xem và sửa hàng của nó | thanh biểu tượng, đường dẫn, góc nhìn / hồ sơ căn |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | Cột đã dựng từ máy chủ, nhánh của nơi trong đường dẫn mở sẵn; lưới hiện khung chờ | chờ |
| ST-inventory-empty | inventory | Nhóm «Bảng hàng» với «Tất cả hàng», nhãn «Dự án» với câu «Chưa có căn nào trên Bảng hàng.», không mũi tên | nạp tệp hay thêm căn |
| ST-inventory-error | inventory | Cột không có nhóm nơi; màn lỗi chung của lưới | «Thử lại» |
| ST-inventory-nhieu-toa | inventory | Mọi dự án gập trừ dự án của nơi đang mở; mỗi lúc một dự án, một phân khu mở; không mục nào mang số | bấm mũi tên một dự án, một phân khu rồi bấm dãy |
| ST-inventory-no-results | inventory | Cột giữ nguyên nhánh đang mở; lưới báo không có dòng khớp | đổi hay bỏ lọc |
| ST-inventory-dang-loc | inventory | Lọc ô Dự án và Toà ra đúng một nơi thì nơi ấy sáng ở cột và nhánh của nó tự mở | đổi lọc hay bỏ lọc |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Mũi tên là nút riêng: Tab tới, Enter hay Space gập và mở, `aria-expanded` đúng, tên đọc «Gập <tên>» hay «Mở <tên>»;
  tiêu điểm ở lại nút sau khi bấm.
- Bấm tên một nơi thì mở nơi ấy và nhánh của nó; bấm mũi tên không đổi nơi, không tải lại trang.
- Mở dự án hay phân khu khác thì cái đang mở tự gập.
- Điện thoại: bấm mũi tên trong ngăn không đóng ngăn; bấm một nơi thì ngăn đóng như trước.
- Vạch «|» giữa mép: kéo quá 3 px là kéo (đổi bề rộng, kẹp 192–320), dưới 3 px là bấm (gập cột).

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| Sidebar menu và sub menu (shadcn, nền của `@reui/c-sidebar-2`) | dùng | Chủ kho chỉ định khối này; bản thử dựng trên nó |
| Nút mũi tên (`SidebarMenuAction` + ChevronRight) | dùng | Nút hành động của bộ sidebar, không nền; không cài thêm tệp `ui` |
| `FoldedPlaces` / `PlaceList` / `FoldRow` | ghép | Chép từ bản thử chủ kho đã chốt |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: Bảng hàng là lưới với cột trái chọn nơi (khuôn `app-frame` của kho); hàng này chỉ gập cột ấy, không đổi khuôn — luồng hiển nhiên, không tra thêm.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | Tới đúng toà hay dãy trên Bảng hàng mà không cuộn qua mọi toà của sàn |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | hàng trăm trở lên |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->
