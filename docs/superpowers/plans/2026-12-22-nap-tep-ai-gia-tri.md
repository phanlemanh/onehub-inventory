# NT-J · Máy tự đọc 46 từ nghĩa rõ khi nạp tệp — kế hoạch thi công

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Hạng T2, phạm vi đã duyệt ngày 22/12/2026, cả ba câu theo khuyến nghị; không có Cổng Kế hoạch.

**Goal:** 46 từ ở cột Nội thất, Loại nhà, Hướng được đọc luôn; số nhóm chữ còn hỏi trên 55 tệp thử từ 247 xuống không quá 141.

**Architecture:** Một bảng riêng `shared-words.ts`, `closedValue` đọc sau từ của sàn. Đoán cột và luật gửi AI không thấy bảng này. Lượt đọc lại lần nạp cũ tắt bảng bằng một cờ.

**Tech Stack:** TypeScript, Vitest, PostgreSQL.

**Spec:** `_acceptance/nap-tep-ai-gia-tri/contract.md`, `design.md`, `evals.yaml`.

## Global Constraints

- Đứng thẳng trên main; chấm và gộp sau NT-S, trước NT-D (chủ kho đồng ý ngày 23/12, dòng sổ 21; thay câu chờ NT-D vào main).
- Chỉ chạm: `src/modules/imports/{cell-value,shared-words,reread}.ts`, `tests/nap-tep-ai-gia-tri.test.ts`, `tests/db/nap-tep-ai-gia-tri.db.test.ts`, ba ca «ĐN» của `tests/nhap-excel-gia-tri.test.ts`,
  và hồ sơ. Không chạm `targets.ts`, `guess.ts`, `known-words.ts`, `table.ts`, tệp giao diện nào.
- Đúng 46 từ của bảng trong `design.md`. Không từ trạng thái, không chữ viết tắt loại nhà, không «Đã gồm», không «N».
- Không gọi API thật, không `make eval`.
- Bài Postgres chỉ chạy khi không dãy nào đang chấm trên máy ấy.

## Review Focus

1. Sàn đã dạy «Full» nghĩa khác: nghĩa của sàn thắng, kể cả ô ghi «FULL.» → Việc 1, Việc 2
2. «T» ở cột Nội thất hay «Studio» ở cột Hướng: không được đọc → Việc 1
3. Tệp có trường riêng kiểu «Chọn một» tên «Hướng»: bảng không áp cho trường riêng của sàn → Việc 1
4. «Full - đã bán»: phần còn lại đọc theo bảng, đề xuất bán vẫn có → Việc 1
5. «Còn hàng» ở dòng có «Sổ hồng; đã bán»: vẫn hỏi, không lên Đang bán → Việc 1

## Việc 1: Bảng từ và chỗ đọc

**Files:** Create `src/modules/imports/shared-words.ts`, `tests/nap-tep-ai-gia-tri.test.ts`. Modify `src/modules/imports/cell-value.ts`, `tests/nhap-excel-gia-tri.test.ts`. **Phục vụ:** E1, E4. **independent:** false

**Produces:** `SHARED_WORDS: Partial<Record<StandardTarget, Readonly<Record<string, string>>>>`, khoá theo `groupKey`; `ValueContext.sharedWords?: false`.

- [ ] Bài đỏ qua `markTable`, bảng có cột ghi chú: 46 từ viết tay, bốn cách viết, `fixed` và đúng giá trị; số từ của mã bằng số từ của bài; từ ở cột khác vẫn hỏi; năm ca của Review Focus.
- [ ] Bài đỏ cho chữ ngoài bảng theo E4, gồm dòng có chữ đã bán với đề xuất chưa trả lời, nhận, bỏ, và hộp dán.
- [ ] `closedValue`: sau dòng `company-alias`, trước `ctx.choice`, đọc `SHARED_WORDS[field]?.[g]` khi `ctx.sharedWords !== false`; trả `fixed`, `why: "short-spelling"`.
- [ ] Ba ca «ĐN»: hai ca gộp nhóm đổi sang «Đ-N», «đ-n», «Đ - n»; ca bảng giá trị đổi dòng «ĐN» thành `fixed`, `Đông Nam`, `short-spelling` và thêm dòng «N» vẫn hỏi.
- [ ] Chạy mọi bài `tests/nhap-*`, `tests/nap-tep-*` và `src/modules/imports` → xanh. Commit.

## Việc 2: Từ của sàn thắng, và lần nạp cũ để nguyên

**Files:** Modify `src/modules/imports/reread.ts`. Create `tests/db/nap-tep-ai-gia-tri.db.test.ts`. **Phục vụ:** E2, E5. **independent:** false (cần Việc 1)

- [ ] Bài đỏ E2: hai sàn, tệp 201 dòng, hai lượt ghi; sàn A dạy «Full» theo hai đường.
- [ ] Bài đỏ E5: lần nạp cũ giữ «ĐN» và «Đông Nam»; chỉ «Đông Nam» được điền.
- [ ] `reread.ts` truyền `sharedWords: false` vào `markValue`. Chạy → xanh. Commit.

## Việc 3: Bàn đo

**Files:** Create `_acceptance/nap-tep-ai-gia-tri/rang/{chay.sh,hai-chieu.mjs}`. **Phục vụ:** mọi eval. **independent:** false

- [ ] Sau khi NT-S vào main: gộp main, đo lại nền và `do/bam-goc.json` ở commit main ấy, trước khi có bảng từ; ghi sha vào tệp. Ngưỡng 141 không nới.
- [ ] E3 trong `tests/nap-tep-ai-gia-tri.test.ts` đọc `do/bam-goc.json`; E6 đếm ca và so bài cũ với danh sách dòng viết tay.
- [ ] `hai-chieu.mjs` chạy từng chiều đỏ với đúng thông điệp của `evals.yaml`.
- [ ] Chạy thử trọn ở mini, `make check` xanh, rồi mới xin lượt chấm.
