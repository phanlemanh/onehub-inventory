---
slug: vong-doi-bao-cao-nhanh-ca
at: 2026-12-21T16:36:00Z
verdict: findings
p0: 1
p1: 5
p2: 2
---

# Phản biện context sạch

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract, evals (AC-4, E4) | Thước chỉ bắt vài mẫu nới (skip, timeout, bỏ `expect(`); sửa phần chuẩn bị của bài thì lọt | Bỏ `src/components` khỏi `PARTS` hay làm `copy()` rẻ hơn: ca nhanh hơn, bài khác yếu đi, E4 vẫn xanh | Tệp bài chỉ được thêm dòng; ca đối chứng «bỏ một dòng PARTS» | fixed: `kiem-diff.mjs` coi mọi dòng bỏ hay sửa trong tệp bài là ngoài phép; thêm ca thứ 11; AC-4 sửa chữ |
| P1 | contract, evals (AC-3, E3) | Chiều đỏ tự so (`a[i]/a[i+1]`) đúng hiển nhiên; trần tuyệt đối 1,6 s áp cho mọi máy | Máy chấm bận: bản nhánh 1,7 s dù tỉ lệ 0,45 → đỏ oan; máy nhanh: bản main dưới 1,6 s → «đối chứng KHÔNG đỏ» | Bỏ phép tự so; trần là tỉ lệ cùng máy | fixed: `do-gio.mjs` chỉ đòi tỉ lệ ≤ 0,6 (≈ 1,46 s trên Studio); dòng sổ mới thay ngưỡng cũ |
| P1 | evals (E1 với E6) | `buttons --check` đọc `design/role-screen-buttons.md`, tệp `make check` ghi lại khi chạy | E1 chạy cùng lúc E6: một bản đọc tệp dở, in «lệch buttons --check» dù mã đúng | So trên bản chép cây trong thư mục tạm | fixed: `so-dau-ra.mjs` chép cây (kể cả tệp bảng quyền và `.cho`) rồi so trên bản chép |
| P1 | evals (E1, chiều đỏ) | Bản hỏng dựng bằng thay chuỗi `return order`, dính vào hình dạng mã | Mã mới viết khác dòng ấy → «đối chứng không dựng được»; lượt thử 21/12 còn cho thấy bỏ tệp cuối không đổi đầu ra | Lớp bọc ngoài, không sửa chữ nguồn; khẳng định lớp bọc đã chạy | fixed: `rang/vo-hong.py` bọc `used_files` giữ tệp đầu, thoát 9 khi không gọi tới; `so-dau-ra.mjs` báo «đối chứng không chạy» |
| P1 | evals (E2) | Chỉ đếm `read_text` và `builtins.open`; `read_bytes`, `Path.open`, `os.open` lọt | Bộ nhớ đọc một lần bằng `read_text`, `seen` vẫn đọc lại bằng `read_bytes` → E2 xanh | Đếm bằng sự kiện kiểm toán `open` | fixed: `dem-doc.py` dùng `sys.addaudithook`, AC-2 nói «mọi lối mở tệp» |
| P1 | contract (AC-1, phạm vi so) | Chỉ so trên kho sạch; đường lỗi không được so byte | Bộ nhớ khoá sai đổi nguồn suy ra hay thứ tự lỗi trên cây có lỗi, kho sạch vẫn giống | So thêm trên bản chép hỏng | fixed: ba cây — sạch, `Member` thiếu ô sửa, members mở cho mọi vai; 15 lần so |
| P2 | contract (AC-5) | Không có chiều đỏ trên máy chấm | Hàng không sửa gì mà AC-5 vẫn xanh | Ghi rõ là soát sơ bộ | fixed: AC-5 và E5 nói rõ «phép soát sơ bộ»; số đo Studio bản main 9,6 s và bản thử 4,6 s ghi vào thiết kế; Known limits đề xuất |
| P2 | contract, design (dữ liệu cũ) | Không thước nào giữ «chỉ lifecycle.py nạp buttons.py»; danh sách nhớ dùng chung có thể bị người gọi sửa | Một công cụ khác nạp `buttons`, sửa tệp rồi gọi lại; người gọi `append` vào danh sách trả về | Kiểm người nạp; trả bản sao | fixed: `kiem-diff.mjs` đỏ khi tệp nào khác trong `tools/`, `tests/`, `mk/` nạp `buttons.py`; thiết kế ghi bộ nhớ trả bản sao |
