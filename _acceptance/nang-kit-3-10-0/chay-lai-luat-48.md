# Chạy lại riêng phép đo bị chặn · nang-kit-3-10-0 · Luật 48 của đợt

> Lượt này chạy theo **luật 48** của đợt «studio». Chủ kho gõ luật ở phiên giám sát G lúc khoảng 09:00Z ngày 21/12.
> Mục (1): mã sản phẩm không đổi từ lượt chấm trước thì không chấm lại trọn, chỉ chạy lại đúng phép đo đã đỏ.
> Mục (3): phép đo đỏ vì hết giờ thì chạy lại riêng nó một lần lúc máy yên. Lần chạy ấy không tính là một vòng, không
> cần thẻ Lối ra. G cho chạy ở tin K-2112-25. Tệp này chỉ ghi kết quả; verdict trong `evidence-report.md` không sửa
> ở đây.

## Vì sao chỉ chạy lại một phép đo

- Vòng 2 chấm cây `174dc243f`, verdict BLOCKED. Lý do duy nhất: suite `DATABASE_URL= make e2e` chạy quá thời lượng
  đã khai, chưa có dòng `__EXIT=`. Không eval nào đỏ (`failed_evals: []`).
- Từ `174dc243f` tới cây chạy lại `dd5397365`, `git diff --name-only` chỉ ra 4 tệp, đều trong
  `_acceptance/nang-kit-3-10-0/`. Theo cách G áp mục (1), mã sản phẩm không đổi.
- Mốc mang sang theo mục (2) là `174dc243f`, sha của lượt chấm liền trước.

## Lượt chạy lại ngày 21/12

- **Lệnh:** `DATABASE_URL= make e2e`, đúng lệnh suite `executors.script.e2e` trong args vòng 2. Bọc theo khuôn
  `BOC_NEN` của kit 3.10.0: chạy nền, toàn bộ đầu ra vào nhật ký, cuối nhật ký ghi `__EXIT=<mã>`. Trần 60 phút, bằng
  `suite_long_running` của suite này.
- **Cây:** `dd5397365` (worktree tách riêng, `node_modules` chép từ kho chính có cùng `package-lock.json`).
- **Máy:** Mini M6, khe `phu` của đợt, khoá ghi dãy K từ 09:08Z. Vòng 2 và lần chạy chẩn đoán ngày 20/12 đều chạy
  trên Studio. Lần này chạy trên Mini M6 vì kit cấp khe ấy; G xác nhận được dùng, vì mục (3) chỉ đòi máy yên, không đòi
  cùng máy.
- **Nhật ký:** `.acceptance-runs/nang-kit-3-10-0/luat48-chay-lai-e2e-mini-20261221.log` ở kho chính của Studio
  (ngoài git), sha256 bắt đầu bằng `9843b4b82f32dedc`.

| | Giờ (UTC) | `uptime` trên Mini M6 |
| --- | --- | --- |
| Đầu | 09:08:27 | load averages: 1.48 1.38 2.06 |
| Cuối | 09:37:59 | load averages: 2.64 3.19 5.68 |

## Kết quả: xanh

- `2430 passed (29.5m)`, 2.714 bỏ qua, **0 ca đỏ**, 0 ca chập chờn, `__EXIT=0`.
- Không dòng `SIGTERM` hay `subprocess crashed` nào; `gac-hydration: 0 canh bao`, `gac-bien-dich: 0 dong bien dich,
  0 dong tai lai trong pha bai`.
- Lượt xong trong 29,5 phút, dưới trần 60 phút. Số ca đạt và số ca bỏ qua bằng lần chạy chẩn đoán ngày 20/12 trên
  Studio (2430 đạt, 2.714 bỏ qua).

Kết luận: phép đo duy nhất chặn vòng 2 nay chạy trọn và xanh, trên mã sản phẩm vòng 2 đã chấm. Ghi verdict thế nào từ
kết quả này là việc của giám sát G và chủ kho; tệp này không đổi `evidence-report.md`.
