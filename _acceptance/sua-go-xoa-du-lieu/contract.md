---
schema_version: 1
feature: Đầu chủ sửa được liên hệ và gỡ căn tạo nhầm, còn yêu cầu xoá dữ liệu cá nhân của một người được xử lý xong mà lịch sử vẫn đúng
slug: sua-go-xoa-du-lieu
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api, db]
screens: [contacts, inventory]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-16
design_doc: _acceptance/sua-go-xoa-du-lieu/design.md
---

# Acceptance Contract: sua-go-xoa-du-lieu

## Context

Hàng 18b của lộ trình (nhóm quản trị, mốc Ra mắt 21/12). Hàng bật hai thao tác còn nháp của bảng quyền —
`eraseContactPersonalData` («Xoá tên và số», chỉ Trưởng nhóm) và `removeListing` («Xoá căn», Đầu chủ với căn mình giữ,
Trưởng nhóm cả sàn) — và mở lối sửa tên, số của chủ nhà ngay trong hồ sơ căn qua lệnh sửa liên hệ đã có của hàng 13a.
Quyết định 0016: chủ sàn cần xử lý được yêu cầu sửa và xoá dữ liệu cá nhân trước khi dữ liệu thật vào; Nghị định
356/2025 Điều 5 đặt thời hạn (mốc ngày chưa đối chiếu văn bản gốc).

Source input: `docs/plan/lo-trinh.json` hàng 18b; ô cơ hội `_acceptance/sua-go-xoa-du-lieu/opportunity.md`.
Thiết kế: `_acceptance/sua-go-xoa-du-lieu/design.md`. Luật sản phẩm chạm: SP-1 (cột, luật đọc, trigger mới trên `contacts`,
`listings`). Hàng có migration mới và đổi mô hình dữ liệu.

Người trong ca: Trưởng nhóm T; Đầu chủ P và Q; Đầu khách K; Quản trị sàn S; người sàn khác B. Liên hệ L do P phụ trách
(«[Tên] Chủ 01», «0900 000 011», «0900 000 012», email, ghi chú), là chủ nhà căn X do P giữ; liên hệ M («[Tên] Chủ 02»,
«0900 000 013») đã gộp vào L. Các câu «theo Hỏi-n» ghim lối khuyên của thẻ Cổng Phạm vi; người trả khác thì câu ấy đổi
trước khi dựng.

## Criteria

- **AC-1 — Xoá tên và số theo yêu cầu.** (cross-layer) Given T ở màn Liên hệ, L đang mở · When T «…» → «Xoá tên và số» →
  hộp nêu tên L, ba số cuối, «Việc này không hoàn tác được.», câu nhắc kiểm ghi chú cuộc gọi của các căn L làm chủ (theo
  Hỏi-2, câu viết trước trong labels.yaml), ô «Ngày nhận yêu cầu» (mặc định hôm nay) → đổi ngày thành
  hôm qua → «Xoá tên và số» · Then đúng một POST `/api/v1/contacts/[L]/erase` mang `version` và `requestedOn`; dòng L ở
  lại trong `contacts` (cùng mã, theo Hỏi-8) với tên, số, email, ghi chú rỗng theo Hỏi-1, `erased_at`, `erased_by` = T,
  `erase_requested_on` = hôm qua, `version` + 1; L rời lưới Liên hệ theo Hỏi-4, thông báo «Đã xoá tên và số theo yêu cầu.»;
  ngày sau hôm nay báo lỗi dưới ô, không gửi gì; «Thôi» không gửi gì. Liên hệ L2 đã gỡ từ trước (vắng lưới) cũng xoá
  được tên và số theo lối của Hỏi-10, kết quả trên dòng L2 như L.
- **AC-2 — Lịch sử vẫn đúng sau khi xoá.** (cross-layer) Given L là chủ nhà căn X, X có ba việc trong lịch sử, hai cuộc gọi
  chủ nhà có ghi chú, một dấu mở số ở hồ sơ căn và một ở màn Liên hệ · When T xoá tên và số của L · Then hồ sơ căn X phần
  Chủ nhà còn đúng một dòng chủ nhà, đọc «Xoá theo yêu cầu», không số, không «Hiện số», không «…»; số dòng
  `listing_owners`, `listing_events`, `owner_calls`, `owner_phone_reveals`, `contact_phone_reveals` của X và L không đổi,
  từng dòng giữ người làm và lúc làm; ghi chú cuộc gọi theo Hỏi-2; `POST /api/v1/contacts/lookup` với «0900 000 011» không
  trả L; «Ghi số chủ nhà» với «0900 000 011» tạo được liên hệ mới cho X.
- **AC-3 — Cả chuỗi gộp, và khoá sau khi xoá.** (cross-layer) Given M đã gộp vào L · When T xoá tên và số của L, rồi gọi
  PATCH, `…/reveal`, `…/merge`, `…/erase` lần hai trên L, và sửa thẳng tên hay số của L hay M dưới vai API · Then theo Hỏi-8, trong cùng
  giao dịch dòng M cũng rỗng tên, số, email, ghi chú và mang `erased_at`; không dòng nào của `contacts` của sàn còn chứa
  «[Tên] Chủ 01», «[Tên] Chủ 02» hay chín số cuối của ba số; bốn lệnh trả 409 `erased` và không dòng nào đổi; câu sửa thẳng
  đổi 0 dòng dưới vai API (luật dòng không cho thấy dòng đã xoá) và bị trigger từ chối (42501) dưới vai chủ bảng; một bước hỏng giữa chừng thì không dòng nào đổi.
- **AC-4 — Ai xoá được tên và số.** (cross-layer) Given L, và liên hệ N do K phụ trách · When P, Q, K, S, T mở «…» của L và
  N, gọi thẳng `…/erase`, và đặt `erased_at` dưới vai API · Then chỉ T thấy «Xoá tên và số» và làm được; bốn người còn lại
  không có mục, API trả 403, câu dưới vai API không đổi được dòng nào — ma trận 5 người × 2 liên hệ × 3 lớp viết
  trước; B (sàn khác) gọi `…/erase` với mã L nhận 404 và đọc `contacts` không thấy L; `eraseContactPersonalData` thành
  `live` trong `ontology/actions.yaml` với cửa API và cửa cơ sở dữ liệu, bản chép `app.permissions` khớp từng ô.
- **AC-5 — Dấu vết của lần xoá không mang dữ liệu đã xoá.** (cross-layer) Given lần xoá của AC-1 · When đọc dòng L, câu trả
  lời của mọi lệnh trong AC-1–AC-3, nhật ký máy chủ của lượt và `admin_events` của sàn · Then dấu vết theo Hỏi-3 có đủ ai
  xoá, lúc nào, ngày nhận yêu cầu; không câu trả lời, dòng nhật ký hay cột nào mang tên, số, email hay ghi chú cũ của L, M.
- **AC-6 — Sửa tên, số chủ nhà ngay trong hồ sơ căn.** (cross-layer) Given P mở hồ sơ căn X, L là chủ nhà · When P «…» của
  L ở phần Chủ nhà → «Sửa» → đổi tên thành «[Tên] Chủ 01 Mới», thêm số «0900 000 014» → «Lưu»; và T sửa L cùng lúc từ một
  bản cũ · Then đúng một PATCH `/api/v1/contacts/[L]` mang `version`; phần Chủ nhà và lưới Liên hệ hiện tên mới; lần lưu từ
  bản cũ trả 409 và hộp hiện «<tên người> vừa sửa liên hệ này.»; ai có «Sửa» theo Hỏi-6, người khác không có mục và PATCH
  trả 403.
- **AC-7 — Xoá căn tạo nhầm.** (cross-layer) Given căn X2 do P giữ, Chưa đủ để rao, gắn căn U trong danh mục · When P mở
  hồ sơ X2 → «…» đầu hồ sơ → «Xoá căn» (mục cuối, chữ đỏ) → hộp «Bạn chắc muốn xoá căn?» «<mã căn> rời Bảng hàng; sàn vẫn
  ghi ai xoá và lúc nào.» → «Xoá căn» · Then đúng một DELETE `/api/v1/listings/[X2]` mang `version`; dòng `listings` ở lại
  với `removed_at`, `removed_by` = P; `listing_units.open` của X2 thành false; hồ sơ đóng, X2 rời Bảng hàng, thông báo «Đã xoá
  căn <mã căn>.»; thêm căn mới trên U được; «Thôi» không gửi gì; DELETE lần hai trả 404.
- **AC-8 — Căn đã xoá không còn ở đâu trong sản phẩm.** (cross-layer) Given X2 đã xoá, có ảnh, một việc lịch sử, một chủ nhà
  là liên hệ R chỉ làm chủ X2 · When mọi vai đọc Bảng hàng, Hôm nay, tìm căn theo mã, chọn căn để gửi, hồ sơ, ảnh, lịch sử,
  chủ nhà của X2, và đọc `listings` dưới vai API · Then không lối nào trả X2: danh sách không có dòng, lệnh theo mã trả 404,
  câu dưới vai API trả 0 dòng (ẩn ở luật đọc, theo Hỏi-9); R thôi là «chủ nhà của căn đang dùng» nên «Xoá liên hệ» R được;
  người từng giữ X2 không còn đọc được số của R, còn Trưởng nhóm và người phụ trách R đọc được số ấy theo quyền Liên hệ;
  dòng ảnh, lịch sử, chủ nhà của X2 còn nguyên trong bảng. Căn đã xoá ở lại với người giữ nó lúc xoá: bàn giao và hoàn
  tác bàn giao (hàng 18a) bỏ qua nó, danh sách bàn giao không đếm nó, mọi căn và khách còn lại vẫn chuyển.
- **AC-9 — Ai xoá được căn, căn nào xoá được.** (cross-layer) Given căn của P, của Q, căn chưa ai giữ, căn Đã bán, căn đã
  nằm trong link đã gửi · When P, Q, K, S, T mở «…» của từng căn, gọi thẳng DELETE, và đặt `removed_at` dưới vai API ·
  Then P và Q mỗi người xoá được căn mình giữ, T xoá được mọi căn được phép xoá; ngoài ra (căn người khác giữ hay chưa ai
  giữ với P, Q; mọi căn với K, S) không có mục, API 403; câu dưới vai API không đổi được dòng nào; căn bị chặn theo Hỏi-5 không có mục, DELETE trả 409 kèm lý do — ma trận viết trước; B (sàn khác) nhận 404;
  `removeListing` thành `live` với cửa API và cửa cơ sở dữ liệu, bản chép khớp; ô `go` của `Listing` và `xoa_du_lieu_ca_nhan`
  của `Contact` thôi trỏ hàng 18b.
- **AC-10 — Màn ở bốn khổ, sáng và tối.** Given sàn mẫu · When mở các trạng thái `ST-contacts-erase-confirm`,
  `ST-contacts-erase-date-error`, `ST-inventory-xoa-can-confirm`, `ST-inventory-chu-nha-da-xoa`, `ST-inventory-sua-chu-nha`
  ở 360, 414, 1024, 1440, sáng và tối · Then mỗi trạng thái hiện đúng câu của bảng trạng thái trong thiết kế; hộp xoá mở
  với tiêu điểm ở «Thôi», Esc đóng không gửi; không chữ tràn, không ô vỡ dòng giữa từ; axe không lỗi nghiêm trọng.

## Coverage

Quét bằng morphological-scan, preset entity-feature, cho hai thực thể Contact và Listing. Chân sản phẩm:
`[SUY-TỪ-REPO: wiki/decisions/0016-permission-model.md]`, `[SUY-TỪ-REPO: ontology/actions.yaml]`, `[SUY-TỪ-REPO:
db/migrations/022_chu_nha_cua_can.sql, 028_lien_he_tren_luoi.sql, 034_cuoc_goi_chu_nha.sql]`. Chân ngành: `[NGÀNH: HubSpot
GDPR delete]` — xoá theo yêu cầu làm từng bản ghi, không hàng loạt, chặn nhập lại; `[NGÀNH: Nghị định 356/2025 Điều 5]`
⏱ mốc ngày chưa đối chiếu văn bản gốc.

- Trục việc: xoá dữ liệu cá nhân | xoá căn | sửa chủ nhà từ hồ sơ căn | sửa liên hệ ở màn Liên hệ [thước CE: `vong_doi`
  của `Contact.yaml`, `Listing.yaml`, `ListingOwner.yaml` — mọi ô trỏ «18b»] → AC-1–AC-5 | AC-7–AC-9 | AC-6 | đã có (13a).
- Trục chỗ giữ dữ liệu cá nhân: dòng liên hệ | dòng đã gộp | dòng trỏ mã | chữ tự do nơi khác [thước CE: bảng «Dữ liệu cá
  nhân nằm ở đâu» của thiết kế, đọc từ các migration] → AC-1 | AC-3 | AC-2 | Hỏi-2.
- Trục lịch sử sau xoá: chủ nhà của căn | việc của căn | cuộc gọi | dấu mở số | số được trả lại → AC-2.
- Trục vai × việc × lớp: 5 người × 3 việc × (màn, API, cơ sở dữ liệu) + sàn khác → AC-4, AC-6, AC-9.
- Trục trạng thái căn khi xoá: Chưa đủ để rao | Đang bán | Tạm giữ | Đặt cọc | Đã bán / Đã cho thuê | Ngừng hẳn | đã gửi
  link → AC-7, AC-9 (theo Hỏi-5).
- Trục bên đọc căn: Bảng hàng | Hôm nay | tìm căn | chọn gửi | hồ sơ | ảnh | lịch sử | chủ nhà | vai API [thước CE: bảng 12
  bên đọc của tác tử đọc lược đồ, trong thiết kế] → AC-8.
- Trục đồng thời và lỗi: bản cũ | mất mạng | hỏng giữa chừng → AC-3, AC-6, AC-10.
- Trục khổ × trạng thái: 4 khổ × 5 trạng thái mới × sáng/tối → AC-10.
- `[GIẢ ĐỊNH]` mốc 10 ngày (sửa) và 20 ngày (xoá) của Nghị định 356 lấy từ 0016, chưa đối chiếu văn bản — hàng không đếm
  hạn (Hỏi-3).

## Đường đo

Ngưỡng của ô cơ hội do máy đề xuất, chờ chủ kho ở Cổng Đáng:

- «Một yêu cầu xoá xử lý xong trong một lần bấm, không còn tên hay số của người ấy trong dữ liệu sàn mà lịch sử căn đủ
  việc» — số từ bài cơ sở dữ liệu và bài trình duyệt của AC-1, AC-2, AC-3, AC-5.
- «Căn tạo nhầm xoá được bởi người giữ nó, không còn hiện ở Bảng hàng hay Hôm nay» — AC-7, AC-8.
- «Chủ nhà sửa được ngay tại hồ sơ căn» — AC-6.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| contacts | chặn — không «Xoá tên và số» (AC-4) | chặn — không «Xoá tên và số» (AC-4) | được — «Xoá tên và số» mọi liên hệ (AC-1–AC-5) | chặn — «Không đủ quyền» (không đổi) |
| inventory | được — «Xoá căn» căn mình giữ (AC-7, AC-9); «Sửa» chủ nhà theo Hỏi-6 (AC-6) | chặn — không «Xoá căn» (AC-9) | được — «Xoá căn» mọi căn được phép xoá; «Sửa» chủ nhà (AC-6, AC-9) | chặn — xem được hồ sơ căn, không «Xoá căn» (AC-9) |

## Out of scope

- Lấy lại căn hay liên hệ đã xoá nhầm (theo Hỏi-7: để sau).
- Sổ nhận yêu cầu (nhận → đang xử lý → xong), nhắc hạn, đếm 10 hay 20 ngày (theo Hỏi-3).
- Quét và xoá chữ tự do ở nơi khác (ghi chú cuộc gọi, chữ thô của lần nhập, trường riêng, tên người nhận link) theo Hỏi-2.
- Xoá hàng loạt nhiều người một lần.
- Xuất dữ liệu của một người cho chính người ấy, và chặn nhập lại số đã xoá — theo Hỏi-11.
- Đọc dấu vết xoá trên màn Nhật ký quản trị (màn của hàng 19a, vùng `src/modules/identity/**` của 18a) — theo Hỏi-3.
- Khoá người, bàn giao, nhận căn, đổi người giữ căn (hàng 18a), trừ cách bàn giao gặp căn đã xoá (AC-8).

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Notes

- Hàng có migration mới và đổi mô hình dữ liệu — chủ kho soi ở PR: hai thao tác thành `live`; thuộc tính mới của
  `Contact` (`erasedAt`, `erasedBy`, `eraseRequestedOn`) và `Listing` (`removedAt`, `removedBy`); luật đọc `listings` thêm
  `removed_at is null`; trigger `contact_change_guard` có nhánh xoá; ràng buộc tên, số của `contacts` nới cho dòng đã xoá.
- Vùng tệp đề xuất: mục «Vùng tệp đề xuất» của thiết kế. Không chạm `src/modules/identity/**`, `src/modules/sharing/**`,
  `src/modules/listings/listings-http.ts`, `inventory-read.ts`, `today-read.ts`, `unit-search*.ts`.
- Tệp chung với 18a: `ontology/actions.yaml`, `tests/db/bang-quyen.db.test.ts`; với 14b: số migration (037 của 14b) —
  gộp theo thứ tự giám sát xếp.
- Đường nền chưa chạy ở phiên S1 này (phiên ngoài đợt không giữ khoá `duong-nen`); chạy khi giám sát xếp dãy cho S3.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-17:
  - Ngoài-1: Khi sửa chủ nhà trong hồ sơ căn, nhập quá năm số hoặc hai số trùng nhau thì chỉ có câu báo lỗi chung, không chỉ đúng ô sai; không có gì bị lưu sai.
  - Ngoài-2: Người dùng không thấy gì khác. Phần Liên hệ đang đọc thẳng dữ liệu căn, nên luật đọc căn đổi ở phần Căn thì phần Liên hệ có thể lệch theo.
  - Ngoài-5: Ở một dòng liên hệ đã gỡ, Trưởng nhóm bấm Enter hoặc gõ vào ô tên thì hiện một khung trống; không dữ liệu nào đổi, đóng khung là xong.
  - Ngoài-8: Bài kiểm dòng còn lại đứng trên danh sách chưa thử với kiểu sắp xếp nào; chưa thấy lỗi thật trên màn.
  - Ngoài-10: Phép cố ý làm hỏng để thử bài kiểm đòi đúng tên bài đỏ, chưa đòi đúng lý do đỏ.
  - Ngoài-11: Công cụ đếm ca kiểm đếm theo tệp, nên một ca bị đổi tên có thể lọt mà phép đo vẫn xanh; hiện chưa có ca nào như vậy.
