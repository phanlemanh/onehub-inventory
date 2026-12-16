---
slug: du-lieu-thu
at: 2026-12-14T08:17:39Z
verdict: findings
p0: 2
p1: 3
p2: 0
---

# Phản biện context sạch — du-lieu-thu

Một tác tử tươi đọc design.md, contract.md, evals.yaml, decisions.jsonl, rang/chay.sh và bài học hồ sơ trước (claim-scan);
không đọc mã.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | decisions, contract | Không tiêu chí hay dòng sổ nào nói lệnh được nạp vào môi trường nào; không gì chặn khi hai biến trỏ vào dự án bản thật. | Phiên phát hành đặt hai biến của môi trường production (cùng tên với staging) rồi chạy lệnh: bản thật nhận sàn mẫu, gỡ là xoá dữ liệu. | Tiêu chí kèm phép: chuỗi nối của dự án khác thì từ chối trước khi nối, thông điệp ghim; đối chứng dương. | fixed: lệnh đòi DU_LIEU_THU_DU_AN, từ chối trước khi nối khi chuỗi không thuộc dự án ấy (AC-9, E10, dòng sổ mới); đối chứng dương ở mức hàm; chiều đỏ «bỏ chốt» → «DO chi-ban-thu: another project was not refused» |
| P0 | decisions | Dòng bỏ ảnh ghi mot-loi «máy không được giữ khoá», nhưng chính lệnh nạp cũng đọc chuỗi nối có mật khẩu từ biến: lối «chủ kho đặt khoá vào biến» còn sống; hồ sơ không nói ai chạy lần nạp bản thử. | Chủ kho duyệt bỏ ảnh vì tin là bất khả; hoặc tới lúc nạp máy phải cầm chuỗi nối, trái luật hạ tầng. | Dòng bỏ ảnh thành Hỏi kèm giá; design nói ai chạy lệnh và bí mật đi đường nào. | fixed: dòng bỏ ảnh thay bằng Hỏi-3 (supersedes); design và trang hướng dẫn nói chủ kho tự chạy lần nạp bản thử trong terminal của mình, máy không cầm chuỗi nối (dòng sổ mới, trích AGENTS.md) |
| P1 | evals | E3 không phân biệt ghi qua withCompany với ghi bằng kết nối chủ bảng mà giữ đúng người tạo; chiều đỏ chưa ghim. | Một lần sửa chuyển việc ghi sang kết nối chủ bảng, giữ created_by: luật theo dòng không chạy mà E3 vẫn xanh. | Theo dõi kết nối chủ bảng; chiều đỏ ghim. | fixed: ca mới «never writes a company table on the table owner's connection» theo dõi mọi câu của kết nối chủ bảng; chiều đỏ «ghi tin rao bằng chủ bảng» → «the table owner wrote a company table: …»; đối chứng dương: kết nối ấy có ghi company_members |
| P1 | evals, contract | Kỳ vọng của trang chưa từng đối chiếu với lần đọc thật của người được mời; E10 so tài liệu với tài liệu. | Đầu chủ mới mời thấy 0 cuộc gọi trong khi trang hứa 6; mọi phép vẫn xanh. | Ca DB: mời người mới vào từng vai, đọc qua withCompany, so với trang. | fixed: AC-5 và E6 ghim số người mới đọc được ở từng vai (bảng ở design.md «Người được mời thấy gì»); chiều đỏ «không nạp link» → «TeamLead reads share_link: expected +0 to be 14»; phép judgment nay đọc thêm contract với các số đo ấy; đo ra Quản trị sàn đọc 0 liên hệ, trang nay nói rõ |
| P1 | evals, design | Mục «Chiều đỏ đã chạy» chưa có, nhiều thông điệp «ghim ở S3»; phép «không nối» không có đối chứng dương; vế địa chỉ sai không có phép ở mức lệnh. | Chạy khô mở kết nối rồi nuốt lỗi: E1 vẫn xanh; lệnh nối trước khi kiểm địa chỉ: không phép nào đỏ. | Bảng chiều đỏ với thông điệp nguyên văn; đối chứng dương ECONNREFUSED; phép địa chỉ sai. | fixed: mười hai lần phá đã chạy (bảng ở design.md), mười một đỏ đúng thông điệp, một lần (đảo thứ tự người giữ hàng) vẫn xanh và ghi rõ; nhóm kho và cach-dung có đối chứng dương ECONNREFUSED; cach-dung thêm vế địa chỉ sai, đòi từ chối mà không ECONNREFUSED |
