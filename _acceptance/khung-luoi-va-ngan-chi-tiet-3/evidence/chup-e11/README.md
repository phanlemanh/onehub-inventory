# Cách chụp khung của E11 (sau S4 vòng 3)

Giám sát G chọn lối 1 (dòng sổ `d-20261213T082138Z-60`): chụp đủ 13 khung E11 đặt tên vào `evidence/sau/` và
`evidence/truoc/`. Máy chụp: Mac Studio, ngày 2026-12-13, khoảng 08:21–08:24 UTC.

- `sau/`: cây của hàng ở `be7b3ac2` (đầu nhánh lúc chụp là commit sổ `8e292926`, chỉ thêm tệp hồ sơ).
- `truoc/`: cây tách ở main `f1a80b3e`, cùng `package-lock.json`.
- Mười hai khung chế độ mẫu: spec tạm `zz-chup-e11.spec.ts.txt`, chạy bằng
  `DATABASE_URL= npx playwright test -c playwright.config.ts … --project 1440`; cùng địa chỉ, khổ, sáng/tối ở hai cây.
- `goc-nhin-doi-360-sang.png`: chế độ mẫu không có góc nhìn đã lưu, nên khung này chụp trên làn Postgres của dãy A
  (`playwright.db.config.ts`, cổng 5597): `tests/e2e-db/goc-nhin.spec.ts` (giống hệt ở hai commit) nối thêm
  `zz-chup-e11-db-them.ts.txt`. Bộ dựng dùng `longViewChanged` của spec ấy: lưu góc nhìn tên dài ở 1440, mở ở 360,
  bấm nhóm theo toà. Ảnh «sau» còn nhãn gợi ý «Lọc» và thông báo đã lưu, vì chuột còn ở đó.
- Huy hiệu dev của Next.js bị ẩn bằng `nextjs-portal{display:none}` ở cả hai cây, để hai bộ ảnh so được với nhau.
- Hai spec tạm bị gỡ sau khi chạy, không commit vào `tests/`. `chay.sh.txt` là bộ chạy.

## Chụp lại cho S4 vòng 4

Lượt chạy lại vòng 3 đỏ E11 ở hai chỗ; vòng 4 sửa cả hai rồi chụp lại.

- A8: `middle()` cũ cuộn dải tab trạng thái, không cuộn lưới. Bản mới đi từ bảng lên tới phần tử cuộn ngang gần
  nhất, và kiểm rằng phần tử ấy chứa bảng và đã cuộn quá 40%. `bang-hang-1024-sang.png` chụp lại ở cả hai cây:
  `truoc/` ở main `f1a80b3e`, `sau/` ở `93e06518`.
- A9: chủ kho chọn lối 1 (h-103, dòng sổ `d-20261213T092037Z-61`): «Các lần chào» một dòng từ 414, hai dòng đều dưới
  414, ngày dd/mm/yy, giá · ngày không cắt. Ba khung `cac-lan-chao-*` của `sau/` chụp lại ở `93e06518`.
- Toàn bộ `sau/` chạy lại ở `93e06518` (09:22–09:23 UTC). Chín khung còn lại ra giống hệt từng byte.
- `chay.sh.txt` nay chạy một cây mỗi lần (`chay.sh <sau|truoc> <cây>`), và tự dựng spec làn Postgres từ
  `tests/e2e-db/goc-nhin.spec.ts` của cây ấy cộng `zz-chup-e11-db-them.ts.txt`. Nó vẫn đọc hai tệp spec từ thư mục
  nháp của phiên (biến `D`); bản trong thư mục nháp giống hệt từng byte với hai tệp `.txt` ở đây (phát hiện t3: xếp
  wont-fix).
