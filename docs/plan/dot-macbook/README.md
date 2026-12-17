# Gói đợt macbook

Đợt Điều phối – Thợ chạy trên MacBook Pro, song song với đợt `studio` của cụm Mac Studio và Mac mini (quyết định
`wiki/decisions/0067-hai-may-hai-dot.md`). Chủ kho chia lại việc của mốc «Ra mắt 21/12» cho hai cụm ngày 2026-12-17
(«Đồng ý cách chia»):

- Cụm 1, Mac Studio và Mac mini: `NT-G`, `18d`, `NT-K`, `NT-K2`, `NT-C`, `NT-C2`, `NT-C3`. Đó là các việc chạm Bảng hàng
  (`src/modules/listings/**`), danh mục (`src/modules/catalog/**`), nạp tệp (`src/modules/imports/**`) và lớp gọi AI
  (`src/ai/**`).
- Cụm 2, MacBook Pro, tức gói này: `18e` → `18c` và `20` → `20a`. Không hàng nào khai vùng trong bốn thư mục trên.

Ngày 2026-12-18 chủ kho đưa thêm 13 hàng vào mốc «Ra mắt 21/12» («Ép cả 13 vào 21/12») và chia cho hai cụm:

- Cụm 1 thêm `DT-1` tới `DT-8` (dãy giữ tươi và đưa hàng: hồ sơ căn, Thêm căn, ghi cuộc gọi, máy chủ của tin, danh mục,
  ontology, migration).
- Cụm 2 thêm `BH-1` tới `BH-5` (dãy bố cục Bảng hàng: cột trái, lưới, công cụ trên bảng, bề rộng cột). Năm hàng này vào
  `src/modules/listings/**` và `src/components/candidate/**`, nhưng chỉ ở các tệp mà luật 28 kể tên.

Chủ kho duyệt hàng, Cổng Đáng của từng hàng và quyền tự merge ở thẻ khởi tạo của `/dispatch:open macbook`, không phải ở
đây.

Hai cụm chỉ gặp nhau qua GitHub: PR nháp cho tệp đang chạm, một bảng trạng thái mỗi máy, phiếu hỏi cho xung đột.
Luật đầy đủ ở `LUAT-rieng.md`, luật 17–27.

## Điều kiện trước khi mở

1. Gói này đã vào `main` trên GitHub, và checkout chính trên MacBook Pro đã kéo `main` về tới bản ấy.
2. MacBook Pro đã có bản sao kho, `make setup`, Docker đang chạy, trình duyệt Playwright đã cài, và khoá ReUI trong Keychain.
3. MacBook Pro đăng nhập một tài khoản Claude khác với tài khoản Mac Studio đang dùng cho đợt của nó.
4. Hai issue «Bảng máy: MacBook Pro» và «Bảng máy: Mac Studio» và ba nhãn `hoi:mac-studio`, `hoi:macbook`, `can-chu-kho` đã có trên kho.
5. Kit `delivery-loop` trên MacBook Pro đã ở bản 3.9.0. Chủ kho tự nâng; phiên không tự nâng, và không nâng giữa một
   lượt S4 (luật 15).
6. Mở hay thêm hàng từ một phiên mới ở checkout chính trên MacBook Pro, để nạp gói `dispatch`.

## Hai lối vào

Chọn theo tình trạng đợt `macbook` cũ trên MacBook Pro.

**(a) Đợt `macbook` cũ còn chạy.** Không mở lại. Phiên giám sát của máy ấy thêm từng hàng vào đợt đang chạy, đúng thứ
tự dưới đây, mỗi lần một dòng. Đợt cũ có sẵn dãy I và V nên lệnh không cần dãy mới; dãy P của đợt cũ để trống.

```bash
node <thư mục đợt>/loi/dieu-phoi.mjs hang them 18e --day I --ranh-gioi '_acceptance/xoa-du-lieu-khong-sot/**,src/modules/contacts/**,src/app/api/v1/contacts/**'
```

```bash
node <thư mục đợt>/loi/dieu-phoi.mjs hang them 18c --day I --ranh-gioi '_acceptance/go-thanh-vien/**,src/modules/identity/**,src/app/(app)/settings/members/**,src/app/api/v1/members/**'
```

```bash
node <thư mục đợt>/loi/dieu-phoi.mjs hang them 20 --day V --ranh-gioi '_acceptance/so-do-dot-bo-sheet/**,tools/so-do/**,mk/so-do.mk'
```

```bash
node <thư mục đợt>/loi/dieu-phoi.mjs hang them 20a --day V --ranh-gioi '_acceptance/cwv-nguoi-dung-that/**,src/app/layout.tsx,src/app/api/v1/web-vitals/**,tools/so-do/**'
```

Lệnh `hang them` đọc mã và slug từ `docs/plan/lo-trinh.json` của checkout chính, nên điều kiện 1 phải xong trước. Lệnh
không tự ghi thứ tự từ `dung_tren` của lộ trình: hàng thêm sau đứng sau trong dãy, vì vậy `18e` trước `18c` và `20` trước
`20a`. Thêm một hàng thì sửa dòng «hàng kế» trên bảng của máy (luật 22).

**(b) Đợt `macbook` cũ đã đóng.** Mở đợt mới từ gói này: `/dispatch:open macbook`. Thẻ khởi tạo liệt bốn hàng ở hai dãy.
Nếu thư mục đợt cũ còn trên máy, lệnh mở từ chối và nêu đường dẫn; dọn thư mục ấy hay mở bằng tên khác là việc của chủ
kho.

**Cổng Đáng, ở cả hai lối.** Kit 3.9.0 chỉ giao một hàng mang mã lộ trình khi ô `_acceptance/<slug>/opportunity.md` của
hàng có `decision: build`. Chữ `build` là của chủ kho: cho ở thẻ khởi tạo (lối b), hoặc trong phiên của dãy khi hàng tới
lượt (lối a). Phiên không tự điền. Hàng chưa có chữ ấy thì dãy nghỉ, không có chip.

## Dãy

| Dãy                     | Hàng lúc mở | Hàng thêm sau (luật 22) | Vì sao chung dãy                                         |
| ----------------------- | ----------- | ----------------------- | -------------------------------------------------------- |
| I · quản trị và dữ liệu | 18e → 18c   | —                       | Xoá dữ liệu của một người, rồi gỡ thành viên khỏi sàn    |
| V · vận hành và số đo   | 20 → 20a    | —                       | Số đo đợt, rồi số đo tốc độ trang; cùng `tools/so-do/**` |

Thứ tự trong dãy do `uu_tien` trong `hang-viec.json` giữ. `20a` đứng trên `20` trong lộ trình, nên bộ đọc gói còn tự ghi
`sau: 20` cho nó. `18c` không đứng trên `18e`; hai hàng chung dãy để mỗi lúc chỉ một hàng chạm lớp dữ liệu người dùng.

Bốn hàng không chờ hàng nào của cụm Mac Studio: `18e` đứng trên `18b`, `18c` trên `18a`, `20` trên `16a`, cả ba đã gộp
vào `main`. Gói không còn hàng «thêm sau», nên lúc mở thẻ khởi tạo không in dòng «bỏ qua» nào. Dãy P của gói cũ đã bỏ:
các hàng gửi link cho khách đã gộp hoặc không còn trong lộ trình.

## Vùng tệp

Mỗi hàng khai vùng riêng (`ranh_gioi`) trong `hang-viec.json`, theo luật 25: thư mục hồ sơ của hàng, cộng `vung` của
hàng ấy trong `docs/plan/lo-trinh.json`. Bộ phát lịch giữ một hàng khi vùng riêng của nó trùng tệp của một PR đang mở.

- `tools/so-do/**`, `mk/so-do.mk` và `src/app/api/v1/web-vitals/**` chưa có tệp nào trên `main`: đó là chỗ hàng `20` và
  `20a` tự thêm.
- `src/modules/identity/**` của `18c` chứa các bài đếm ô quyền mà hàng `NT-G` của Mac Studio cũng sửa. Khi PR của `NT-G`
  chạm các tệp ấy còn mở, bộ phát lịch giữ `18c` tới lúc PR ấy gộp; đó là luật 21, không cần ai làm gì. Cách đếm lại số ô
  ở luật 27.
- `18e`, `18c` và `20a` có thể cần migration. `db/migrations/**` không nằm trong vùng của hàng nào; số migration đã giữ
  trước cho từng hàng ở luật 27.

Vùng của bốn hàng là ước lượng trước Cổng Phạm vi. Thợ báo giám sát các tệp hợp đồng nêu mà nằm ngoài vùng đã khai; giám
sát thêm bằng `hang vung <mã> --vung <glob,glob>` trước khi thợ chạm. Tệp nằm trong vùng hàng đang dở của cụm Mac Studio
thì mở phiếu hỏi (luật 23), không tự thêm.
