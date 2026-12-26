# Lần bấm mở ra câu hỏi không tự trả lời nó — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Lần bấm hay phím mở ra câu hỏi giá, hay hộp «Đổi sang Đã bán», không bao giờ là lần trả lời nó.

**Architecture:** Hộp «Đã bán» dùng `focusCancel` đã có của `FormDialog`. Hai bảng giá cho câu hỏi một khối nút riêng ở mép trái, tiêu điểm ở «Thôi», và rút «Lưu» khỏi màn khi đang hỏi. Không hẹn giờ, không mã chặn phím lặp.

**Tech Stack:** React 19, Base UI, Tailwind 4, Vitest, Playwright.

**Spec:** `_acceptance/cham-hai-lan-khong-doi-gia/{contract,design}.md`, phép đo ở `evals.yaml`.

## Global Constraints

- **Chưa viết mã.** Hợp đồng: «Mã chỉ viết khi NQ-B, `go-chu-khong-chon-nham` và NQ-C đã vào `main`». Kế hoạch này đọc mã của bản ghép NQ-C + NQ-B `821350039`; số dòng phải đọc lại ở `main`.
- Không sửa `form-dialog.tsx`, `bottom-sheet.tsx`, chế độ gọi (`call-mode.tsx`), hay sáu bài đã ký của E4. Bài nào đòi đổi mong đợi thì dừng và nêu ra.
- `tests/ap-0312/nut-gui.test.tsx` tìm hai nút của bảng gọi bằng chuỗi `C.busy : C.confirmPrice` và `C.busy : C.save}` trong `call-result.tsx`, mỗi nút có `disabled={busy}` ngay trước. Hai nút ấy ở lại tệp ấy.
- Không nhãn mới: chữ lấy từ `CALL_COPY` và `COPY` đang có. Không từ nhãn trong chú thích ở `src/`.
- Mọi lệnh đo tự đặt môi trường, soát tệp bài có thật, chạy đúng trong vỏ sạch.

## Va chạm với NQ-C, và cách xếp thoả cả hai

NQ-C thêm `SAVE_PLACE = "min-w-36"` (144 px) cho nút lưu của bảng gọi, và bài `tests/e2e/nut-luu-dung-cho.spec.ts`: «Thôi» không được đứng ở chỗ nào vừa bấm lưu.
Ở 360, «Lưu» khi ấy đứng từ x 200 tới 344. Bản vẽ của hàng này đặt hai nút câu hỏi cạnh nhau từ 16 tới 213: lấn 13 px, trái AC-4. Ở 414 không lấn, nhưng lưu hỏng sau khi xác nhận thì
«Thôi» (189–246) hiện dưới chỗ vừa bấm xác nhận (77–213), trái bài của NQ-C.

Lối làm: **ở bảng gọi, hai nút câu hỏi xếp dọc ở mép trái**, nút xác nhận ở hàng trên, «Thôi» ở hàng dưới (`flex-col-reverse`, nên thứ tự trong DOM vẫn là «Thôi» rồi nút lưu, đúng điều bài
của NQ-C đọc). Bảng «Đổi giá» không có va chạm ấy (NQ-C không đụng, «Lưu» rộng 47 px) nên giữ cạnh nhau như bản vẽ. Các con số trên là tính từ mã và ảnh; Task 1 đo lại.

## Review Focus

- Lưu hỏng ngay sau khi xác nhận: chân bảng về «Thôi · Lưu»; «Thôi» không được đứng ở chỗ vừa bấm xác nhận. → Task 3.
- Giữ phím Enter ở bảng gọi đi hết chuỗi «Lưu» → «Thôi» → «Bỏ thay đổi?»: phải dừng ở lối ở lại, giá đã gõ còn. → Task 3.
- Bấm xác nhận hai lần liền tay: đúng một lần ghi. → Task 3, Task 4.
- Hộp «Ngừng hẳn» cùng thành phần cũng nhận tiêu điểm ở «Thôi»: vẫn đòi lý do như hôm nay. → Task 2.
- Người dùng phím ở hộp «Đã bán»: Shift+Tab về được ô giá chốt, Enter ở đó ghi một lần. → Task 2.

---

### Task 1: Đo lại trên `main` có đủ ba hàng

**Files:** Create `tests/e2e/cham-hai-lan-khong-doi-gia.spec.ts` (bắt đầu từ bản nháp trong ghi chú phiên) · Modify `contract.md` chỉ ở dòng «Đo trên», `evidence/`

- [ ] Chạy lại bảng đo của hợp đồng ở 360, 414, 1024, 1440 trên mã chưa sửa. Expected: các ca của hàng ghi giá hay đổi trạng thái như bảng; ca nào khác mà đổi nghĩa một tiêu chí thì DỪNG, trình lại.
- [ ] Đọc hộp của «Lưu», «Thôi», nút xác nhận ở bảng gọi, bốn khổ, lúc thường và lúc hỏi. Expected ở 360: «Lưu» bắt đầu ở 200.
- [ ] Commit: `test(listings): the press that opens a question answers it today`

### Task 2: Hộp «Đổi sang Đã bán» mở ra với tiêu điểm ở «Thôi» (AC-7)

**Files:** Modify `src/modules/listings/ui/listing-cell-edit.tsx` (`StatusNeedsDialog`, thuộc tính của `FormDialog`) · Test `tests/e2e/cham-hai-lan-khong-doi-gia.spec.ts`, nhóm `sold · `

**Interfaces:** Consumes `FormDialog` prop `focusCancel?: boolean`. Produces: không gì mới.

- [ ] Viết các ca đỏ của nhóm `sold · ` (bảng dưới). Run, Expected: đỏ «Enter liền tay đã đổi trạng thái» và «giữ phím Enter đã đổi trạng thái» ở cả bốn khổ.
- [ ] Thêm `focusCancel` vào `FormDialog` của `StatusNeedsDialog`. Run lại, Expected: xanh cả nhóm.
- [ ] Chạy `tests/e2e/sua-tren-o.spec.ts` và `listing-cell-edit.test.tsx`. Expected: xanh, không sửa bài.
- [ ] Commit: `fix(listings): the box that closes a sale opens on the way out`

### Task 3: Câu hỏi giá của bảng «Kết quả cuộc gọi» (AC-2, AC-3, AC-4, AC-5)

**Files:** Modify `src/modules/listings/ui/record-parts/call-result.tsx` (biến `foot`) · Test cùng spec, nhóm `call · `

**Interfaces:** Consumes `save(confirmed?: boolean)`, `close()`, `problem.kind === "ask"`. Produces `ASK_PLACE` chỉ dùng trong tệp: `"flex flex-1 flex-col-reverse items-start gap-2 [&>button]:min-h-11"`.

- [ ] Viết các ca đỏ của nhóm `call · `. Run, Expected: đỏ «bấm hai lần đã ghi giá: Kết quả cuộc gọi».
- [ ] Khi `problem?.kind === "ask"`, `foot` là một khối `ASK_PLACE` gồm «Thôi» (`autoFocus`, `onClick={close}`) rồi nút xác nhận (`disabled={busy}`, `onClick={() => void save(true)}`); ngoài ra `foot` như NQ-C để lại. Hai nhánh là hai cây phần tử khác nhau, nên không nút nào được dùng lại làm nút kia.
- [ ] Run lại nhóm `call · `, `tests/e2e/nut-luu-dung-cho.spec.ts`, `tests/ap-0312/nut-gui.test.tsx`, `tests/ngan-goi-hoi-truoc-khi-bo.test.tsx`, `tests/hom-nay-ngan.test.tsx`. Expected: xanh, không sửa bài.
- [ ] Commit: `fix(listings): the question about a far price stands clear of the button just pressed`

### Task 4: Câu hỏi giá của bảng «Đổi giá» (AC-1, AC-3, AC-4, AC-5)

**Files:** Modify `src/modules/listings/ui/record-parts/quick-edit.tsx` (khối `quick-edit-ask`) · Test cùng spec, nhóm `sheet · `

- [ ] Viết các ca đỏ của nhóm `sheet · `. Run, Expected: đỏ «bấm hai lần đã ghi giá: Đổi giá» ở 360 và 414.
- [ ] Hàng nút của khối hỏi đổi từ `justify-end` sang `justify-start`; `autoFocus` ở «Thôi» đã có thì giữ.
- [ ] Run lại nhóm ấy, `tests/sua-nhanh-tren-dien-thoai.test.tsx`, `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts`, `tests/mot-khoi-mot-kieu/price.test.tsx`. Expected: xanh, không sửa bài.
- [ ] Commit: `fix(listings): the price sheet asks away from the button just pressed`

### Task 5: Danh sách chỗ hỏi lại giá, và những lần lưu không bị hỏi (AC-6)

**Files:** Create `tests/cham-hai-lan-khong-doi-gia.test.tsx`

- [ ] Đọc mã: mọi tệp trong `src/` gọi `priceAsksAgain`, trừ nơi định nghĩa, phải bằng đúng bảng khai trong bài. Hôm nay: `quick-edit.tsx`, `call-result.tsx` (đo ở hàng này); `listing-cell-edit.tsx`, `call-mode.tsx` (đo ở 1024, 1440, không dính); `paste-rules.ts` (dán, có Xem trước); hai tệp `proto` (không phải màn người dùng mở). Danh sách rỗng thì đỏ.
- [ ] Giá lệch đúng 20% và ba kết quả khác «Hạ giá»: một lần bấm, một lần ghi, ở cả hai bảng.
- [ ] Commit: `test(listings): every place that asks about a price again is measured or says why not`

### Task 6: Lệnh đo, phép phá, ảnh

**Files:** Create `_acceptance/cham-hai-lan-khong-doi-gia/rang/{chay.sh,pha-thu.mjs}`, `evidence/sau-*.png`

- [ ] `chay.sh E1…E4 | anh`: vỏ sạch, dừng khi thiếu tệp bài, đòi đúng số ca. Không nối lệnh bằng `&&` trong hàm.
- [ ] `pha-thu.mjs`: bảng phép phá dưới; so thông điệp lỗi, không so cả màn hình; bản chép không bẻ phải xanh trước.
- [ ] Ảnh sáng và tối ở 360, 1440 của ba chỗ. Chạy thử `thu-vo-sach.sh`, rồi `make check`.
- [ ] Commit: `test(acceptance): the commands and breaks of the press that answers its own question`

## Danh sách ca đỏ

| Nhóm  | Ca                                                                                          | Khổ                                   | Câu ghim                                 |
| ----- | ------------------------------------------------------------------------------------------- | ------------------------------------- | ---------------------------------------- |
| sold  | Enter, Enter sau 80 và 200 ms: 0 lần ghi, trạng thái cũ, tiêu điểm về ô hay khối vừa mở     | cả bốn                                | Enter liền tay đã đổi trạng thái         |
| sold  | giữ Enter, 30 lần lặp                                                                       | cả bốn                                | giữ phím Enter đã đổi trạng thái         |
| sold  | hộp vừa mở: tiêu điểm ở «Thôi», giá chốt và ngày bán điền sẵn                               | cả bốn                                | tiêu điểm không ở «Thôi»                 |
| sold  | Enter lần ba: danh sách mở lại, 0 lần ghi                                                   | cả bốn                                | Enter lần ba đã chọn một nấc             |
| sold  | đối chứng: bấm «Đổi trạng thái», và Shift+Tab về ô giá rồi Enter: đúng 1 lần ghi            | cả bốn                                | bộ đếm không thấy lần ghi thật           |
| call  | bấm «Lưu» hai lần, cách 100, 200, 400 ms: 0 lần ghi, câu hỏi mở, giá đã gõ còn              | Hôm nay: cả bốn · hồ sơ căn: 360, 414 | bấm hai lần đã ghi giá: Kết quả cuộc gọi |
| call  | Enter hai lần và giữ Enter từ «Lưu»: 0 lần ghi, giá đã gõ còn                               | như trên                              | giữ phím Enter đã ghi giá                |
| call  | hai nút câu hỏi rời bề ngang «Lưu», kể cả câu hai dòng và khung cao 500                     | như trên                              | nằm dưới ngón tay                        |
| call  | xác nhận rồi lưu hỏng: «Thôi» không ở chỗ vừa bấm xác nhận                                  | như trên                              | «Thôi» ở dưới chỗ vừa xác nhận           |
| call  | «Thôi»: 0 lần ghi, hỏi «Bỏ thay đổi?»; xác nhận một lần và hai lần liền tay: đúng 1 lần ghi | như trên                              | bộ đếm không thấy lần ghi thật           |
| sheet | như bốn dòng đầu của call, thêm Enter hai lần ở ô giá                                       | 360, 414                              | bấm hai lần đã ghi giá: Đổi giá          |
| sheet | khung 500 về đủ cao giữa hai lần chạm: 0 lần ghi, giá đã gõ còn sau khi chọn ở lại          | 360, 414                              | chạm rơi ra ngoài đã mất giá             |
| sheet | «Thôi» về ô giá với giá đã gõ; xác nhận: đúng 1 lần ghi                                     | 360, 414                              | bộ đếm không thấy lần ghi thật           |

## Phép phá, mỗi phép đỏ đúng câu của nó

| Bẻ                                          | Câu phải đỏ                                                         |
| ------------------------------------------- | ------------------------------------------------------------------- |
| bỏ `focusCancel`                            | Enter liền tay đã đổi trạng thái · giữ phím Enter đã đổi trạng thái |
| khối hỏi của bảng gọi về mép phải           | nằm dưới ngón tay                                                   |
| khối hỏi của bảng gọi xếp ngang thay vì dọc | nằm dưới ngón tay (360) · «Thôi» ở dưới chỗ vừa xác nhận (414)      |
| khối hỏi của «Đổi giá» về `justify-end`     | nằm dưới ngón tay                                                   |
| bỏ `autoFocus` ở «Thôi», từng bảng          | tiêu điểm không ở «Thôi»                                            |
| `autoFocus` ở nút xác nhận, từng bảng       | giữ phím Enter đã ghi giá                                           |
| trả từng bảng về mã trước hàng              | bấm hai lần đã ghi giá, nêu tên bảng                                |
| thêm một tệp gọi `priceAsksAgain`           | bài đỏ, nêu tên tệp                                                 |
