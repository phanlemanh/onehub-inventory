---
schema_version: 1
feature: Viết lại luật SP-3 «Người luôn là người bấm gửi» để người dùng được nối Zalo của chính mình và nhắn, trả lời ngay trong sản phẩm; giữ không tự trả lời, không đăng nhóm
slug: sp-3-viet-lai
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-06
design_doc: docs/superpowers/specs/2026-12-06-sp-3-viet-lai-design.md
---

# Acceptance Contract: sp-3-viet-lai

## Context

Ngày 06/12, sau vòng tư vấn KT-1 về hộp thư Zalo, chủ kho chọn hướng sản phẩm: người dùng nối tài khoản Zalo của chính
mình bằng quét mã, rồi nhắn và trả lời ngay trong Inventory. Luật SP-3 hôm nay cấm đúng việc ấy («Không tích hợp gửi qua
Zalo cá nhân … sản phẩm chỉ mở bảng chia sẻ của thiết bị»). Vòng này chỉ đổi lời của luật và hai chỗ nói theo nó; không
dựng hộp thư.

Source input: prompt (chủ kho 06/12, nguyên văn «Bỏ luật SP-3 và viết lại», rồi «Chạy vòng nghiệm thu»).

## Criteria

- AC-1: Given nhánh ở HEAD, When đọc khối SP-3 của `PRODUCT-INVARIANTS.md`, Then dòng «Vì sao» đúng từng chữ câu Việt của
  dòng Hỏi-1 cuối cùng trong sổ quyết định (hoặc dòng gate1 thay nó), và sáu dòng còn lại của khối (tên luật, Mức, Chủ luật, Giữ bằng, Dấu hiệu, Phạm vi) đúng từng chữ bản
  trước vòng.
- AC-2: Given nhánh ở HEAD, When so `PRODUCT-INVARIANTS.md` với bản trước vòng, Then chỉ dòng «Vì sao» của SP-3 khác; tệp
  vẫn có đúng ba luật SP-1, SP-3, SP-4.
- AC-3: Given lịch sử của nhánh, When liệt kê các commit (không kể commit gộp) đổi `PRODUCT-INVARIANTS.md` sau commit khai
  luật `b455ce3d`, Then có đúng một commit, nó không đổi tệp nào khác, và lời commit trích nguyên văn «Bỏ luật SP-3 và viết
  lại».
- AC-4: Given nhánh ở HEAD, When đọc ba bất biến ở đầu `AGENTS.md`, Then bất biến 2 đúng từng chữ câu Anh của dòng Hỏi-1 cuối
  cùng trong sổ quyết định (hoặc dòng gate1 thay nó), cụm «No
  sending through personal Zalo» không còn ở đâu trong tệp, và bất biến 1, 3 đúng từng chữ bản trước vòng.
- AC-5: Given nhánh ở HEAD, When đọc `wiki/decisions/0066-viet-lai-sp-3.md`, Then trang có `type: decision`, có `title`, có
  bốn mục Status, Context, Decision, Consequences, trích nguyên văn «Bỏ luật SP-3 và viết lại», liên kết
  `PRODUCT-INVARIANTS.md` và `AGENTS.md`; và một tệp trong `wiki/log/` nhắc 0066.
- AC-6 (judgment): Given tệp luật, `AGENTS.md` và trang 0066 ở HEAD, When đọc ba chỗ cùng nhau, Then ba chỗ nói cùng một
  nghĩa (người bấm gửi từng lần, được nối Zalo của chính mình, không tự trả lời, không đăng nhóm); trang 0066 ghi rủi ro
  kênh không chính thức như một việc đã ghi nhận chứ không như điều kiện; không trình rào nào trong `sau-rao.md` của hồ sơ
  như việc chủ kho đã quyết; và nói rõ vòng này không dựng hộp thư.
- AC-7: Given nhánh so với điểm tách khỏi `main`, When liệt kê tệp đổi, Then mọi tệp nằm trong: `PRODUCT-INVARIANTS.md`,
  `AGENTS.md`, `wiki/decisions/0066-viet-lai-sp-3.md`, `wiki/log/**`, `_acceptance/sp-3-viet-lai/**`,
  `docs/superpowers/specs/2026-12-06-sp-3-viet-lai-*`, `docs/superpowers/plans/2026-12-06-sp-3-viet-lai*`; không tệp nào
  trong `src/`, `tests/`, `ontology/`, `db/`, `docs/plan/`.
- AC-8: Given nhánh ở HEAD, When chạy hai bài kiểm đang đọc dấu hiệu của SP-3 (`tests/product-invariants.test.ts`,
  `tests/hoi-dau-chu-bao-sai-luat.test.ts`) rồi `make check`, Then cả hai thoát 0.
- AC-9: Given mỗi phép đo trong `rang/` của hồ sơ, When chạy nó trên cây đang chấm rồi trên một bản sao bị phá, Then cây
  đang chấm xanh và bản phá đỏ với thông điệp ghim trong `evals.yaml`; mỗi phép đo in gốc cây nó đo.

## Coverage

Quét ở design doc, mục «Quét không gian tiêu chí».

| Trục | Giá trị | Tiêu chí |
| --- | --- | --- |
| Nơi lời luật sống | tệp luật | AC-1, AC-2, AC-3 |
| | `AGENTS.md` | AC-4 |
| | trang quyết định, nhật ký | AC-5, AC-6 |
| | tri thức, lộ trình, hồ sơ cũ, lời chú trong mã, bài kiểm | AC-7 (không đổi), AC-8 (vẫn xanh) |
| Vế của luật | người bấm gửi, nối Zalo của mình, không tự trả lời, không đăng nhóm | AC-1, AC-4, AC-6 |
| | gửi hàng loạt | Later — hàng hộp thư (Hỏi-1 nêu chỗ này) |
| | dấu hiệu máy dò | AC-1 (giữ nguyên), AC-8 |
| Phép đo biết đỏ | mọi phép đo ở `rang/` | AC-9 |

Thước CE: `grep` toàn kho các cụm «Zalo cá nhân», «personal Zalo», «bảng chia sẻ của thiết bị», «SP-3» (06/12); lời chủ
kho 06/12; lời cũ của SP-3. Chân ngành: khuôn luật sản phẩm của Acceptance Gate Kit; sản phẩm cận kề có hộp thư Zalo nối
bằng quét mã `[NGÀNH: cận kề]`.

## Out of scope

- Dựng hộp thư Zalo, mã trong `src/`, bài kiểm, mô hình nghiệp vụ, lộ trình.
- Sửa lời chú «(SP-3)» cạnh nút chia sẻ, `design/behaviors.md`, hàng lộ trình và hồ sơ cũ trích lời cũ: vẫn đúng.
- Gửi hàng loạt và sáu rào cho hộp thư: hàng hộp thư quyết.
- Sửa quyết định 0065 (đang ở nhánh khác).

## Notes

- Known limits (khai trước): dòng «Dấu hiệu» của SP-3 vẫn bắt cả cửa Zalo OA chính thức; nó không cấm, chỉ buộc người
  duyệt ở Cổng Bằng chứng mỗi khi mã mới chạm nó.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-06:
  - Ngoài-1: Trang quyết định 0066 nhắc tới quyết định 0065; nhánh gộp sau 0065 nên người đọc wiki không gặp trang treo.
  - Ngoài-2: Phép kiểm chỉ xem câu đã duyệt có nằm trong câu đã ký, nên nếu sau này câu ký được thêm một vế thì luật có thể lệch chữ ký mà phép kiểm vẫn xanh.
  - Ngoài-3: Phép kiểm đọc câu trong dòng đề xuất ở sổ, không đọc chữ ký thật của chủ kho, nên nó lỏng hơn lời hứa dù chữ luật hôm nay đúng.
