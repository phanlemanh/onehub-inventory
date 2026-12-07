---
slug: sua-nhanh-tren-dien-thoai
at: 2026-12-07T12:17:32.488Z
sha: b5afa60322e3f350128110db5d3d855591c98af1
nen: do
cong_cu: xanh
suite: do
luoi: xanh
engine: xanh
---

## Dòng đỏ

- nen suite: DO SAN executors.script.e2e ma 2

## Dòng vàng

- không có

## Ghi chú về dòng đỏ

- Ba ca đỏ của bộ e2e đều là `tests/e2e/may-giu-nut.spec.ts:98` «lan khong phien» ở 1024 và 1440, mỗi ca hết giờ sau 30
  giây. Chúng đo lúc máy quá tải: đường nền `make e2e` 45 phút chạy cùng lượt ghim lại của dãy L (#208), và lượt ấy cũng
  đỏ đúng ca này ở 1440 vì hết giờ. Đây không phải lỗi sẵn của main. Sau khi giám sát báo «208 đã gộp» và máy rảnh, đo lại
  riêng ba ca ấy, rồi sửa tệp này theo kết quả.

## Đo lại ba ca đỏ trên máy rảnh

- Lúc 2026-12-07T14:19Z, commit `03ad85cb` (mã nguồn và bộ kiểm trùng `b5afa603` của đường nền), giữ khoá s4, không
  dãy nào khác chạy bộ kiểm. Lệnh: `DATABASE_URL= npx playwright test tests/e2e/may-giu-nut.spec.ts:98 --project 1024
  --project 1440` — cùng biến môi trường như `executors.script.e2e`, chỉ một tệp spec.
- Kết quả: 22/22 xanh. Ba ca từng đỏ nay xanh: `inventory × ListAgent` 1024 (21,0 giây), `inventory × ListAgent` 1440
  (21,2 giây), `inventory × TeamLead` 1440 (20,6 giây). Dòng đỏ của bộ e2e ở trên là do tải máy, không phải lỗi sẵn của
  main.
- Ba ca này chỉ còn khoảng 9 giây dư so với trần 30 giây, nên khi máy chạy hai bộ trình duyệt cùng lúc chúng dễ hết giờ.
  Phần đầu tệp (`suite: do`) là kết quả máy ghi lúc 12:17Z và giữ nguyên; lần đo này không chạy lại cả bộ e2e.
- Chạy cùng tệp mà không để trống `DATABASE_URL` thì ứng dụng đọc `.env.local`, và ca `not-found × khach` đỏ ở mọi khổ
  (trang «Không thấy trang» không nằm trong App Shell). Đó là sai điều kiện đo, không tính vào số nền.
