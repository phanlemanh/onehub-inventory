---
schema_version: 1
feature: Đầu chủ ghi và mở số chủ nhà trên hồ sơ căn, và gỡ được chủ nhà ghi nhầm khỏi căn
slug: so-chu-nha
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api, db]
screens: [inventory]
status: signed-off
design_doc: _acceptance/so-chu-nha/design.md
approved_by: Manh Phan
approved_at: 2026-12-05
---

# Acceptance Contract: so-chu-nha

## Context

Hàng 13 của lộ trình (nhóm giữ tươi, đợt MVP 1). Đầu chủ cần số chủ nhà ngay trên hồ sơ căn để gọi giữ tươi. Hàng điền khe
phần 9 «Chủ nhà» của khuôn hồ sơ căn, thêm ba bảng của mô-đun liên hệ (liên hệ, chủ nhà của lần chào, dấu mở số), bốn lệnh
`/api/v1` và hai thao tác mới của bảng quyền. Số lưu dạng rõ theo quyết định 0014.

Thiết kế: `_acceptance/so-chu-nha/design.md`. Luật sản phẩm chạm: SP-1 (bảng mới của sàn), SP-4 (dữ liệu cá nhân không ra
trang khách).

«Người giữ» = người đứng tên giữ lần chào (`list_agent_user_id`). Phần «Chủ nhà» theo lần chào đang xem.

## Criteria

- **AC-1 — Ghi chủ nhà vào liên hệ, không vào căn.** (cross-layer) Given Đầu chủ giữ căn X, lần chào đang xem chưa có chủ
  nhà · When bấm «Ghi chủ nhà», gõ «[Tên] Chủ 01», «0900 000 012», vai Chủ bán, bấm «Lưu» · Then đúng một lệnh POST
  `/api/v1/listings/<X>/owners`; cơ sở dữ liệu có một liên hệ mới của sàn với số `0900000012` và một dòng chủ nhà vai
  `Seller` trỏ lần chào ấy; không cột nào của `listings` mang số; phần «Chủ nhà» hiện dòng «[Tên] Chủ 01 · Chủ bán ·
  •••• ••• 012», tiêu điểm về «Ghi chủ nhà», thông báo «Đã ghi chủ nhà [Tên] Chủ 01.» có «Hoàn tác»;
  «Hoàn tác» là một lần gỡ như AC-6: dòng chủ nhà mang `removed_at`, liên hệ mới còn nguyên.
- **AC-2 — Một người một liên hệ.** (cross-layer) Given số `0900000012` đã là liên hệ của sàn A, gắn ở căn X do Đầu chủ P
  giữ · When Đầu chủ Q (giữ căn Y, không đọc được liên hệ ấy) ghi «+84 900 000 012» làm chủ nhà căn Y; và P ghi lại cùng số
  cho căn X · Then Y gắn về đúng liên hệ cũ, số liên hệ của sàn không tăng, phần của Q hiện tên đã lưu kèm «Số này đã có
  trong liên hệ của sàn, căn gắn với <tên>.»; lần ghi thứ hai của P bị từ chối «Người này đã là chủ nhà của căn này.», không
  dòng nào thêm; cùng số ghi ở sàn B tạo liên hệ riêng của sàn B.
- **AC-3 — Ô nhập chặn số sai.** (cross-layer) Given trạng thái ghi chủ nhà · When gõ số «090», «0900 000 01a», «09000000123», để trống
  tên · Then lỗi ngay dưới ô («Số chủ nhà cần 10 chữ số, bắt đầu bằng 0.», «Cần tên chủ nhà.»), không lệnh nào gửi đi,
  chữ đã gõ giữ nguyên; máy chủ cũng trả 400 cho cùng các giá trị khi gọi thẳng.
- **AC-4 — Mở số là một việc có dấu, số không rời chỗ.** (cross-layer) Given căn X có chủ nhà, người xem được mở số · When
  mở hồ sơ, rồi «…» của dòng → «Hiện số» · Then trước khi mở, câu trả lời của lệnh đọc chủ nhà và trang chỉ có ba số cuối;
  bấm thì đúng một POST `…/reveal`, số đủ «0900 000 012» hiện thành đường gọi `tel:0900000012`; `owner_phone_reveals` thêm
  đúng một dòng (người, lần chào, liên hệ, lúc) và không cột nào của bảng ấy mang số; nhật ký máy chủ không có số; địa chỉ,
  `localStorage`, `sessionStorage` không có số; đóng rồi mở lại hồ sơ thì số che lại.
- **AC-5 — Ai thấy số, ai ghi, ai gỡ.** (cross-layer) Given căn X do Đầu chủ P giữ, có chủ nhà; năm người: P, Đầu chủ Q
  (không giữ X), Trưởng nhóm, Đầu khách, Quản trị sàn · When mỗi người mở hồ sơ X, gọi bốn lệnh qua API, và đọc ba bảng dưới
  vai API qua `withCompany` · Then khớp ô đã duyệt ở Hỏi-1: P và Trưởng nhóm thấy phần, mở số, ghi, gỡ; Q, Đầu khách, Quản
  trị sàn không có phần «Chủ nhà» (không vạch, không tiêu đề), bốn lệnh trả 403, đọc bảng được 0 dòng; dấu mở số không ai
  đọc được qua vai API (chỉ thêm); bỏ điều kiện «của
  mình» trong luật dòng của bản nháp thì bài đỏ nêu «Q đọc được chủ nhà căn P giữ».
- **AC-6 — Gỡ chủ nhà ghi nhầm.** (cross-layer) Given căn X có hai chủ nhà · When «…» của một dòng → «Gỡ khỏi căn» (đứng cuối,
  chữ đỏ) → hộp xác nhận chung của kho «Bạn chắc muốn gỡ khỏi căn?» nêu «Căn này thôi ghi <tên> là chủ nhà; liên hệ của
  người này vẫn còn.» với «Thôi» và «Gỡ khỏi căn» → «Gỡ khỏi căn» · Then đúng một lệnh DELETE; dòng chủ
  nhà mang `removed_at` và `removed_by`, liên hệ còn nguyên; phần còn một dòng; làm y vậy ở một lần chào cũ của căn
  cũng gỡ được; mở số của dòng đã gỡ bị từ chối; «Thôi»
  không gửi gì; ghi lại người ấy cho X thì gắn về cùng liên hệ.
- **AC-7 — Sàn khác không chạm được (SP-1).** (cross-layer) Given sàn A và sàn B · When người của B đọc, thêm, sửa ba bảng
  mới của A dưới vai API, và gọi bốn lệnh với mã lần chào, mã chủ nhà của A · Then 0 dòng đọc được, không dòng nào đổi, API
  trả 404; bộ cách ly có ba ca mới đạt, và một bản phá thử bỏ điều kiện sàn của luật đọc `contacts` thì ca đỏ nêu tên bảng.
- **AC-8 — Số chủ nhà không có đường ra trang khách (SP-4).** (cross-layer) Given luật ẩn hiện hành · When quét mã của trang khách và mô-đun
  chia sẻ, và hỏi quyền của các vai công khai trên ba bảng mới · Then không tệp nào ở `src/app/s/**`, `src/modules/sharing/**`
  nhập mô-đun liên hệ hay gọi lệnh chủ nhà; vai `anon`, `authenticated`, `service_role` không có quyền nào trên ba bảng;
  `fullName`, `phones` của liên hệ mang dấu dữ liệu cá nhân và nằm ngoài danh sách trường được ra ngoài; thêm một lần nhập
  liên hệ vào một tệp chia sẻ của bản sao thì bài đỏ nêu tệp ấy.
- **AC-9 — Phần «Chủ nhà» đúng khuôn ở bốn khổ.** Given hồ sơ căn mở ở 360, 414, 1024, 1440, sáng và tối · When phần «Chủ nhà»
  ở trạng thái có chủ nhà, chưa có, đang tải, đọc lỗi (có «Thử lại»), đang ghi, menu «…» mở,
  hộp gỡ mở · Then phần đứng thứ 9 (sau «Các lần chào», trước «Lịch
  sử»); nút đầu phần là nút viền, cao 44 px dưới 768 px, hai nút thì xuống hàng dưới tên phần; «…» có tên đọc «Việc với
  <tên>»; máy giữ nút xanh với mẫu sinh lại bằng lệnh của nó, không dòng lệch mới; không lỗi trợ năng nào của axe; mọi chữ
  lấy từ bảng nhãn.
- **AC-10 — Mô hình và bảng quyền khai đủ.** Given `ontology/` · When `make ontology`, `make gen` và các bài bảng quyền chạy ·
  Then `addListingOwner`, `removeListingOwner`, `viewOwnerPhone` là thao tác sống với cửa api và db, ô vai theo Hỏi-1;
  vòng đời `them`, `xem`, `go` của `ListingOwner` trỏ thao tác; `OwnerPhoneReveal` có trong mô hình; ô cơ sở dữ liệu của
  bảng quyền khớp từng dòng; `modules.yaml` khai `contacts` phụ thuộc `identity` và `listings` phụ thuộc `contacts`.

## Coverage

Quét bằng morphological-scan (preset entity-feature, rồi test-matrix cho quyền).

- Trục vòng đời của chủ nhà: ghi | xem | mở số | gỡ | sửa | xoá dữ liệu [thước CE: `vong_doi` của
  `ontology/entities/ListingOwner.yaml`] → AC-1 | AC-5 | AC-4 | AC-6 | Never (13a) | Never (18b).
- Trục số khi ghi: mới | đã có ở căn mình | đã có ở căn người khác | đã gắn lần chào này | khác sàn | sai khuôn → AC-1 |
  AC-2 | AC-2 | AC-2 | AC-2 | AC-3.
- Trục vai × việc: 5 người (P, Q, Trưởng nhóm, Đầu khách, Quản trị sàn) × 4 lệnh × 3 lớp (màn, API, dữ liệu) → AC-5.
- Trục lớp: màn | API | cơ sở dữ liệu | mô hình → AC-1, AC-4, AC-6, AC-9 | AC-1–AC-7 | AC-1, AC-2, AC-4–AC-7 | AC-10.
- Trục đường ra của số: trang | địa chỉ | bộ nhớ máy | nhật ký máy chủ | trang khách | vai công khai → AC-4 | AC-4 | AC-4 |
  AC-4 | AC-8 | AC-8.
- Trục khổ × trạng thái: 4 khổ × {có chủ nhà, chưa có, đang ghi, «…» mở, hộp gỡ} × sáng/tối → AC-9.
- Trục sàn: cùng sàn | sàn khác → AC-5 | AC-7.

## Đường đo

Ngưỡng của ô cơ hội là câu `bat_khi`: «số ghi vào liên hệ, không vào căn» → AC-1 (không cột `listings` nào mang số);
«một người nhiều căn một liên hệ» → AC-2 (đếm liên hệ không tăng); «ghi chủ nhà và mở số ở hàng này» → AC-1, AC-4; «gỡ chủ
nhà khỏi căn ở hàng này» → AC-6; «sửa tên và số ở 13a» → Out of scope.

## Vai × Màn

Chép bảng vai của Hỏi-1 (chủ kho duyệt ở Cổng Phạm vi, 05/12); không đổi tiêu chí nào.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — phần «Chủ nhà» của căn mình giữ: ghi, «Hiện số», «Gỡ khỏi căn»; căn người khác giữ: không có phần (AC-5) | chặn — không có phần «Chủ nhà» (AC-5) | được — phần «Chủ nhà» của mọi căn: ghi, «Hiện số», «Gỡ khỏi căn» (AC-5) | chặn — không có phần «Chủ nhà»; không xem số chủ (AC-5) |

## Out of scope

- Sửa tên, số, thêm số thứ hai của liên hệ; màn Liên hệ; gộp liên hệ (hàng 13a).
- Xoá dữ liệu cá nhân theo yêu cầu (hàng 18b); đưa số chủ nhà từ tệp (hàng 11b).
- Luật «một chủ một đầu chủ» (đổi người giữ khi chủ nhà đã thuộc căn người khác giữ).
- Màn đọc nhật ký mở số cho Trưởng nhóm; giới hạn số lần mở số.
- Trang khách và luật ẩn của nó (hàng 17); hàng này chỉ chứng số không có đường ra.

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Notes

- Đổi ontology — chủ kho soi: hai thao tác mới, `viewOwnerPhone` sống, thực thể mới `OwnerPhoneReveal`, ba thuộc tính mới
  của `ListingOwner`, luật «một số một liên hệ» của `Contact`; đổi phụ thuộc giữa mô-đun (`listings` → `contacts`,
  `contacts` → `identity`) kèm trang quyết định.
- Tệp ngoài vùng của hàng: `db/migrations/022_*` (lúc duyệt giữ chỗ 026; vòng cuối lấy số kế tiếp của main), `db/tests/cach-ly.sql`, `db/scripts/cach-ly.sh`, `src/app/api/v1/listings/[id]/owners/**`,
  `src/app/(app)/inventory/page.tsx` (cho mượn cửa chủ nhà và chữ), `ontology/**`, `architecture/modules.yaml`, các bài bảng
  quyền đang ghim số thao tác, `tests/e2e/may-giu-nut.mau.json` (sinh lại).
- Known limits — chọn ở Cổng Bằng chứng 2026-12-07:
  - Ngoài-1: Một ghi chú trong mô hình chỉ sai tệp, người đọc tài liệu có thể tìm nhầm chỗ; người dùng cuối không thấy gì khác.
  - Ngoài-2: Thuật ngữ «dấu mở số» hiện như một dòng rời trong bảng thuật ngữ; chỉ người đọc tài liệu thấy.
  - Ngoài-4: Bài kiểm cơ sở dữ liệu chạy trên bản chép câu lệnh chứ không phải lệnh thật, nên sản phẩm đổi câu lệnh thì bài vẫn xanh.
  - Ngoài-5: Bài kiểm không thử đúng cách gõ «+84 900 000 012» ở tầng cơ sở dữ liệu, nên một lỗi chuẩn hoá số có thể lọt và sinh liên hệ trùng.
  - Ngoài-6: Bài kiểm «số sai» không chốt lỗi trả về chỉ đúng ô bị sai, nên máy chủ có thể chỉ nhầm ô mà bài vẫn xanh.
  - Ngoài-7: Bài kiểm chưa chứng minh rằng với căn người khác giữ thì phần chủ nhà không bị hỏi đến; lớp quyền ở máy chủ vẫn chặn.
  - Ngoài-8: Bài kiểm mở lại hồ sơ trên bản thật chưa chắc số đã được che lại, vì số hiện bằng chữ thường vẫn qua.
  - Ngoài-9: Bài kiểm trang mẫu không phân biệt số đủ với số đã che sau khi mở lại hồ sơ.
  - Ngoài-10: Bài kiểm thứ tự các phần trên hồ sơ căn chỉ xét một cặp, nên hai phần khác bị đảo chỗ thì bài vẫn xanh.
