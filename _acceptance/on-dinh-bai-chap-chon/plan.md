# Kế hoạch: on-dinh-bai-chap-chon

Hồ sơ hạng T2: không có Gate 1.5, làm ngay sau Cổng Phạm vi. Các việc chạy tuần tự trong phiên chính. Không
có việc nào chạy song song: mỗi việc nhỏ.

| # | Việc | Tệp | Kiểm từng việc | Phục vụ | Độc lập |
|---|---|---|---|---|---|
| 1 | Ca (b) mang giờ chờ của Hỏi-1 (`60_000` nếu theo khuyến nghị) ở đối số thứ ba của `it` | `src/modules/company-config/ui/layer-screen.test.tsx` | `bash _acceptance/on-dinh-bai-chap-chon/rang/chay.sh E2` | E2, E6 | có |
| 2 | Số thử trước/sau đã có (`so-do/xen-ke.json`, Mini M6); lượt chấm đo lại trên cây đã đẩy | `so-do/xen-ke.json` | đủ 3 + 3 lượt, cùng máy, có ghi tải | AC-5 | sau 1 |
| 3 | Thử ngược (d) đã có trên Mini M6 (số thử): main và nhánh, mỗi bên 20 lượt ở 360 | `so-do/thu-nguoc.md` | số lượt đỏ mỗi bên, dòng lỗi nếu có | AC-4 | có |
| 4 | Một dòng nhật ký wiki | `wiki/log/` (`make log`) | `make ontology` xanh | — | có |
| 5 | Kiểm toàn nhánh | — | `make check`; `E1`, `E4`, `E7` của `chay.sh`; `pre-merge-check` | E1, E4, E7 | sau 1–4 |

Việc 1 chỉ thêm `, 60_000` trước dấu đóng ngoặc của đúng lời gọi `it(...)` có tên trong
`rang/gio-rieng.json`. Bộ đo E7 chặn mọi dòng thêm khác.

Xong việc 5 thì đặt `status: implemented` rồi chấm S4. Lượt chấm cần khoá `s4` và xin lượt ở thư mục đợt. Mở PR, nhưng
không bật auto-merge: gộp sau BH-6.
