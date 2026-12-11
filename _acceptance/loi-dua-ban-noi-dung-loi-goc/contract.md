---
schema_version: 1
feature: Người vận hành đưa bản lên mà gặp lỗi vai đăng nhập thì lệnh và sổ tay nói đúng lỗi gốc — cửa cách ly từ chối vai thì không bảo chờ rồi chạy lại; đăng nhập thử hỏng vì mạng hay hết giờ thì in lý do thật thay vì coi là mật khẩu chưa khớp
slug: loi-dua-ban-noi-dung-loi-goc
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [cli, docs]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-08
design_doc: _acceptance/loi-dua-ban-noi-dung-loi-goc/design.md
---

# Acceptance Contract: loi-dua-ban-noi-dung-loi-goc

## Context

Hàng 22a của lộ trình. Ngày 29/11, ở Cổng Bằng chứng của hàng «Vai đăng nhập không đặt lại» (PR #143), chủ kho chọn «mở
hợp đồng mới» cho ba mục ngoài hợp đồng (`_acceptance/vai-dang-nhap-khong-dat-lai/decisions.jsonl`
d-20261129T110356Z-29, -30, -31). Giám sát đợt gom ba mục thành một hàng (G-2911-96):

1. Cửa cách ly từ chối vai nối thì bước `kiem-nhanh` đỏ ngay, nhưng hàng sổ tay của nó vẫn nói máy đã chờ khoảng bốn
   phút và bảo đợi, chạy lại, rồi xoay mật khẩu (`docs/van-hanh/dua-ban-len.md`).
2. Đăng nhập thử của bước `vai-dang-nhap` hỏng vì mạng, hết giờ hay bộ gom kết nối trả lỗi khác thì bị đọc như «mật khẩu
   chưa khớp»; máy đặt mật khẩu, chờ, và nếu vẫn hỏng thì đỏ sau khoảng bốn phút mà không nói lỗi gốc
   (`tools/deploy/len-ban.mjs`).
3. Chữ lý do mà `kiem-nhanh` đọc lại («vai: không nối được cơ sở dữ liệu») được gõ tay trong bài kiểm; trang sức khoẻ
   đổi chữ thì máy thôi chờ mà bài vẫn xanh (`tools/deploy/deploy.test.ts`).

Không mục nào làm bản hỏng lên bản thật: lệnh vẫn đỏ, tên miền không đổi. Ô cơ hội:
`_acceptance/loi-dua-ban-noi-dung-loi-goc/opportunity.md` (quyết `build`, Manh Phan, 07/12).

Source input: ô cơ hội của hàng 22a và ba mục ngoài hợp đồng của `_acceptance/vai-dang-nhap-khong-dat-lai/review-findings.md`.

Luật sản phẩm chạm: SP-1 — chỉ ở chỗ sổ tay gọi tên lỗi cách ly; hàng không đổi cửa truy vấn hay luật cách ly nào.

## Criteria

- AC-1: Given trang sức khoẻ của bản mới trả `ok: false` với lý do của cửa cách ly
  (`cửa từ chối vai nối <vai>: <lý do> — nối bằng quy_hang_login`, chữ sinh từ chính mô-đun sức khoẻ); When chạy
  `make deploy` với máy giả; Then bước `kiem-nhanh` đỏ ở lần đọc đầu, và dòng đỏ ấy khớp đúng MỘT hàng của bảng «Đỏ thì
  làm gì» trong `docs/van-hanh/dua-ban-len.md`; hàng ấy gọi đây là lỗi cách ly giữa các sàn (SP-1), bảo không đưa bản
  lên, không tự sửa trên cơ sở dữ liệu, báo người giữ kho mã kèm nguyên dòng — và KHÔNG bảo đợi, chạy lại hay xoay mật
  khẩu.
- AC-2: Given tập lý do `vai` mà mô-đun sức khoẻ xuất ra (rút từ chính mô-đun, không gõ tay: không nối được cơ sở dữ
  liệu · cửa từ chối vai · chưa cấu hình cơ sở dữ liệu · không đọc được cấu hình) cộng một lý do rỗng; When chạy
  `make deploy` với máy giả cho từng lý do và đọc dòng đỏ `kiem-nhanh` trên đầu ra thật của lượt; Then mỗi dòng khớp
  đúng một hàng sổ tay, và chỉ hàng của «không nối được cơ sở dữ liệu» có câu dặn đợi, chạy lại hay xoay mật khẩu (câu
  dặn = mệnh đề mở đầu bằng một trong ba động từ ấy mà không có «không» đứng trước, không phân biệt hoa thường). Mô-đun
  sức khoẻ trả một lý do ngoài tập xuất thì bài kiểm của nó đỏ.
- AC-3: Given đăng nhập thử của bước `vai-dang-nhap` hỏng vì mật khẩu chưa khớp (mã Postgres 28P01); When chạy
  `make deploy`; Then nhật ký lỗi in đúng dòng `deploy <ENV>: vai-dang-nhap đặt mật khẩu — vai chưa đăng nhập được bằng
  mật khẩu này`, bước đặt mật khẩu một lần rồi chờ như trước vòng này.
- AC-4: Given đăng nhập thử hỏng vì lý do khác mật khẩu (từ chối nối, hết giờ, bộ gom trả mã khác), với thông điệp lỗi
  chứa giá trị khoá; When chạy `make deploy` ở `staging` và `production`; Then nhật ký lỗi in một dòng
  `deploy <ENV>: vai-dang-nhap đặt mật khẩu — đăng nhập thử lỗi khác mật khẩu: <lý do>` với mọi giá trị khoá thay bằng
  `***`, và bước vẫn đặt mật khẩu rồi chờ như trước vòng này.
- AC-5: Given đã đặt mật khẩu mà đăng nhập thử vẫn hỏng tới trần chờ; When lượt đỏ; Then dòng đỏ của bước là
  `deploy <ENV>: vai-dang-nhap ĐỎ — đã đặt mật khẩu mà vai đăng nhập vẫn chưa đăng nhập được sau <giây> giây — lỗi
  cuối: <lý do đã che>`, dòng cuối vẫn `DỪNG ở vai-dang-nhap — tên miền không đổi` (chờ Hỏi-1 của Cổng Phạm vi),
  không bước nào sau chạy; và hàng sổ tay của dòng đỏ ấy phân hai ca: lỗi cuối «mật khẩu chưa khớp (28P01)» → lời dặn
  hiện có; lỗi khác → đọc lý do in trong dòng, kiểm `MIGRATE_DATABASE_URL`, đường mạng và bộ gom trước; chỉ khi lý do
  nhắc xác thực mật khẩu mới làm như ca mật khẩu.
- AC-6: Given mọi ca của AC-3, AC-4, AC-5 với thông điệp lỗi chứa `LOGIN_DB_PASSWORD`, `MIGRATE_DATABASE_URL` hay
  chuỗi nối của vai đăng nhập; When đọc toàn bộ stdout, stderr của lượt và dòng lệnh của mọi tiến trình con; Then không
  giá trị nào trong ba giá trị ấy, kể cả dạng mã hoá phần trăm của mật khẩu, xuất hiện.
- AC-7: Given chữ lý do «không nối được cơ sở dữ liệu» là hằng xuất của mô-đun sức khoẻ; When bài kiểm đưa bản dựng sức
  khoẻ bản mới từ chính `healthOf` với một kết nối hỏng; Then `kiem-nhanh` đọc lại và đạt ở lần đọc thứ ba; và trên bản
  sao đổi chữ của hằng ấy (luật đọc lại giữ nguyên) bài kiểm đỏ với tên ca của nó.
- AC-8: Given một Postgres thật; When đăng nhập thử bằng mật khẩu sai, tới một cổng đóng, và tới một máy nhận kết nối mà
  không trả lời; Then lần một được phân «mật khẩu chưa khớp» (28P01), hai lần sau được phân «lỗi khác mật khẩu» và lý do
  gọi tên đúng loại lỗi (từ chối nối · hết giờ). Việc che khoá do AC-6 bảo đảm, không đo ở đây.

## Coverage

Quét không gian AC bằng bảng hình thái (morphological-scan, preset test-matrix), làm tay trong bước thiết kế:

| Trục | Giá trị |
|---|---|
| Bước | `vai-dang-nhap` (đăng nhập thử) · `kiem-nhanh` (sức khoẻ bản mới) |
| Lý do gốc | mật khẩu chưa khớp (28P01) · từ chối nối · hết giờ · bộ gom trả mã khác · cửa từ chối vai (SP-1) · chưa cấu hình · không đọc được cấu hình · không nối được |
| Nơi nói | dòng nhật ký lỗi · dòng đỏ của bước · hàng sổ tay |
| Môi trường | staging · production |
| Khoá | thông điệp lỗi có / không chứa giá trị khoá |

Ô lõi: `vai-dang-nhap` × bốn lý do đăng nhập × ba nơi nói (AC-3, AC-4, AC-5, AC-8); `kiem-nhanh` × bốn lý do sức khoẻ ×
dòng đỏ và sổ tay (AC-1, AC-2); khoá × mọi dòng (AC-6); nguồn chữ lý do (AC-7). Ô `kiem-nhanh` × «sức khoẻ không trả
lời», «env khác», «commit khác» đã có hàng sổ tay riêng và bài kiểm từ hàng trước — ngoài vùng.

Thước CE: mỗi lý do gốc trong bảng có ít nhất một AC gọi tên nó; mỗi nơi nói có ít nhất một AC đo nó.

## Đường đo

| Ngưỡng của ô cơ hội | Số từ đâu | AC bảo đảm |
|---|---|---|
| Sổ tay có hàng riêng cho lời từ chối của cửa cách ly: dừng và kiểm cách ly, không bảo chờ, chạy lại hay xoay mật khẩu | bài kiểm khớp dòng đỏ ↔ hàng sổ tay (E1, E2) | AC-1, AC-2 |
| Đăng nhập thử hỏng vì lý do khác mật khẩu thì nhật ký in lý do đã che khoá, và lượt đỏ thì dòng cuối nói lỗi gốc | ca máy giả (E3, E4, E5) và Postgres thật (E8); «dòng cuối» đọc theo Hỏi-1 | AC-3, AC-4, AC-5, AC-8 |
| Chữ lý do mà bước kiểm nhanh chờ lấy từ chính mô-đun sức khoẻ, đổi chữ ở đó thì bài kiểm đỏ | ca healthOf + bản sao phá (E7) | AC-7 |
| Không khoá nào lên nhật ký hay dòng lệnh | quét đầu ra và nhật ký lệnh của máy giả (E6) | AC-6 |

## Out of scope

- Dừng sớm khi đăng nhập thử lỗi vì mạng: bước vẫn đặt mật khẩu và chờ như hàng trước đã duyệt; vòng này chỉ nói lý do.
- Sửa hai mục Known limits khác của hàng «Vai đăng nhập không đặt lại» (số bài kiểm trong trang sự cố; câu cũ ở hàng
  sổ tay `cach-ly` «vai đăng nhập không nối được»).
- Đổi dòng `DỪNG ở <bước> — tên miền không đổi`, hay đổi chữ lý do mà trang sức khoẻ trả về.
- Đổi cửa truy vấn, luật cách ly hay bộ kiểm cách ly (SP-1).
- Đổi kiểu trả về của `loginRoleSignsIn` (bài Postgres thật của hàng trước gọi nó).
- Đo lỗi sai mật khẩu đi qua bộ gom Supabase thật: máy không có bộ gom ở đây; E8 đo Postgres của dãy. Lỗi mang mã khác
  28P01 vẫn được in nguyên lý do, và sổ tay không khẳng định nó không phải mật khẩu.

## Notes

- Ranh giới của hàng: `_acceptance/loi-dua-ban-noi-dung-loi-goc/**`, `tools/deploy/**`, `docs/van-hanh/**`,
  `src/modules/identity/health.ts`, `src/modules/identity/health.test.ts`.
- Hàng 15 (#204) đã gộp trước; nhánh cắt từ `origin/main` ae2d5450.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-09:
  - Ngoài-1: Đặt giờ chờ đăng nhập thử là số âm thì bước kiểm vai đăng nhập có thể treo thay vì báo lỗi, và biến ấy chưa có trong danh sách biến tuỳ chọn ở đầu tệp.
  - Ngoài-3: Vài dòng đỏ hiếm của bước vai đăng nhập và bước đẩy biến khớp hai hàng sổ tay cùng lúc; các lỗi chính của hàng này khớp đúng một hàng.
  - Ngoài-4: Phần mô tả chiều đỏ trong tệp tiêu chí hứa nhiều hơn bản đo hai chiều thật sự chạy (E1, E5 mỗi eval một chỗ phá).
