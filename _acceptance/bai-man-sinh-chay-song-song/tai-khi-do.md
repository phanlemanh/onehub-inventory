# Việc khác chạy trên Studio trong lúc bấm giờ

Loạt đo 23/12, giờ Z, commit `df4897e92`. Giờ của các dãy là do họ báo hoặc đọc từ `ps`, có thể lệch một hai phút.
Tải thêm chỉ làm lượt đo chậm đi, nên không lượt nào nhờ nó mà đạt. Lượt 1 cũng bị chậm, nên mức nhanh hơn so với lối cũ chỉ để tham khảo.

| Lượt | Giờ chạy | Giây | Việc chen vào |
|---|---|---|---|
| 1, lối cũ | 04:27:07–05:01:58 | 2091 | Dãy L: gom tên bài 04:31–04:35, lint trọn kho khi commit khoảng 04:35–04:46 (ba lần) và 04:55, vài lần chạy ba tệp bài từ 05:00. Chủ kho: một commit bị dừng, khoảng 04:57–04:59 |
| 2, lối mới | 05:03:31–05:25:55 | 1344 | 05:02–05:10: dãy U chạy lưới trước-gộp khi đẩy nhánh; dãy A chạy một tệp bài, lint trọn kho và lưới trước-gộp; dãy C chạy lint trọn kho, vài tệp bài và một lần kiểm kiểu; dãy L chạy một tệp bài. Tải một phút lên tới 25 |
| 3, lối mới | 05:30:37–05:52:02 | 1285 | Không thấy |
| 4, lối mới | 05:54:35–06:16:02 | 1288 | Dãy C làm nốt việc nhỏ tới khoảng 05:57 |

**Khoảng nghỉ giữa các lượt.** Để các dãy commit mà không rơi vào lượt đo, một tiến trình rỗng tên `vitest-giu-cho-khoang-nghi-CM-2` được bật ngay khi
lượt 1, 2 và 3 kết thúc. `bam-gio.mjs` thấy nó như một bài thử của người khác và chờ, như nó vẫn chờ mọi bài thử khác. Nó tắt trước khi lượt kế mở, nên không nằm
trong giờ của lượt nào: 28, 271 và 140 giây. Phép đo và mức 24 phút không đổi.
