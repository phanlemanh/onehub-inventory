# Thiết kế: cột trái của Bảng hàng gập được (BH-1)

Hàng BH-1 của `docs/plan/lo-trinh.json`, đợt `bo-cuc-bang-hang`, phủ CT1, CT2 và câu hỏi CT3. Ô cơ hội: `opportunity.md`.
Lời chủ kho: `docs/tri-thuc/raw/2026-12-17-bo-cuc-bang-hang/loi-chu-kho.md` (16/12 15:59, 17:34).

## Vấn đề

Cột trái của Bảng hàng bày hết mọi toà của mọi dự án. Tệp thật đầu tiên của sàn có khoảng 1.500 căn thấp tầng, nhiều dãy,
nên cột dài ngay khi nạp. Chủ kho chọn giữ ba tầng dự án, phân khu, toà hay dãy và cho gập, dùng lại kiểu dòng của khối
`@reui/c-sidebar-2`, không ô tìm trong cột vì trùng ô tìm ở thanh trên.

## Đã có, giữ nguyên

- Ba tầng dự án → phân khu → toà hay dãy, toà không thuộc phân khu đứng thẳng dưới dự án (`geo-tree.ts`, hàng 2d).
- Mỗi dự án một nhóm, mục đầu «Tất cả», không mục nào mang số (C-3 của `design/ia.md`).
- Mép cột: bấm thì gập cả cột, kéo thì đổi bề rộng 192–320 px, phím mũi tên đổi từng nấc, nhớ sau tải lại (IA-3).
- Ngăn cột trái trên điện thoại dùng cùng thành phần với máy tính (`SecondColumnNav`).
- Đường dẫn `place=` và góc nhìn đã lưu mở đúng nơi (2d, 2c, `dang-nhap-giu-du-bo-loc`).

## Làm mới

1. **Gập từng dự án và từng phân khu.** Cạnh tên mỗi dự án và mỗi phân khu có một nút mũi tên. Bấm mũi tên thì phần bên
   trong ẩn hay hiện; mũi tên chỉ sang phải khi gập, chỉ xuống khi mở. Bấm tên phân khu vẫn mở nơi ấy như trước — gập và mở
   nơi là hai việc, hai chỗ bấm. Toà và dãy không có mũi tên vì không có gì bên trong.
2. **Mặc định khi mở trang** (Hỏi-1): nhánh của nơi đang mở luôn mở sẵn, lúc mở trang và mỗi lần quay lại Bảng hàng từ
   màn khác. Lối khuyên B: mọi dự án và phân khu khác gập; sàn chỉ một dự án thì dự án ấy mở. Lúc mở trang không nơi, cột chỉ
   bày tên các dự án, dù sàn có bao nhiêu phân khu.
3. **Nơi mới mở thì nhánh của nó tự mở**: bấm ở cột, lọc ô Dự án và Toà ra đúng một nơi, hay mở một góc nhìn mang nơi. Những
   chỗ người đã tự gập hay mở thì giữ nguyên khi đi qua màn khác rồi quay lại trong cùng thẻ trình duyệt; tải lại trang thì
   về mặc định. Người gập chính nhánh đang mở thì nhánh gập tới khi rời Bảng hàng; quay lại thì nhánh ấy mở lại, để nơi đang
   sáng không bị giấu lúc tới màn.
4. **Kéo được cả ở vạch «|»** (CT2, lời 17:34 «Cho kéo luôn»): nút gập ở giữa mép cột, hai nét «|», nay kéo được như mép:
   kéo thì đổi bề rộng trong 192–320 px, bấm thì gập cột như trước.
5. **Chỉ Bảng hàng gập.** Nhóm khai `foldable` mới gập; cột trái của Liên hệ và Cài đặt không đổi.

## Không làm

- Không ô tìm trong cột (lời chủ kho 15:59).
- Không đổi kiểu chữ tên nhóm, biểu tượng, chấm màu — đó là BH-3 (CT4, CT5).
- Không lưu trạng thái gập qua lần tải lại hay sang máy khác: lưu trên máy là giữ tên dự án, phân khu của sàn trên thiết bị,
  điều kho cấm tới khi có chế độ ngoại tuyến; lưu trên máy chủ cần bảng mới, hàng này không có migration.
- CT3 — nơi thành phạm vi riêng thay cho ô lọc và chip «Đang lọc» — theo Hỏi-2.

## Câu hỏi cho chủ kho (Cổng Phạm vi)

- **Hỏi-1 · Lúc mở trang, cột gập sẵn tới đâu?** Khuyên B: mọi thứ gập trừ nhánh của nơi đang mở; sàn chỉ một dự án thì
  dự án ấy mở. Sàn ba dự án, mỗi dự án tám phân khu: cột lúc mở bốn dòng, không cuộn; tới một dãy cần hai lần bấm. Lối A: dự
  án mở, phân khu gập — tới dãy một lần bấm, nhưng cùng sàn ấy cột bày 27 dòng và cuộn ở màn 1440 × 900. Cả hai lối: dự án
  không có phân khu thì mở ra là bày mọi toà, dãy của nó; chữa ở bước nạp tệp (gán phân khu), không ở cột. Ảnh hai lối trên
  cùng màn ở `figures/`.
- **Hỏi-2 · CT3 làm trong hàng này không?** Khuyên tách thành hàng riêng sau BH-1: chưa có lời chủ kho, đổi lời năm hồ sơ đã
  ký (`bang-hang-theo-dia-ly`, `chuan-hoa-he-design-3`, `bo-chip-cho-nha-dia-chi`, `dang-nhap-giu-du-bo-loc`, IA-3), chạm
  dải «Đang lọc» dùng chung mọi lưới, và không cần để cột hết dài. Lối khác: làm luôn — thêm khoảng ba tiêu chí, rủi ro trễ
  mốc 21/12 của cả chuỗi BH-1 → BH-4 → BH-5.

## Thành phần

| Phần | Nấc | Vì sao |
|---|---|---|
| `SidebarGroup`, `SidebarGroupLabel`, `SidebarMenuSub*` của `components/ui/sidebar` | dùng | Đúng bộ mà `c-sidebar-2` dựng trên; cột đã dùng sẵn, «để không thay đổi» |
| `SidebarGroupAction` (dự án), `SidebarMenuAction` (phân khu) + `ChevronRightIcon` | dùng | Nút hành động sẵn có của bộ sidebar; `c-sidebar-2` không có phần gập, kho chưa cài `collapsible`, không thêm tệp `ui` |
| `place-fold.ts` (mới, `app-shell/`) | tạo | Luật mặc định và chỗ nhớ gập dùng chung cho cột máy tính và ngăn điện thoại |

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: mở Bảng hàng (từ thanh biểu tượng hay đường dẫn) → thấy các dự án và phân khu, nhánh của nơi đang mở đã mở →
  bấm mũi tên của phân khu cần → bấm dãy → lưới lọc theo dãy (điểm ra: lưới của dãy ấy).
- Biên: sàn chưa có căn — nhóm «Phân khu» với câu trống, không mũi tên; dự án không có phân khu — toà đứng thẳng dưới dự án;
  một dự án một toà — vẫn có mũi tên ở dự án.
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
| ST-inventory-empty | inventory | Một nhóm «Phân khu» với câu «Chưa có căn nào trên Bảng hàng.», không mũi tên | nạp tệp hay thêm căn |
| ST-inventory-error | inventory | Cột không có nhóm nơi; màn lỗi chung của lưới | «Thử lại» |
| ST-inventory-nhieu-toa | inventory | Mọi nhánh gập trừ nhánh của nơi đang mở (lối B), không mục nào mang số | bấm mũi tên một phân khu rồi bấm dãy |
| ST-inventory-no-results | inventory | Cột giữ nguyên nhánh đang mở; lưới báo không có dòng khớp | đổi hay bỏ lọc |
| ST-inventory-dang-loc | inventory | Lọc ô Dự án và Toà ra đúng một nơi thì nơi ấy sáng ở cột và nhánh của nó tự mở | đổi lọc hay bỏ lọc |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Mũi tên là nút riêng: Tab tới, Enter hay Space gập và mở, `aria-expanded` đúng, tên đọc «Gập <tên>» hay «Mở <tên>»;
  tiêu điểm ở lại nút sau khi bấm.
- Bấm tên một nơi không gập hay mở gì; bấm mũi tên không đổi nơi, không tải lại trang.
- Điện thoại: bấm mũi tên trong ngăn không đóng ngăn; bấm một nơi thì ngăn đóng như trước.
- Vạch «|» giữa mép: kéo quá 3 px là kéo (đổi bề rộng, kẹp 192–320), dưới 3 px là bấm (gập cột).

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| Sidebar group và sub menu (shadcn, nền của `@reui/c-sidebar-2`) | dùng | Chủ kho chỉ định khối này; cột đã dựng trên nó |
| Nút mũi tên (`SidebarGroupAction`, `SidebarMenuAction` + ChevronRight) | dùng | Khối không có phần gập; không cài thêm tệp `ui` |
| Luật gập mặc định (`place-fold.ts`) | tạo | Một chỗ cho cột máy tính và ngăn điện thoại |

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
