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
