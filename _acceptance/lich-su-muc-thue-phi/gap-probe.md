---
slug: lich-su-muc-thue-phi
at: 2026-11-29T04:30:00Z
verdict: findings
p0: 0
p1: 4
p2: 1
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | design, contract | Chưa nói lúc bắt đầu của mức và lúc đặt giá lấy giờ ở đâu, lấy trước hay sau khoá; hai lần Lưu cùng lúc không có tiêu chí | Hai lần Lưu đua nhau cho lúc bắt đầu ngược thứ tự ghi, «Đang áp» lệch mức thật; đồng hồ ứng dụng lệch đồng hồ cơ sở dữ liệu xếp giá vào nhầm mức | Cả hai cột lấy clock_timestamp của Postgres, lúc bắt đầu lấy sau khoá; ca luu-song-song và dua-gia-va-luu ở E2 | fixed: design «Giờ và thứ tự», AC-2, E2, ca phá pha-thu-gio-truoc-khoa |
| P1 | design, contract | Sàn mặc định không có dòng mức «từ trước» nên Về tay cũ theo hằng trong mã | Sửa hằng mặc định trong mã làm đổi Về tay của mọi giá cũ ở sàn mặc định | Migration ghi «từ trước» cho mọi sàn; ca chuyen-doi-hang-doi; assert updated_at không đổi | fixed: design «Chuyển đổi», AC-7, E7; sàn tạo sau migration ghi giới hạn có tên ở Coverage |
| P1 | contract, evals | AC-3 kê 8 lối mà Then nói ba lối, E3 duyệt 7; thiếu nhập lại tệp cùng giá và rỗng thành có giá | Upsert của nhập lại tệp chép lúc đặt giá mới, mọi tin trong tệp nhảy sang mức mới mà E3 vẫn xanh | Ma trận 10 lối, trigger so IS DISTINCT FROM và ép giữ cột cũ; ca phá pha-thu-bo-ep-old | fixed: AC-3, E3, design trigger |
| P1 | design, ledger | «Đổi tên khoản cũng là đổi mức» kéo «mức cũ» lên mọi căn mà sổ không có câu cho người | Sửa lỗi chính tả tên khoản làm mọi căn hiện «mức cũ», Đầu chủ đặt lại giá vô ích | Câu máy đề nghị: đổi tên; ô đổi-tên ở E5 | human-gate1: máy đề nghị: đổi tên (khuyên: đổi tên ghi mức, «mức cũ» chỉ khi tỉ lệ hay công tắc khác); AC-5, E5 viết theo khuyến nghị |
| P2 | contract, evals | AC-5 đi qua backend mà thiếu nhãn xuyên lớp; E5-ui không nhìn Y, V, W | Màn đọc sai mức «từ trước», Y vẫn hiện «mức cũ», mọi phép xanh vì dữ liệu viết tay | Nhãn (cross-layer), E5-db trên Postgres thật, E5-ui thêm khung Y, V, W | fixed: AC-5, E5-db, E5-ui |
