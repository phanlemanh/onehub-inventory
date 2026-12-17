# Bàn giao NT-G — 17/12/2026, 07:55

Nhánh `claude/nt-g-thap-tang-b40186`. Hợp đồng `status: implemented`, chưa có lượt chấm S4 nào, chưa có chữ ký Cổng 2.
Đã gộp main ở `34b988261`. Main nay là `67e874be3` (chỉ tài liệu), chưa gộp vào nhánh.

## Đã chạy ở `009be8167`

Commit sau mã này chỉ thêm tệp bàn giao. Lượt trên Mac mini là chạy khô theo luật 42, không phải bằng chứng.

| Việc | Máy | Kết quả |
| --- | --- | --- |
| `make check` | Studio | xanh, 7.015 bài đạt, 2 bỏ qua |
| E1 tới E10, qua `rang/chay.sh <mã>` | Mac mini | 10/10 thoát 0 |
| Trọn bài cơ sở dữ liệu, `npx vitest run -c vitest.db.config.ts` | Mac mini | 799/799 |
| E13, `DATABASE_URL= make e2e` | Mac mini | 2.362 đạt, không bài nào đỏ, 1.801 giây |

E11 và E12 là mục chấm bằng mắt nên không nằm trong lượt chạy khô; ảnh trong `evidence/` đã chụp lại ở `8426d2700`.

Trên Mac mini: kịch bản `~/dev/ntg-l42.sh`, kết quả `~/dev/ntg-l42-logs/` (`sum.txt` là bảng tóm tắt), cây
`~/dev/worktrees.noindex/ntg-gop`, container `onehub-inventory-db-ntg` (`DB_LANE=ntg DB_PORT=5640`) còn chạy.

E13 mất 1.801 giây, hơn 30 phút một chút. `evals.yaml` đã khai `long_running: 50` cho mục này; đừng bỏ khoá ấy.

## Số ô quyền

Đếm bằng máy: 54 lệnh, 810 khẳng định, 236 ô API, 520 ô cơ sở dữ liệu. Đúng dự kiến 236.

## Số bản các gói phiên cũ đang nạp

- `dispatch` 3.9.0 và `acceptance-gate` 3.9.0: đọc từ đường dẫn gói trả về.
- `roadmap`: nội dung trả về không in đường dẫn, chưa rõ.
- `feature-loop`: lần nạp gần nhất trong phiên là 3.7.0, chưa gọi lại để kiểm. Phiên mới đọc lại, đúng 3.9.0 mới xin `s4`.

## Còn lại trước khi xin `s4`

1. Từ worktree `nt-g-thap-tang-b40186` chạy `ghi-danh U`. Sổ đợt còn ghi dãy U ở worktree `awesome-kowalevski-0c0844`.
2. Đọc số bản các gói như trên.
3. Gộp main mới nếu G yêu cầu. Cây đổi thì chạy khô lại theo luật 42.
4. So nhánh với vùng hàng: `ntg-so-vung.py` trong thư mục ghi chú chung của đợt.
5. Mở PR nháp từ nhánh này; bản nháp mô tả là `ntg-pr-nhap.md` trong thư mục ghi chú chung. PR #281 là bản dựng cũ trên
   nhánh có lịch sử riêng: không đẩy đè, việc đóng nó là của người.
6. Chờ G cho lượt, sau 03:00 ngày 18/12.

Câu cho thẻ Cổng 2 nằm ở `ntg-viec-sau-dot.md` (thư mục ghi chú chung), `evidence/do-tep-lon.md` và sổ quyết định dòng 61
tới 76. Ký xong Cổng 2 thì chạy `round_metrics.py` ghi `so-do-vong.json` trước khi đẩy. Giữ nhánh `tam/ntg-truoc-viet-lai`
tới khi ký.
