---
slug: cot-trai-mot-kieu
at: 2026-12-19T03:30:00Z
verdict: findings
p0: 0
p1: 4
p2: 1
---

# Phản biện context sạch — cot-trai-mot-kieu

Chạy muộn, sau Cổng Phạm vi và sau khi viết mã (19/12), vì bảng tự soát lúc S1 (`gap-probe-tu-soat.md`) không phải phản
biện context sạch. Tác tử mới chỉ đọc design.md, contract.md, evals.yaml, decisions.jsonl, opportunity.md và bài học
xuyên hàng.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | evals | Cả bảy eval là `script`; không eval `ui-check` nào so màn thật với ảnh bản thử ở `figures/`, cũng không đo vế «Bảng hàng chỉ khác BH-1 ở tên nhóm in hoa» | Khối nhóm dùng chung đổi chiều cao mục, khoảng biểu tượng tới chữ hay đệm cây nơi; E1, E2, E5 vẫn xanh; Cổng Bằng chứng duyệt cột trái không giống bản thử | Eval `ui-check` với ảnh `evidence/sau/` cạnh ảnh bản thử ở `figures/` | fixed: thêm E8 `ui-check` (layer ui-observed) so ảnh sau với nửa bản thử của từng ảnh figures/, gồm vế Bảng hàng chỉ khác ở tên nhóm in hoa |
| P1 | evals | «Thấy được» đo bằng «khác nền», mục đang mở chỉ đo thuộc tính; chiều đỏ «chấm đen ở tối» không bắn được | Chấm gần trùng nền tối vẫn qua; mục đang mở mất nền sáng mà thuộc tính vẫn đúng | Tương phản từ 3:1, nền mục mở khác nền mục thường, hai thông điệp ghim | fixed: màu đổi về rgb bằng điểm ảnh vẽ thật, đòi 3:1 (WCAG 1.4.11) và in tỉ số; mục mở phải khác nền mọi mục khác, ghim «open entry <tên> not lit: its ground …»; chiều đỏ chấm đen trên nền 38,38,38 nay bắn; chữ E3 và E5 viết lại |
| P1 | evals | `expected` của E7 (d) và E3 còn chữ cũ sau hai dòng sửa d-…-3 và d-…-4 | E7 in bốn chỗ in hoa mà chữ ghi «đúng một chỗ»; E3 dò src/ thấy lời chú thích | Viết lại `expected`, ghim hai thông điệp nợ, ghi nợ vào language.md | fixed: E7 (d) ghi một chỗ cột trái cộng ba chỗ nợ đích danh, hai thông điệp ghim; E3 ghi hai chỗ sinh nhãn; dòng «Viết hoa» của language.md nêu ba chỗ nợ |
| P1 | evals | E4 chỉ đo dữ liệu điều hướng; vế «nhóm hết mục thì không vẽ» không có chiều đỏ; /settings đo bằng đọc cấu hình | Khối dùng chung vẽ tên nhóm trơ cho một vai mà E4 vẫn xanh; một lệnh chuyển hướng khác làm /settings mở trang khác | Dựng AppShell thật theo vai, ghim «role <vai> sees empty group <tên>»; mở /settings trên trình duyệt | fixed: E4 dựng AppShell trong jsdom cho bốn vai và tập rỗng ở Liên hệ và Cài đặt, so nhóm và href với bảng ghim, ghim hai thông điệp; e2e ở 1440 mở /settings và đòi địa chỉ cuối /settings/profile |
| P2 | contract | AC-7 còn chữ «kèm lời chủ kho 16/12» trong khi d-…-6 đổi E7 (b) sang «chờ phiếu» | Cổng Bằng chứng tưởng lời chủ kho đã vào sổ; phiếu không được trình | Sửa chữ AC-7; E7 đỏ tới khi có tệp design/answers/ | rejected: giám sát chốt ở G-1912-8 chỉ ghi sổ, không sửa hợp đồng đã ký; phiếu quyết định là một phần của Cổng Bằng chứng do giám sát mang tới (G-1912-8 mục 3), và một vế E7 đòi tệp trả lời sẽ đỏ ở mọi lượt chấm trước cổng |
