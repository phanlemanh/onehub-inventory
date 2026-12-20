# Kế hoạch: on-dinh-bai-chap-chon

Hồ sơ hạng T3: kế hoạch này chờ chủ kho duyệt ở Gate 1.5 trước khi làm. Các việc chạy tuần tự trong phiên chính. Không
có việc nào chạy song song: mỗi việc nhỏ, và việc 4 cần một mini còn trống.

| # | Việc | Tệp | Kiểm từng việc | Phục vụ | Độc lập |
|---|---|---|---|---|---|
| 1 | Ca (b) mang `60_000` ở đối số thứ ba của `it` | `src/modules/company-config/ui/layer-screen.test.tsx` | `bash _acceptance/on-dinh-bai-chap-chon/rang/chay.sh E2` | E2, E6 | có |
| 2 | 9 ca của (c) mang `60_000` theo `rang/gio-rieng.json` | `tools/proof_gate/proof-gate-0023.test.ts`, `tests/proof-matrix-self.test.ts` | `bash …/rang/chay.sh E3` | E3, E6 | có |
| 3 | Đo sau: ba lượt trước và ba lượt sau, xen kẽ, cùng một máy | `so-do/sau-*.json`, `so-do/sau-tai.txt` | đủ 3 + 3 lượt, cùng máy, có ghi tải | AC-6 | sau 1, 2 |
| 4 | Thử ngược (d) trên mini trống: bản main `8302e8aa` và nhánh, mỗi bên 20 lượt ở 360 | `so-do/thu-nguoc.md` | số lượt đỏ mỗi bên, dòng lỗi nếu có | AC-5 | có |
| 5 | Một dòng nhật ký wiki | `wiki/log/` (`make log`) | `make ontology` xanh | — | có |
| 6 | Kiểm toàn nhánh | — | `make check`; `E1`, `E4`, `E7` của `chay.sh`; `pre-merge-check` | E1, E4, E7 | sau 1–5 |

Việc 1 và 2 chỉ thêm `, 60_000` trước dấu đóng ngoặc của đúng các lời gọi `it(...)` có tên trong
`rang/gio-rieng.json`. Bộ đo E7 chặn mọi dòng thêm khác.

Xong việc 6 thì đặt `status: implemented` rồi chấm S4. Lượt chấm cần khoá `s4` và xin lượt ở thư mục đợt. Mở PR, nhưng
không bật auto-merge: gộp sau BH-6.
