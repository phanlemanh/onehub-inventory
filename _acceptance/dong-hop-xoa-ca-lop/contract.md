---
schema_version: 1
feature: Trưởng nhóm đóng hộp xoá dữ liệu cá nhân theo bất kỳ cách nào, lúc lần xoá đã xong, bị từ chối hay còn đang đi, và màn luôn báo đúng kết cục rồi đọc lại danh sách người đến hạn
slug: dong-hop-xoa-ca-lop
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api]
screens: [contacts]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-18
design_doc: _acceptance/dong-hop-xoa-ca-lop/design.md
---

# Acceptance Contract: dong-hop-xoa-ca-lop

## Context

Hàng 18f của lộ trình (mốc Ra mắt 21/12), mở từ Cổng Bằng chứng của 18e: Ngoài-3 «mở hợp đồng mới» — câu trả lời của
lần xoá mất mà lần xoá đã xong, không còn ai đến hạn, thì màn báo «Chưa xoá». Lần thứ tư cùng họ lỗi «đóng hộp xoá»,
nên luật L3 (`wiki/decisions/0056-luat-cham-bai-do.md`) đòi quét cả lớp bằng một bảng viết trước. Gốc chung (thiết
kế, mục «Gốc lỗi»): màn không có cách chỉ đọc để biết lần xoá đã tới máy chủ chưa, nên suy kết cục từ danh sách.

Source input: ô cơ hội `_acceptance/dong-hop-xoa-ca-lop/opportunity.md`; sổ `_acceptance/xoa-du-lieu-khong-sot/decisions.jsonl`
(d-20261217T093537Z-36). Thiết kế: `_acceptance/dong-hop-xoa-ca-lop/design.md`. Luật sản phẩm chạm: SP-1 (một lối đọc
mới đi qua `withCompany`).

Người trong ca: Trưởng nhóm T; Đầu chủ P; Đầu khách K; Quản trị sàn S; Trưởng nhóm sàn khác B. Liên hệ L đang dùng
(«[Tên] Chủ 01», «0900 000 011», «0900 000 012»); liên hệ đã gỡ R1, R2 mang «0900 000 011». «Lời báo» là thông báo của
khung sau khi hộp đóng; «lời trong hộp» là dòng lỗi của hộp xoá. «Kết cục» là một trong ba: đã xoá · chưa xoá · chưa rõ.

## Criteria

- **AC-1 — Ô gốc: câu trả lời mất, lần xoá đã xong, không còn ai.** (cross-layer) Given T mở «Xoá tên và số» của L,
  không liên hệ đã gỡ nào mang số của L · When máy chủ xoá xong rồi câu trả lời mất trên đường về, T bấm «Thôi» (cũng
  vậy với Esc, «Đóng», bấm ra ngoài hộp, và khi T để hộp mở) · Then L rỗng tên và số; lời báo đúng một lần «Đã xoá tên
  và số theo yêu cầu.»; không lời «Chưa xoá…» nào hiện, trong hộp hay sau khi đóng; L rời lưới.
- **AC-2 — Câu trả lời mất, lần xoá đã xong, còn người đến hạn.** (cross-layer) Given như AC-1, R1 và R2 mang số của L
  · When câu trả lời mất, T đóng hộp bằng bất kỳ cách nào · Then lời báo «Đã xoá liên hệ này.» kèm dòng «Còn 2 liên hệ
  đã gỡ mang cùng số…»; R1, R2 là dòng mờ đầu lưới đọc lại từ máy chủ; không lời «Chưa xoá…» về L.
- **AC-3 — Lần xoá không tới máy chủ.** (cross-layer) Given T mở hộp của L · When lần gửi mất trên đường đi hay máy
  chủ trả lỗi mà không xoá · Then lời trong hộp «Chưa gửi được…» và nút «Thử lại»; T đóng hộp thì L còn nguyên trên
  lưới, không lời «Đã xoá…» nào; «Thử lại» xoá được L như lần đầu.
- **AC-4 — Đóng hộp lúc lần gửi còn treo.** (cross-layer) Given T bấm «Xoá tên và số» · When T đóng hộp trước khi câu trả lời về, rồi
  câu trả lời về là xoá xong (không còn ai / còn người / không đọc được), mất, từ chối (bản mới, hết phiên, không
  quyền, lỗi), hay «đã xoá từ trước» · Then sau khi lần gửi xong, lời báo đúng một câu theo bảng D3 của thiết kế:
  «Đã xoá…», «Đã xoá liên hệ này. Còn N…», «Chưa xoá tên và số của liên hệ này.» (theo Hỏi-3) hay lời «đã được xoá từ trước»; không
  đóng hộp nào kết thúc im lặng khi lần gửi đã đi.
- **AC-5 — Chưa rõ thì nói chưa rõ; đóng lúc đang hỏi thì chờ phép hỏi.** (cross-layer) Given câu trả lời mất · When phép hỏi «đã xoá chưa» cũng không trả lời được, hay T đóng hộp lúc phép hỏi còn đang đi ·
  Then phép hỏi không trả lời: lời trong hộp và lời báo sau khi đóng là lời «Chưa rõ…» của Hỏi-2, không bao giờ «Đã
  xoá…» hay «Chưa xoá…», T tải lại trang thì lưới cho thấy sự thật (L còn trên lưới là chưa xoá, không còn là đã xoá);
  đóng lúc đang hỏi: lời báo theo câu trả lời của phép hỏi khi nó về, đúng một câu.
- **AC-6 — Phép hỏi «đã xoá chưa» chỉ đọc, cùng cửa quyền với lệnh xoá, đúng sàn.** (cross-layer) Given L đã xoá và
  một liên hệ L2 chưa xoá · When T gọi `GET /api/v1/contacts/<id>/erase` · Then L trả `{"erased":true}`, L2 trả
  `{"erased":false}`, câu trả lời chỉ có khoá `erased` (không tên, số, phiên bản hay mã người gỡ); ai bị `POST …/erase`
  từ chối vì quyền (P, K, S) nhận đúng mã ấy từ phép hỏi; B (sàn khác) nhận 404 cho L như mã không có; lệnh không ghi
  gì (phiên bản và `updated_at` của L2 không đổi); câu đọc chạy qua `withCompany`; không thao tác, ô quyền hay
  migration mới.
- **AC-7 — Bảng viết trước, cả lớp, đỏ khi bỏ sửa.** Given bảng của `src/modules/contacts/ui/dong-hop-xoa.test.tsx`
  (ba trục: cách đóng × kết cục × phép hỏi) · When chạy trên mã của hàng, và chạy trên mã main · Then trên mã của hàng
  bảng tự đếm 225 ô, 68 ô không thể xảy ra mỗi ô một lý do, 157 ô chạy và xanh; mỗi ô so lời báo nguyên văn (không chỉ
  «không phải X»), có đọc lại người đến hạn hay không, và lưới; bài mô hình `tests/dong-hop-xoa-mo-hinh.test.ts` chạy
  `closeOutcome` trên đủ 225 ô. Trên mã main mọi ô chạy đỏ trừ các ô kê sẵn trong `GIONG_MAIN` (mỗi ô một lý do vì sao
  hành vi không đổi); sổ ghi số ô đỏ trên main.
- **AC-8 — Mọi đường đóng hộp là một đường.** Given hộp xoá · When T đóng bằng «Thôi», Esc, «Đóng» ở góc, hay bấm ra
  ngoài hộp · Then cả bốn cho cùng lời báo và cùng lần đọc lại ở mọi kết cục (cột của bảng AC-7); hộp chưa gửi gì và
  màn đã biết hết người đến hạn thì đóng không gửi gì (lời hứa 18b, sổ 18e d-20261217T053526Z-29).
- **AC-9 — Bài 18b, 18e giữ nguyên.** Given các bài của 18b, 18e kể trong thiết kế · When chạy sau hàng này · Then
  xanh; so với nhánh chính, không bài nào bị bỏ, đổi thành `skip`/`todo`, hay mất một phép `expect`; ô nào đổi lời mong
  đợi thì đổi sang lời đúng hơn và có một dòng sổ nêu ô ấy.
- **AC-10 — Lời báo trên màn, hai khổ, sáng và tối.** Given các trạng thái ST-contacts-erase-* của thiết kế · When chụp
  màn Liên hệ của T ở 1440 và 360, sáng và tối · Then lời trong hộp và lời báo đọc rõ, không tràn, không chặt giữa từ;
  axe không lỗi nghiêm trọng.

## Coverage

Quét theo khuôn test-matrix của morphological-scan (máy tự quét từ mã, không phiên hỏi đáp), quanh một lần đóng hộp xoá. Chân sản phẩm:
`[SUY-TỪ-REPO: src/modules/contacts/ui/erase-dialog.tsx]` (đường đóng, `doubt`, `settled`),
`[SUY-TỪ-REPO: src/modules/contacts/ui/contacts-grid.tsx]` (`onClose`, `reread`, `said`),
`[SUY-TỪ-REPO: src/modules/contacts/ui/contacts-door.ts]` (`send`: mất mạng và 5xx cùng là `fault`).

- Trục cách đóng (13 + «trước khi gửi»): chờ trong hộp | Thôi, Esc, «Đóng», bấm ra ngoài × sau câu trả lời, lúc còn
  treo, lúc đang hỏi [thước CE: hằng `WAYS` của bảng] → AC-1–AC-5, AC-7, AC-8.
- Trục kết cục (13): xoá xong hết người | còn người | chạm trần | không đọc được | mất · đã xoá · hết người | mất · đã
  xoá · còn người | mất trên đường đi | lỗi máy chủ | bản mới | đã xoá từ trước | hết phiên | không quyền | mất mạng
  trước khi gửi [thước CE: hằng `FATES`] → AC-1–AC-5, AC-7.
- Trục phép hỏi (2, cho bốn kết cục mất/lỗi): trả lời được | không → AC-5, AC-7.
- Trục vai × sàn của phép hỏi: T | P | K | S | B → AC-6.
- Trục bài cũ: 18b | 18e × bảng, mô hình, trình duyệt → AC-9.
- Trục khổ × sắc: 1440 | 360 × sáng | tối → AC-10.
- Đếm: 13 × (9 + 4 × 2) + 4 = 225 ô; 68 không thể xảy ra (16 + 8 + 4: hộp đã tự đóng, kể cả khi máy chủ báo «đã xoá từ trước»; 4: không có lần
  gửi; 36: đóng lúc đang hỏi khi không có phép hỏi) — chốt ở S3 kèm lý do từng ô (chủ kho đồng ý đổi 64/161 → 68/157, 2026-12-18).

## Đường đo

Ngưỡng của ô cơ hội: «bảng viết trước … có số ô và lệnh tìm lại được; mỗi ô nói lời báo đúng và danh sách người đến
hạn được đọc lại; mỗi ô có một bài thử đỏ khi bỏ sửa và xanh khi có; ô câu trả lời mất mà lần xoá đã xong, không còn
ai đến hạn, báo «Đã xoá»; các bài 18b và 18e hiện có vẫn xanh, không bài nào bị bỏ hay nới».

- bảng, số ô, lệnh tìm lại — AC-7 (E7); «mỗi ô đỏ khi bỏ sửa» — AC-7 (E7d): áp cho mọi ô chạy, trừ các ô
  `GIONG_MAIN` kê sẵn có lý do (hành vi đúng từ trước, không đổi) — phép đo đỏ khi một ô xanh trên main mà không có lý
  do.
- lời báo đúng và đọc lại — AC-1–AC-5, AC-8 (E1–E5, E8; trình duyệt thật E10, E14, E15, E17, E18).
- ô gốc báo «Đã xoá» — AC-1 (E1, E10).
- bài 18b, 18e xanh, không bỏ không nới — AC-9 (E9).

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| contacts | chặn — không có «Xoá tên và số», phép hỏi 403 (AC-6) | chặn — như Đầu chủ (AC-6) | được — hộp xoá, lời báo theo kết cục (AC-1–AC-5, AC-8, AC-10) | chặn — «Không đủ quyền» (không đổi) |

## Out of scope

- Ngoài-4 của 18e (bài «hàng đã xoá rời lưới» thiếu đối chứng dương): Known limits của 18e — bảng của hàng này so lời
  báo và lưới bằng phép so dương, nhưng không sửa bài cũ ấy.
- Ngoài-8 của 18e (ô «tải lại trang» của bảng 18e dùng bản mô phỏng trang): Known limits của 18e; hàng này đo tải lại
  trang bằng trình duyệt thật ở E4.
- Hộp xoá tự gửi lại lần xoá sau khi mất câu trả lời: không — gửi lại là việc người bấm «Thử lại».
- Đổi chữ của lời báo 18b, 18e đã có («Đã xoá tên và số theo yêu cầu.», «Còn N…»): giữ nguyên.
- Chế độ ngoại tuyến (sau MVP).

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Notes

- Lối đọc mới `GET /api/v1/contacts/[id]/erase` nằm ngoài vùng `ui/` ban đầu: giám sát G cho nới vùng (G-1812-8) với
  điều kiện chỉ đọc, cùng cửa quyền với POST, không sửa `db/tests/cach-ly.sql`; chủ kho thấy ở Hỏi-1.
- Design-pass (S1-D) bỏ qua có tên (dòng `descope` trong sổ): không khối, không màn mới.
- Số giả theo khuôn `0900 000 0xx`.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-18:
  - Ngoài-2: bảng kiểm ở tầng mô phỏng không bắt được hộp im lặng khi gửi hỏng; bài trên trình duyệt thật vẫn kiểm phần này.
  - Ngoài-4: phép «đỏ trên main» chỉ xét có đỏ hay không, không xét đỏ có đúng lý do.
  - Ngoài-5: hỏi «đã xoá chưa» trên trình duyệt thật mới thử Trưởng nhóm và Đầu chủ; bốn vai đã thử ở tầng cơ sở dữ liệu.
