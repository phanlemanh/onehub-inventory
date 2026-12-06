# Áp các quyết định thiết kế ngày 03/12 — thiết kế

Hồ sơ: `_acceptance/ap-quyet-dinh-thiet-ke-0312/` · PR #168 (nhánh `claude/design-assembly-0112-decisions`) · hạng T3.

## Vì sao

Ngày 03/12 chủ kho trả lời trọn bảng quyết định thiết kế bằng hình (artifact «Bảng quyết định thiết kế»). Sổ
`design/decisions.yaml` đã ghi các câu trả lời; tám dòng còn ghi «not yet applied»: màn hình vẫn làm theo cách cũ.
Vòng này đưa tám quyết định ấy vào sản phẩm, mỗi cái kèm một bài kiểm giữ nó, rồi gỡ chữ «not yet applied» khỏi sổ.

## Tám quyết định vòng này áp

| Dòng sổ                         | Chủ kho đã chọn                                                                                           | Đang lệch ở đâu                                                                                                            |
| ------------------------------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `color-roles-status`            | Nền sáng: «thành công» #028858, «cảnh báo» #be5a02 (đạt 4.5:1 trên nền); nền tối giữ nguyên               | `src/app/globals.css` còn trỏ green-500 (#10a46c) và orange-600 (#ff7a00)                                                  |
| `submit-not-disabled`           | Nút gửi luôn bấm được và nói thiếu gì; chỉ khoá trong lúc đang lưu                                        | Mã đăng nhập, «Tiếp»/«Áp» của Nạp tệp, bảng dán, «Lưu» biểu phí, hộp thoại biểu mẫu (`canSubmit`), «Lưu thay đổi» góc nhìn |
| `leave-unsaved-asks`            | Đóng hộp thoại khi đã gõ mà chưa lưu → hỏi «Bỏ thay đổi?»; ô sửa trên lưới giữ luật cũ                    | `form-dialog` đóng ngay, mất chữ đã gõ                                                                                     |
| `button-verbs-by-task`          | Nút mở không chung chữ đầu với nút chốt                                                                   | «Thêm nhãn riêng» → «Thêm»; «Lưu góc nhìn» → «Lưu» (chữ mới: Hỏi-3)                                                        |
| `form-field-layout` (20h)       | Ô chọn người giữ căn của Nạp tệp vào thân bước xem trước, nhãn ở trên                                     | Đang nằm ở chân khung, cạnh nút                                                                                            |
| `focus-after-action`            | Gỡ một dòng → tiêu điểm sang dòng kế cùng cột, dòng trước khi là dòng cuối                                | Tiêu điểm rơi về đầu trang                                                                                                 |
| `navigation-in-frame` (18, 20e) | Điện thoại có thanh dưới đáy cùng nút trình đơn trên thanh trên; thanh ẩn khi hồ sơ hay luồng mở toàn màn | Chưa có thanh dưới (`design/behaviors.md`: «chưa có thanh dưới»)                                                           |
| `way-back`                      | Mọi hộp thoại, ngăn, tấm đều có nút đóng nhìn thấy; tấm điều hướng điện thoại thêm ×                      | Tấm điều hướng điện thoại không có ×                                                                                       |

Không làm ở vòng này (đã ghi ở «Ngoài phạm vi» của hợp đồng): favicon và logo đơn sắc (tệp logo là quyền của chủ
kho, cần tệp do người cung cấp), các lát của `page-layouts` (VP10-4 khung tạo mới
«Lưu căn», hàng 16 luồng gửi trên điện thoại, hàng 14 và 17), đo tốc độ trang trên staging (sau khi gộp PR #168).

## Cách làm

- **Màu trạng thái:** đổi hai biến của khối `:root` trong `src/app/globals.css` sang hai bậc mới của
  `src/styles/onehub.css` (thêm bậc nếu chưa có), chạy `make design-tokens`; khối tối không đổi. Bộ kiểm tương phản
  của design-assembly giữ 4.5:1.
- **Nút gửi không khoá:** một luật chung ở `src/components/candidate/form-dialog.tsx` — bấm khi thiếu thì hiện lỗi
  dưới từng ô thiếu (luật `errors-after-input`: lỗi chỉ hiện sau lần gửi) và đưa tiêu điểm vào ô thiếu đầu tiên.
  Năm chỗ còn lại dùng cùng cách: nút giữ `disabled` chỉ cho trạng thái đang gửi; thiếu thì một dòng `role="alert"`
  nói thiếu gì. Một bài quét mã liệt sẵn các nút gửi và đòi biểu thức `disabled` của chúng chỉ đọc biến bận.
- **«Bỏ thay đổi?»:** `form-dialog` nhớ giá trị lúc mở; Esc, nút đóng, bấm ra ngoài khi có khác biệt mở hộp xác
  nhận của ReUI/shadcn (`AlertDialog`) với «Bỏ thay đổi» và «Ở lại»; không khác biệt thì đóng ngay. Chữ lấy từ
  `ontology/labels.yaml`.
- **Động từ nút:** đổi chữ trong `ontology/labels.yaml` theo câu trả lời Hỏi-3, chạy `make gen`. Một bài kiểm đọc
  cặp mở–chốt của mọi hộp thoại thêm/lưu và đòi chữ đầu khác nhau.
- **Người giữ căn trong thân:** dời khối chọn người trong `src/modules/imports/ui/import-wizard.tsx` từ chân khung
  vào thân bước xem trước, nhãn ở trên ô (luật `form-field-layout`); chân khung chỉ còn nút bước.
- **Tiêu điểm sau khi gỡ:** một chỗ — đường gỡ dòng chung của `DataRegion` (khuôn «…» của dòng, 9e) — nhớ chỉ số
  dòng và cột trước khi gỡ, sau khi danh sách đọc lại thì đặt tiêu điểm vào ô cùng cột của dòng kế (hoặc dòng trước).
  Biểu phí (gỡ mục riêng) và góc nhìn đã lưu ở cột thứ hai theo cùng luật.
- **Thanh dưới đáy điện thoại:** thành phần mới trong App Shell (`src/components/templates/app-shell/`), chỉ hiện
  dưới 768 px, lấy các mục làm việc hằng ngày mà vai mở (theo Hỏi-1, lọc bằng cùng `visibleNav` của thanh dọc) cùng mục Tài khoản, mỗi mục hình + tên ngắn,
  mục đang mở được tô. Ẩn khi hồ sơ mở toàn màn trên điện thoại (cùng tín hiệu mà ngăn hồ sơ đặt) và khi màn đang ở
  chế độ toàn màn (`HiddenInFocus`); hiện lại khi đóng. Nội dung trang chừa đáy bằng chiều cao thanh. Sửa dòng
  `mobile-navigation` của `design/behaviors.md`.
- **× trên tấm điều hướng điện thoại:** thêm nút đóng ở đầu tấm (`SidebarHeader`, chỉ dưới 768 px), có tên đọc
  «Đóng»; đóng xong tiêu điểm về nút trình đơn.
- **Cỡ biểu tượng (câu 26):** chủ kho giữ khuyến nghị «ghi hai cỡ 14 và 16, rồi gộp các biểu tượng 13 px về 14 px»
  nhưng sổ chưa có dòng `icon-sizes`: thêm dòng ấy. Đo lại 03/12: mọi biểu tượng 13 px là mũi tên sắp xếp ở đầu cột
  của lưới ReUI (`src/components/reui/data-grid/data-grid-column-header.tsx`, `size-3.25`) — mã do CLI cài, luật kho
  cấm sửa và cấm phủ kiểu: Hỏi-2.
- **Hàng công cụ điện thoại (chủ kho chỉ ra 03/12):** trên điện thoại «Lưu góc nhìn» là hộp có khung, kéo cao 44 px,
  chữ nhỏ hơn, cạnh «Lọc» và «Nhóm theo» không khung. Hàng công cụ điện thoại (`phone-list`) báo cho nút của vùng biết
  chúng đang ở hàng ấy; nút phụ lấy kiểu của «Lọc» (không khung, cỡ lớn), nút chính «Lưu thay đổi» giữ nền xanh.
- **Sổ:** mỗi dòng trong tám dòng thay «not yet applied» bằng tên bài kiểm giữ nó (dòng phán xét không mang `check:`).

## Đặc tả UX

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: người dùng bấm gửi khi điền đủ → lưu như cũ; bấm khi thiếu → thấy lỗi dưới ô thiếu, tiêu điểm ở ô ấy, sửa
  rồi bấm lại (điểm ra: bản ghi đã lưu).
- Biên: hộp thoại mở rồi đóng ngay không gõ gì → đóng không hỏi; vai không mở Đã gửi → thanh dưới không có mục ấy; gỡ dòng cuối cùng của danh sách → tiêu điểm về dòng trước; gỡ dòng duy nhất → tiêu điểm về tiêu
  đề vùng.
- Lỗi & quay lại: đang gửi mà lỗi mạng → nút trở lại bấm được, dòng lỗi như cũ; lỡ bấm đóng → «Ở lại» giữ nguyên chữ
  đã gõ.

### 2. Kiểm kê màn

| Màn                          | MỘT việc của màn                           | Vào từ / ra tới                                  |
| ---------------------------- | ------------------------------------------ | ------------------------------------------------ |
| SignIn (sign-in)             | Vào sàn bằng mã gửi qua email              | Từ đường dẫn bất kỳ khi chưa vào / tới Bảng hàng |
| ImportScreen (nhap-tep)      | Nạp tệp Excel thành căn của sàn            | Từ thanh dọc / tới Bảng hàng                     |
| CompanyLayer (company-layer) | Sửa lớp riêng của sàn: nhãn, cột, biểu phí | Từ thanh dọc / ở lại màn                         |
| Inventory (inventory)        | Xem và sửa hàng của sàn                    | Từ thanh dọc, thanh dưới / tới hồ sơ căn         |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                            | Màn           | Hiển thị gì                                                                 | Người làm gì tiếp     |
| ------------------------------------- | ------------- | --------------------------------------------------------------------------- | --------------------- |
| ST-company-layer-loading              | company-layer | Như cũ (khung chờ của vùng)                                                 | Chờ                   |
| ST-company-layer-empty                | company-layer | Như cũ; nút «Thêm…» mở hộp thoại theo chữ mới của Hỏi-3                     | Thêm mục đầu tiên     |
| ST-company-layer-error                | company-layer | Như cũ                                                                      | Thử lại               |
| ST-company-layer-no-results           | company-layer | Như cũ                                                                      | Xoá lọc               |
| ST-inventory-loading                  | inventory     | Như cũ; trên điện thoại thanh dưới hiện ngay                                | Chờ                   |
| ST-inventory-empty                    | inventory     | Như cũ; thanh dưới vẫn hiện                                                 | Nạp tệp hoặc thêm căn |
| ST-inventory-error                    | inventory     | Như cũ                                                                      | Thử lại               |
| ST-inventory-no-results               | inventory     | Như cũ                                                                      | Xoá lọc               |
| ST-inventory-ho-so-dang-tai           | inventory     | Như cũ; trên điện thoại thanh dưới ẩn vì hồ sơ toàn màn                     | Chờ                   |
| ST-inventory-ho-so-khe-rong           | inventory     | Như cũ; thanh dưới ẩn trên điện thoại                                       | Điền khe              |
| ST-inventory-ho-so-khe-da-dien        | inventory     | Như cũ; thanh dưới ẩn trên điện thoại                                       | Sửa hoặc đóng         |
| ST-inventory-ho-so-loi                | inventory     | Như cũ; thanh dưới ẩn trên điện thoại                                       | Thử lại hoặc đóng     |
| ST-inventory-ho-so-khong-quyen        | inventory     | Như cũ; thanh dưới ẩn trên điện thoại                                       | Đóng                  |
| ST-inventory-ho-so-khoa               | inventory     | Như cũ; thanh dưới ẩn trên điện thoại                                       | Đóng                  |
| ST-inventory-ho-so-hai-nut-dien-thoai | inventory     | Hai nút đáy hồ sơ như cũ; thanh dưới App Shell ẩn nên không chồng lên chúng | Bấm nút đáy           |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Nút gửi: `disabled` chỉ khi đang gửi; bấm khi thiếu → lỗi dưới từng ô thiếu, tiêu điểm vào ô thiếu đầu tiên; mã
  đăng nhập thiếu số → một dòng dưới ô mã.
- Hộp thoại có chữ đã gõ khác lúc mở: Esc, ×, bấm ra ngoài → hỏi «Bỏ thay đổi?» («Bỏ thay đổi» đỏ, «Ở lại» tiêu
  điểm mặc định); ô sửa trên lưới không đổi (bấm ra ngoài là lưu, Esc là huỷ).
- Gỡ một dòng: tiêu điểm vào ô cùng cột của dòng kế; dòng cuối → dòng trước; hết dòng → tiêu đề vùng.
- Dưới 768 px: thanh dưới cao 56 px, mỗi mục ít nhất 44 × 44 px, mục đang mở có `aria-current="page"`; ẩn khi hồ sơ
  toàn màn hay màn toàn màn; tấm trình đơn có × ở góc trên, Esc cũng đóng, tiêu điểm về nút trình đơn.
- Từ 768 px: không có thanh dưới, không có × mới trên thanh dọc.

### 5. Xuất xứ component

| Component                    | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng)                                                                      |
| ---------------------------- | --------------------------------- | ------------------------------------------------------------------------------------ |
| `AlertDialog` (ui)           | dùng                              | Hộp xác nhận sẵn có của bộ ui, như «Gỡ» của khuôn 9e                                 |
| `form-dialog` (candidate)    | mở rộng                           | Một chỗ cho luật gửi và luật hỏi trước khi đóng của mọi hộp thoại biểu mẫu           |
| Thanh dưới App Shell         | tạo                               | ReUI không có khối thanh dưới cho app-shell-8; dựng từ `Button` ghost và `nav-items` |
| `SidebarHeader` + `Button` × | ghép                              | Nút đóng tấm điện thoại, như đầu hồ sơ                                               |
| `DataRegion` (candidate)     | mở rộng                           | Đường gỡ dòng chung, một chỗ cho luật tiêu điểm                                      |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: trung-tâm-toả-nhánh (hub-and-spoke)
Căn cứ: không đổi khuôn của sản phẩm — App Shell đã là trung tâm toả ra các màn; thanh dưới chỉ là lối vào thứ hai
của cùng các nhánh trên điện thoại (chủ kho chọn ở câu 18 của bảng quyết định). Luồng hiển nhiên, không tra mẫu.

### 7. Thẻ việc

| Trường     | Giá trị                                                                |
| ---------- | ---------------------------------------------------------------------- |
| Ai dùng    | Đầu chủ, Đầu khách, Trưởng nhóm, Quản trị sàn                          |
| Việc chính | Làm việc với hàng của sàn trên các màn đã có, theo luật thiết kế chung |
| Tần suất   | mỗi ngày nhiều lần                                                     |
| Số bản ghi | hàng trăm trở lên                                                      |
| Thiết bị   | cả hai                                                                 |

<!-- UX-SPEC-TEMPLATE>>> -->

## Câu chỉ chủ kho trả lời (lên thẻ Cổng Phạm vi)

- **Hỏi-3 — chữ của nút mở và nút chốt.** Khuyến nghị theo đúng mẫu chủ kho đã chọn ở 20g («Thêm căn» mở, «Lưu căn»
  chốt): nút mở «Thêm …», nút chốt «Lưu …». Cụ thể: «Thêm nhãn riêng» → chốt «Lưu nhãn»; «Thêm trường riêng» →
  chốt «Lưu trường»; «Thêm cách viết» → chốt «Lưu cách viết»; góc nhìn: nút mở «Thêm góc nhìn», chốt «Lưu góc nhìn»
  (nay mở «Lưu góc nhìn», chốt «Lưu»). Lối khác:
  giữ nút mở như cũ, đổi nút chốt thành động từ khác («Tạo») — giá: hai động từ cho một việc ở hai màn.
- **Hỏi-1 — mục của thanh dưới.** Khuyến nghị: đúng hình lối B chủ kho chọn ở câu 18 — Hôm nay, Bảng hàng, Đã gửi,
  Tài khoản (mở trình đơn tài khoản); mục nào vai không mở thì không hiện; màn quản trị (Thành viên, Tuỳ chỉnh của
  sàn, Nạp tệp) chỉ ở trình đơn trên thanh trên. Lối khác: mọi mục của thanh dọc theo vai, tối đa năm — giá: màn
  quản trị chen chỗ màn làm việc hằng ngày, khác hình đã chọn.
- **Hỏi-2 — mũi tên sắp xếp 13 px của lưới ReUI.** Khuyến nghị: ghi `icon-sizes` là 14 px và 16 px, kèm một ngoại lệ có
  tên — mũi tên sắp xếp ở đầu cột giữ 13 px như ReUI cài, vì luật kho cấm sửa và cấm phủ kiểu mã ReUI. Lối khác:
  phủ cỡ bằng một luật CSS của kho nhắm vào đầu cột — giá: phạm luật «không sửa, không phủ kiểu ReUI», và lần cập
  nhật ReUI sau có thể làm luật ấy hỏng lặng lẽ.
