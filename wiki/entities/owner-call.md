---
type: entity
title: OwnerCall (Cuộc gọi chủ nhà)
links: [ontology/entities/OwnerCall.yaml, ontology/entities/Listing.yaml]
sources:
  [
    "_acceptance/ghi-cuoc-goi/contract.md",
    "docs/superpowers/specs/2026-12-11-ghi-cuoc-goi-design.md",
    "docs/superpowers/plans/2026-12-12-ghi-cuoc-goi.md",
    "_acceptance/ghi-cuoc-goi-moi-trang-thai/contract.md",
    "docs/superpowers/specs/2026-12-18-ghi-cuoc-goi-moi-trang-thai-design.md",
    "_acceptance/hom-nay-dung-khung-chung/contract.md",
    "_acceptance/mot-lan-luu-mot-dong/contract.md",
  ]
---

# OwnerCall (Cuộc gọi chủ nhà)

## Definition

Một cuộc gọi Đầu chủ gọi chủ nhà của một căn, lưu một lần từ trạng thái Gọi của hồ sơ căn, hay từ ngăn «Kết quả cuộc gọi» trên
điện thoại; cả hai mở được từ Bảng hàng và từ Hôm nay. Hoặc một câu trả lời của chủ nhà trên Zalo mà Đầu chủ bấm ghi, ở Hộp thư
hay ở ô nhắn của Hôm nay (hàng ZL-6). Nó gồm: kết quả (mười lăm kết quả, mỗi
trạng thái của căn có tập riêng — xem Rules), nguồn (gọi điện hay Zalo), ghi chú tuỳ chọn tối đa 500 ký tự (chỉ ở trạng thái Gọi), người gọi và vai lúc ấy, lúc
lưu. Không phải một việc của sổ việc (`ListingEvent`): sổ việc chỉ thêm và không giữ chữ tự do (quyết định 0057), còn
ghi chú cuộc gọi là chữ tự do có thể nêu thế thương lượng của chủ nhà, nên cuộc gọi có bảng riêng `owner_calls`.

## Rules

- Một lần lưu, một giao dịch: thay đổi của căn, việc trong sổ việc và đúng một dòng cuộc gọi; phần nào bị từ chối thì
  không bảng nào được ghi.
- Một lần bấm «Lưu», một cuộc (`one-press-one-call`): gửi lại đúng lần bấm ấy vì mất câu trả lời thì máy chủ trả «đã lưu», không
  ghi thêm. Người khác, căn khác hay nội dung khác thì là cuộc khác, kiểm như mới. Hai lần bấm là hai cuộc, kể cả cùng nội dung;
  trang không biết là lần bấm lại hay cuộc mới thì hỏi trước, kèm giờ của cuộc đã ghi (trong 10 phút sau khi tải lại trang).
- Cuộc gọi làm căn đổi thì giữ phiên bản nó để lại (`left_version`). Căn chỉ đổi do các cuộc của chính người đang lưu mà trang chưa
  nhận câu trả lời thì cuộc sau được ghi tiếp; có thay đổi nào khác thì vẫn báo «vừa đổi từ chỗ khác».
- «Không nghe máy» chỉ thêm dòng cuộc gọi: không đổi giá trị nào của căn, không đổi lúc xác nhận, không tăng phiên bản,
  không mang mục thông tin.
- Chỉ Đầu chủ đang giữ căn lưu được cuộc gọi, ở mọi trạng thái của căn (hàng DT-2); cơ sở dữ liệu kiểm lại vai và người
  giữ khi thêm, không kiểm trạng thái.
- Mỗi trạng thái có tập kết quả riêng (`OUTCOMES_BY_STATUS` trong `src/modules/listings/owner-call.ts`, quyết định
  [0087](../decisions/0087-ket-qua-cuoc-goi-theo-trang-thai.md)). Kết quả đổi căn đi đúng một bước của vòng đời; bốn kết
  quả chỉ ghi (đã nói chuyện, không nghe máy, vẫn ngừng, chủ muốn bán lại) chỉ mang ghi chú. Máy chủ từ chối kết quả ngoài
  tập của trạng thái trước khi ghi gì. «Đã đủ thông tin» và «Chủ bán lại» chỉ đưa căn lên Đang bán khi căn đủ để rao, như
  nút «Đưa lên Đang bán»; «Chủ bán lại» tính là đã xác nhận với chủ nhà.
- «Tăng giá» chỉ ghi được từ tin Zalo của chủ nhà, ở căn Đang bán (hàng ZL-6): cửa ghi cuộc gọi thường và bảng đều từ chối
  nó khi nguồn là cuộc gọi. Màn gọi giữ nguyên các lựa chọn. Dòng cũ đều có nguồn là cuộc gọi.
- Ghi chú chỉ trả về cho người được xem số chủ nhà của căn (người giữ căn, Trưởng nhóm); người khác thấy dòng cuộc gọi
  không có ghi chú. Lọc ở câu đọc trên máy chủ.
- Cách ly theo sàn; vai ứng dụng chỉ đọc và thêm. Không có khoá chỉ-thêm cứng như sổ việc, để yêu cầu xoá dữ liệu cá
  nhân còn đường làm ở tầng quản trị.
- Gỡ một lần nhập giữ lại căn đã có cuộc gọi và nêu tên nó; cuộc gọi còn nguyên (Hỏi-8 của hàng 14a).
- Bảng quyền có thao tác riêng «Ghi cuộc gọi» (`recordOwnerCall`, chỉ Đầu chủ, trên căn mình giữ; migration
  035). Cuộc gọi vẫn lưu cùng lần lưu của căn; luật hàng của 034 là chốt ghi, ô quyền chỉ cho bảng quyền khớp quyền thật.
  Đọc cuộc gọi đi theo «Xem căn».

Ô «thực nhận» ở chế độ gọi (hàng `gia-chua-ro-don-vi`, `call-waits-for-the-net-typed`): chừng nào nó còn là ô giá gõ sau cùng mà
chưa cho ra giá chào, vì chữ chưa đọc được hay vì phí môi giới ngoài khoảng, thì cuộc gọi chưa gửi, ở mọi kết quả, và màn nói vì
sao. Giá chào máy tính từ ô ấy thì bỏ, giá chào đứng trước đó trở lại: giá người gõ tay không mất mà không ai báo. Luật ở `follow`
(`src/modules/listings/ui/record-parts/call-calc.tsx`) và `buildCall` (`call-mode-rules.ts`).

## Where in the code

- Bảng, luật hàng theo sàn, quyền: `db/migrations/034_cuoc_goi_chu_nha.sql`.
- Ghi và đọc: `src/modules/listings/owner-calls.ts`; lần lưu: `src/modules/listings/listings-http.ts`.
- Khoá của lần bấm: `src/modules/listings/owner-call-once.ts`, cột `request_key` ở `db/migrations/089_mot_lan_bam_mot_cuoc_goi.sql`;
  trang nhớ lần chưa có câu trả lời ở `src/modules/listings/ui/record-parts/call-lost.ts`.
- Trạng thái Gọi: `src/modules/listings/ui/record-parts/call-mode.tsx` (kèm `call-calc.tsx`, `call-missing.tsx`); khuôn:
  `design/patterns/ho-so-can.md` (mục «Gọi»). Ngăn trên điện thoại: `call-result.tsx` cùng thư mục.
- Mở từ Hôm nay: `src/modules/listings/ui/listing-list-record.tsx`, nối danh sách với khung hồ sơ chung (`ListRecord`).
- Bảng kết quả theo trạng thái: `src/modules/listings/owner-call.ts`; lần lưu ghép phần của cuộc gọi: `callParts` trong
  `src/modules/listings/save-door.ts`; kết quả mới nhận ở bảng: `db/migrations/056_cuoc_goi_moi_trang_thai.sql`.
- Quyết định: [0079](../decisions/0079-ghi-cuoc-goi-bang-rieng.md),
  [0087](../decisions/0087-ket-qua-cuoc-goi-theo-trang-thai.md), [0107](../decisions/0107-tra-loi-thanh-ket-qua-goi.md),
  [0110](../decisions/0110-hom-nay-mo-ho-so-trong-khung-chung.md).
- Bài thử: `tests/db/ghi-cuoc-goi.db.test.ts`, `tests/ghi-cuoc-goi-man.test.tsx`, `tests/e2e/ghi-cuoc-goi.spec.ts`,
  `tests/e2e-db/ghi-cuoc-goi.spec.ts`; hàng DT-2: `tests/ghi-cuoc-goi-moi-trang-thai.test.ts`,
  `tests/ghi-cuoc-goi-moi-trang-thai.test.tsx`, `tests/db/ghi-cuoc-goi-moi-trang-thai.db.test.ts`,
  `tests/e2e-db/ghi-cuoc-goi-moi-trang-thai.spec.ts`; từ Hôm nay: `tests/hom-nay-dung-khung-chung/`.

## History

- 2026-12-12 — hàng 14a `ghi-cuoc-goi` thêm khái niệm, bảng và trạng thái Gọi của hồ sơ căn.
- 2026-12-12 — sau Cổng Bằng chứng: thêm thao tác `recordOwnerCall` và ô quyền (migration 035) để bảng quyền khai đúng
  quyền ghi và đọc bảng `owner_calls` mà 034 cấp; bài kiểm `bang-quyen` đòi điều đó.
- 2026-12-19 — hàng DT-2 `ghi-cuoc-goi-moi-trang-thai`: cuộc gọi ghi được ở mọi trạng thái của căn, mỗi trạng thái một tập
  kết quả; tám kết quả mới (migration 056, quyết định 0087).
- 2026-12-25 — hàng ZL-6 `tra-loi-thanh-ket-qua-goi`: thêm nguồn (gọi điện hay Zalo) và kết quả thứ mười lăm, «Tăng giá»
  (migration 085, quyết định 0107).
- 2026-12-27 — hàng `gia-chua-ro-don-vi`: cuộc gọi chờ ô «thực nhận» gõ sau cùng cho ra giá; giá chào gõ tay trở lại khi ô ấy
  thôi cho giá.
- 2026-12-28 — hàng `hom-nay-dung-khung-chung`: cuộc gọi ghi ở Hôm nay cũng thành một dòng cuộc gọi của căn, «Không nghe máy» cũng vậy.
  Trước đó Hôm nay chỉ ghi thay đổi của căn, và «Không nghe máy» không để lại gì (quyết định 0110).
- 2026-12-29 — hàng `mot-lan-luu-mot-dong`: bấm «Lưu» lại sau khi mất câu trả lời vẫn chỉ có một cuộc (migration 089).
