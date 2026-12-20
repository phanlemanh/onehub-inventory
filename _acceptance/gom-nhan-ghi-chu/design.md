# Thiết kế: gom-nhan-ghi-chu

## Vì sao

NT-C3 (`nap-tep-tach-o-nhieu-nghia`) cần đặt tên «Ghi chú» cho một trường mới khi tệp nhập không có cột ghi chú và sàn chưa
có trường ấy. AGENTS.md cấm viết cứng chữ người dùng thấy trong `src/`, nên tên ấy phải đến từ một khái niệm của
`ontology/labels.yaml`. Thêm khái niệm có nhãn «Ghi chú» thì bài `tests/language.test.ts` («does not hard-code labels»)
đỏ ở mọi tệp `src/` còn chữ «Ghi chú» đứng nguyên từ — 14 tệp trên main b16139c52, kể cả chú thích, bài test trong `src/`
và chữ khác nghĩa như «Ghi chú cuộc gọi». Chủ kho chọn lối 1 ở câu h-20261220T125023Z-193: một PR nhỏ riêng gom chữ
«Ghi chú» về nhãn, vào main trước NT-C3 (quyết định d-20261220T130108Z-19 của NT-C3; G duyệt vùng theo luật 31).

## Cách làm

Ba khái niệm mới, mỗi nghĩa một khái niệm, không gộp chữ khác nghĩa:

| Mã | Nhãn | Nghĩa | Ở đâu trên main |
|---|---|---|---|
| `Note` | Ghi chú | Ghi chú chung: cột ghi chú của tệp nhập, trường «Ghi chú» của sàn, dòng «Ghi chú:» trong tin báo sai, lỗi độ dài ghi chú | known-words.ts, messages.ts, call-mode-copy.ts (câu lỗi), 3 bài test company-config, proto frame-showcase («Ghi chú thử» = nhãn + « thử») |
| `OwnerCallNote` | Ghi chú cuộc gọi | Trường `note` của `OwnerCall` | call-mode-copy.ts, contacts-copy.ts, hai proto cuộc gọi |
| `ReportUnitErrorBasis` | Ghi chú căn cứ | Ô căn cứ của hộp «Báo sai» (`ReportUnitError`) | ask-copy.ts |

Cả ba `kind: field`, `own: true` (RESO chỉ có `Notes` trên tài nguyên Contacts, đã dùng cho `ContactNotes`; dùng lại cho
nghĩa khác là trái AGENTS.md).

Mỗi chỗ đọc chữ từ bảng nhãn đúng kiểu tệp ấy đang dùng: `LABELS.<Mã>.pref` của `@/generated/labels` (như
contacts-copy.ts) cho tệp chữ là hằng; `label("<Mã>")` của `@/modules/company-config` cho known-words.ts (tệp ấy đã dựng
`HEADER_PHRASES` bằng `label(c)`). Hình dạng xuất ra không đổi: `CALL_MODE_COPY.note` vẫn là chuỗi, `unitErrorReport` giữ
chữ ký hàm. Chữ người dùng thấy giữ nguyên từng ký tự, kể cả ô mẫu «Ghi chú thử» của trang mẫu frame-showcase (nhãn
`Note` nối chữ « thử»). Thành phần màn không nằm trong diff: chữ hiện ra là giá trị của các tệp chữ, và E3 so sâu mọi chữ
năm tệp ấy xuất ra giữa main và nhánh.

Chú thích ở imports (redact.ts, send-rule.ts, targets.ts, known-words.ts dòng 157) và messages.ts viết lại không có chữ
nhãn, giữ nghĩa. `known-words.ts` chỉ đổi hai chỗ G duyệt: dòng 128 `"Ghi chú"` → `label("Note")` và chú thích dòng 157.

`tests/language.test.ts` không đổi một byte. Bài mới `tests/gom-nhan-ghi-chu.test.ts` ghim chữ ở từng chỗ sản phẩm bằng
giá trị của main.

## Đặc tả UX

Bỏ: không màn nào đổi chữ hay bố cục (sổ d-20261220T133243Z-5).

Nhãn sàn tự đặt cho ba khái niệm mới chưa có hiệu lực ở sáu chỗ này: chúng đọc nhãn mặc định, như main đang viết cứng.

## Sau PR này

NT-C3 gộp main, đổi `NOTE_HEADER = "Ghi chú"` trên nhánh của nó thành `label("Note")`, và tạo trường «Ghi chú» bằng
`label("Note")` cho ca «tệp không có cột ghi chú, sàn chưa có trường» (giới hạn tạm d-20261220T130108Z-19 hết).
