# Máy giữ nút (VP12) — thiết kế

Hàng VP12 `may-giu-nut` của `docs/plan/lo-trinh.json`. Chủ kho duyệt ba đề xuất ở phiên BH ngày 27/11 («Duyệt cả ba»),
xếp «Chuẩn hoá đi trước» ngày 29/11, và nới tiêu chí ngày 04/12 («Duyệt cả theo khuyên»). Cổng Đáng: build, 04/12.

## Việc

Một bài đo trên trình duyệt đi mọi màn của sổ màn, ở bốn khổ (360, 414, 1024, 1440), theo từng vai, mở cả ngăn hồ sơ,
hộp thoại và trình đơn «…», đọc từng nút **như nó đã vẽ** (hộp bao, màu nền, viền, tên đọc, chữ gợi ý) và đỏ khi:

1. nút nằm ngoài mọi chỗ có khuôn của sổ thiết kế;
2. hai nút phụ cùng một chỗ khác cỡ hay khác kiểu tô, hoặc một khung nhìn có hơn một nút chính;
3. trên điện thoại (360, 414), nút ở chỗ đã duyệt 44 px — đầu hồ sơ, đầu mục, đáy hồ sơ, thanh công cụ điện thoại,
   thanh dưới — và nút trình đơn, nút tìm ở thanh trên, nút đầu màn có vùng bấm dưới 44 × 44 px;
4. tên đọc rỗng, là chữ giao diện tiếng Anh, nút chỉ hình không có chữ gợi ý, hay «…» không đọc «Việc với <bản ghi>»;
5. nút mở một hộp trùng chữ đầu với nút gửi trong hộp ấy.

Ngoại lệ là một dòng có lý do trong sổ màn (`nut_ngoai_le` trong `design/screens/<màn>.yaml`). Chỗ lệch đã biết nằm trong
danh sách lệch của máy đo (`tests/e2e/may-giu-nut.lech.json`), mỗi chỗ trỏ một mã hàng lộ trình chưa xong; chỗ lệch mới
thì đỏ, chỗ trong danh sách mà hết lệch cũng đỏ («gỡ khỏi danh sách»). Lượt đo ghi chỗ của từng nút ra một tệp ngoài git,
và bảng vai × màn × nút (`design/role-screen-buttons.md`) có thêm cột «Chỗ» đọc từ tệp ấy.

VP12 tự làm một việc sửa: tên đọc của «…» trong lưới, danh sách khung và Thuế phí đổi sang «Việc với <tên bản ghi>»
(quyết định 0061 giao việc này cho VP12). Hai điểm lệch audit 04/12 VP12 gánh: «Sửa» đầu mục không viền (máy đo đỏ, ghi
vào danh sách lệch, chủ sửa là VP10-4) và «…» đọc «Việc khác với …» (VP12 sửa).

## Bản đồ chỗ — chép từ sổ, không chép dáng nút đang có

`tests/e2e/nut-cho-ban-do.ts` là bản đồ chỗ: mỗi chỗ có tên đọc tiếng Việt, bộ chọn vùng chứa (`data-slot` của khung dựng
chỗ ấy), hạng nút được phép (chính / phụ viền / phụ không viền / chỉ hình), cỡ trên điện thoại và máy tính, và **câu luật
nó dựa vào** (tệp + câu trích nguyên văn). Bài đơn vị đỏ khi câu trích không còn trong tệp sổ — sổ đổi thì bản đồ phải đổi
theo. Nguồn:

- `design/behaviors.md` bảng chỗ đặt (đầu màn, thanh công cụ của vùng, việc trên dòng «…», đầu hồ sơ, đầu mục «Sửa», đáy
  hồ sơ, việc trên một mục), «Chuẩn nút dùng chung» câu 3 (44 px), «Luật «…»», mười luật nút (luật 1 một nút chính,
  luật 4 năm chỗ ngoài mô hình: chân hộp thoại, thông báo có nút, trạng thái trống và lỗi, tiêu đề cột, thanh trên; luật
  10 «Đóng»), nút đầu phần trên điện thoại;
- `design/patterns/ho-so-can.md` bảng khe; `design/patterns/danh-sach-khung.md` khe đầu, điều khiển dòng, chân khung;
  `design/patterns/luoi.md`, `dang-nhap.md`, `luong-nhieu-buoc.md` cho chỗ riêng của họ màn;
- lời chủ kho 04/12 (hàng VP12): 44 px thêm cho nút trình đơn, nút tìm ở thanh trên, nút đầu màn; nút mở hộp không trùng
  chữ đầu với nút gửi.

«Cùng loại» đo theo hạng (dòng sổ `d-20261204T110519Z-7`): mỗi khung nhìn (trang, ngăn, hộp) tối đa một nút nền đặc; các
nút phụ cùng một chỗ phải cùng cao và cùng kiểu tô. Kiểu tô đọc từ kiểu đã tính, theo thứ tự: có viền (bề dày > 0, màu không trong suốt) → viền — nút viền của shadcn có
nền `bg-background` nên viền phải xét trước nền; không viền mà nền khác nền của khung chứa → đặc; còn lại → không viền.
Đối chứng sống ở hộp «Lưu góc nhìn», sáng và tối.

Nút do ReUI tự sinh trong thành phần của kho (nút trong ô lịch, nút cuộn) không xét chỗ nhưng vẫn xét tên — đúng như bản đo
thử 27/11.

## Đi màn

- **Làn không cơ sở dữ liệu** (`tests/e2e/may-giu-nut.spec.ts`, cấu hình `playwright.config.ts`, bốn khổ): mọi màn
  `built` của sổ màn mở được không đăng nhập (đăng nhập, màn thử `proto/*`, trang khách), và Bảng hàng mẫu với bốn vai thay
  (`?role=`): màn, mở hồ sơ dòng đầu, mở từng nút có `aria-haspopup` (hộp, trình đơn) rồi Esc.
- **Làn có cơ sở dữ liệu** (`tests/e2e-db/may-giu-nut.spec.ts`, dự án `vai-<khổ>` của `playwright.db.config.ts`): bốn
  phiên đăng nhập thật của bốn vai, mọi màn nhân viên `built` vai ấy vào được (Bảng hàng, Đã gửi, Thành viên, Lớp của
  sàn, Nạp tệp, Hôm nay), cùng các bước mở. Liên hệ còn `planned`, chưa đi.
- Không bấm nút nào ghi dữ liệu: chỉ bấm nút mở (`aria-haspopup`, `[data-record-open]`) và Esc/«Đóng».
- Một màn `built` không được đi ở làn nào (không lý do bỏ của bộ đọc sổ màn) thì đỏ gọi tên màn.

Lõi luật là hàm thuần (`tests/e2e/nut-cho-luat.ts`): nhận danh sách nút đã đo, bản đồ chỗ, ngoại lệ, danh sách lệch; trả
danh sách chỗ lệch có tên luật. Bài đơn vị chạy lõi trên dữ liệu đo thật ghi lại từ một lượt (không tự dựng khuôn).
Bài trình duyệt có ca phá trên chính trang thật: dời một nút ra ngoài chỗ, đổi tên sang «Close», ép cao 30 px, thêm một nút
đặc thứ hai, đổi chữ nút gửi — mỗi ca đỏ với tên luật ghim.

## Cột «Chỗ»

Bài trình duyệt ghi `design/role-screen-buttons.cho.json` (ngoài git): mỗi màn × vai × nút (thao tác) → chỗ đo được ở mỗi
khổ. `tools/coverage_matrix/buttons.py` đọc tệp khi có và thêm cột «Chỗ»; không có tệp thì cột ghi «chưa đo»; `--check`
không so cột ấy (cột là số đo, không phải bảng quyền).

## Vùng tệp

Lộ trình: `tools/coverage_matrix/**`, `tests/e2e/**`, `design/role-screen-buttons.md`. Nới thêm (dòng sổ
`d-20261204T110550Z-13`): `tests/may-giu-nut-*.test.ts`, `tests/bo-nut-vai-man.test.ts`, `tests/e2e-db/may-giu-nut.spec.ts`,
một mẫu tên trong `playwright.db.config.ts`, `nut_ngoai_le` trong `design/screens/*.yaml`, một dòng `.gitignore`, chữ «…» ở
`src/components/candidate/grid-copy.ts` và `src/modules/company-config/ui/fee-copy.ts`. Không chạm tệp của VP10-4 (khung
hồ sơ, nút «Sửa», «Thêm căn», «Nạp tệp»).

## Chạy song song với VP10-4

VP10-4 đổi «Sửa» của hồ sơ căn, «Thêm căn» và «Nạp tệp». Máy đo đo theo luật, nên trước khi VP10-4 gộp các nút ấy hiện
thành chỗ lệch có tên hàng VP10-4 trong danh sách lệch; VP10-4 gộp trước thì VP12 lấy main mới, đo lại, gỡ các dòng hết
lệch. VP10-4 gộp sau thì danh sách lệch của VP12 đỏ «gỡ khỏi danh sách» trên nhánh của VP10-4 — chính là tín hiệu cho
VP10-4 gỡ dòng của mình.

## Luật sản phẩm

Không chạm SP-1 (không truy vấn), SP-3 (không nút gửi), SP-4 (trang khách chỉ được đọc, không đổi).

## Giới hạn

- Chữ tiếng Anh nhận theo danh mục từ có tên; từ ngoài danh mục lọt.
- Chữ gợi ý đo bằng rê chuột ở 1024 và 1440; điện thoại không có rê, chỉ đo tên đọc.
- Nút chỉ hiện sau một thao tác ghi (ví dụ hộp xác nhận xoá) không được mở.
