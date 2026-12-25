# Ghi chú lúc ký, 24/12/2026

Chữ ký của chủ kho nằm ở commit `192c1841cddcf64cfc84240e1208ebfcf6f3d07c`.

Bước đo trước chữ ký (`repin-lane --allow-dirty --skip-unchanged`) không chạy: lúc ký, cả ba khe chấm đang có dãy khác giữ.
Thay vào đó, dãy K chạy `pr-san-sang.mjs --chi-xet` trên cây làm việc: thoát 0, 0 tệp đổi so với `verified_commit`
`0d0224defba2c3406d9b815c78ad77dd5b2a12ad`. Phép này chỉ so tệp, không chạy lại bộ bài hay eval nào.

Ba bước cổng chạy ở đúng commit chữ ký, với `origin/main` `1860803976234594747057c683f8a2a7e64d457d`: `kiem-vung`,
`pre-merge-check`, `product-map --check` đều thoát 0.

Hàng còn phải ghim lại trên Mini M6 sau khi DT-11 vào `main`, vì DT-11 đổi tệp mà E1–E4 theo dõi.
