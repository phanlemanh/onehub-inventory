---
slug: bang-hang-cot-trai-gap
at: 2026-12-18T01:30:00Z
verdict: findings
p0: 0
p1: 3
p2: 2
---
## Findings
| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | design, contract, evals | Hỏi-1 và AC-4 chỉ tính dự án có phân khu; lối A mở sẵn mọi dự án nên dự án không phân khu bày mọi dãy; fixture E4 chỉ có phân khu. | Tệp thật nạp không gán phân khu: một dự án hơn 60 dãy đứng thẳng; chủ kho chọn A, mọi bài xanh, cột vẫn bày mọi dãy. | Hỏi-1 nói hệ quả của A và B khi dự án không phân khu; AC-4 và E4 thêm ca ấy, chiều đỏ ghim 'default shows <n> entries, at most <m>'. | Sửa. Hỏi-1 nêu hệ quả của cả hai lối (mọi lối đều bày hết khi dự án có một mình và không phân khu; chữa ở bước nạp tệp). AC-4 thêm ca ba dự án không phân khu × 20 dãy; E4 thêm hai cây không phân khu và cây một dự án. Lời khuyên đổi sang B (sổ d-…-14 thay d-…-7). |
| P1 | contract, evals | AC-4 đòi không cuộn ở 1440 × 900 trên sàn 3×8×15 mà không bài trình duyệt nào đo trên sàn ấy; ước lượng lối A đã sát 900 px. | Bản cài lối A xanh ở đơn vị và e2e sàn mẫu, sàn thật 3×8×15 vẫn cuộn. | E4 e2e dựng đúng sàn trên Postgres dãy H, in hai số, chiều đỏ 'column scrolls at 1440x900: <s>/<c>'; A không vừa thì sửa AC trước Cổng Phạm vi. | Sửa. Đo lại bằng ảnh: mỗi dòng 32 px, A ở 3×8 là 27 dòng cộng ba nhãn, vượt chiều cao cột — A không vừa. Lời khuyên Hỏi-1 đổi sang B; AC-4 giữ vế không cuộn cho B và bỏ nó nếu chủ kho chọn A. E4 e2e dựng sàn 3×8×15 trên Postgres dãy H, in hai số, chiều đỏ ghim như đề nghị. |
| P1 | design, contract, sổ d-…-5 | Câu trích của dòng sổ nhớ gập chỉ trong thẻ không quyết lựa chọn; nhớ bằng cookie vẫn thoả câu trích. | Chủ kho đọc OOS-3 như luật đã buộc, không thấy lối nhớ qua tải lại. | Dòng sổ mới thay d-…-5: chi-nguoi thành Hỏi-3, hoặc một-lối nêu được lối chết. | Sửa bằng một-lối (sổ d-…-12 thay d-…-5): khoá gập là đường dẫn mang tên dự án, phân khu — lưu trên thiết bị là giữ dữ liệu sàn trên máy, AGENTS.md cấm tới khi có chế độ ngoại tuyến; lưu trên máy chủ cần migration, hàng cấm. Bề rộng cột nhớ được vì chỉ là một con số. OOS-3 và design ghi lý do; chiều đỏ E5 giữ. |
| P2 | design, sổ d-…-3 | Câu trích «dùng lại … add @reui/c-sidebar-2 nhưng cho gập» làm căn cứ cho việc không cài khối; sổ và design tả mũi tên khác nhau. | Chủ kho tưởng cách dựng là lời mình; người chấm E11 không biết mũi tên phải là phần tử nào. | Dòng sổ mới; sổ và design một tên cho mũi tên; E11 ghi ảnh chuẩn. | Sửa. Sổ d-…-11 thay d-…-3 bằng một-lối: cài khối là đặt khung trang thứ hai thay App Shell của mọi màn, trái lời «Để không thay đổi» và khuôn app-frame; App Shell đã đúng dáng thanh biểu tượng + cột thứ hai của khối. Design dùng một tên: SidebarGroupAction cạnh dự án, SidebarMenuAction cạnh phân khu. E11 thêm bước trỏ ảnh chuẩn ở evidence/design-pass. |
| P2 | design, contract, evals | «Nhánh của nơi đang mở luôn mở sẵn» đụng «chỗ người tự gập giữ nguyên khi quay lại» khi người gập chính nhánh đang mở; E5 né ca này. | Hai bản cài làm ngược nhau đều qua E5. | AC-5 thêm một câu quyết; E5 thêm bước (e) và chiều đỏ. | Sửa. Sổ d-…-13 (mục tiêu, trích ô cơ hội): tới Bảng hàng thì nhánh của nơi đang mở luôn mở, trong lúc ở Bảng hàng người gập được nó. AC-5 và design mục 3 ghi câu ấy; E5 thêm bước (e), chiều đỏ 'open place <tên> hidden after return'. |

## Sau G-1812-30 (18/12)

Giám sát giao bản thử chủ kho chốt 16/12 làm hình mẫu. Thiết kế, AC-1, AC-2, AC-4, AC-5 và các eval tương ứng viết lại theo
bản thử; câu cũ về mặc định gập bỏ khỏi thẻ. Năm finding trên đã xử trước khi đổi; finding 0 và 1 (dự án không phân khu,
bài đo không cuộn) vẫn còn hiệu lực và vẫn có trong E4. Chưa chạy lại phản biện context sạch trên bản viết lại.
