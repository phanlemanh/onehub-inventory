# Ghi chú vòng 1 của phiên chấm

Tệp này do phiên chấm viết. `evidence-report.md`, `review-findings.md` và các dòng của trình chấm trong `run-log.jsonl` là
bản nguyên văn, không sửa tay.

- Mã chấm: `df4c7fbee2da5b1850eb9f4817901b488c3ca6ce`. Gốc so: `03521dded26c9728981da5050ec611cae107f4b5`
  (`--diff-base origin/main`). Máy: Mini M6 `mini-m6-02`. Postgres: lane `tbm`, cổng 5652.
- Vòng chạy từ 09:56 tới 10:43 ngày 24/12/2026 (giờ Việt Nam).

## Bảng mã thoát, theo thứ tự chạy

| Phép | Bắt đầu – xong | Mã thoát | Kết quả in ra |
|---|---|---|---|
| E3 (AC-3) | 09:56 – 09:56 | 0 | 10/10 chiều đỏ đúng thông điệp; đối chứng xanh |
| `make check` | 09:56 – 10:01 | 0 | make check passed |
| `npm run build` | 10:01 – 10:01 | 0 | dựng xong |
| `DATABASE_URL= make e2e` | 10:01 – 10:25 | 0 | 2.599 passed, 2.921 skipped; gac-hydration 0 cảnh báo |
| E1 (AC-1) | 10:25 – 10:25 | 0 | 1440 1/1, 360 1/1 |
| E2 (AC-2) | 10:25 – 10:26 | 0 | che-menu 1440 1/1, đủ ba dòng K-CHE |
| E4 (AC-4) | 10:26 – 10:40 | 0 | RF5 1440 20/20, RF5 360 5/5, che-menu 10/10 |

E1, E2, E4 chạy lần lượt, sau khi `make e2e` đã xong.

## Vì sao vẫn REJECT

Không phép nào đỏ. Làn soát tìm ra bốn mục trong hợp đồng; một mục mức nặng (E4 có thể xanh từ báo cáo JSON cũ) nên máy
bác. Phiên chấm đã đọc lại mã và thấy hai chỗ gốc có thật: `rang/chay.sh` nhánh E4 không đọc mã thoát của `pw` và không
xoá JSON cũ; `rang/kiem-diff.mjs:48` chỉ khớp `expect(` liền một dòng.

Kết quả E4 của chính vòng này không dính lỗ ấy: thư mục chạy còn trống trước vòng, ba tệp JSON được ghi lúc 10:28, 10:29
và 10:30, và log Playwright ghi 20 passed, 5 passed, 10 passed.

## Chỗ báo cáo của máy ghi chưa đúng

- `evidence-report.md` viết «Chín finding» ngoài hợp đồng. Số đúng là tám, khớp danh sách ngay bên dưới câu ấy và
  `review-findings.md`.
- `verified_at` của mọi dòng là 02:55:56Z, tức giờ sinh tham số, không phải giờ chạy như báo cáo giải thích. Giờ thật ở
  bảng trên.

## Đối chứng của E4

Bài Review Focus 5 bản cũ đỏ 6/20 lượt trên cùng cây, cùng máy.

- Lượt đỏ thứ nhất có bằng chứng trực tiếp của nguyên nhân: Playwright bấm mục «Xoá ảnh», và log ghi thẻ thông báo lỗi
  (`data-sonner-toast`, `data-type="error"`) chặn cú bấm, thử lại 168 lần tới khi hết 90 giây.
- Năm lượt đỏ còn lại chỉ ghi hết 90 giây, không ghi vì sao. Chưa được đọc chúng là bằng chứng của nguyên nhân ấy.
- Dòng sổ d-20261223T181634Z-17 ghi «0 dòng intercepts pointer events» là số của lượt thử trước; ở vòng này là 2 dòng,
  cùng thuộc lượt đỏ thứ nhất.

## Không ghi

Dòng `gio-may` của `do-vong.mjs` không đưa vào `run-log.jsonl`: phiên chấm này trước đó đã chấm DT-6, nên số giờ và token
nó đếm gồm cả các vòng của DT-6. Token của riêng vòng này ở `usage-report.md`.
