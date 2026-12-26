# Thiết kế: nap-tep-khoa-khi-dang-ghi

## Nguyên nhân
`src/modules/imports/ui/import-wizard.tsx`, main `26e7b28ff`:
- `busy` chỉ khoá nút «Áp» và «Tiếp». Thanh bước gọi `go()`, và `go()` chỉ xét `busy` khi rời bước một.
- `ApplyBatches` giữ lần nạp đã mở (`progress`) trong chính nó. Rời bước bốn là nó bị gỡ khỏi màn, `progress` mất theo. Vòng ghi thì vẫn chạy và gọi `onDone` hay `onBanner` lên màn đang mang tệp khác.
- `UndoImport` cũng vậy: `onDone` xoá tệp đang nằm trên màn, dù đó là tệp nào.

## Đã đo (jsdom, màn thật, máy chủ giả; màn trùng từng byte với main)
Bốn ca của Soát, `soat-nqb-8b03/soat-wizard.test.tsx.txt`: hai ca đối chứng xanh, bốn ca A, B, C, D đỏ đúng câu. Năm phép dò thêm:

| Dò | Thấy |
|---|---|
| Lượt ghi hỏng, sang bước ba rồi về | mất câu báo dở và «Thử lại»; nút lại là «Áp 450 dòng…» |
| Bấm «Áp» lần nữa sau đó | mở lần nạp thứ hai (1 → 2), gửi lại từ dòng đầu (1 → 4 lượt). Máy chủ giả luôn nhận. Máy chủ thật so số đếm trước khi mở, nên có thể từ chối; **chưa đo** |
| «Bỏ dòng» lúc đang ghi | xem trước đọc lại, nút thành «Áp 1 dòng», trong khi đang ghi 2 dòng; xong vẫn báo «Đã thêm 2 dòng» |
| Gỡ cả màn khi đang ghi lượt 1/3 | cả ba lượt vẫn gửi, không ai được báo |
| Tiêu điểm sau khi bấm «Áp» | rơi về thân trang, vì nút bị tắt hẳn |
| Bấm đúp ở chân màn | **chưa đo.** Đọc mã: `FrameFooter` xếp phải (`justify-end`), «Tiếp», «Áp» và «Hoàn tác» đều là nút cuối. K đang đo vị trí ở trình duyệt; đo ra không trùng thì ghi đúng như vậy và AC-8 còn phần phím |

## Cách sửa
Một trạng thái ở `ImportWizard`: `held: null | "writing" | "stopped" | "undoing"`. `ApplyBatches` và `UndoImport` báo lên, màn không tự đoán.
- `go()` trả về ngay khi `held` khác null: một chỗ chặn cho cả chuột lẫn bàn phím. Các bước khác trên thanh vẽ ở trạng thái tắt sẵn có của `StepperItem` (`disabled`); bước đang đứng không tắt.
  Phải chặn cả trong `go()`, vì `StepperTrigger` xử phím Enter bằng tay.
- `choose()` cũng trả về ngay, nên «Bỏ dòng» không đọc lại xem trước giữa lúc ghi; «Bỏ dòng» và ô chọn Đầu chủ tắt theo `held`, «Quay lại» không vẽ, câu nói vì sao đứng vào chỗ của nó. «Thử lại» ở băng thông báo không hiện khi `held` khác null.
- Lỗi bất ngờ trước khi có mã lần nạp thì nhả khoá; sau khi có mã thì lưu chỗ đã ghi và vào ghi dở. Nhả trong mọi trường hợp là trở lại đúng lỗi của AC-2.
- Bắt đầu ghi thì xoá băng báo và ẩn câu ghi dở của lần trước.
- Ở «Xong», bước hai tới bốn tắt; `go()` chỉ nhận bước một.
- Nút «Áp» theo đúng kiểu nút hoàn tác đang có: `focusableWhenDisabled`, chữ trong vùng `aria-live`.
- Câu cạnh nút có `role="status"`; nút chính không nhảy chỗ.
- `ApplyBatches` dùng chung với hộp dán: khoá, câu mới và luật bấm đúp là thứ `ImportWizard` truyền vào, vắng thì chạy như hôm nay.

- Bấm đúp (AC-8): «Áp», «Hoàn tác» và «Thử lại» dùng cả hai khoá chung của ZL-4. `second-press.ts` chặn cú thứ hai trong 600 ms; `own-press.ts` chặn cú rơi vào nút vừa hiện dưới tay, kể cả khi máy chủ
  trả lời sau vài giây. Cú bị chặn phải gọi `preventDefault`, không chỉ chặn lan.

Cùng hướng với `paste-add-dialog.tsx:232-235`, nơi hộp dán không đóng được khi đang ghi.

Không chọn: cho đi rồi bỏ câu trả lời về muộn. Khi ấy tệp A vẫn đang được ghi mà màn không nói, đúng lỗi của ca C.

## Chỗ sửa
- `src/modules/imports/ui/import-wizard.tsx`, `src/modules/imports/ui/copy.ts`.
- Bài mới: `tests/nap-tep-khoa-khi-dang-ghi.test.tsx`, một nhóm ca trong `tests/e2e-db/` (tên lúc viết mã).
- Không migration, không ontology, không quyền.

## Chữ
Đã soát theo ux-copy, trên văn bản, chưa xem trên ảnh: mỗi câu nói việc đang chạy rồi việc người dùng làm được. «Đang ghi…» cùng dáng với «Đang hoàn tác…» và «Đang lưu…» đang có. Dùng «gỡ» cho hoàn tác vì ba câu báo lỗi hoàn tác hiện nay đều nói «Chưa gỡ … nào». Chủ kho đọc và chốt ở Hỏi-3.
