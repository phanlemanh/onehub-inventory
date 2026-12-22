# Chạy lại suite chẩn đoán · nang-kit-3-10-0

> Đây là bằng chứng chẩn đoán, **không phải một vòng chấm**. Verdict BLOCKED của vòng 2 (`evidence-report.md`) giữ
> nguyên; hồ sơ cần một vòng kit mới để có verdict, chạy sau mốc 21/12. Giám sát G xếp loại lượt này ở K-2012-26.

## Lượt chạy lại ngày 20/12

- **Lệnh:** `DATABASE_URL= make e2e`, đúng lệnh của suite `executors.script.e2e` trong args vòng 2, trần 60 phút như
  `long_running` của vòng ấy. Lệnh chạy trong khung chạy nền `BOC_NEN` của `workflows/acceptance-verify.js` (kit 3.10.0),
  chép nguyên văn; chỉ tên nhật ký khác.
- **Cây:** `03420d570`. So với `174dc243f` (cây vòng 2 chấm), chỉ khác ở `_acceptance/nang-kit-3-10-0/`, nơi e2e không
  đọc.
- **Máy:** Studio, lúc không dãy nào giữ `s4`. Lệnh canh sẵn sàng dừng lượt nếu kit cấp `s4`; không xảy ra.
- **Nhật ký:** `.acceptance-runs/nang-kit-3-10-0/s4-lenh-dai/r2-chay-lai-l14-20261220104715.log` (ngoài kho).

| | Giờ (UTC) | `uptime` |
| --- | --- | --- |
| Đầu | 10:47:15 | up 3 days, 6:56, load averages: 5.62 6.06 6.82 |
| Cuối | 11:21:03 | up 3 days, 7:30, load averages: 5.85 6.25 9.82 |

## Kết quả: xanh

- `2430 passed (33.6m)`, 2.714 bỏ qua, **0 ca đỏ**, `__EXIT=0`.
- Không dòng `SIGTERM` hay `subprocess crashed` nào; `gac-hydration: 0 canh bao`, `gac-bien-dich: 0 dong bien dich`.
- Cùng lệnh, cùng mã, vòng 2 có 69 ca đỏ sau khi tiến trình con postcss của Turbopack nhận SIGTERM giữa lượt (mục
  «Chẩn đoán lệnh bị chặn» của `evidence-report.md`). Lượt này xanh trọn trong 33,6 phút, dưới trần 60 phút.

Kết luận: lượt này củng cố chẩn đoán rằng vòng 2 đỏ vì hạ tầng sập, không vì thay đổi của hồ sơ.
