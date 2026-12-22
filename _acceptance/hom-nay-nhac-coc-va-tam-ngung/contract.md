---
schema_version: 1
feature: "Đầu chủ mở Hôm nay và thấy căn mình giữ đang giao dịch (đã cọc) hay tạm ngừng quá lâu để gọi lại chủ nhà"
slug: hom-nay-nhac-coc-va-tam-ngung
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui, api]
screens: []
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-19
design_doc:
---

# Acceptance Contract: hom-nay-nhac-coc-va-tam-ngung

## Context

Hàng DT-3 của lộ trình (đợt dùng thử 15/12, issue #326), đi sau DT-2. Hôm nay chỉ nhắc căn «Đang bán» giữ giá quá
`PRICE_HELD_DAYS` = 10 ngày (`src/modules/listings/today-queue.ts`, `todayQueue` chỉ giữ `standardStatus === "Active"`).
Căn «Đang giao dịch» (đã cọc) và «Tạm ngừng» không quay lại danh sách của ai, nên dễ bị bỏ quên. DT-2 mở ghi cuộc gọi ở
mọi trạng thái; hàng này cho hai trạng thái ấy một lời nhắc.

Lời nhắc nằm trong một khung việc RIÊNG của Hôm nay, không vào khung «Gọi chỉnh giá»: hai số của dòng hàng tươi (N căn
đang bán, M căn nên gọi) là hai số của luật dựng khung ấy, nên một căn không «Đang bán» vào khung ấy làm sai dòng kết quả
(khuôn trang chủ, `design/patterns/trang-chu.md`). Khuôn ấy đòi mỗi khung việc có đúng một chỉ số (Hỏi-4).

Tin chào không có cột «vào trạng thái này lúc nào». Sổ việc `listing_events` (migration 030) ghi mỗi lần đổi trạng thái
thành một việc `StatusChanged` có `occurred_at`; hàng đọc mốc từ sổ, chỉ lấy việc mà trạng thái mới bằng trạng thái hiện
tại (việc `StatusChanged` cũng ghi khi chỉ đổi giá chốt hay lý do ngừng). Bảng cuộc gọi (`owner_calls`, migration 034)
cho mốc cuộc gọi gần nhất, trừ «Không nghe máy». Căn vào danh sách khi mốc muộn hơn trong hai mốc ấy đã qua N ngày; con
số trên lý do đếm từ lúc vào trạng thái, để «Đang giao dịch 40 ngày» luôn nói đúng.

Hôm nay gọi qua bảng kết quả (`CallResultPanel`) ở mọi khổ. Với căn của khung mới, bảng đưa đúng bộ kết quả của trạng thái
theo `OUTCOMES_BY_STATUS` của DT-2 và ghi qua cửa cuộc gọi của DT-2 (thêm một dòng cuộc gọi); khung «Gọi chỉnh giá» giữ
cách ghi của hàng 14 (AC-6). Hôm nay thành màn ghi cuộc gọi: sổ màn (`design/structure.yaml`, `design/screens/today.yaml`) thêm một dòng, ghi lời duyệt Cổng 1 này.

## Acceptance criteria

- AC-1: Given Đầu chủ giữ một căn «Đang giao dịch» mà mốc muộn hơn giữa lúc vào trạng thái ấy và cuộc gọi gần nhất có người nghe đã qua N₁ ngày (Hỏi-1), When mở Hôm nay, Then căn ấy có trong khung lời nhắc, kèm lý do «Đang giao dịch <số ngày kể từ lúc vào trạng thái> ngày»; chưa tới N₁ ngày thì không có.
- AC-2: Given Đầu chủ giữ một căn «Tạm ngừng» quá N₂ ngày theo cùng cách đếm (Hỏi-1), When mở Hôm nay, Then căn ấy có trong khung lời nhắc, kèm lý do «Tạm ngừng <số> ngày»; chưa tới N₂ ngày thì không có.
- AC-3 (cross-layer): Given căn ở «Đang giao dịch» hay «Tạm ngừng» mà sổ việc không có việc đổi sang trạng thái ấy (căn nạp bằng tệp, hay từ trước khi có sổ việc), When Hôm nay đếm ngày, Then dùng mốc thay thế của Hỏi-2, và Hôm nay của người khác không đổi.
- AC-4 (cross-layer): Given căn có trong khung lời nhắc, When Đầu chủ ghi từ Hôm nay một kết quả đổi căn (ví dụ «Cọc bể, bán lại»), Then trong cùng lần lưu căn rời khung lời nhắc, và nếu đủ điều kiện thì vào «Gọi chỉnh giá» với dòng hàng tươi đổi đúng, không tải lại trang; ghi «Vẫn ngừng» hay «Đã nói chuyện» thì căn rời khung và quay lại sau N ngày tính từ cuộc gọi ấy.
- AC-5: Given căn có trong khung lời nhắc, When Đầu chủ chọn «Không nghe máy» ở Hôm nay hay trong hồ sơ, Then căn vẫn ở khung để gọi lại, cả sau khi tải lại trang (Hỏi-3).
- AC-6: Given khung «Gọi chỉnh giá» và dòng hàng tươi hiện có, When hàng này giao, Then cả hai giữ nguyên: cùng căn, cùng thứ tự, cùng hai con số N và M; bài kiểm của hàng 14 xanh không sửa một dòng.
- AC-7 (cross-layer): Given một ListAgent khác (kể cả người vừa là Trưởng nhóm vừa là ListAgent) và người của sàn khác, When mở Hôm nay, Then không ai thấy lời nhắc về căn của Đầu chủ này; mốc chỉ đọc cho căn trong danh sách của người xem, nên căn đã xoá theo yêu cầu không lộ ra.
- AC-9: Given khung lời nhắc trên Hôm nay, When Đầu chủ ghi một kết quả từ khung ấy, Then chỉ số mà khung kéo lên (Hỏi-4) đổi theo trong cùng lần lưu, không tải lại; bảng «Danh sách việc ↔ chỉ số» của khuôn trang chủ ghi hai chiều.
- AC-8: Given bốn khổ 360, 414, 1024, 1440, When mở Hôm nay có cả hai khung, Then mỗi mục đọc được lý do, gọi được và ghi được kết quả, không tràn ngang.

## Vai × Màn

Không khai màn mới (`screens: []`): hàng thêm một khung việc vào màn Hôm nay đã có, chỉ cho ListAgent như hàng 14.

## Coverage

- Trục 1 — trạng thái: Đang bán (khung cũ, AC-6) · Đang giao dịch (AC-1) · Tạm ngừng (AC-2) · các trạng thái khác không vào (AC-1, AC-2).
- Trục 2 — mốc đếm: vào trạng thái · cuộc gọi có người nghe · cuộc gọi «Không nghe máy» không tính · việc đổi giá chốt không tính · không có việc trong sổ (AC-1 tới AC-3, AC-5). Đủ: mỗi mốc thắng một ca, mỗi mốc bị loại một ca, và ca thiếu mốc.
- Trục 3 — kết quả gọi từ lời nhắc: đổi căn · chỉ ghi · không nghe máy (AC-4, AC-5).
- Trục 4 — ai xem: người giữ · ListAgent khác · người vừa Trưởng nhóm vừa ListAgent · sàn khác (AC-7).
- Trục 5 — khổ màn: bốn khổ (AC-8).

## Out of scope

- Thêm cột «vào trạng thái lúc nào» vào tin chào: đọc từ sổ việc.
- Đổi số ngày của danh sách giữ giá (vẫn 10, Hỏi-2 của hàng 14).
- Lời nhắc cho «Chưa đủ để rao»: issue không nêu.
- Cho Trưởng nhóm xem lời nhắc của cả nhóm.

## Notes

- Dữ liệu tương thích ngược: trường mới của `TodayQueue` / `TodayData` (khung lời nhắc) là tuỳ chọn, `todayQueue` gọi không
  có mốc ra đúng như hôm nay, chữ ký `afterSave` giữ nguyên; bài của hàng 14 dựng các kiểu ấy bằng chữ và không được sửa.
- Trang mẫu (`src/app/(app)/today/source.ts`) dựng Hôm nay không có sổ việc: căn mẫu đếm từ mốc thay thế của Hỏi-2.
- Đối chiếu lại 19/12 trên `main` 535e52d6e (DT-1, DT-4, BH-2 đã gộp) và DT-7 `c88ff0103`: không tệp nào của vùng đổi;
  `inventory-read.ts` (Hôm nay đọc căn qua `readInventory`) đổi ở BH-2 và DT-7, hàng này chỉ đọc nó. Phản biện context
  sạch 19/12 (`gap-probe.md`): một P0 và tám P1, đã sửa trong hợp đồng, phép đo và vùng. Xem `doi-chieu-main-535e52d6e.md`.
- Trạng thái `Pending` hiện trên màn là «Đang giao dịch» (`StatusPending`); «Đã cọc» là tên kết quả cuộc gọi đưa căn vào
  trạng thái ấy. Lời nhắc dùng chữ của màn.
- Không thêm nhãn: lý do «<trạng thái> <số> ngày» ghép nhãn trạng thái có sẵn (`StatusPending`, `StatusHold`) qua `w(...)`
  trong `today-copy.ts`, như `priceHeld` hôm nay; không chữ nhãn nào viết cứng trong `src/` (`tests/language.test.ts`).
  Tên khung và tên chỉ số (Hỏi-4) là chữ của màn trong `today-copy.ts`, như «Gọi chỉnh giá» và «hàng tươi».
- Không migration. Câu đọc mốc dùng chỉ mục có sẵn `listing_events_listing_idx (listing_id, occurred_at desc)`; nếu phép đo
  giá (E10) vượt ngưỡng thì xin số migration với giám sát và hàng lên T3.
- Nháp dãy A soạn 18/12 ngoài hồ sơ, trên `main` fa13846af, khi DT-2 chưa mở. Phụ thuộc DT-2: bảng `OUTCOMES_BY_STATUS`
  và cửa cuộc gọi.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-21:
  - Ngoài-1: ảnh nghiệm thu E8 kiểm chữ «40 ngày» ở hai dòng Đang giao dịch và Tạm ngừng nhưng không ghép từng dòng với
    đúng lý do của nó; nhãn bị đảo thì chỉ ảnh mới cho thấy.
  - Ngoài-2: phép kiểm trạng thái và phép kiểm cuộc gọi có người nghe của luật nhắc chép ở bốn chỗ ngoài mô-đun giữ luật;
    sửa luật sau này phải sửa cả bốn.
  - Ngoài-4: một chỗ bắt lỗi trong bài kiểm trình duyệt nuốt lỗi của chính phép kiểm, nên ô ấy có thể xanh khi lẽ ra đỏ.
  - Ngoài-5: bài kiểm luật dựng tay sự kiện đổi trạng thái chỉ có giá chốt (`{ to: null }`), không đi qua bộ ghi thật.
  - Ngoài-6: bài kiểm ai-xem-3-o chỉ kiểm chiều không lộ, trên một danh sách có thể rỗng, không có đối chứng dương.
  - Ngoài-7: bài kiểm «lời nhắc Tạm ngừng không mời Giảm giá» chỉ đếm bằng 0, không kiểm khung có mời kết quả nào.
