---
schema_version: 1
feature: "Đầu chủ ghi được cuộc gọi chủ nhà ở căn mình giữ dù căn đang ở trạng thái nào, và chỉ thấy các kết quả hợp với trạng thái ấy, gồm cả lối đưa căn về «Đang bán»"
slug: ghi-cuoc-goi-moi-trang-thai
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api, db]
screens: []
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-19
design_doc: docs/superpowers/specs/2026-12-18-ghi-cuoc-goi-moi-trang-thai-design.md
---

# Acceptance Contract: ghi-cuoc-goi-moi-trang-thai

## Context

Hàng DT-2 của lộ trình (đợt dùng thử 15/12, issue #326). Hôm nay chỉ Đầu chủ giữ một căn «Đang bán» mới ghi được cuộc gọi
chủ nhà. Điều kiện «Đang bán» nằm ở hai chỗ trong mã: nút ở chân hồ sơ (`callFooterShown`,
`src/modules/listings/ui/record-parts/call-footer.tsx`) và cửa máy chủ (`src/modules/listings/listings-http.ts`, nhánh
`change.field === "call"`). Câu luật `keeper-only` của `ontology/entities/OwnerCall.yaml` nói cơ sở dữ liệu cũng kiểm
điều kiện ấy, nhưng migration 034 chỉ khoá danh sách sáu kết quả, vai và người giữ căn.

Vòng gọi đứt ở chỗ mọi bước đưa căn về «Đang bán» (cọc bể, chủ bán lại, đã bổ sung đủ thông tin) đều không đi qua cuộc gọi,
nên cuộc gọi ấy không được ghi. Hàng này mở cuộc gọi ở cả sáu trạng thái. Mỗi trạng thái có bộ kết quả của riêng nó, lấy
theo bước mà `STATUS_NEXT` (`src/modules/listings/edit-rules.ts`) cho phép. Hai lời nhắc mới ở Hôm nay thuộc hàng DT-3.

Hồ sơ căn có hai lối ghi. Ở 1440, nút mở chế độ gọi, và mọi kết quả, kể cả «Không nghe máy», thêm một dòng cuộc gọi. Ở 360,
414 và 1024, nút mở bảng kết quả dùng chung với Hôm nay (`record-parts/call-result.tsx`). Bảng ấy có bốn lựa chọn (Hạ giá,
Giữ giá, Đã cọc, Không nghe máy), ghi qua cửa đổi căn chứ không thêm dòng cuộc gọi, và «Không nghe máy» không ghi gì
(Hỏi-3 của hàng 14; DT-1 đã đo lại điều này trên `main`). Hỏi-3 dưới đây hỏi bảng kết quả trong hồ sơ có ghi dòng cuộc gọi
hay không.

Bảng kết quả theo trạng thái (tên hiển thị chờ Hỏi-1). Một bước của `STATUS_NEXT` có thể có hai kết quả khi lý do khác
nhau (ví dụ sang «Ngừng hẳn» vì bán nơi khác hay vì chủ đổi ý):

| Trạng thái | Kết quả chỉ ghi | Kết quả đổi căn |
|---|---|---|
| Chưa đủ để rao | Đã nói chuyện · Không nghe máy | Đã đủ thông tin → Đang bán · Chủ tạm ngừng → Tạm ngừng · Chủ đổi ý → Ngừng hẳn |
| Đang bán | Đã nói chuyện · Không nghe máy | Hạ giá · Giữ giá · Đã cọc → Đang giao dịch · Sàn mình bán → Đã bán · Chủ bán nơi khác → Ngừng hẳn · Chủ tạm ngừng → Tạm ngừng · Chủ đổi ý → Ngừng hẳn |
| Đang giao dịch (đã cọc) | Đã nói chuyện · Không nghe máy | Sàn mình bán → Đã bán (giá và ngày bán) · Cọc bể, bán lại → Đang bán · Chủ bán nơi khác → Ngừng hẳn · Chủ đổi ý → Ngừng hẳn |
| Tạm ngừng | Đã nói chuyện · Không nghe máy · Vẫn ngừng | Chủ bán lại → Đang bán (xác nhận giá) · Chủ đổi ý → Ngừng hẳn |
| Đã bán, Ngừng hẳn | Đã nói chuyện · Không nghe máy · Chủ muốn bán lại (Hỏi-2) | không có |

Kết quả chỉ ghi mang ghi chú, không mang mục trả lời hay giá đáy (Hỏi-4): căn không đổi, phiên bản giữ nguyên. «Đã đủ
thông tin» mang được các mục còn thiếu để rao (giá, số căn, pháp lý, người ở), và máy xét `readyToList` trên căn sau khi
ghép các mục ấy. «Chủ bán lại» cũng qua `readyToList`, như nút «Đưa lên Đang bán» của căn Tạm ngừng.

Chế độ gọi giữ bốn phím H·G·B·K của căn «Đang bán» và ba lối 1–3 của «B», nên bài của hàng 14 về phím giữ nguyên. Kết quả
thêm của mọi trạng thái nằm ở hàng thứ hai, chọn bằng phím số; trạng thái khác «Đang bán» chỉ có một hàng, phím số, kết quả
đổi căn đứng trước. `design/patterns/ho-so-can.md` và `design/behaviors.md` ghi bố cục ấy.

## Acceptance criteria

- AC-1 (cross-layer): Given Đầu chủ giữ một căn ở mỗi trạng thái trong sáu trạng thái, When mở hồ sơ căn ở 360, 414, 1024 hay 1440, Then chân hồ sơ có nút «Ghi cuộc gọi», và ghi một kết quả chỉ ghi của trạng thái ấy (chế độ gọi ở 1440, bảng kết quả ở ba khổ kia, Hỏi-3) thì thêm đúng một dòng cuộc gọi, còn phiên bản, trạng thái và mốc xác nhận của căn giữ nguyên.
- AC-2: Given Đầu chủ mở cuộc gọi trên căn ở một trạng thái, When xem danh sách kết quả, Then chỉ thấy đúng các kết quả của trạng thái ấy theo bảng ở mục Context, cùng tên, ở cả chế độ gọi lẫn bảng kết quả, ở bốn khổ.
- AC-3 (cross-layer): Given căn ở một trạng thái có kết quả đổi căn, When Đầu chủ ghi kết quả ấy, Then trong cùng một lần lưu căn sang đúng trạng thái của bảng, phiên bản tăng một, sổ việc của căn thêm đúng một sự kiện đổi trạng thái (cộng sự kiện xác nhận khi kết quả xác nhận giá, như «Giữ giá») và bảng cuộc gọi thêm đúng một dòng.
- AC-4 (cross-layer): Given căn ở một trạng thái, When có người gửi thẳng lên `/api/v1` một kết quả không thuộc trạng thái ấy (ví dụ «Hạ giá» trên căn «Đã bán»), hay một kết quả chỉ ghi kèm mục trả lời hoặc giá đáy, Then máy chủ từ chối và không bảng nào trong ba bảng căn, sổ việc, cuộc gọi đổi.
- AC-5 (cross-layer): Given căn «Chưa đủ để rao» còn thiếu một mục để rao (kể cả giá), When Đầu chủ ghi «Đã đủ thông tin», Then máy xét căn sau khi ghép các mục cuộc gọi mang theo; còn thiếu thì máy chủ từ chối, nêu mục còn thiếu theo `readyToList` như nút «Đưa lên Đang bán», chế độ gọi hiện mục ấy và không ghi gì; đủ thì căn lên «Đang bán» cùng cuộc gọi.
- AC-6 (cross-layer): Given căn «Tạm ngừng», When Đầu chủ ghi «Chủ bán lại», Then căn đủ để rao thì lên «Đang bán», mốc xác nhận giá là lúc ghi, và nút «Ghi cuộc gọi» vẫn hiện ngay không cần tải lại trang; căn chưa đủ thì bị từ chối với mục thiếu như AC-5.
- AC-7 (cross-layer): Given một ListAgent không giữ căn, một Trưởng nhóm, và một người của sàn khác, When mỗi người gửi cuộc gọi trên căn ở bất kỳ trạng thái nào, Then máy chủ từ chối, và một lệnh chèn thẳng vào bảng cuộc gọi dưới vai của ứng dụng cũng bị cơ sở dữ liệu từ chối.
- AC-8: Given các cuộc gọi đã ghi trước hàng này, When mở lịch sử của căn, Then mỗi cuộc gọi đọc như cũ: cùng tên kết quả, cùng ghi chú cho người được xem số chủ nhà.
- AC-9: Given bộ kiểm cách ly của cơ sở dữ liệu, When chạy sau migration mới, Then xanh, và bộ kiểm có thêm ca cho mỗi kết quả mới, đếm theo tên ca.
- AC-10: Given bài kiểm của hàng 14a đang ghim «chỉ căn Đang bán gọi được» và đúng sáu kết quả, When hàng này giao, Then các bài ấy được viết lại để ghim bảng mới (mỗi dòng đổi kê trong `doi-bai-cu.tsv` với lý do), không ô nào bị xoá, và `make check` xanh.

## Vai × Màn

Hợp đồng không khai màn sản phẩm (`screens: []`): vòng đổi bộ kết quả của chế độ gọi và bảng kết quả trong hồ sơ căn trên
Bảng hàng (`inventory`), không dựng màn mới và không đổi ai vào màn nào. ListAgent giữ căn ghi được cuộc gọi ở mọi trạng
thái; ListAgent không giữ căn, Trưởng nhóm và Quản trị sàn vẫn không ghi được, như hàng 14a.

## Đường đo

- Ngưỡng SỐNG của ô cơ hội: người giữ căn ghi được ở cả sáu trạng thái (AC-1), hai kết quả chỉ ghi không đổi căn (AC-1),
  kết quả đổi căn chỉ hiện ở trạng thái hợp với nó và máy chủ từ chối kết quả không hợp (AC-2, AC-4), người không giữ căn
  vẫn không ghi được (AC-7), cuộc gọi cũ đọc như cũ (AC-8), bộ kiểm cách ly xanh (AC-9). Số từ bài vitest, bài db và bài
  e2e-db của hồ sơ.

## Coverage

- Trục 1 — trạng thái của căn: sáu trạng thái (AC-1, AC-2). Đủ: một ô mỗi trạng thái cho nút và cho hai kết quả chỉ ghi.
- Trục 2 — loại kết quả: chỉ ghi (AC-1) · đổi căn hợp lệ (AC-3, AC-5, AC-6) · không hợp với trạng thái hay mang thứ không
  được mang (AC-4). Đủ: mọi cặp (trạng thái, kết quả) của bảng một ca, cộng mỗi trạng thái một kết quả không hợp.
- Trục 3 — ai ghi: người giữ căn · ListAgent không giữ · Trưởng nhóm · sàn khác · ghi thẳng vào bảng (AC-7). Đủ: mỗi vai
  một ca ở cửa máy chủ, một ca ở cơ sở dữ liệu.
- Trục 4 — dữ liệu cũ: cuộc gọi ghi trước migration (AC-8) và bài cũ ghim hành vi cũ (AC-10). Đủ: một ca đọc lại mỗi kết
  quả cũ; mỗi dòng bài cũ đổi có tên.
- Bỏ quét hình thái: bảng trạng thái × kết quả đã liệt đủ trong issue #326 và `STATUS_NEXT`; trục ai ghi lấy từ hàng 14a.

## Out of scope

- Hai lời nhắc ở Hôm nay (căn «Đang giao dịch» và «Tạm ngừng» quá N ngày): hàng DT-3.
- Tự mở một lần chào mới khi chủ muốn bán lại căn đã bán hay đã ngừng hẳn: tuỳ Hỏi-2; khuyến nghị là chỉ ghi.
- Gọi từ danh sách Hôm nay: Hôm nay chỉ đưa căn «Đang bán», hàng này không đổi danh sách ấy.
- Đổi vai được gọi hay ghi: vẫn chỉ Đầu chủ giữ căn (ghi chú có thể nêu thế thương lượng của chủ nhà).

## Notes

- Đối chiếu lại ngày 19/12 với `main` 535e52d6e (DT-1, DT-4, BH-2 #353 đã gộp) và nhánh DT-7 `c88ff0103`: xem
  `doi-chieu-main-535e52d6e.md` ở thư mục nháp. Dãy A làm hàng này, sau NT-C2 và sau khi DT-7 gộp.
- Phản biện context sạch 19/12 (`gap-probe.md`): hai P0 (bài cũ ghim sáu kết quả và «chỉ Đang bán»), mười P1–P2; đã sửa
  hợp đồng, phép đo và vùng.
- Trạng thái `Pending` hiện trên màn là «Đang giao dịch» (`StatusPending`); «Đã cọc» là tên kết quả cuộc gọi đưa căn vào
  trạng thái ấy (`OwnerCallDeposited`). Bảng ở Context dùng chữ của màn.
- Tên kết quả «Đã đủ thông tin» thay chữ «Đã bổ sung thông tin» của issue #326: chữ của issue dài 20 ký tự, quá giới hạn
  17 ký tự của nhãn (`tests/language.test.ts`). Hỏi-1 hỏi tên này.
- Chồng tệp thật với DT-8 (dãy L, chưa mở) ở `save-door.ts` và `listings-http.ts`: giám sát xếp thứ tự hai hàng.
- Nháp do dãy C soạn ngày 18/12 khi DT-1 chưa gộp. DT-1 gộp ở PR #354 (ee851b8d6) chỉ với bài kiểm, không sửa mã:
  `call-footer.tsx` và `listing-record.tsx` trên `main` y như lúc soạn nháp. Dãy A đối chiếu lại với `main` fa13846af
  (DT-1, DT-4 đã gộp) ngày 18/12, xem `doi-chieu-main-20261218.md` ở thư mục nháp.
- Giám sát giữ migration 056 (`db/migrations/056_cuoc_goi_moi_trang_thai.sql`) và trang quyết định 0087 (18/12).
- Hạng T3: chạm `ontology/` và `db/`. Kế hoạch phải qua Cổng 1.5.
- Chồng vùng thật với DT-7 ở `record-parts/call-mode.tsx` và `call-mode-rules.ts`: hồ sơ mở sau DT-7 và viết trên bản đã
  gộp (giữ prop `unit` và `callHead(listing, now, unit)` của DT-7).
- Known limits — chọn khi đổi chiều đỏ của E1K, 2026-12-19:
  - E1K: bước chấm khuôn (`design-floor-khuon.mjs --kiem`) soát khung, khe và thành phần cấm, không soát chữ của tệp bản đồ
    `ho-so-can.md`; chiều đỏ của E1K là `call-result.tsx` dùng Dialog, không phải bỏ hàng thứ hai khỏi bản đồ.
  - E1K: bước chấm khuôn không đo được `call-mode.tsx`: tệp nạp cửa ghi bằng `await import(...)` (có từ trước hàng này), nên
    bước chấm báo «không đo được» và không soát khung hay thành phần cấm của chế độ gọi.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-21:
  - Ngoài-1: Bảng ghi cuộc gọi hôm nay mở đúng phía trên điện thoại; nếu sau này đổi độ rộng coi là điện thoại ở một nơi,
    chân hồ sơ và màn Hôm nay có thể mở bảng khác phía nhau.
  - Ngoài-2: Bài kiểm khổ điện thoại hẹp chưa chứng minh được sẽ báo đỏ nếu chữ bị cắt hay tràn ngang quay lại.
  - Ngoài-5: Sổ các bài kiểm cũ bị đổi của đợt này thiếu mục bài khoá bàn giao được sửa kèm trong hàng này.
  - Ngoài-6: Nếu đổi tên một bài kiểm, phép đo hai chiều có thể báo đạt dù một cặp phá thử không còn làm đỏ ô nào.
  - Ngoài-7: Ở các ô trình duyệt, phép đo hai chiều có thể coi một ô đỏ vì lý do khác là đỏ đúng lý do.
  - Ngoài-8: Câu ghim của một ô trình duyệt được đối chiếu với lỗi gộp của cả bài, nên bằng chứng chiều đỏ yếu hơn lời hứa.
