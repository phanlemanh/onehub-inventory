---
slug: nap-tep-khoa-khi-dang-ghi
at: 2026-12-26T03:54:00Z
verdict: findings
p0: 1
p1: 10
p2: 3
---

# Phản biện context sạch — nap-tep-khoa-khi-dang-ghi

Tác tử chung, context sạch, đọc contract.md, design.md, evals.yaml, decisions.jsonl, PRODUCT-INVARIANTS.md, mã của module nạp tệp và bốn ca đỏ của phiên Soát. Chỉ đọc mã, không chạy bài nào.
Mọi mục đã xử trước thẻ.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | E6, AC-8 | Bài cũ bấm «Áp» ngay khi nút vừa hiện; E6 đòi các bài ấy xanh và không sửa dòng nào. | AC-8 đúng thì E6 đỏ. | Bài cũ của màn Nạp tệp. | fixed: bài cũ chỉ được thêm một kiểu chờ; một bài so với main canh mọi câu expect còn nguyên |
| P1 | AC-5, design | Lỗi ném ra sau khi đã mở lần nạp cũng nhả khoá. | Nút lại là «Áp 450 dòng», mở lần nạp thứ hai. | Ném lỗi trước và sau khi có mã. | fixed: tách hai ca ở AC-2, AC-5, E2, E5 |
| P1 | AC-5 | Mất câu trả lời lúc mở lần nạp bị coi là chưa ghi gì. | Hai lần nạp, lần đầu còn mở. | — | human-gate1: OOS-6, nêu trên thẻ; chữa phải đổi máy chủ |
| P1 | AC-2, bảng chữ | Lần nạp không ghi tiếp được không có «Thử lại»; hết phiên thì bấm mãi không được. | Người dùng bị khoá mà câu không chỉ lối ra. | Ca hết phiên, mất quyền. | fixed: câu nói cả lối ra khi thử lại không được; ca riêng ở E2 |
| P1 | AC-4 | Băng báo cũ đứng cùng «Đang ghi…». | Hai câu trái nhau. | Mở hỏng rồi bấm lại. | fixed: xoá băng khi bắt đầu ghi, E4 |
| P1 | AC-4 | Thiếu lúc đang ghi tiếp sau «Thử lại» và chỗ tiêu điểm đi tới. | Màn bảo tải lại trang giữa lúc đang ghi. | Ca «Thử lại». | fixed: AC-4, bảng chữ, E4 |
| P1 | E7 | Phá một lớp chặn thì E7 vẫn xanh. | Phép đo không có chiều đỏ. | Bỏ cả hai lớp. | fixed: chiều đỏ của E1 và E7 viết lại |
| P1 | E10 | Không đo cú bấm khi nút vừa hiện sau máy chủ chậm. | Bỏ một khoá mà vẫn xanh. | Bấm 300 ms sau khi nút hiện. | fixed: thêm hai kiểu bấm, mỗi khoá một phép phá |
| P1 | OOS-4 | Hộp dán dùng chung nút ghi. | Câu nói về tệp hiện ở hộp dán. | Bài của hộp dán. | fixed: khoá và câu do màn Nạp tệp truyền vào; E6 chạy cả bài hộp dán |
| P1 | AC-6 | Ở «Xong» bấm về «Xem trước» thì mất «Hoàn tác», «Áp» hiện lại. | Áp tệp lần nữa. | Bấm về từ «Xong». | human-gate1: AC-9, Hỏi-4 |
| P1 | AC-7 | Không nói nạp lại chính tệp ấy thì sao. | Dòng đã ngừng có thể thành tin thứ hai. | Nạp lại tệp A. | fixed: AC-7, E7; phần dòng đã ngừng ở OOS-8 |
| P2 | Hỏi-1 | Hậu quả nêu nặng hơn thật khi đã ghi một phần. | Chủ kho chọn theo điều không đúng. | Hai ca. | fixed: Hỏi-1 tách hai ca |
| P2 | AC-5 | Hoàn tác xong mà mất câu trả lời thì báo chưa gỡ được. | Câu sai, bấm lại không hết. | — | human-gate1: OOS-7 |
| P2 | design | «Quay lại» vừa tắt vừa bị thay chỗ; hai khoá chung còn ở module khác. | Không biết vẽ thế nào. | — | fixed: «Quay lại» không vẽ; Notes ghi điều kiện của hai khoá |
