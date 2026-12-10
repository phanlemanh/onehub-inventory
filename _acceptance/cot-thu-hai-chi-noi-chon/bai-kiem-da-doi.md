# Bài kiểm của hàng khác đã đổi — cot-thu-hai-chi-noi-chon

So với `main` lúc hàng mở (`870dec6d`). Đếm bằng đúng hai hàm `count_cases` / `count_expects` của
`rang/chay.sh` (E9). Chỉ đổi chỗ đo, không bỏ ca, không bớt `expect` — giám sát duyệt từng tệp (G-0812-5, G-0812-9,
G-0812-10, G-0812-17, G-0812-25, G-0812-28, G-0812-30).

| Tệp | Ca (main → nhánh) | `expect` (main → nhánh) | Đổi chỗ đo |
| --- | --- | --- | --- |
| `tests/e2e/app-shell.spec.ts` | 24 → 24 | 78 → 78 | Cột thứ hai của `/inventory` là các nơi chốn mẫu; kiểm «không số đếm» đếm phần tử lá có chữ số thay vì mọi chữ số (tên toà có số); lối tắt trạng thái bấm thẻ trên bảng, chờ `/inventory?status=Active`; lối nơi chốn bấm toà S1.01 |
| `tests/app-shell-status-shortcuts.test.tsx` | 3 → 3 | 6 → 6 | Đọc thứ tự và tên trạng thái từ dải thẻ `StatusStrip` thay vì mục cột |
| `tests/dia-ly.test.tsx` | 22 → 22 | 47 → 47 | Vị trí nhóm tính từ nhóm «Bảng hàng» thay vì nhóm «Theo trạng thái» đã bỏ |
| `tests/e2e-db/dia-ly.spec.ts` | 12 → 13 | 41 → 46 | Bấm thẻ trạng thái; E11 thêm kiểm nhóm đầu là «Bảng hàng»; E9 mở góc nhìn đã lưu từ nút «Góc nhìn». Thêm một ca riêng cho phần IA-3 (G-0812-10); kiểm thứ tự chặt của E9 giữ nguyên |
| `tests/e2e-db/loc-loi-thuong.spec.ts` | 3 → 3 | 33 → 35 | Thẻ trạng thái thay mục cột; góc nhìn mở từ nút «Góc nhìn»; kiểm cột có đúng một mục `aria-current`; kiểm thẻ sáng bằng `aria-pressed` |
| `tests/e2e/sheet.spec.ts` | 30 → 30 | 95 → 95 | Lối tắt trạng thái bấm thẻ trên bảng; kiểm sáng bằng `aria-pressed` |
| `tests/e2e/chuan-hoa-mo-can.spec.ts` | 17 → 17 | 46 → 46 | Nút «Đang bán» tìm trong dải thẻ thay vì cột |
| `tests/e2e-db/chuan-hoa-mo-can.spec.ts` | 1 → 1 | 2 → 2 | Như trên |
| `tests/e2e/khung-luoi-nut.spec.ts` | 18 → 18 | 29 → 29 | L6 rê lên tay gập và đọc chú thích `[role="tooltip"]` thay vì `title` |
| `tests/vai-man-nut-sinh.test.ts` | 11 → 11 | 25 → 25 | Màn inventory thêm `removeView`; khung không còn nút góc nhìn (`[]`) |
| `tests/second-column-views.test.tsx` | 12 → 16 | 39 → 56 | Đo nút «Góc nhìn» thay vì nhóm góc nhìn trong cột; thêm ca cắt tên 24 ký tự (Hỏi-1), ca lưu vẫn mở khi danh sách không đọc được (dòng 215 của `page.tsx`); ca vẽ lần đầu đọc chữ ở nút máy tính, nút điện thoại kiểm chữ trống, `aria-label` và `title` (G-0812-28) |
| `tests/e2e-db/goc-nhin.spec.ts` | 9 → 11 | 81 → 87 | Mở, đổi tên, xoá góc nhìn qua nút «Góc nhìn»; thêm ca bề ngang thanh công cụ điện thoại với góc nhìn tên dài đã đổi chưa lưu (360, 414; đỏ 222 px trước khi sửa) và ca phá «một nút rộng hơn điện thoại thì bắt được» (G-0812-28) |
| `tests/e2e-db/ap-0312.spec.ts` | 6 → 6 | 38 → 38 | Danh sách nút của «hàng công cụ điện thoại» thêm «Góc nhìn» đứng trước các nút lưu; độ chặt của ca giữ nguyên (G-0812-28) |
| `tests/ap-0312/tieu-diem-sau-go.test.tsx` | 4 → 4 | 10 → 10 | Danh sách góc nhìn đo trong `Popover` của nút «Góc nhìn» (mở nút trước) thay vì nhóm trong cột thứ hai; 3 chỗ × 3 danh sách giữ nguyên |
| `tests/vong-doi-thao-tac.test.ts` | 46 → 46 | 51 → 51 | Bảng «màn hiện gì» viết trước: dòng `khung` bỏ `SavedView` vì khung không còn nút góc nhìn (`_shared.yaml`, G-0812-5); dòng `inventory` giữ `SavedView` (G-0812-17) |
| `tools/e2e_templates/settle.ts` (sổ `CHO_TESTS`) | — | — | Ca `phone sheet` của `goc-nhin.spec.ts` đổi tên thành `phone toolbar` theo ca đã đo lại; thêm AC-1 của `cot-thu-hai-chi-noi-chon.spec.ts` (gọi hàm chờ chung, mang `@cho`); không bớt ca nào (G-0812-17) |
| `tests/column-cookie.test.ts` (mới) | 0 → 7 | 0 → 16 | Bài kiểm cookie độ rộng 192–320 và nếp gập cột thứ hai (Hỏi-2); ghi nhận vào vùng (G-0812-17) |

## Bài kiểm của chính hàng đổi cách đo

- AC-4 (`tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts`, ca «AC-4 · phone strip»): đổi cách đo, chữ AC-4 và `evals.yaml`
  giữ nguyên (G-0812-30). Trước: chiều cao hộp `touch-target` quanh thẻ ≥ 44 px. Nay thẻ bày 28 px và vùng nhận
  ngón tay 44 px tràn mép trên dưới, nên đo bằng ngón tay: `elementFromPoint` ở tâm thẻ và cách tâm 21 px lên, xuống
  phải trả về chính thẻ (hay hộp chạm của nó), ở 360 và 414; tâm nút gần nhất phía trên, phía dưới và thẻ căn đầu
  tiên phải trả về chính chúng; hai thẻ kề không chồng. Ca chạy cùng một lượt phá: bỏ phần đệm của dải (dải cắt vùng
  tràn) thì phép đo phải đỏ. Ca đôi thay `assertChipTall` bằng `assertFingerReach` và `assertNeighboursFree`.

## Mười tệp e2e đo chiều cao lưới (G-0812-25)

Thanh công cụ được đo vào `--strip-height`, phần cố định đổi 282 → 246 px (toàn màn hình 160 → 124 px). Các tệp phải
xanh trên đúng đầu nhánh: `tests/e2e/khung-luoi-nut.spec.ts`, `tests/e2e/sheet.spec.ts`,
`tests/e2e/behavior.spec.ts`, `tests/e2e/thanh-duoi.spec.ts`, `tests/e2e/ghim-ngan.spec.ts`,
`tests/e2e/ho-so-can.spec.ts`, `tests/e2e/so-chu-nha.spec.ts`, `tests/e2e/bo-nut.spec.ts`,
`tests/e2e/app-shell.spec.ts`, `tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts`. #238 thêm một dải cùng vùng: PR gộp sau
lấy `main` và chạy lại các ca chiều cao.

## Đỏ sẵn, ngoài hợp đồng

- `tests/e2e-db/dia-ly.spec.ts` E9, dòng 457: trên DB của làn U các toà về theo thứ tự hàng trong DB
  (S1.05 … S1.01), vì `inventory-read.ts` sắp theo ngày nhập và cây địa lý không sắp con. Đỏ cả khi không có thay đổi
  của IA-3. Thước là CI của #249 trên đúng đầu nhánh (G-0812-10); không nới kiểm thứ tự, không sửa cây địa lý ở hàng
  này.
- CI e2e của `main` đang đỏ ở may-giu-nut, chuan-hoa-mau, loc-dau-cot-an-dong; hàng e2e-main-het-gio (#217) sửa
  (G-0812-9).
- `tests/e2e/may-giu-nut.spec.ts:108` (16 ca của Bảng hàng): dòng ghi trước đây «đỏ trên `main` vì #217, không do
  IA-3» là SAI. Trên CI `main` 4682a2be các ca Bảng hàng xanh. Ở S4 vòng 1 (0f18cc66) chúng đỏ vì bảy thẻ của dải
  trạng thái chưa có chỗ trong bản đồ chỗ nút (`ngoai cho`). Đây là lỗi của IA-3, sửa bằng một chỗ mới chờ giám sát duyệt.
- `tests/e2e-db/gui-link.spec.ts:307` «tao link» (bài của hàng 16, #238), sửa trong #249 theo quyết định của giám sát
  (luật 31, 2026-12-09, chờ chủ kho duyệt ở báo cáo gộp): cú tick đi qua hàm mới `tickShown` của
  `tests/e2e/gui-link-chon.ts`, hàm này cuộn hàng về tầm vẽ của lưới trước khi tick. Lý do: lưới chỉ vẽ các hàng gần
  khung, và dải thẻ trạng thái của IA-3 làm khung ở 1440 thấp đi 36 px (618 → 582). Cú cuộn tới căn thứ ba khiến hàng
  1101 rời trang; trên main hàng ấy còn sót vừa đủ một hàng. Điều bài khẳng định giữ nguyên: thứ tự tick 3-1-2, link
  tạo đúng các căn đã chọn. Timeout không nới, không bỏ ca. Đỏ trước sửa ở 1440 (1fa1082a, CI và tại chỗ); sau sửa
  xanh ở 360 và 1440, cả tệp 12 passed.
