---
schema_version: 1
feature: "Nhân viên sàn tìm mọi cài đặt ở một mục cuối dải biểu tượng: cột thứ hai có nhóm của mình và nhóm của sàn, dải biểu tượng chỉ còn màn làm việc"
slug: mot-cho-cai-dat
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui]
screens: [appearance, members, company-layer, nhap-tep]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-07
design_doc: _acceptance/mot-cho-cai-dat/design.md
---

# Acceptance Contract: mot-cho-cai-dat

## Context

Hàng IA-1 của lộ trình (nhóm nền, đợt MVP 1), lối A của trang Kiến trúc thông tin chủ kho duyệt 2026-12-04. Dải biểu tượng
chỉ còn màn làm việc và một mục Cài đặt cuối dải; Thành viên, sáu phần của Tuỳ chỉnh của sàn và Nạp tệp vào nhóm «Sàn»
của cột thứ hai; Giao diện vào nhóm «Cá nhân». Một gốc địa chỉ `/settings`, địa chỉ cũ chuyển tiếp. Thêm bốn khái niệm vào
bảng nhãn: `Settings` «Cài đặt», `PersonalSettings` «Cá nhân», `Appearance` «Giao diện», `ColorMode` «Chế độ màu».

Ở lần trình Cổng Phạm vi đầu, chủ kho đổi cách đặt tên (2026-12-07, «Đồng ý» gói bốn điểm): đầu nhóm là chữ cố định
«Cá nhân», «Sàn» thay cho tên người và tên sàn; đầu trang mọi chỗ của Cài đặt đọc «Cài đặt › ‹chỗ›», thẻ trình duyệt mang
tên chỗ; hàng chọn sáng tối tên «Chế độ màu» cả ở trang và menu tài khoản; giữ lựa chọn ở cả hai nơi. Chủ kho cũng giao lập
trang luật `design/ia.md` (nguyên tắc kiến trúc thông tin và quy tắc đặt tên) trong hàng này, có bài máy giữ.

Thiết kế: `_acceptance/mot-cho-cai-dat/design.md`. Luật sản phẩm: không luật nào bị chạm.

«Vai» = bốn vai của bảng quyền: Đầu chủ (ListAgent), Đầu khách (BuyerAgent), Trưởng nhóm (TeamLead), Quản trị sàn
(CompanyAdmin). «Bốn khổ» = 360, 414, 1024, 1440.

## Criteria

- **AC-1 — Dải biểu tượng chỉ còn màn làm việc và Cài đặt.** Given người đã đăng nhập, mỗi vai · When mở bất kỳ màn nào ở
  bốn khổ · Then dải biểu tượng (trên điện thoại: trong ngăn ☰) có Hôm nay, Bảng hàng, Đã gửi theo thứ tự ấy và mục cuối
  là Cài đặt có biểu tượng bánh răng; không còn mục Thành viên, Tuỳ chỉnh của sàn, Nạp tệp trên dải; thanh đáy ở 360 và
  414 giữ Hôm nay, Bảng hàng, Đã gửi rồi Tài khoản. Tiêu chí không khoá số mục của dải: hàng khác được thêm màn làm việc
  của nó vào trước Cài đặt (hàng 13a thêm Liên hệ, G-0712-15).
- **AC-2 — Hai nhóm, đầu nhóm «Cá nhân» và «Sàn».** Given Quản trị sàn «[Tên] …» của sàn «[Sàn …]» · When mở Cài đặt ·
  Then địa chỉ là `/settings/appearance`; cột thứ hai (trên điện thoại: trong ngăn) có đúng hai nhóm theo thứ tự: nhóm đầu
  «Cá nhân», có Giao diện; nhóm sau «Sàn», có Thành viên, Nhãn riêng, Trường riêng, Từ điển giá trị, Căn chờ
  khớp, Mẫu nhập, Thuế phí; mọi mục cùng một kiểu, không mục nào mang số.
- **AC-3 — Mỗi mục chỉ hiện với vai có quyền.** (cross-layer) Given mỗi vai · When mở Cài đặt · Then Thành viên chỉ hiện với
  vai có `listMembers`; Nạp tệp chỉ hiện với vai có `importListings` và đứng ngay trên Mẫu nhập; sáu phần của Tuỳ chỉnh của
  sàn hiện với vai có `readCompanyLayer`; một nhóm không còn mục nào thì không vẽ; gõ thẳng địa chỉ một mục mình không có
  quyền thì màn trả «Không đủ quyền» như hôm nay, cột thứ hai vẫn hiện với các mục vai được thấy và không mục nào sáng.
- **AC-4 — Mỗi chỗ một địa chỉ dưới một gốc.** Given người đã đăng nhập · When mở `/settings`, `/settings/appearance`,
  `/settings/members`, `/settings/<phần>` cho sáu phần, `/nhap-tep`, `/settings/<chữ lạ>` · Then `/settings` sang
  `/settings/appearance`; mỗi địa chỉ khác mở đúng màn của nó, mục Cài đặt trên dải sáng và đúng một mục của cột thứ hai
  sáng (Nạp tệp với `/nhap-tep`); đầu trang của mọi chỗ dưới `/settings` đọc «Cài đặt › ‹tên mục vừa bấm›» và thẻ trình
  duyệt mang tên mục ấy, không trang nào còn tiêu đề «Tuỳ chỉnh của sàn»; Nạp tệp giữ đầu trang của nó; chữ lạ cho
  «Không thấy trang».
- **AC-5 — Địa chỉ cũ chuyển tiếp tới địa chỉ mới.** Given một liên kết cũ · When mở `/members`, `/company-layer`,
  `/company-layer?part=<phần>` cho mỗi phần, `/company-layer?part=<chữ lạ>` · Then phản hồi HTTP đầu tiên là chuyển tiếp vĩnh viễn
  (308, không phải trang 200 tự chuyển) tới `/settings/members`, `/settings/labels`, `/settings/<phần>`, `/settings/labels`, không mang `?part=`; người
  chưa đăng nhập đi qua đăng nhập rồi về đúng địa chỉ mới.
- **AC-6 — Menu tài khoản dẫn tắt vào nhóm của người.** Given người đã đăng nhập · When mở menu tài khoản ở đáy dải (1024,
  1440) hay ở cuối thanh đáy (360, 414) · Then menu có mục «Cài đặt» dẫn tới `/settings/appearance`, vẫn có hàng «Chế độ màu»
  với ba lựa chọn và Đăng xuất; người chưa đăng nhập không thấy mục «Cài đặt».
- **AC-7 — Trang Giao diện.** Given người đã đăng nhập ở `/settings/appearance` · When bấm Tối, tải lại, rồi bấm Theo thiết
  bị · Then trang có đầu trang «Cài đặt › Giao diện» và chữ «Giao diện» chỉ hiện ở đó; một hàng «Chế độ màu» kèm câu nói rõ lựa chọn lưu trên máy này và ba lựa chọn
  Sáng, Tối, Theo thiết bị trong một nhóm chọn một; bấm Tối thì trang tối ngay và lựa chọn giữ qua tải lại; bấm Theo thiết bị thì trang theo
  giao diện của thiết bị (thiết bị tối → tối, đổi thiết bị sang sáng → sáng mà không bấm gì); menu tài khoản và trang này
  cùng một lựa chọn.
- **AC-8 — Tên mục lấy từ bảng nhãn.** Given bảng nhãn · When đọc tên mục Cài đặt trên dải, trong menu tài khoản và đầu cột
  thứ hai · Then chữ là `label("Settings")` = «Cài đặt» khai ở `ontology/labels.yaml`; mã nguồn không gõ cứng chữ ấy; không
  chỗ nào của giao diện hiện «Cài đặt sàn»; đầu nhóm «Cá nhân», «Sàn», tên chỗ «Giao diện» và hàng «Chế độ màu» cũng lấy
  từ bảng nhãn; tên sáu phần vẫn theo bảng nhãn như cũ.
- **AC-9 — Sáng, tối, bốn khổ không vỡ.** Given Quản trị sàn và Đầu khách · When mở Giao diện, Thành viên và Nhãn riêng ở
  bốn khổ, sáng và tối · Then bộ kiểm axe không có lỗi mức nghiêm trọng; ở 360 và 414 trang không cuộn ngang; người và sàn
  có tên dài thì đầu nhóm vẫn là «Cá nhân», «Sàn», tên dài không lọt vào đầu nhóm.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| appearance | được — chọn Sáng, Tối, Theo thiết bị | được — chọn Sáng, Tối, Theo thiết bị | được — chọn Sáng, Tối, Theo thiết bị | được — chọn Sáng, Tối, Theo thiết bị |
| members | chặn — không có mục Thành viên, gõ địa chỉ thì «Không đủ quyền» | chặn — không có mục Thành viên, gõ địa chỉ thì «Không đủ quyền» | chặn — không có mục Thành viên, gõ địa chỉ thì «Không đủ quyền» | được — mở từ nhóm «Sàn», mời và đổi vai như hôm nay |
| company-layer | được — sáu phần ở nhóm «Sàn», mỗi phần một địa chỉ | được — sáu phần ở nhóm «Sàn», mỗi phần một địa chỉ | được — sáu phần ở nhóm «Sàn», mỗi phần một địa chỉ | được — sáu phần ở nhóm «Sàn», mỗi phần một địa chỉ |
| nhap-tep | được — Nạp tệp ngay trên Mẫu nhập, mục Cài đặt sáng | chặn — không có mục Nạp tệp | được — Nạp tệp ngay trên Mẫu nhập, mục Cài đặt sáng | chặn — không có mục Nạp tệp |

## Coverage

Quét không gian theo khuôn morphological (preset entity-feature cho mục Cài đặt, test-matrix cho vai × khổ).

- Trục chỗ của mục: dải biểu tượng | cột thứ hai | ngăn ☰ điện thoại | thanh đáy | menu tài khoản → AC-1 | AC-2 | AC-1,
  AC-2 | AC-1 | AC-6.
- Trục vai × mục: 4 vai × {Giao diện, Thành viên, 6 phần, Nạp tệp} → AC-2, AC-3.
- Trục địa chỉ: gốc | địa chỉ mới | địa chỉ cũ | địa chỉ cũ có `?part=` | chữ lạ | chưa đăng nhập → AC-4 | AC-4 | AC-5 |
  AC-5 | AC-4, AC-5 | AC-5.
- Trục lớp: dữ liệu điều hướng (nav) | màn | máy chủ (cửa quyền của trang) → AC-2, AC-3 | AC-1–AC-9 | AC-3, AC-5.
- Trục khổ × giao diện: 4 khổ × sáng/tối → AC-1, AC-9.
- Trục chữ: bảng nhãn | chữ cấm «Cài đặt sàn» | tên dài → AC-8 | AC-8 | AC-9.

## Đường đo

Ngưỡng của ô cơ hội là câu `bat_khi` của hàng IA-1: «dải biểu tượng có Hôm nay, Bảng hàng, Đã gửi và một mục cài đặt cuối
dải» → AC-1; «hai nhóm, đầu nhóm là tên người và tên sàn, một kiểu mục, không số» → AC-2; «mỗi phần một địa chỉ, địa chỉ cũ
chuyển tiếp» → AC-4, AC-5; «mỗi mục chỉ hiện với vai có quyền» → AC-3; «menu tài khoản dẫn tắt vào nhóm của người và vẫn
giữ Giao diện» → AC-6; «tên mục lấy từ bảng nhãn, không dùng «Cài đặt sàn»» → AC-8; «ở 360, 414, 1024, 1440, sáng và tối»
→ AC-1, AC-9. Câu «đầu nhóm là tên người và tên sàn» của `bat_khi` chủ kho đã đổi ở Cổng Phạm vi (2026-12-07): đầu nhóm
là chữ cố định «Cá nhân», «Sàn» (AC-2, `design/ia.md` T-2).

## Out of scope

- Hồ sơ cá nhân và Các sàn của tôi trong nhóm «Cá nhân», đổi sàn từ đó (hàng IA-2).
- Thông báo trong nhóm «Cá nhân» (sau MVP).
- Cột thứ hai của Bảng hàng, dải thẻ trạng thái, nút «Góc nhìn» (hàng IA-3).
- Đổi địa chỉ của Nạp tệp (`/nhap-tep` giữ như VP10-4 đã ký); đổi màn Thành viên, Tuỳ chỉnh của sàn, Thuế phí, Nạp tệp,
  trừ đầu trang «Cài đặt › ‹chỗ›» và thẻ trình duyệt của chúng (AC-4).
- Hồ sơ sàn (P1, chờ hàng H4).

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Notes

- Đổi ontology — chủ kho soi: thêm khái niệm `Settings` «Cài đặt» (kind surface, en Settings) vào `ontology/labels.yaml`.
- Tệp ngoài vùng khai của hàng (khai bằng `hang vung` trước Cổng Phạm vi): `src/app/(app)/settings/**`,
  `ontology/labels.yaml`, `src/generated/labels.ts` (sinh lại), `design/screens.yaml`, `design/screens/*.yaml`,
  `design/structure.yaml`, `next.config.ts` (chuyển `/settings` và viết lại địa chỉ sáu phần), `src/app/members/`,
  `src/app/company-layer/` (địa chỉ cũ trả 308), `tools/e2e_templates/` (bộ bài khuôn mở địa chỉ mới), các bài kiểm
  đang ghim địa chỉ cũ ở `tests/` và `tests/e2e-db/`, bài mới `tests/mot-cho-cai-dat.test.ts`,
  `tests/e2e-db/mot-cho-cai-dat.spec.ts`.
- Bài của hàng khác chỉ đổi địa chỉ (G-0712-8); ba chỗ đổi theo thiết kế đã duyệt, chờ giám sát cho (I-0712-7): màn
  Thành viên nay có cột thứ hai (`vp13`), mục Thành viên tìm ở cột Cài đặt chứ không ở dải (`members`, `bo-nut-members`),
  menu tài khoản đi phím qua mục «Cài đặt» (`app-shell-verve`).
- Phần đặt tên chủ kho «Đồng ý» và trang luật chủ kho giao (2026-12-07) thêm vào vùng: `design/ia.md` (trang mới),
  `tests/ia-dat-ten.test.ts` (bài máy giữ T-1–T-5), `src/components/templates/frame-copy.ts` (chữ hàng «Chế độ màu»),
  `src/modules/company-config/ui/layer-screen.tsx` (đầu trang «Cài đặt»), và hai khẳng định đầu trang ở
  `tests/e2e-db/thue-phi.spec.ts`, `tests/e2e-db/vp13.spec.ts` (đã báo giám sát, I-0712-19).
- Known limits — chọn ở Cổng Bằng chứng 2026-12-08:
  - Ngoài-1: Người dùng không thấy khác biệt: các liên kết cũ vẫn đưa họ tới đúng trang. Chỉ là phần nội bộ còn giữ hai cách ghi địa chỉ, về sau dễ lệch nhau khi đổi địa chỉ.
  - Ngoài-3: Người dùng không thấy gì khác. Chỉ là phép kiểm tự động trên màn Không đủ quyền bớt soi cột thứ hai và thanh trên, nên nếu tên hay email người khác lọt vào đó thì có thể không bị phát hiện. Đã sửa trong hàng (6e0d6d6b): phép kiểm đọc lại cả vùng chính, gồm cột thứ hai và thanh trên.
  - Ngoài-4: Người dùng không thấy khác biệt. Phép kiểm tự động trên màn Không đủ quyền soi ít vùng hơn trước nên có thể bỏ sót việc lộ tên người khác ở thanh bên hay thanh trên. Đã sửa trong hàng (6e0d6d6b): phép kiểm đọc lại cả vùng chính, gồm cột thứ hai và thanh trên.
  - Ngoài-6: Người dùng không thấy gì. Người chấm chạy thử chiều đỏ có thể không tìm thấy đúng thông báo lỗi mà tài liệu nêu, nên khó xác nhận lỗi đó là do đúng phép kiểm.
  - Ngoài-7: Hiện đầu trang đúng «Cài đặt › chỗ». Nhưng nếu sau này một trang đổi tiêu đề, bài kiểm nhanh này sẽ không báo, chỉ bài kiểm trình duyệt chậm hơn mới bắt được.
  - Ngoài-8: Thẻ trình duyệt của ba phần (Từ điển giá trị, Căn chờ khớp, Mẫu nhập) chưa có phép kiểm tự động, nên nếu sai tên sau này sẽ không bị phát hiện ngay.
  - Ngoài-10: Người dùng không thấy khác biệt. Nếu vùng được kiểm bị rỗng hoặc đổi chỗ, phép kiểm vẫn xanh mà không thật sự soi gì, nên có thể bỏ sót lộ tên người khác.
