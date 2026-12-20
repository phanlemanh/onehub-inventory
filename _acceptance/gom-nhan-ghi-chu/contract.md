---
schema_version: 1
feature: Chữ «Ghi chú» trong mã đọc từ bảng nhãn — một nhãn chung «Ghi chú», hai chữ khác nghĩa giữ khái niệm riêng — để NT-C3 tạo trường «Ghi chú» bằng một nhãn, chữ người dùng thấy không đổi
slug: gom-nhan-ghi-chu
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config]
status: approved
approved_by: Phan Le Manh
approved_at: 2026-12-20
design_doc: _acceptance/gom-nhan-ghi-chu/design.md
---

# Acceptance Contract: gom-nhan-ghi-chu

## Context

NT-C3 cần đặt tên «Ghi chú» cho trường mới khi tệp nhập không có cột ghi chú và sàn chưa có trường ấy; AGENTS.md cấm viết
cứng chữ ấy, và thêm nhãn «Ghi chú» làm bài ngôn ngữ đỏ ở 14 tệp `src/` còn chữ đó. Chủ kho chọn lối 1 ở câu
h-20261220T125023Z-193: một PR nhỏ riêng gom chữ về nhãn, vào main trước NT-C3. Người dùng không thấy gì đổi.

Source input: quyết định d-20261220T130108Z-19 của hồ sơ nap-tep-tach-o-nhieu-nghia · lệnh G 20/12 (luật 31: mở vùng
known-words.ts, chỉ dòng 128 và chú thích dòng 157) · `_acceptance/gom-nhan-ghi-chu/design.md`

## Criteria

- AC-1: Given `ontology/labels.yaml` trên main, When hàng này xong, Then có đúng ba khái niệm mới `Note` «Ghi chú»,
  `OwnerCallNote` «Ghi chú cuộc gọi», `ReportUnitErrorBasis` «Ghi chú căn cứ», mỗi khái niệm `kind: field`, `own: true`,
  có nhãn tiếng Anh, và `make gen` đưa cả ba vào `src/generated/labels.ts`.
- AC-2: Given các tệp `.ts`/`.tsx` dưới `src/` (trừ `src/generated/`), When chạy `tests/language.test.ts`, Then không tệp
  nào còn chữ «Ghi chú» đứng nguyên từ và bài xanh, với `tests/language.test.ts` không đổi byte nào so với main.
- AC-3: Given năm tệp chữ sản phẩm (call-mode-copy.ts, contacts-copy.ts, ask-copy.ts, messages.ts, known-words.ts), When so
  mọi chữ chúng xuất ra giữa main và nhánh, Then không chữ nào đổi; riêng sáu chỗ từng viết cứng chữ ấy bằng đúng chữ của main: tên ô
  ghi chú cuộc gọi «Ghi chú cuộc gọi», câu lỗi «Ghi chú dài quá 500 ký tự.», câu nhắc của hộp xoá «Ghi chú cuộc gọi không
  sửa hay xoá được, nên có thể còn tên hay số của người này.», tên ô căn cứ «Ghi chú căn cứ», dòng «Ghi chú: <căn cứ>» của
  tin báo sai (chỉ khi có căn cứ), và «Ghi chú» trong danh sách tiêu đề cột của từ điển nạp tệp.
- AC-4: Given `src/modules/imports/known-words.ts`, When so với main, Then chỉ hai chỗ đổi: dòng `"Ghi chú",` thành
  `label("Note"),` và chú thích có «Ghi chú / Note»; bài kiểm từ điển `tests/nap-tep-ai-cho-qua.test.ts` vẫn xanh.
- AC-5: Given ba bài test của company-config (`rules.test.ts`, `ui/layer-screen.test.tsx`, `ui/layer-cell-edit.test.tsx`)
  dùng «Ghi chú» làm tên trường mẫu, When chạy chúng, Then tên mẫu đọc từ nhãn `Note`, giá trị vẫn là «Ghi chú», không
  khẳng định nào bị bỏ hay nới, và cả ba xanh.
- AC-6: Given ba trang mẫu (proto `ghi-cuoc-goi`, `can-cu-tra-gia`, `[slug]/frame-showcase`), When dựng trang, Then chữ
  ghi chú đọc từ nhãn và không đổi: hai trang cuộc gọi giữ «Ghi chú cuộc gọi» (nhãn `OwnerCallNote`); ô mẫu của
  frame-showcase giữ «Ghi chú thử» (nhãn `Note` nối chữ « thử»).
- AC-7: Given các chú thích từng chứa chữ ấy (redact.ts, send-rule.ts, targets.ts, known-words.ts, messages.ts), When đọc
  lại, Then mỗi chú thích giữ nguyên ý (cột ghi chú của tệp nhập, «chú» sau kính ngữ không phải tên người, dòng ghi chú
  chỉ khi có căn cứ) mà không chứa chữ nhãn. (judgment)
- AC-8: Given NT-C3 cần tên trường «Ghi chú», When một module gọi `label("Note")` qua cửa công khai
  `@/modules/company-config`, Then nhận «Ghi chú», và nhãn sàn tự đặt cho `Note` thắng nhãn mặc định như mọi khái niệm.
- AC-9: Given cả thay đổi, When chạy `make check`, Then xanh (lint, typecheck, ranh giới module, ontology, toàn bộ test).

## Coverage

Không gian đóng, máy liệt kê được: 14 tệp `src/` có chữ «Ghi chú» trên main b16139c52 (`grep -rln "Ghi chú" src`, trừ
`src/generated/`) × nghĩa của chữ ở từng chỗ. Bỏ quét hình thái theo sổ d-20261220T133243Z-4.

| Trục | Phần tử | AC |
|---|---|---|
| Nghĩa | ghi chú chung · ghi chú cuộc gọi · ghi chú căn cứ | AC-1, AC-3 |
| Loại chỗ | chữ sản phẩm (6 chỗ, mọi chữ khác của năm tệp không đổi) · chú thích (5 tệp) · bài test trong src (3 tệp) · trang mẫu (3 tệp) | AC-3, AC-7, AC-5, AC-6 |
| Lưới | bài ngôn ngữ không đổi · từ điển nạp tệp · `make check` | AC-2, AC-4, AC-9 |
| Người dùng sau | NT-C3 gọi `label("Note")` | AC-8 |

## Out of scope

- Tạo trường «Ghi chú» khi nạp tệp: việc của NT-C3, sau khi hàng này vào main.
- `NOTE_HEADER` trên nhánh NT-C3 và mọi dòng khác của `known-words.ts`: NT-C3 giữ tệp ấy.
- Chữ «ghi chú» viết thường, chữ trong `ontology/`, `wiki/`, `tests/` ngoài `src/` và `docs/`: bài ngôn ngữ không quét,
  không viết cứng nhãn trong mã.
- Đổi nhãn đang có (`ContactNotes` «Ghi chú liên hệ») hay cho sàn chọn nhãn khác.
- Nhãn sàn tự đặt cho `Note`, `OwnerCallNote`, `ReportUnitErrorBasis`: sáu chỗ của hàng này đọc nhãn mặc định, như main
  đang hiện chữ cố định; sàn đặt nhãn riêng thì các chỗ ấy chưa đổi theo. Chỉ NT-C3 đọc nhãn sàn cho `Note`.

## Notes

- Hạng T3 vì `ontology/**` là `risk_tiers.t3_paths`; mã đổi không chạm dữ liệu, quyền hay API.
