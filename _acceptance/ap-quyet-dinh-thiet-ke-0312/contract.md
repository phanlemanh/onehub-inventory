---
schema_version: 1
feature: Áp tám quyết định thiết kế chủ kho trả lời ngày 03/12 vào sản phẩm (PR #168)
slug: ap-quyet-dinh-thiet-ke-0312
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, config]
screens: []
status: signed-off
design_doc: docs/superpowers/specs/2026-12-03-ap-quyet-dinh-thiet-ke-0312-design.md
approved_by: Manh Phan
approved_at: 2026-12-03
---

# Acceptance Contract: ap-quyet-dinh-thiet-ke-0312

## Context

Ngày 03/12 chủ kho trả lời trọn bảng quyết định thiết kế bằng hình; sổ `design/decisions.yaml` đã ghi câu trả lời
nhưng tám dòng còn «not yet applied». Vòng này đưa tám quyết định ấy vào các màn đang có, mỗi quyết định có một bài
kiểm giữ, và sổ thôi nói «chưa áp». Cùng PR #168 với phần dựng design-assembly 0.112; hạng T3 vì PR chạm
`.claude/settings.json` và `tools/design_codegen.py`.

Source input: prompt — bảng quyết định thiết kế 03/12 (artifact BFYsgz4iWwSoqpdjcCuFem) và các dòng sổ
`color-roles-status`, `submit-not-disabled`, `leave-unsaved-asks`, `button-verbs-by-task`, `form-field-layout`,
`focus-after-action`, `navigation-in-frame`, `way-back`.

## Criteria

- AC-1: Given nền sáng, When một nhãn «thành công» hay «cảnh báo» hiện trên nền trang, Then màu của nó là #028858 và #be5a02, mỗi màu đạt ít nhất 4.5:1 trên nền; nền tối giữ màu cũ, và tệp token của design-assembly ghi đúng hai màu mới.
- AC-2: Given một nút gửi mà điều kiện gửi chưa đủ — mã đăng nhập chưa đủ số; hộp thoại thêm/sửa còn ô bắt buộc trống; bảng dán chưa có dòng nào áp được («Áp»); Nạp tệp chưa chọn tệp («Tiếp») hay chưa chọn người giữ căn («Áp»); biểu phí chưa đổi gì hay còn lỗi («Lưu») —, When người bấm nút, Then nút bấm được, không gửi gì, và màn nói điều chưa đủ ngay dưới chỗ ấy (biểu phí chưa đổi gì: «Chưa có gì thay đổi để lưu»); nút chỉ khoá trong lúc đang gửi.
- AC-3: Given một hộp thoại biểu mẫu mà người đã gõ khác lúc mở và chưa lưu, When người bấm Esc, × hay ra ngoài, Then hiện câu «Bỏ thay đổi?» với «Bỏ thay đổi» và «Ở lại»; «Ở lại» giữ nguyên chữ đã gõ; hộp thoại chưa gõ gì thì đóng ngay; ô sửa trên lưới giữ luật cũ.
- AC-4: Given các hộp thoại thêm và lưu (nhãn riêng, trường riêng, cách viết, góc nhìn), When đọc nút mở và nút chốt của mỗi hộp thoại, Then hai nút không chung chữ đầu, và chữ là chữ chủ kho chọn ở Hỏi-3. (judgment)
- AC-5: Given bước xem trước của Nạp tệp với một vai chọn được người giữ căn, When bước hiện, Then ô chọn người nằm trong thân bước, nhãn ở trên ô, và chân khung chỉ còn nút bước ở một hàng bên phải.
- AC-6: Given một danh sách có dòng gỡ được (lớp riêng của sàn, mục riêng của biểu phí, góc nhìn đã lưu), When người gỡ một dòng, Then tiêu điểm vào ô cùng cột của dòng kế; gỡ dòng cuối thì vào dòng trước; hết dòng thì về tiêu đề vùng. (cross-layer)
- AC-7: Given điện thoại (dưới 768 px) và một người đã vào sàn, When người ở một màn của App Shell, Then đáy màn có thanh với các mục vai ấy mở (theo Hỏi-1), mục đang mở được đánh dấu, mỗi mục ít nhất 44 px; thanh ẩn khi hồ sơ mở toàn màn và hiện lại khi đóng; từ 768 px không có thanh.
- AC-8: Given điện thoại và tấm điều hướng đang mở, When người nhìn đầu tấm, Then có nút × tên đọc «Đóng»; bấm × hay Esc đóng tấm và tiêu điểm về nút trình đơn.
- AC-9: Given sổ `design/decisions.yaml` sau vòng này, When đọc tám dòng trên, Then không dòng nào còn ghi «not yet applied», mỗi dòng nêu bài kiểm giữ nó, và `design/behaviors.md` mô tả thanh dưới thay cho «chưa có thanh dưới»; `make check` xanh.
- AC-10: Given Bảng hàng có mở hồ sơ một căn, When đo mọi biểu tượng Lucide trên màn, Then mỗi biểu tượng cao 14 px hoặc 16 px, trừ đúng chỗ chủ kho cho ngoại lệ ở Hỏi-2 (mũi tên sắp xếp ở đầu cột của lưới ReUI); sổ có dòng `icon-sizes` ghi hai cỡ ấy và ngoại lệ ấy theo lời chủ kho.
- AC-11: Given điện thoại (dưới 768 px) và hàng công cụ của Bảng hàng, When hàng hiện «Lọc», «Nhóm theo» và «Lưu góc nhìn», Then ba nút cùng một kiểu — không khung, cùng cỡ chữ, cùng chiều cao 44 px — khung không chạm vạch dưới của hàng; «Lưu thay đổi» (khi góc nhìn đã đổi) giữ nền xanh của nút chính.

## Vai × Màn

Hợp đồng không khai màn sản phẩm: vòng áp các luật chung của sổ thiết kế lên màn đang có — màu, nút gửi, câu «Bỏ thay
đổi?», chữ nút, tiêu điểm, cỡ biểu tượng — và thêm thanh dưới cùng nút × trên App Shell. Không màn nào đổi họ, hướng hay
khối đã chọn, nên không có tệp chứng minh màn để dựng lại; thanh dưới là khối của App Shell, không phải một màn của
`design/screens.yaml`. Vòng không đổi vai nào vào màn nào. Trạng thái đích viết thành câu thay cho bảng:
đăng nhập (`sign-in`), Hôm nay (`today`) và Đã gửi (`sent`) — mọi vai được, như hôm nay; Bảng hàng (`inventory`) — Đầu
chủ, Đầu khách, Trưởng nhóm được, Quản trị sàn chặn (bảng quyền 9a); Thành viên (`members`) — chỉ Quản trị sàn được;
Tuỳ chỉnh của sàn (`company-layer`) — Đầu chủ, Trưởng nhóm, Quản trị sàn được, Đầu khách chỉ xem; Nạp tệp (`nhap-tep`)
— Đầu chủ và Trưởng nhóm được, Đầu khách và Quản trị sàn chặn. Thanh dưới chỉ hiện mục vai ấy mở (AC-7).

## Coverage

- Trục quyết định: 8 dòng sổ «not yet applied» thuộc phạm vi này → AC-1..AC-8, mỗi dòng đúng một AC; thêm AC-9 cho sổ; câu 26 (cỡ biểu tượng) chủ kho trả lời nhưng sổ chưa có dòng → AC-10 [thước CE: `grep -n "not yet applied" design/decisions.yaml` trước vòng ra 10 dòng; 2 dòng còn lại — `web-vitals` và `page-layouts` — ở Ngoài phạm vi]
- Trục chỗ áp của «nút gửi không khoá»: đăng nhập · hộp thoại biểu mẫu chung · bảng dán «Áp» · Nạp tệp «Tiếp» · Nạp tệp «Áp» · biểu phí «Lưu» [thước CE: câu «not yet applied» của dòng submit-not-disabled cộng `canSubmit` của form-dialog, 6 chỗ ngày 03/12; «Lưu thay đổi» góc nhìn khoá khi lưới chưa nạp, không phải khi thiếu ô — ngoài trục]
- Trục khổ màn: 360 · 768 · 1024 · 1440 — AC-7, AC-8 đo 360, 768 và 1024; AC-3, AC-5, AC-6, AC-10 đo trên trình duyệt ở 1024 và 1440; AC-2 đo ở mức thành phần và Nạp tệp ở 1024 và 1440 [thước CE: bốn khổ của `make e2e`]
- Trục nút của hàng công cụ điện thoại: Lọc · Nhóm theo · Lưu góc nhìn · Lưu thay đổi · Lưu thành góc nhìn mới → AC-11 [thước CE: ảnh 360 ngày 03/12, chủ kho chỉ ra «Lưu góc nhìn» lệch kiểu]
- Trục nền: sáng · tối — AC-1 đo cả hai (tối phải không đổi) [thước CE: hai khối của `src/app/globals.css`]

## Out of scope

- Favicon và logo đơn sắc của dòng `logo`: tệp của dấu hiệu là quyền của chủ kho, cần tệp do người cung cấp (entry descope).
- Các lát của `page-layouts`: khung tạo mới «Lưu căn» (VP10-4), luồng gửi trên điện thoại (hàng 16), Hôm nay (hàng 14), Trang khách (hàng 17).
- Đo tốc độ trang theo ngưỡng tốt của Google (`web-vitals`): đo trên staging sau khi gộp PR #168.
- Đẩy hệ design sang Claude Design và việc của plugin 0.116 (bài kiểm nút thấy trên màn, báo vai màu).

## Notes

- Ba câu chỉ chủ kho trả lời: Hỏi-3 (chữ nút mở và nút chốt), Hỏi-1 (mục của thanh dưới), Hỏi-2 (mũi tên sắp xếp 13 px của lưới ReUI) — ở cuối design doc.
- AC-6 đo tiêu điểm sau khi máy chủ trả lời và danh sách đọc lại (ca trình duyệt trên Postgres của dãy); việc gỡ ở cơ sở dữ liệu đã có bài kiểm riêng, vòng này không đổi nó.
- Luật sản phẩm đã nạp: SP-1, SP-3, SP-4 — vòng này không chạm dấu hiệu nào (không truy vấn mới, không gửi Zalo, không chạm trang khách).
- Known limits — chọn ở Cổng Bằng chứng 2026-12-03:
  - Ngoài-1: Công cụ thiết kế bên ngoài được nạp cho mọi phiên làm việc ở kho mà không ghim phiên bản, nên có thể đổi hành vi mà kho không hay; người dùng cuối không bị ảnh hưởng.
  - Ngoài-2: Câu báo thiếu thông tin dưới ô đang được viết riêng ở ba màn thay vì một chỗ dùng chung, nên đổi kiểu hiển thị sau này dễ sót một màn.
  - Ngoài-4: Bài kiểm chân khung ở bước xem trước khi nạp tệp chỉ kiểm không có gì ngoài nút, chưa kiểm nút có mặt, nên một chân khung trống vẫn có thể qua.
