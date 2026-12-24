# Nháp: tách DT-11 làm hai phần

Bản nháp, chưa có hiệu lực: `contract.md` đã duyệt vẫn là bản đang dùng. Chủ kho đã chốt ngày 22/12: «nếu NT-D chưa vào main trước trưa
24/12 thì tách, đưa phần đầu lên trước». Trước giờ ấy không tách. Khi tách, chủ kho duyệt lại hợp đồng phần đầu ở Cổng Phạm vi.

## Phần đầu: chọn dự án VNRE

Giữ slug `danh-muc-du-an-vnre`. Cắt từ `main`, không cần mã của NT-D hay DT-9.

### Người dùng nhận được gì

- Đầu chủ gõ tên ở ô Dự án của bản nháp, hồ sơ và hộp «Gán dự án» thì thấy dự án của VNRE, kèm phường khi có. Chọn, lưu, tải lại thì căn
  mang đúng dự án ấy.
- Hai dự án cùng tên hiện thành hai dòng phân biệt được.
- VNRE hỏng hay hết lượt thì ô vẫn chạy, vì danh sách đã nằm trong danh mục dùng chung.

### Người dùng chưa nhận được gì

- Chưa nối được dự án sàn tự tạo với danh mục. Muốn chuyển căn thì vẫn tích từng căn rồi gán, như hôm nay.
- Cài đặt chưa có phần «Dự án chờ khớp».

### Migration

Chỉ `069_nguon_du_an.sql`: một bảng mới, chỉ trỏ tới `catalog_nodes`. Đã áp thử 069 trước, rồi 066–068, rồi 070: lược đồ cuối giống hệt
khi áp theo thứ tự số.

### Tiêu chí

Giữ nguyên số để phép đo và sổ quyết định vẫn trỏ đúng.

| Tiêu chí | Phần đầu | Chuyển sang phần nối |
| --- | --- | --- |
| AC-1, AC-2, AC-4 | nguyên văn | |
| AC-3 | nguyên văn, trừ một vế | «hoặc đã nối tên của mình vào đó» |
| AC-8 | vai của ứng dụng không ghi được danh mục dùng chung; trang khách và bản chép không mang phường, chủ đầu tư, số toà, mã VNRE hay chữ «VNRE» | quyền nối và gỡ của bốn vai; hai sàn; tên gọi riêng của sàn |
| AC-9 | thêm căn, sửa hồ sơ, gán dự án, nạp tệp và nạp danh mục từ tệp chạy như cũ; 1.000 dự án thì trung vị 20 lượt tìm không quá 300 ms | `listings` thôi đọc thẳng bảng tên dự án; Cài đặt thôi tải trọn danh sách dự án; bàn phím, axe và bốn khổ của màn nối |
| AC-5, AC-6, AC-7, AC-10 | | trọn |

### Phép đo

| Phép đo | Ở phần đầu |
| --- | --- |
| E1, E2, E3, E4, E6, E7, E15, E20 | nguyên |
| E5 | bỏ sàn thứ ba, sàn đã nối tên |
| E12 | chỉ còn bộ kiểm cách ly và ca vai ứng dụng chỉ đọc |
| E13 | bỏ căn đến qua tên gọi riêng |
| E14 | giữ vế bài cũ, bỏ hai vế quét nguồn; `rang/bai-cu.mjs` đã viết cho gốc `main` |
| E16 | chỉ còn ô Dự án có hai dự án trùng tên: 360 và 1440, sáng và tối |
| E8–E11, E17–E19, E21, E22 | chuyển sang phần nối |

### Đã chạy thử ở `ca5d90228`, Mini M6-01, 22/12

Số thử, không phải bằng chứng chấm. Sáu tệp Postgres: 142 ca đạt. Bộ cách ly: 79 ca đạt. Trình duyệt AC-4 ở 360 và 1440: đạt.
Chưa chạy: trọn `tests/db`, `make check`, `make e2e`.

### Giới hạn người duyệt cần thấy

- Hai dự án cùng tên mà có toà cùng tên thì cây địa lý ở Bảng hàng gộp làm một. Căn vẫn ghi đúng dự án. Phần nối sửa một phần chỗ này.
- Bản thử chỉ có dự án VNRE khi `deploy.yml` truyền `VNRE_API_KEY` và chủ kho đã đặt khoá. Thiếu thì bước nạp bỏ qua, nói một dòng.
- `db/tests/cach-ly.sql` thêm một dòng: `catalog_project_sources` vào danh sách bảng dùng chung, không thuộc sàn nào. Tệp này chưa có trong bảng
  «Bài cũ đổi» của hợp đồng đã duyệt, nên phải nêu tên trên thẻ.
- Tệp của kho bị bỏ vì trùng tên làm lệnh nạp thoát mã 3; lúc đưa bản lên thì đi tiếp kèm một dòng cảnh báo.

### Còn phải làm

1. Xong ngày 23/12: quyết định 0089, trang wiki, `make log`, `Subdivision.yaml`, `make gen`.
2. Lời hẹp của E5, E12, E13, E16 trong `evals.yaml`. Bài chụp ô Dự án đã viết, chưa chạy lần nào. (`rang/bai-cu.mjs` đã xong; phần Postgres
   của nó chưa chạy trọn.)
3. `chung-minh-man.md` chỉ còn màn Bảng hàng; bỏ `company-layer` khỏi `screens`.
4. `contract.md` và `evals.yaml` theo bảng trên, rồi trình thẻ.

## Phần nối: đưa dự án sàn tự tạo về danh mục

Slug đề xuất `noi-du-an-voi-danh-muc`, cần một hàng riêng trong lộ trình. Chờ NT-D rồi DT-9 vào `main`.

- **Người dùng nhận được:** nối một lần thì mọi căn của dự án chuyển theo; gỡ nối được; tên cũ của sàn vẫn dùng được khi gõ và khi nạp tệp.
- **Migration:** `070_noi_du_an.sql`.
- **Tiêu chí:** AC-5, AC-6, AC-7, AC-10, và các vế đã chuyển của AC-3, AC-8, AC-9.
- **Mã:** đã viết ở nháp ghép `f525d97cf`, chỉ trên máy.
- **Bài cũ đổi:** hợp đồng đã duyệt chưa cho sửa `tests/e2e-db/luoi-mot-kieu.spec.ts` lẫn `tools/e2e_templates/e2e-templates.test.ts`. Phần nối
  cần cả hai: thêm một lưới vào bài thứ nhất làm ba số dòng của bảng phép chờ ở bài thứ hai dịch đi. Phần đầu không đụng hai tệp ấy.
