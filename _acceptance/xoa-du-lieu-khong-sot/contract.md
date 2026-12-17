---
schema_version: 1
feature: Trưởng nhóm xoá dữ liệu cá nhân của một người theo yêu cầu, và sau đó tên và số của người ấy không còn sót ở liên hệ đã gỡ nào — kể cả khi câu trả lời của lần xoá bị mất trên đường về, hay hai số của người ấy trùng ba chữ số cuối
slug: xoa-du-lieu-khong-sot
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api, db]
screens: [contacts]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-17
design_doc: _acceptance/xoa-du-lieu-khong-sot/design.md
---

# Acceptance Contract: xoa-du-lieu-khong-sot

## Context

Hàng 18e của lộ trình (nhóm quản trị, đợt phát sinh 16/12, mốc Ra mắt 21/12), mở từ Cổng Bằng chứng của 18b: Ngoài-6
(XD1 — câu trả lời của lần xoá mất trên đường về, «Thôi» hay tải lại trang thì màn quên người đã gỡ cùng số) và «đếm
số» (XD2 — số ở dòng đã gộp chỉ còn ba số cuối, hai số trùng ba số cuối bị đếm là một). Đường đi: migration 049 với
cột `contacts.erase_due_on` và hai hàm đặc quyền (`app.removed_contacts_for_phone`, `app.mark_same_number_for_erase`);
lưới đọc người đến hạn từ máy chủ; vòng savepoint và phép đếm ba số cuối bị gỡ.

Source input: `docs/plan/lo-trinh.json` hàng 18e; ô cơ hội `_acceptance/xoa-du-lieu-khong-sot/opportunity.md`.
Thiết kế: `_acceptance/xoa-du-lieu-khong-sot/design.md`. Luật sản phẩm chạm: SP-1 (hai hàm đặc quyền, một cột).
Hàng có migration mới và đổi mô hình dữ liệu (`Contact.eraseDueOn`).

Người trong ca: Trưởng nhóm T; Đầu chủ P; Đầu khách K; Quản trị sàn S; người sàn khác B. Liên hệ L do P phụ trách
(«[Tên] Chủ 01», «0900 000 011», «0900 000 012»); M («[Tên] Chủ 02») đã gộp vào L, dòng M còn giữ «0900 001 011» mà L
không còn (L sửa sau khi gộp) — trùng ba số cuối với «0900 000 011». Liên hệ đã gỡ R1 («0900 000 011»), R2 («0900 000
012»), R3 («0900 001 011»), R4 («0900 000 011», cũ hơn R1). Ở sàn B, liên hệ đã gỡ RB mang «0900 000 011». Câu «theo
Hỏi-n» ghim lối khuyên của thẻ Cổng Phạm vi; người trả khác thì câu ấy đổi trước khi dựng.

## Criteria

- **AC-1 — Câu trả lời mất, rồi «Thôi».** (cross-layer) Given T mở «Xoá tên và số» của L, ngày yêu cầu hôm qua · When
  máy chủ xoá xong nhưng câu trả lời không về (mạng cắt sau khi gửi), T bấm «Thôi» (hay Esc) · Then L đã rỗng tên và
  số; R1, R2, R3, R4 mang `erase_due_on` = hôm qua; màn đọc lại danh sách từ máy chủ và vẽ R1–R4 thành dòng mờ đầu
  lưới kèm một dòng nhắc nêu số người và ngày yêu cầu; không thông báo «Đã xoá tên và số theo yêu cầu.».
- **AC-2 — Câu trả lời mất, rồi tải lại trang.** (cross-layer) Given lần xoá của AC-1, câu trả lời mất · When T tải
  lại trang (hay mở lại màn Liên hệ ở phiên khác) · Then lưới của T vẫn có R1–R4 ở dòng mờ đầu lưới và dòng nhắc như
  AC-1, đọc từ `GET /api/v1/contacts`; không gì của màn cũ được giữ trong trình duyệt.
- **AC-3 — Bảng mọi đường qua một yêu cầu có hàng câu trả lời bị mất.** Given bảng của
  `src/modules/contacts/ui/erase-paths.test.tsx` · When thêm giá trị «câu trả lời bị mất» ở trục máy chủ trả và «tải lại
  trang» ở trục bước kế · Then bảng đếm đúng số ô viết trước (ô không thể xảy ra có lý do), mọi ô chạy đều xanh: màn
  không báo xong khi còn người mang số, và ai còn lại thì ở trên lưới; câu đầu tệp nói tải lại trang không phải ô bị
  thay.
- **AC-4 — Hai số trùng ba số cuối không bị coi là một.** (cross-layer) Given L, M và R1–R4 · When T xoá L · Then cả
  R1, R2, R3 (chỉ khớp số ở dòng gộp M) và R4 (cũ hơn R1, cùng số) đều mang dấu và có trong `left`; không người đã gỡ
  nào khác của sàn mang dấu; câu trả lời không có trường `unchecked`, màn không hiện câu «chưa tra»; mã không còn
  `uncheckedOf`, `mergedInto` hay savepoint `same_number`.
- **AC-5 — Hai hàm mới: đủ người, đúng sàn, đúng ô, không tên hay số.** (cross-layer) Given R1, R4, RB · When T gọi
  `app.removed_contacts_for_phone('0900000011')` và lệnh tra số của màn; P, K, S gọi cùng hàm; B gọi với số ấy · Then T
  nhận cả R1 và R4 (không chỉ người mới nhất), không RB; ba vai còn lại bị từ chối 42501, API 403; B không thấy R1, R4;
  hai hàm chỉ trả mã; mỗi hàm có ca trong `db/tests/cach-ly.sql` và 4 ô vai trong `tests/db/bang-quyen.db.test.ts`;
  `app.removed_contact_for_phone` (045) không còn.
- **AC-6 — Xoá hết người được nhắc thì lời nhắc tắt.** (cross-layer) Given R1–R4 đang mang dấu sau AC-2 · When T xoá
  lần lượt từng người từ dòng mờ · Then mỗi lần xoá dòng ấy rời lưới, dòng nhắc giảm đúng một; sau người cuối không còn
  dòng mờ hay dòng nhắc, kể cả sau khi tải lại; «Đã xoá tên và số theo yêu cầu.» hiện đúng một lần, lúc không còn ai.
- **AC-7 — Dấu không mang dữ liệu cá nhân, không số đã xoá nào còn.** (cross-layer) Given lần xoá của AC-1 · When quét
  toàn bảng `contacts` của sàn dưới vai chủ bảng (văn bản mỗi dòng, bỏ ký tự không phải số khi tìm số) · Then trước
  khi xoá thấy tên L, M và chín số cuối của ba số (đối chứng dương); sau khi xoá không thấy ở dòng L, M hay ở cột nào
  khác (kể cả `erase_due_on`, chỉ là một ngày); không bảng mới nào giữ số; `Contact.yaml` có `eraseDueOn` (`date`).
- **AC-8 — Người không có ô xoá cả sàn không nhận dòng mang dấu.** (cross-layer) Given R1–R4 mang dấu · When P, K, S
  mở màn Liên hệ và gọi `GET /api/v1/contacts` · Then không câu trả lời nào chứa mã, tên hay ba số cuối của R1–R4, lưới
  của họ không có dòng mờ hay dòng nhắc; T thì có (đối chứng); câu đặt `erase_due_on` dưới vai API bị từ chối 42501.
- **AC-9 — Màn ở hai khổ, sáng và tối.** Given trạng thái «dòng đến hạn sau tải lại» của thiết kế · When mở màn Liên hệ
  của T ở 1440 và 360, sáng và tối · Then dòng mờ và dòng nhắc nằm đầu lưới, đọc rõ trên nền, chữ không tràn hay bị
  chặt giữa từ; axe không lỗi nghiêm trọng.

## Coverage

Quét bằng morphological-scan, preset test-matrix, quanh một yêu cầu xoá của Trưởng nhóm. Chân sản phẩm:
`[SUY-TỪ-REPO: src/modules/contacts/ui/erase-paths.test.tsx]` (ba trục của 18b), `[SUY-TỪ-REPO:
db/migrations/045_tra_lien_he_da_go.sql]`, `[SUY-TỪ-REPO: src/modules/contacts/erase-chain.ts]`.

- Trục cách tới: gõ số ra người đang dùng | gõ số ra người đã gỡ | chọn từ bảng không gõ | hộp kế của cùng yêu cầu
  [thước CE: `WAYS` của erase-paths.test.tsx] → AC-3.
- Trục máy chủ trả: xoá xong còn người | xoá xong hết người | đã xoá từ trước | không đọc được | bị từ chối vì bản mới
  | chạm trần | **câu trả lời bị mất** [thước CE: `ANSWERS` + giá trị mới] → AC-1, AC-3.
- Trục bước kế của Trưởng nhóm: đi tiếp | «Thôi» | Esc | **tải lại trang** → AC-1, AC-2, AC-3, AC-6.
- Trục dạng số: số của chính L | số chỉ ở dòng gộp | hai số trùng ba số cuối | số gõ thêm | nhiều người đã gỡ cùng một
  số | số ở dòng gộp vào một người đã gỡ khác → AC-4, AC-5 `[CE chưa kiểm chứng]` cho ô cuối (thiết kế đặt dấu ở đầu
  chuỗi; chưa có ca 18b nào làm mẫu).
- Trục vai: T | P | K | S | B (sàn khác) × (màn, API, cơ sở dữ liệu) → AC-5, AC-8.
- Trục dữ liệu còn lại sau xoá: dòng L | dòng gộp | cột dấu | bảng khác → AC-7.
- Trục khổ × sắc: 1440 | 360 × sáng | tối → AC-9.
- Số ô của bảng mở rộng: 4 cách × 7 trả lời × 4 bước kế = 112 ô, số ô không thể xảy ra chốt ở S3 kèm lý do
  `[CE chưa kiểm chứng]`.

## Đường đo

Ngưỡng của ô cơ hội (đề xuất, chờ chủ kho ở Cổng Đáng):

- «bấm «Thôi» hay tải lại trang: màn vẫn nhắc mọi liên hệ đã gỡ mang cùng số» — AC-1, AC-2, AC-6 (E1, E2, E6, E9).
- «qua một hàm trả mọi liên hệ đã gỡ của một số» — AC-5 (E5).
- «bảng «mọi đường qua một yêu cầu» … có hàng câu trả lời bị mất và mọi ô xanh» — AC-3 (E3).
- «hai số của một người trùng ba chữ số cuối không bị coi là một, lời nhắc không sót số nào» — AC-4, AC-7 (E4, E7).
- «hàm mới chỉ trả liên hệ của sàn đang đăng nhập và theo bảng quyền» — AC-5, AC-8 (E5, E8).

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| contacts | chặn — không thấy dòng đến hạn (AC-8) | chặn — không thấy dòng đến hạn (AC-8) | được — dòng mờ, dòng nhắc, «Xoá tên và số» (AC-1–AC-6, AC-9) | chặn — «Không đủ quyền» (không đổi) |

## Out of scope

- Mất chữ đang sửa ở khối Chủ nhà (Ngoài-4 của 18b) — «mở hợp đồng mới», chưa có hàng.
- Ghi chú cuộc gọi còn tên hay số của người đã xoá — «hàng riêng sau đợt».
- Việc «Không phải người này» bỏ dấu khỏi một người được nhắc — theo Hỏi-1.
- Dải nhắc trên mọi trang hay trên App Shell — theo Hỏi-2.
- Chế độ ngoại tuyến: không giữ danh sách nhắc trên máy (sau MVP).
- Sổ nhận yêu cầu, đếm hạn ngày (như 18b, Hỏi-3 của 18b).

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Notes

- Known limits — chọn ở Cổng Bằng chứng 2026-12-17:
  - Ngoài-4: Bài thử «hàng đã xoá rời lưới» chưa có đối chứng dương, nên không đỏ được nếu lưới giữ lại người đã xoá.
  - Ngoài-7: Phép quét tìm số đã xoá ở 30 bảng mới chứng minh nhìn thấy số ở hai bảng; bảng ít dùng giữ số dưới dạng lạ có thể sót.
  - Ngoài-8: Các ô «tải lại trang» của bảng bài thử dùng bản mô phỏng trang; chỉ bài trình duyệt thật bắt được lỗi nối người đến hạn vào màn.
  - Ngoài-9: Bài kiểm «trình duyệt không giữ bản sao màn Liên hệ» chưa có đối chứng trong cùng lượt chạy.
- Đổi mô hình dữ liệu — chủ kho soi ở PR: thuộc tính mới `Contact.eraseDueOn`; cột `contacts.erase_due_on`; hai hàm
  đặc quyền mới; `app.removed_contact_for_phone` (045) bị gỡ; thân `app.erase_contact` (044) làm rỗng thêm cột dấu.
- Số migration 049 do giám sát cấp (G-1712-3, luật «27-gói»).
- Số giả «0900 001 011» giữ đầu 0900 nhưng lệch khuôn `0900 000 0xx` có chủ ý: hai số trùng ba số cuối không viết được trong khuôn ấy;
  vẫn là số giả, không của ai.
- Design-pass (S1-D) bỏ qua có tên (dòng `descope` trong sổ): màn dùng lại dòng mờ và dòng nhắc của 18b.
- Đếm `DB_CELLS` và số hàm đặc quyền trong `tests/db/bang-quyen.db.test.ts` chốt ở S3 trên cây đã chứa main.
