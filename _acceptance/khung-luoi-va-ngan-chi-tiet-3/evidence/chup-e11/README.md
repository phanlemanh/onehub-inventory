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
