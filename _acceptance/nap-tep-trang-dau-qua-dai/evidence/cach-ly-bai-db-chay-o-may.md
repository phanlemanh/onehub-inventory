# Phần CI `cach-ly-bai-db` chạy ở máy (24/12)

Phần này của lượt CI 51347213236 (commit 8a1f7bd86) bị GitHub cắt hai lần ở trần 90 phút: lần 1 lúc 15:37Z, lần 2 lúc 17:08Z ngày 23/12. Mỗi lần 74/81 tệp đã xanh, 0 ca đỏ, và cùng bảy tệp cuối chưa chạy tới. Lượt dưới đây KHÔNG phải kết quả của CI.

- Bản đo: d4251d6de0ac109cc482302cb31126f4f42b3d10, cây sạch. Khác 8a1f7bd86 chỉ ở tệp hồ sơ của hàng này.
- Máy: Mini M6-01, 17:13:10Z đến 17:39:54Z ngày 23/12.
- Bài cách ly (`db/scripts/cach-ly.sh`): thoát 0, 80 ca đạt, nối bằng `quy_hang_login`.
- Bài cơ sở dữ liệu (`vitest.db.config.ts`): 81 tệp, 1.346 ca đạt, 0 đỏ, 0 bỏ qua. Số ca từng tệp đúng bằng lượt CI xanh của main 3806429ea.
- Mã thoát: luồng 1, 2, 3 đều 0. Danh sách tệp đọc từ cây, so đủ 81, mỗi tệp chạy đúng một lần, không chạy lại tệp nào.
- Khác CI: ba luồng trên ba Postgres 16 mới thay vì một luồng; psql chạy trong container; máy mini thay cho máy GitHub.

## Bảy tệp CI chưa chạy tới

| Tệp | Ca đạt | Giây | Luồng |
|---|---|---|---|
| `go-thanh-vien-pha.db.test.ts` | 9 | 31 | 1 |
| `go-thanh-vien.db.test.ts` | 9 | 31 | 1 |
| `khoa-ban-giao-pha.db.test.ts` | 7 | 23 | 3 |
| `mat-khau-vai-dang-nhap.db.test.ts` | 3 | 0 | 3 |
| `nap-mau-dev.db.test.ts` | 3 | 11 | 2 |
| `nhan-can-doi-nguoi-giu-pha.db.test.ts` | 5 | 20 | 1 |
| `vai-dang-nhap-thu.db.test.ts` | 2 | 0 | 3 |

## 74 tệp còn lại

| Tệp | Ca đạt | Giây | Luồng |
|---|---|---|---|
| `anh-can.db.test.ts` | 23 | 70 | 2 |
| `bang-hang-ma-can-tron.db.test.ts` | 12 | 50 | 2 |
| `bang-hang-that.db.test.ts` | 17 | 60 | 2 |
| `bang-quyen-api.db.test.ts` | 6 | 23 | 2 |
| `bang-quyen.db.test.ts` | 24 | 81 | 2 |
| `bo-truong-theo-loai-hinh.db.test.ts` | 12 | 36 | 2 |
| `cach-ly-dich.db.test.ts` | 10 | 11 | 1 |
| `cach-ly-hai-luot.db.test.ts` | 9 | 272 | 3 |
| `cach-ly.db.test.ts` | 18 | 404 | 2 |
| `can-cho-hoi-quyen-mot-lan.db.test.ts` | 4 | 13 | 2 |
| `can-cho-khop-muon-du-an.db.test.ts` | 4 | 13 | 3 |
| `can-cu-tra-gia.db.test.ts` | 69 | 5 | 1 |
| `chu-khong-sieu-cap.db.test.ts` | 4 | 6 | 3 |
| `cwv-nguoi-dung-that.db.test.ts` | 9 | 0 | 1 |
| `dang-nhap.db.test.ts` | 20 | 12 | 1 |
| `danh-muc-thap-tang.db.test.ts` | 26 | 87 | 3 |
| `danh-muc.db.test.ts` | 20 | 4 | 2 |
| `dat-va-duong-thap-tang.db.test.ts` | 26 | 79 | 1 |
| `doc-trang-thai-lateral.db.test.ts` | 1 | 0 | 2 |
| `dong-hop-xoa.db.test.ts` | 4 | 0 | 3 |
| `du-an-cho-hoi-quyen-mot-lan.db.test.ts` | 5 | 16 | 2 |
| `du-an-cho-khop.db.test.ts` | 48 | 149 | 2 |
| `du-lieu-thu-buoc.db.test.ts` | 24 | 93 | 3 |
| `du-lieu-thu.db.test.ts` | 11 | 38 | 3 |
| `gan-can-tra-mot-tin.db.test.ts` | 12 | 38 | 1 |
| `ghep-cot-noi-ro-ly-do-chan.db.test.ts` | 5 | 17 | 3 |
| `ghi-cuoc-goi-moi-trang-thai.db.test.ts` | 53 | 4 | 1 |
| `ghi-cuoc-goi.db.test.ts` | 91 | 4 | 1 |
| `goc-nhin.db.test.ts` | 14 | 41 | 2 |
| `gui-link-cua-ghi.db.test.ts` | 5 | 19 | 3 |
| `gui-link-quyen-xem.db.test.ts` | 3 | 9 | 3 |
| `hoan-tac-lan-nhap-lon.db.test.ts` | 6 | 121 | 2 |
| `hoi-quyen-mot-lan-moi-luat.db.test.ts` | 8 | 20 | 2 |
| `hom-nay.db.test.ts` | 7 | 0 | 1 |
| `khoa-ban-giao.db.test.ts` | 19 | 65 | 1 |
| `khoa-khop-can.db.test.ts` | 12 | 243 | 2 |
| `lich-su-cua-can.db.test.ts` | 17 | 59 | 1 |
| `lich-su-muc-thue-phi.db.test.ts` | 15 | 20 | 2 |
| `lien-he.db.test.ts` | 38 | 6 | 1 |
| `lop-rieng.db.test.ts` | 13 | 43 | 1 |
| `ma-can-khong-co-day.db.test.ts` | 44 | 23 | 2 |
| `migrate-so-thieu.db.test.ts` | 2 | 8 | 2 |
| `moi-nguoi.db.test.ts` | 20 | 106 | 1 |
| `mot-can-mot-lan-chao.db.test.ts` | 17 | 8 | 3 |
| `nap-tep-ai-de-xuat.db.test.ts` | 21 | 94 | 3 |
| `nap-tep-ap-giong-truoc.db.test.ts` | 2 | 9 | 2 |
| `nap-tep-ap-theo-lo.db.test.ts` | 1 | 10 | 2 |
| `nap-tep-boi-canh.db.test.ts` | 77 | 356 | 3 |
| `nhac-coc-tam-ngung-gia.db.test.ts` | 1 | 0 | 1 |
| `nhac-coc-tam-ngung.db.test.ts` | 2 | 0 | 1 |
| `nhan-can-doi-nguoi-giu.db.test.ts` | 11 | 39 | 1 |
| `nhap-excel.db.test.ts` | 40 | 152 | 3 |
| `nhap-tep-co-khong-doc-dung-nghia.db.test.ts` | 20 | 87 | 1 |
| `nhap-tep-co-khong-giu-chu.db.test.ts` | 16 | 63 | 3 |
| `nhap-tep-ghep-cot.db.test.ts` | 11 | 59 | 3 |
| `nhap-tep-gia-tri-nhom.db.test.ts` | 14 | 76 | 2 |
| `nhap-tep-gia-tri.db.test.ts` | 5 | 24 | 2 |
| `nhap-tep-tach-o.db.test.ts` | 34 | 142 | 1 |
| `nhat-ky-quan-tri.db.test.ts` | 22 | 69 | 1 |
| `sao-luu.db.test.ts` | 12 | 5 | 1 |
| `so-chu-nha.db.test.ts` | 14 | 43 | 3 |
| `so-do-bo-nguoi-da-khoa.db.test.ts` | 3 | 0 | 3 |
| `so-do-dot-bo-sheet.db.test.ts` | 6 | 0 | 2 |
| `sua-ca-ho-so.db.test.ts` | 5 | 16 | 3 |
| `sua-go-xoa-du-lieu.db.test.ts` | 76 | 22 | 3 |
| `ten-du-an-can-cho.db.test.ts` | 10 | 35 | 3 |
| `them-can-anh-theo-tin.db.test.ts` | 1 | 4 | 2 |
| `them-can-tren-luoi.db.test.ts` | 9 | 30 | 3 |
| `them-can.db.test.ts` | 16 | 54 | 3 |
| `thu-quyen-vai-cong-khai.db.test.ts` | 4 | 4 | 3 |
| `thue-phi.db.test.ts` | 8 | 23 | 1 |
| `tin-rao-gia-tri-rieng.db.test.ts` | 16 | 55 | 2 |
| `vai-dang-nhap.db.test.ts` | 8 | 0 | 1 |
| `xoa-du-lieu-khong-sot.db.test.ts` | 36 | 1 | 2 |
