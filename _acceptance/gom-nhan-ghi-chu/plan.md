# Kế hoạch: gom-nhan-ghi-chu

Phần mã bắt đầu sau khi 18d và NT-C2 vào main (G chọn 20/12): nhánh gộp main trước Task 1, nên các tệp chung
(`ontology/labels.yaml`, `src/generated/labels.ts`, `layer-cell-edit.test.tsx`) đi trên bản mới nhất.

| Người dùng thấy gì khác | Đụng đâu | Phục vụ tiêu chí |
|---|---|---|
| Không gì: ba nhãn mới trong bảng nhãn | `ontology/labels.yaml`, `src/generated/labels.ts` (sinh bằng `make gen`) | AC-1, AC-8 |
| Không gì: chữ ghi chú cuộc gọi, câu lỗi độ dài, câu nhắc hộp xoá, ô căn cứ, dòng «Ghi chú:» của tin báo sai đọc từ nhãn | `src/modules/listings/ui/record-parts/call-mode-copy.ts`, `src/modules/contacts/ui/contacts-copy.ts`, `src/modules/listings/ui/ask-copy.ts`, `src/modules/listings/messages.ts` | AC-3 |
| Không gì: tiêu đề cột «Ghi chú» của từ điển nạp tệp đọc từ nhãn | `src/modules/imports/known-words.ts` (dòng 128 và chú thích dòng 157, không gì khác) | AC-4 |
| Không gì: chú thích viết lại không chữ nhãn | `src/modules/imports/redact.ts`, `send-rule.ts`, `targets.ts`, `src/modules/listings/messages.ts` | AC-7 |
| Không gì: tên trường mẫu của bài kiểm đọc từ nhãn | `src/modules/company-config/rules.test.ts`, `ui/layer-screen.test.tsx`, `ui/layer-cell-edit.test.tsx` | AC-5 |
| Không gì: ba trang mẫu đọc chữ ghi chú từ nhãn | `src/app/(app)/proto/ghi-cuoc-goi/call-proto.tsx`, `can-cu-tra-gia/call-proto-14b.tsx`, `[slug]/frame-showcase.tsx` | AC-6 |
| Bài kiểm và bộ đo của hồ sơ | `tests/gom-nhan-ghi-chu.test.ts` (mới), `_acceptance/gom-nhan-ghi-chu/rang/**` | AC-3, AC-6, AC-8 |

Cách đọc nhãn theo tệp, giữ đúng nếp tệp ấy đang có: tệp chữ là hằng đọc `LABELS.<Mã>.pref` từ `@/generated/labels` (như
`contacts-copy.ts`); `known-words.ts` gọi `label("Note")` từ `@/modules/company-config` (như cách nó đã dựng
`HEADER_PHRASES`). Hình dạng xuất ra không đổi: `CALL_MODE_COPY.note` vẫn là chuỗi, `unitErrorReport` giữ chữ ký hàm.
`tests/language.test.ts` không sửa.

Task 0 — gộp main vào nhánh sau khi 18d và NT-C2 vào main; khai vùng của hàng bằng `hang them --ranh-gioi` đúng từng tệp
trong bảng trên. Verify: `git diff --stat origin/main...HEAD` chỉ có tệp hồ sơ. independent: false.

Task 1 — viết trước bài `tests/gom-nhan-ghi-chu.test.ts` (sáu ca `chu-nhu-cu`, ca `cua-cong-khai`, ca `trang-mau`) với chữ
của main viết sẵn; chạy thấy đỏ vì ba khái niệm chưa có. Rồi ba khái niệm vào `ontology/labels.yaml` qua `/ontology-add`
(nhãn ≤17 ký tự, `own: true`, có `en`), `make gen`. Verify: `npx vitest run tests/language.test.ts` (luật nhãn: độ dài, chữ hoa đầu câu, trùng nhãn) và
`npx vitest run tests/gom-nhan-ghi-chu.test.ts -t cua-cong-khai`. Phục vụ E1, E8. independent: false.

Task 2 — bốn tệp chữ sản phẩm và `known-words.ts` đọc từ nhãn. Verify: `npx vitest run tests/gom-nhan-ghi-chu.test.ts
tests/nap-tep-ai-cho-qua.test.ts` và bài sẵn có của từng tệp; `node tools/typecheck_own.mjs`. Phục vụ E3, E4. independent:
false.

Task 3 — ba bài kiểm company-config và ba trang mẫu đọc từ nhãn; frame-showcase dựng «Ghi chú thử» bằng nhãn `Note` nối
chữ « thử». Verify: `npx vitest run` đúng ba tệp bài kiểm và ca `trang-mau`. Phục vụ E5, E6. independent: true.

Task 4 — viết lại năm chú thích không chữ nhãn, giữ ý từng chú thích trong `rang/chu-thich-cu.md`. Verify: `npx vitest run
tests/language.test.ts` xanh. Phục vụ E2, E7. independent: true.

Task 5 — `rang/chay.sh` cho E1–E6 và `rang/xuat-chu.mjs` (bộ xuất chữ cho E3); mỗi chiều đỏ chạy trên bản sao ở
`.acceptance-runs/gom-nhan-ghi-chu/`, không sửa cây làm việc. Verify: `bash _acceptance/gom-nhan-ghi-chu/rang/chay.sh E<n>` từng
eval thoát 0. Phục vụ E1–E6. independent: false.

Task 6 — `make log` một dòng wiki, `make check` (hỏi G trước vì là lượt nặng), commit, đẩy, mở PR có mục «Đổi ontology»
nêu ba khái niệm (design/language.md §7). independent: false.

Việc nặng (`make check`, lượt chấm S4) xin lượt qua bộ điều phối; Studio không chạy toàn bộ bộ kiểm khi dãy khác giữ s4.
