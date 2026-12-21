# Review findings: nap-tep-chon-tep-ro

## Trong hợp đồng

- **Product concept «sàn» (Company) is hard-coded in the new copy file instead of coming from label()** — `src/modules/imports/ui/file-words.ts:77` · low · AC: AC-9
  `errorsWhy` writes "không phải lỗi của sàn hay quyền của bạn". «Sàn» is the `pref` of the concept `Company` in ontology/labels.yaml (line 18). AGENTS.md says: "User-facing words come from ontology/labels.yaml, by concept. Never hard-code a label in src/". The copy file this one sits beside (src/modules/imports/ui/copy.ts) writes the same concept as `word("Company")` everywhere (lines 178, 268, 269, 325, 351). The header comment of file-words.ts also claims that none of its words is a labels.yaml concept except the one taken from label(), which is untrue. Fix: use `label("Company").toLocaleLowerCase("vi")`, as the same string already does for `Listing`.
- **Going back to step 1 shows the empty drop zone even though a file is already read** — `src/modules/imports/ui/file-pick.tsx:38` · medium · AC: AC-2
  FilePick keeps the chosen file's name and size only in its own state (`const [chosen, setChosen] = useState(null)`) and shows the file row only when `chosen !== null && (busy || read)`. The wizard draws FilePick only inside `{step === 1 ? (...)}` (import-wizard.tsx ~397-408), so moving to step 2 unmounts it and that state is lost. When the person presses «Quay lại» (or the step tab) to return to step 1, FilePick mounts again with `chosen === null`. It shows the empty «Kéo tệp vào đây / Chọn tệp» zone with data-state="chua-chon", while the wizard still holds `table` and `marked` for the file and draws the «Đọc từ tệp» block for it right below. The step loses the file name and «Đổi tệp» (CF1) and says no file is chosen when one is. No test covers going back. Fix: keep the file's name and size in the wizard (for example next to `book.fileName`) and pass them in, rather than keeping them in FilePick's local state.
- **Choosing a header row with no rows under it brings back the empty drop zone while the file's sheet block stays on screen** — `src/modules/imports/ui/import-wizard.tsx:407` · low · AC: AC-2
  FilePick gets `read={table !== null}`. When the person picks a header row that has no rows under it, `applyShape` calls `setTable(null)` and shows `noRowsUnderHeader`, but it keeps `book` and `shape`. `busy` is false and `read` is false, so FilePick drops the file row and goes back to the «Kéo tệp vào đây / Chọn tệp» zone (data-state="chua-chon"). Meanwhile the ReadFromFile block for the same file, with its sheet buttons and preview, stays on screen below it. The person sees a step that says no file is chosen above the preview of the file they chose. Picking another header brings the row back, so the row flickers with the header choice. The unit test 'a header with no row under it' (tests/nhap-tep-hinh-dang-man.test.tsx) walks through this path but never checks the file chooser. Fix: base `read` on whether a file was read (`book !== null`), not on `table !== null`.
- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): E5 hứa «mọi bài màn của Nạp tệp» nhưng lệnh chạy là một danh sách viết tay ba bài cũ** — `_acceptance/nap-tep-chon-tep-ro/rang/chay.sh:15` · medium · AC: AC-10
  evals.yaml E5 hứa: «mọi bài màn của Nạp tệp đã có (tests/nhap-*-man.test.tsx, tests/nap-tep-*-man.test.tsx trừ bài mới của hàng này) xanh». Nhưng `chay.sh E5` chỉ gọi đích danh tests/nhap-tep-hinh-dang-man, nhap-excel-man, nhap-tep-qua-nhieu-dong-man, và còn chạy cả tests/nap-tep-chon-tep-ro-man.test.tsx, tức bài mới mà lời hứa nói phải loại ra. Trong cây có tám bài cũ khớp hai mẫu tên. Năm bài bị bỏ sót là nap-tep-ai-man, nhap-tep-ghep-cot-man, nhap-tep-gia-tri-man, nhap-tep-gia-tri-nhom-man, nhap-tep-tach-o-man. Cả năm đều dựng bước 1 qua `getByLabelText(C.drop)`, và gia-tri-man cùng tach-o-man có dùng `listitem`. `paths` của E5 còn khai tests/nhap-tep-ghep-cot*.test.tsx, nhưng lệnh không chạy bài nào trong số đó. Lệnh không dựng danh sách bằng glob, cũng không có phép đếm số bài chạy bằng số bài khớp mẫu, nên một bài màn đỏ vì bước 1 đổi cách vẽ vẫn để E5 báo exit 0.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **stepOneNotes copies the column-keeping rule of tableOfShape into a UI file**
  Người dùng thấy gì: Tên cột ở ghi chú bước 1 hiện khớp với bước Ghép cột. Nhưng nếu sau này luật giữ cột đổi ở một nơi mà không đổi ở nơi kia, ghi chú có thể gọi sai tên cột.
  Căn cứ: Hôm nay người dùng không thấy lỗi nào, chỉ là nguy cơ lệch về sau, và sửa lúc đó vẫn rẻ.
  file: `src/modules/imports/ui/read-from-file.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt» trong khi lời hứa là QUAN HỆ): tên ở ghi chú bước 1 chỉ được dò như chuỗi con trong toàn bộ chữ của bước Ghép cột**
  Người dùng thấy gì: Bài kiểm có thể báo xanh dù tên cột ở ghi chú bước 1 khác tên cột ở bước Ghép cột, nên người dùng có thể gặp hai tên khác nhau cho một cột mà không ai biết.
  Căn cứ: Hành vi hiện nay đúng, chỉ là phép kiểm lỏng; người dùng không mất dữ liệu và sửa bài kiểm không đắt.
  file: `tests/nap-tep-chon-tep-ro-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (thiếu ma trận toàn phần viết trước): ca (1)–(7) của E1 lấy danh sách từ chính mã, không từ bảy chữ lỗi viết sẵn**
  Người dùng thấy gì: Nếu sau này ai đó lỡ bỏ một chữ lỗi bảng tính khỏi danh sách, bài kiểm vẫn xanh và người dùng có thể thấy ô lỗi đó không được giải thích.
  Căn cứ: Hôm nay cả bảy chữ lỗi đều đúng, rủi ro chỉ xuất hiện khi có thay đổi sau này và sửa bài kiểm rất rẻ.
  file: `tests/nap-tep-chon-tep-ro.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert giá trị cố định trong khi lời hứa là QUAN HỆ): E1 (12), (13), (14b) chép chuỗi «Cột 3» hoặc tự viết lại công thức, không đối chiếu với nhãn bước Ghép cột dựng**
  Người dùng thấy gì: Bài kiểm chưa tự đối chiếu tên «Cột N» ở ghi chú với bước Ghép cột, nên một lệch số thứ tự cột sau này có thể lọt qua.
  Căn cứ: Với tệp thử hiện tại tên đúng; chỉ là phép kiểm yếu hơn lời hứa và sửa rẻ.
  file: `tests/nap-tep-chon-tep-ro.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (đầu vào viết tay đúng khuôn bên đọc): chiều đỏ của E3 «column x drift» chỉ chạy trên dãy toạ độ gõ tay, không đo từ bản xem nhanh cũ**
  Người dùng thấy gì: Chưa có bằng chứng rằng phép đo độ thẳng cột sẽ báo đỏ trên bản xem nhanh kiểu cũ, nên khả năng bắt lỗi cột lệch chưa được chứng minh hết.
  Căn cứ: Không ảnh hưởng gì tới người dùng hiện tại, bản cũ đã bị thay hẳn, và dựng lại bản cũ chỉ để chứng minh thì tốn hơn nhiều so với lợi ích.
  file: `tests/e2e/nap-tep-chon-tep-ro.spec.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
