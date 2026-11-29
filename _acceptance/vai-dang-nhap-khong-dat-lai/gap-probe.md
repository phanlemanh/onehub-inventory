---
slug: vai-dang-nhap-khong-dat-lai
at: 2026-11-28T14:05:00Z
verdict: findings
p0: 1
p1: 2
p2: 2
---

# Gap probe: vai-dang-nhap-khong-dat-lai

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | contract | Không có gì trên bản thật cho thấy bước đã bỏ qua lệnh đặt mật khẩu; dòng in như nhau cho cả hai lối, OOS-4 lấy lần đưa bản sau khi gộp làm chứng thật [dua-deploy-yml-len-main#F1] | Phép thử pg trong job Deploy luôn ra «không» (thiếu node_modules, SSL, mạng); lỗi bị nuốt thành «chưa khớp», bước vẫn đặt lại mỗi lần; đọc lại may mắn qua nên chủ kho tin cách sửa đã chạy | Dòng in phân biệt giữ mật khẩu với đặt lại, ca máy giả cho từng lối có thông điệp ghim; Notes nói rõ bằng chứng thật | fixed: bước in «vai-dang-nhap giữ mật khẩu — …» hay «vai-dang-nhap đặt mật khẩu — …» ra stderr; E1 và E2 ghim cả hai dòng; AC-1, AC-2 và Notes của hợp đồng nêu dấu hiệu trên bản thật (dòng «giữ mật khẩu», nhật ký Supabase không có alter role) |
| P1 | evals | Máy giả LOGIN_CHECK_CMD thay trọn đường pg; không bài nào đưa chuỗi nối do chính bước dựng vào pg | Bước dựng chuỗi nối sai (cổng, người dùng, sslmode) nên phép thử luôn «không»; E2 và E5 vẫn xanh | Ghim chuỗi nối bước đưa cho phép thử, so với chuỗi nối của ứng dụng | fixed: E2 đòi chuỗi nối lần thử nhận bằng đúng DATABASE_URL bước bien đẩy cho Vercel — chuỗi ứng dụng dùng trên bản thật (khác Postgres thường ở tên người dùng dạng quy_hang_login.<mã dự án>, nên E5 dùng chuỗi của cụm riêng); pg trong job Deploy đã có vì job chạy setup-project trước make deploy, và dấu hiệu nếu hỏng là dòng «đặt mật khẩu» (P0) |
| P1 | contract | Coverage thiếu ô «Postgres đã khớp mà bộ gom còn giữ dạng băm cũ»; Hỏi-1 khuyên hai phút trong khi bằng chứng là khoảng 3 phút | Lần đưa bản sau khi xoay đỏ sau hai phút; chạy lại ngay thì phép thử bị bộ gom từ chối, bước đặt lại lần nữa, lỗi tự nối vòng | Thêm ô và AC; Hỏi-1 nêu hai số cạnh nhau | fixed: mặc định thành 16 × 15 giây (khoảng bốn phút); ô mới trong Coverage gắn AC-3 và AC-6; sổ tay dặn đợi ít nhất năm phút rồi mới chạy lại (E6 đo); Hỏi-1 nêu cả khoảng 3 phút đã thấy; dòng sổ mới thay d-20261128T135102Z-5 |
| P2 | design | Căn cứ dòng d-20261128T135102Z-4 nói lối psql chết, nhưng psql nhận mật khẩu qua PGPASSWORD và job Deploy có psql [bring-out-claude-design#F1] | Người duyệt chấp nhận pg vì tin lối kia bị cấm | Ghi dòng mới kê lối psql với PGPASSWORD và lý do thật | fixed: dòng sổ mới (supersedes d-20261128T135102Z-4) kê cả hai lối, chọn pg vì cùng thư viện và chuỗi nối với ứng dụng và chứng được trên Postgres thật; ghi là lựa chọn dễ đảo |
| P2 | evals | Số lần đọc sức khoẻ chưa ghim đủ: E3 chỉ đòi ít nhất 3, E1 không ghim 1, nhóm lý do khác chỉ có ca commit; mã đọc lại cho mọi «ok khác true» | Mã đọc lại cả khi vai đã nối hay sức khoẻ không trả lời; mọi ca vẫn xanh vì chờ bằng 0 | Ma trận lý do × số lần đọc; E3 đúng 3 và promote sau lần ba; E1 đúng 1; ca ok false không do vai | fixed: luật đọc lại chỉ nhận «ok khác true» khi vai khác «dat» và «vai nối chưa đạt»; E1 ghim 1 lần đọc, E3 ghim đúng 3 và promote sau lần ba, E4 thêm ba ca lý do khác (ok false mà vai đạt, env khác, không trả lời), mỗi ca 1 lần đọc; nới luật lại thì hai ca ấy đỏ |
