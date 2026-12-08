---
schema_version: 1
feature: Đầu chủ đổi giá và đổi trạng thái ngay trong hồ sơ căn trên điện thoại — chạm khối giá hay huy hiệu trạng thái mở ngăn đáy, theo đúng luật, câu chữ và hoàn tác của sửa trên ô (hàng 4)
slug: sua-nhanh-tren-dien-thoai
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [inventory]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-08
design_doc: _acceptance/sua-nhanh-tren-dien-thoai/design.md
---

# Acceptance Contract: sua-nhanh-tren-dien-thoai

## Context

Hàng lộ trình 3d. Chủ kho «Build cả năm hàng» ở Cổng Đáng 12/11. Hàng 4 cho sửa giá và trạng thái trên ô của Bảng hàng;
dưới 768 px Bảng hàng là danh sách thẻ (hàng 2b), không ô nào để sửa, và sổ đã ký của hàng 4 dành việc ấy cho hàng này
(`sua-tren-o#d-20261113T025247Z-7`). Quỹ hàng cho chạm khối giá và huy hiệu trạng thái trong hồ sơ để mở ngăn sửa từ đáy
màn. Hàng này chỉ thêm lối sửa thứ hai: luật, câu chữ và cửa lưu là của hàng 4, một nguồn. Người dùng: Đầu chủ, Đầu
khách, Trưởng nhóm trên điện thoại.

Source input: hàng 3d của `docs/plan/lo-trinh.json` · `opportunity.md` · `design/patterns/ho-so-can.md` (khe
`record-quick-edit`) · `design.md` của hồ sơ này.

## Criteria

- **AC-1** — Given hồ sơ một căn Đang bán mở trên Bảng hàng ở 360 hay 414 bởi vai được sửa, When chạm khối giá ở phần Tóm
  tắt, Then một ngăn trượt lên từ đáy màn với tiêu đề «Đổi giá», ô giá có sẵn giá hiện tại đúng tới đồng, dòng «Hiểu
  là: …» đọc theo luật đọc giá của hàng 4 và đổi theo chữ gõ, tiêu điểm ở ô giá; When gõ một giá đổi không quá 20% rồi
  «Lưu», Then ngăn đóng, khối giá đọc giá mới, thông báo «Đã lưu» của hàng 4 có «Hoàn tác», tiêu điểm về khối giá; When
  đóng ngăn bằng «Thôi», Esc hay chạm nền ngoài ngăn, Then không lưu gì.
- **AC-2** — Given ngăn «Đổi giá», When gõ một giá đổi quá 20% so với giá đang lưu rồi «Lưu», Then chưa lưu gì; ngăn hiện
  khối hỏi lại của hàng 4 với giá cũ → giá mới; When xác nhận, Then lưu như AC-1; When «Thôi», Then về ô giá với chữ đã
  gõ, không lưu. Ngưỡng là `PRICE_SWING_ASK` của hàng 4 — đổi ngưỡng ấy thì cả ô của lưới và ngăn này cùng đổi. Chữ không
  đọc được thành giá: câu `notUnderstood` của hàng 4, «Lưu» không gửi gì.
- **AC-3** — Given hồ sơ ở 360 hay 414, When chạm huy hiệu trạng thái, Then ngăn «Đổi trạng thái» liệt đúng các nấc
  `nextStatuses` của hàng 4 đi tới được từ nấc hiện tại, bằng nhãn trạng thái của bảng nhãn (theo loại giao dịch), nấc hiện
  tại không có trong danh sách; «Đang bán» chỉ có khi vai có quyền `activateListing` (Đầu khách không thấy nó); When chọn
  một nấc không đòi thêm (ví dụ «Tạm ngừng»), Then lưu ngay, huy hiệu đọc nấc mới, thông báo có «Hoàn tác»; Given căn ở
  nấc cuối (Đã bán, Ngừng hẳn), Then chạm huy hiệu mở ngăn chỉ có câu `lockedFinal` của hàng 4, không nấc nào.
- **AC-4** `[cross-layer]` — Given ngăn «Đổi trạng thái», When chọn «Đã bán», Then hộp hỏi thêm của hàng 4 (`StatusNeedsDialog`;
  chỗ của nó theo Hỏi-2) mở, đòi giá
  chốt và ngày bán, không lưu được khi thiếu (câu `missing`); When chọn «Ngừng hẳn», Then hộp đòi lý do trong
  `WITHDRAWN_REASONS`; When điền đủ rồi lưu, Then huy hiệu đọc nấc mới và lưu một lần qua cửa lưu của hàng 4 với đúng giá
  chốt, ngày, lý do đã điền — thân ấy qua được handler thật của `PATCH /api/v1/listings/[id]`.
- **AC-5** — Given căn Đã bán, When chạm khối giá ở 360 hay 414, Then ngăn mở chỉ có câu `lockedClosed` của hàng 4 (giá giữ
  như lúc bán), không ô giá, không nút «Lưu»; không cách nào trong ngăn gửi một lần lưu giá.
- **AC-6** `[cross-layer]` — Given cửa lưu trả một trong năm kết cục không lưu (mất mạng, căn vừa đổi, bị từ chối, phiên hết hạn, máy chủ
  lỗi), Then ngăn giữ chữ đã gõ hay nấc đã chọn và hiện đúng câu `saveFailed` của hàng 4 cho kết cục ấy; When bấm «Hoàn tác»
  của thông báo, Then giá hay trạng thái về giá trị trước qua cùng cửa lưu, thông báo `undone`; hoàn tác lỗi thì câu
  `undoFailed`. Mã của khe 3d không chứa ngưỡng giá, bảng nấc trạng thái hay câu lỗi riêng: nó gọi `edit-rules.ts` và
  `cell-edit-copy.ts`.
- **AC-7** — Given vai không có quyền `updateListing` (Quản trị sàn), Then ở 360 và 414 khối giá và huy hiệu là chữ đọc,
  không là nút, không dấu «chạm để sửa», chạm vào không mở ngăn; Given Đầu chủ, Đầu khách, Trưởng nhóm, Then hai khối là
  nút. Quyền đọc qua bộ nút theo quyền của hàng 9e, không danh sách vai viết tay.
- **AC-8** `[cross-layer]` — Given đã lưu một giá hay một trạng thái từ hồ sơ trên điện thoại, Then hồ sơ đọc giá trị mới ngay, và When
  đóng hồ sơ, Then thẻ của căn ấy trên danh sách đọc cùng giá trị mới, không tải lại trang; When hoàn tác, Then cả hai về
  giá trị cũ.
- **AC-9** — Given hồ sơ mở ở 768, 1024 hay 1440, Then khối giá và huy hiệu giữ như hôm nay (chữ đọc, không nút, không
  ngăn) — sửa ở ô của lưới; Given 360 và 414, Then hai nút có tên đọc bắt đầu bằng chữ «Đổi giá», «Đổi trạng thái» có sẵn của hàng 4 và
  chứa giá hay nhãn nấc đang hiện, vùng chạm cao ít nhất 44 px; ngăn đang mở ở 360 sáng và tối không có lỗi trợ năng tự động.

## Coverage

Quét không gian (Zwicky) trên năm trục; Core là các AC, ô Later/Never ở Out of scope:

- Trường: giá bán, giá thuê (AC-1, AC-2) · trạng thái (AC-3, AC-4) · phí và trường khác (OOS-1).
- Nấc trạng thái đầu × đích: Chưa đủ để rao, Đang bán, Đang giao dịch, Tạm ngừng (AC-3) · đích đòi thêm Đã bán, Ngừng hẳn
  (AC-4) · nấc cuối (AC-3, AC-5).
- Kết cục lưu: đã lưu (AC-1, AC-3) · hỏi lại (AC-2) · năm kết cục không lưu (AC-6) · hoàn tác, hoàn tác lỗi (AC-6, AC-8).
- Vai: Đầu chủ, Trưởng nhóm (AC-3, AC-7) · Đầu khách — không «Đang bán» (AC-3) · Quản trị sàn — không nút (AC-7).
- Khổ và giao diện: 360, 414 (AC-1…AC-9) · 768, 1024, 1440 — không đổi (AC-9) · sáng, tối (AC-9).
- Nơi giá trị mới hiện: hồ sơ, thẻ danh sách (AC-8) · ô của lưới máy tính (không đổi, OOS-4).

## Đường đo

Ngưỡng sống của `opportunity.md` nối sang tiêu chí và bài đo — mỗi điều một bài đỏ khi phá:

- Ở 360 và 414 chạm khối giá mở ngăn từ đáy có ô giá — số từ E1 · AC-1 bảo đảm
- Giá đổi nhiều thì hỏi lại trước khi lưu — số từ E2 · AC-2 bảo đảm
- Chạm huy hiệu chỉ hiện các nấc được phép đi tới — số từ E3 · AC-3 bảo đảm
- Đã bán đòi giá chốt và ngày bán, Ngừng hẳn đòi lý do — số từ E4 · AC-4 bảo đảm
- Căn Đã bán khoá sửa giá và nói lý do — số từ E5 · AC-5 bảo đảm
- Kiểm tra, câu lỗi và hoàn tác dùng đúng luật của hàng 4, không luật thứ hai — số từ E6 · AC-6 bảo đảm
- Nút sửa chỉ hiện cho vai được sửa, qua bộ nút theo quyền của hàng 9e — số từ E7 · AC-7 bảo đảm
- Lưu xong thì hồ sơ và thẻ trên danh sách cùng hiện giá trị mới — số từ E8 · AC-8 bảo đảm

Bỏ có tên: phần UAT của ngưỡng không đo ở vòng này — UAT một lần khi hết lộ trình MVP (lời chủ kho); Cổng Giá trị đọc
bảng này khi ấy.

## Vai × Màn

Hàng này không quyết vai nào vào màn nào; khối ghi ai gặp phần đổi trên màn mà hợp đồng chạm.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| inventory | được — đổi giá, đổi trạng thái từ hồ sơ trên điện thoại (AC-1…9) | được — như Đầu chủ, trừ nấc «Đang bán» (AC-3) | được — như Đầu chủ (AC-1…9) | chặn — giá và trạng thái chỉ đọc, không nút sửa (AC-7) |

## Out of scope

- **OOS-1** — Sửa phí và trường khác của căn trên điện thoại: hộp «Sửa» của hồ sơ (hàng 3g) đã có.
- **OOS-2** — Sửa nhanh ngay trên thẻ của danh sách, không mở hồ sơ: Quỹ hàng sửa từ hồ sơ; thẻ giữ việc mở hồ sơ.
- **OOS-3** — Sửa nhiều căn một lúc trên điện thoại.
- **OOS-4** — Lối sửa thứ hai trên máy tính (từ 768): ô của lưới (hàng 4) là lối duy nhất ở đó.
- **OOS-5** — Đổi luật sửa (ngưỡng 20%, bảng nấc, nấc đòi thêm) hay câu chữ của hàng 4: hàng này chỉ gọi chúng; chữ nào
  thiếu thì báo giám sát, không viết trong khe.

## Notes

- Lối đi của máy ở bước thiết kế, mỗi lối một dòng sổ có căn cứ: `decisions.jsonl`.
- Hỏi-1 (chỉ chủ kho quyết, dễ đảo trước S3): cách chạm và hộp sửa — (A, khuyến nghị) khối giá và huy hiệu thành nút mở
  ngăn đáy `Sheet` của kho; (B) hai nút viền «Đổi giá», «Đổi trạng thái» cuối phần Tóm tắt, không chạm tệp dùng chung, lệch
  lời Cổng Đáng và thẻ danh sách chỉ đọc giá trị mới sau khi tải lại (AC-8 phải viết lại).
- Hỏi-2 (chỉ chủ kho quyết, dễ đảo): chọn «Đã bán» hay «Ngừng hẳn» — (A, khuyến nghị) ngăn đóng, hộp hỏi thêm của hàng 4
  mở giữa màn như ở lưới; (B) các trường của hộp ấy hiện ngay trong ngăn đáy, phải mở rộng `StatusNeedsDialog` của hàng 4
  (tệp ngoài vùng, hỏi giám sát) và đo lại hộp ở lưới.
- Vùng hàng nới bảy tệp theo quyết định giám sát U-5 (chờ chủ kho chuẩn y). S3 phần tệp dùng chung
  (`listing-record-full.tsx`, `listing-details-edit.tsx`, `use-listing-cell-edit.tsx`, `record-showcase.tsx`,
  `design/screens/inventory.yaml`) chờ #204, #207, #208 vào main.
- Ngoài-1 (máy định tuyến 2026-12-08, đề xuất S4 known-limits): Bài kiểm tra việc mở ngăn đổi giá có thể vẫn xanh dù bị bớt một khổ màn hình hay một bước. Hành vi thật cho người dùng không sai, chỉ là lưới an toàn thưa hơn đã hứa. — `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts`
- Ngoài-2 (máy định tuyến 2026-12-08, đề xuất S4 known-limits): Bài kiểm tra việc hồ sơ trên máy tính giữ nguyên có thể không báo nếu bị bỏ sót một khổ màn hình. Người dùng vẫn thấy hồ sơ đúng như hôm nay. — `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts`
- Ngoài-3 (máy định tuyến 2026-12-08, đề xuất S4 known-limits): Bài kiểm tra danh sách trạng thái được phép đi tới có thể vẫn xanh nếu ai đó bớt một nấc hay một trường hợp. Người dùng hiện tại vẫn thấy đúng các nấc. — `tests/sua-nhanh-tren-dien-thoai.test.tsx`
- Ngoài-4 (máy định tuyến 2026-12-08, đề xuất S4 known-limits): Với thay đổi giá nhỏ, bài kiểm tra chỉ xác nhận không có câu hỏi lại, chưa xác nhận giá đã thật sự được lưu. Nếu sau này nút Lưu âm thầm không lưu, bài này có thể không phát hiện. — `tests/sua-nhanh-tren-dien-thoai.test.tsx`
- Ngoài-5 (máy định tuyến 2026-12-08, đề xuất S4 known-limits): Bài kiểm tra căn Đã bán bị khóa giá có thể xanh ngay cả khi trang không còn ghi nhận lần lưu nào. Người dùng vẫn không sửa được giá căn đã bán như mong muốn. — `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-08:
  - Ngoài-1: bài kiểm việc mở ngăn đổi giá chưa đếm đủ hai khổ điện thoại và năm bước, nên bớt một ca vẫn có thể xanh.
  - Ngoài-2: bài kiểm hồ sơ trên máy tính giữ nguyên chưa đếm đủ năm khổ, nên sót một khổ vẫn có thể xanh.
  - Ngoài-3: bài kiểm các trạng thái được phép đi tới chưa đếm đủ 24 ca, nên bớt một nấc vẫn có thể xanh.
  - Ngoài-4: với thay đổi giá nhỏ, bài kiểm chỉ xác nhận không hỏi lại, chưa xác nhận giá đã thật sự được lưu.
  - Ngoài-5: bài kiểm căn Đã bán bị khóa giá chưa có đối chứng dương, nên vẫn có thể xanh khi trang thôi ghi lần lưu.
