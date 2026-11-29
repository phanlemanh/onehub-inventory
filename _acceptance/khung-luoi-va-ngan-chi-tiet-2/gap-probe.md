---
slug: khung-luoi-va-ngan-chi-tiet-2
at: 2026-11-29T06:30:00Z
verdict: findings
p0: 0
p1: 4
p2: 1
---

# Phản biện ngữ cảnh sạch — khung-luoi-va-ngan-chi-tiet-2

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | evals | E7 chỉ đếm nút đặc trên phần đứng thay; khung không ép kiểu nút ([dat-khoa-cau-hoi-hien#F1]) | Hàng 15 điền ready.tsx bằng nút xanh đặc, E7 vẫn xanh, ngăn thật có hai nút chính | Ca chạy trên tệp khe thật; hoặc khối đầu phần tự ép nút viền | fixed: khe nút trao mô tả việc, khối đầu phần chung tự vẽ nút viền (design.md mục Khe trong mã); AC-7 thêm vế; E7 thêm ca hồ sơ thật dựng từ tệp khe thật và ca khe đòi nút đặc vẫn ra viền |
| P1 | design | Dòng bỏ design-pass ghi nguồn một-lối với lý do khẩu vị rủi ro ([nang-kit-3-1-1#F1]) | Chủ kho chốt trên ảnh tĩnh, ảnh lệch mã thật, bốn hàng chụp lại | Dòng mới nêu hai lối; so ảnh bấm được với ảnh đã duyệt trước khi bốn hàng điền | fixed: dòng sổ mới thay dòng cũ, lối chết là lệnh giám sát G-2911-42 (cổng sẵn trước khi 3h gộp) và luật không dựng chồng; design.md mục «Ảnh dựng tĩnh và bản bấm được»: ảnh bấm được đặt cạnh ảnh đã duyệt trước khi bốn hàng điền khe; E13 so hai ảnh |
| P1 | evals | E13 đòi cờ xem trước trong khi hợp đồng nói phần đứng thay chỉ sống trong bài thử | Cờ vào bản ship, hoặc E13 không chạy được | Nơi chạy ngoài bản ship và kiểm cờ không có ở bản thật | fixed: phần đứng thay ở trang thử /proto/ho-so-can (bản thật trả không có); E15 đo chặn production và không mã sản phẩm nào nhập phần đứng thay |
| P1 | evals | E3 so với mốc không ghim commit | Mốc chụp trước #137 thì đỏ oan; chụp lại sau khi dựng thì tự so với mình | Mốc ghi SHA merge-base, đỏ «baseline not from merge-base» | fixed: E3 và design.md ghim mốc vào merge-base sau #137, chiều đỏ ghim thông điệp |
| P2 | contract | AC-10 hứa bộ có đăng nhập mà không eval nào chạy; AC-9 kê trang quyết định ngoài inputs của E9 | Bộ có đăng nhập đỏ mà AC-10 vẫn đạt; trang quyết định ghi sai mà E9 vẫn đạt | Eval riêng cho bộ có đăng nhập; thêm trang vào inputs hoặc bỏ vế | fixed: thêm E14 (bộ có đăng nhập trên Postgres dãy K); bỏ «trang quyết định» khỏi AC-9 (số trang do giám sát cấp lúc dựng) |

Hai lỗ nhỏ ngoài bảng: Coverage ghi AC-7 phủ 1024 — fixed: bỏ 1024 khỏi dòng ấy. AC-6 và E6 viết theo lối X trong khi Hỏi-2 chờ chủ kho — deferred: chủ kho chọn Y thì AC-6, E6 viết lại ngay sau cổng kèm một dòng sổ lật (DEC-LAT-GATE1).
