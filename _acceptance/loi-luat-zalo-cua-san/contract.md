---
schema_version: 1
feature: Luật «Người luôn là người bấm gửi» cho Quản trị sàn nối Zalo của sàn; vẫn không tự trả lời, không đăng vào nhóm
slug: loi-luat-zalo-cua-san
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-22
design_doc: docs/superpowers/specs/2026-12-22-loi-luat-zalo-cua-san-design.md
---

# Acceptance Contract: loi-luat-zalo-cua-san

## Context

Hàng ZL-1 (`noi-zalo-cua-san`, PR #399) cho Quản trị sàn nối một số Zalo của sàn. Luật SP-3 hôm nay chỉ cho mỗi người nối Zalo
của chính mình, và chỉ soi `src/**` trong khi dịch vụ giữ kết nối nằm ở `services/zalo/**`. Vòng này đổi lời luật trước, để
Zalo của sàn vào main sau và không đi trước luật. Nó đi PR riêng vì `AGENTS.md`, mục «Autonomy tiers», buộc như vậy với thay đổi
hướng dẫn cho máy.

Source input: hai việc của chủ kho trước Cổng Bằng chứng của ZL-1; tiền lệ `sp-3-viet-lai` (06/12).

## Criteria

- AC-1: Given nhánh ở HEAD, When so `PRODUCT-INVARIANTS.md` với bản trước vòng, Then chỉ dòng «Phạm vi» và dòng «Vì sao» của SP-3
  khác, và cả hai đúng từng chữ câu chủ kho duyệt ở Hỏi-1.
- AC-2: Given nhánh ở HEAD, When so mục «Product invariants» của `AGENTS.md` với bản trước vòng, Then chỉ bất biến 2 khác, và nó đúng
  từng chữ câu nêu ở Hỏi-1.
- AC-3: Given lịch sử của nhánh, When tìm commit mang bản luật đã duyệt vào, Then commit ấy không đổi tệp nào khác và lời commit
  trích nguyên văn lời chủ kho gõ ở Cổng Phạm vi.
- AC-4 (judgment): Given tệp luật, `AGENTS.md` và trang quyết định 0096 ở HEAD, When đọc ba chỗ cùng nhau, Then ba chỗ nói cùng một
  nghĩa: tin ra ngoài do một người bấm gửi; mỗi người nối Zalo của chính mình để chính mình nhắn; Quản trị sàn nối Zalo của sàn để
  người của sàn cùng nhắn; không tự trả lời; không đăng vào nhóm. Và lời đang nằm trong ba chỗ đúng với lời chủ kho trả lời ở cổng.
- AC-5: Given mỗi phép đo của AC-1, AC-2, AC-3, When chạy trên cây đang chấm rồi trên một bản sao bị phá đúng một chỗ, Then cây đang
  chấm xanh và bản phá đỏ với đúng thông điệp ghim.
- AC-6: Given nhánh ở HEAD, When chạy hai bài kiểm đang đọc luật SP-3 rồi `make check`, Then cả hai thoát 0.

## Coverage

| Trục | Giá trị | Tiêu chí |
| --- | --- | --- |
| Nơi lời luật sống | tệp luật | AC-1, AC-3 |
| | `AGENTS.md` | AC-2 |
| | trang quyết định, nhật ký | AC-4, AC-6 |
| Vế của luật | người bấm gửi, Zalo riêng, Zalo của sàn, không tự trả lời, không đăng nhóm | AC-1, AC-2, AC-4 |
| | nơi luật soi | AC-1 |
| | dấu hiệu máy dò | AC-1 (giữ nguyên), AC-6 |

Thước CE: `git grep` các cụm «own Zalo», «Zalo của chính», «SP-3» trên main `6d751a4f`; lời luật cũ; hợp đồng của ZL-1.

## Phép đo cũ → tiêu chí mới

Hồ sơ `sp-3-viet-lai` (ký 06/12) giữ nguyên từng chữ. Câu luật hiện hành đo ở hồ sơ này:

| Phép đo cũ | Tiêu chí mới |
| --- | --- |
| `sp-3-viet-lai/E1` lời luật | AC-1 |
| `sp-3-viet-lai/E2` commit đứng riêng | AC-3 |
| `sp-3-viet-lai/E3` hướng dẫn cho máy | AC-2 |
| `sp-3-viet-lai/E5` ba chỗ cùng nghĩa | AC-4 |
| `sp-3-viet-lai/E9` phép đo biết đỏ | AC-5 |

## Out of scope

- Mã của Zalo của sàn: ở PR #399.
- Gửi tin từ Zalo của sàn, hộp thư: các hàng sau. Lời luật chưa cấm gửi hàng loạt, như từ 06/12; Hỏi-1 nêu rõ và có lối cấm luôn.
- Câu «chỉ mô-đun `identity` được miễn» ở bất biến 1 của `AGENTS.md`: PR #399 thêm hai hàm đặc quyền (trang 0093), chủ kho đã duyệt
  ở cổng kế hoạch của hàng ấy. Câu này là chuyện cách ly sàn, trình riêng cùng Cổng Bằng chứng của ZL-1.
- Sửa hồ sơ `sp-3-viet-lai`, trang 0066 và các chỗ cũ trích lời cũ: là lịch sử.
- Dòng «Dấu hiệu», tên luật, mức, chủ luật của SP-3: giữ nguyên.

## Notes

- Known limits (khai trước): chạy lưới trước-gộp trên toàn bộ hồ sơ (`--stale-all`) thì `sp-3-viet-lai` hiện là cũ. Lưới trên PR
  không báo, vì nó chỉ xét hồ sơ có tệp nằm trong PR. Phép đo E6 của hồ sơ ấy đã đỏ trên main từ trước vòng này.
- Dấu hiệu máy dò của SP-3 chỉ bắt lời gọi có chữ «zalo» đứng trước, ví dụ `zalo.sendMessage(`; `session.sendMessage(` thì lọt. Ở
  `services/zalo/**`, bài `tests/zalo-khong-gui.test.ts` của PR #399 chặn mọi lời gọi gửi. Hàng gửi tin đầu tiên phải mở rộng dấu hiệu.
- Lời chủ kho do máy chép vào sổ. E4 đọc dòng ấy cạnh lời luật; máy không tự chứng được là chép đúng.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-23:
  - Ngoài-1: Trang quyết định cũ về luật bấm gửi vẫn tự ghi là đang hiệu lực, nên ai đọc trang ấy trước có thể tưởng luật chưa đổi.
  - Ngoài-2: Khi sổ ghi lời chủ kho có thêm câu trả lời mới, máy không tự nhắc đo lại lời luật.
  - Ngoài-3: Phép đo lời luật im lặng, trông như đã đạt, khi được gọi qua một lối tắt tới thư mục; nghiệm thu không gọi kiểu ấy.
