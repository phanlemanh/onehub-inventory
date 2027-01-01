# Review findings: nap-tep-cot-la-cho-bam-giu, vòng 5

Commit chấm: `e1104a9b57728af81eabc5a795d023d8fdbc0051`. Tài liệu này để tham khảo, nằm ngoài hook.

## Trong hợp đồng

Không có mục nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Luật của ImportTemplate đổi nhưng ontology/entities/ImportTemplate.yaml và wiki/entities/import-template.md không được cập nhật**
    Người dùng thấy gì: Người dùng không thấy gì khác. Tài liệu mô tả việc sàn nhớ cách ghép cột chưa nói rằng cột chưa ai trả lời sẽ được đọc lại, và mẫu cũ có thể bị thay hay khôi phục.
    Căn cứ: Không mất hay lộ dữ liệu và bổ sung sau rẻ, nhưng nên ghi lại vì người làm sau đọc tài liệu có thể hiểu sai rằng mọi cột bị bỏ là do người bỏ.
    file: `src/modules/company-config/layer-types.ts`
    severity: medium
    Đề xuất: known-limits

- **personal-cell.ts đưa vào src các hàm không nơi nào của sản phẩm gọi, và lời đầu tệp nói sai điều sản phẩm đang làm**
    Người dùng thấy gì: Người dùng không thấy gì khác. Người bảo trì sau này có thể tưởng số máy đã được chặn lúc ghi, trong khi giữ cột thì số vẫn vào.
    Căn cứ: Hành vi sản phẩm đúng như hạn chế đã ghi, sửa sau rẻ, nhưng cần ghi vết để việc che số máy sau này không bị coi là đã làm.
    file: `src/modules/imports/personal-cell.ts`
    severity: medium
    Đề xuất: known-limits

- **paths của E16 và E20 thiếu tệp mà lệnh đo phụ thuộc, nên bằng chứng cũ có thể được mang sang sau khi luật đổi**
    Người dùng thấy gì: Người dùng không thấy gì ngay. Về sau, nếu luật ghép cột đổi, vài phép kiểm có thể không được chạy lại và một lỗi có thể lọt qua.
    Căn cứ: Không ảnh hưởng dữ liệu hôm nay và bổ sung sau rẻ, nhưng nên ghi lại để lần sửa luật sau chạy lại đủ phép kiểm.
    file: `_acceptance/nap-tep-cot-la-cho-bam-giu/evals.yaml`
    severity: medium
    Đề xuất: known-limits

- **Thay đổi đẩy mark.ts và column-mapping.tsx qua trần 800 dòng; matchColumns dài 229 dòng và tự gọi lại chính nó**
    Người dùng thấy gì: Người dùng không thấy gì khác. Phần ghép cột khó đọc và khó sửa hơn cho người làm sau.
    Căn cứ: Chỉ là độ gọn của mã, không đụng tới dữ liệu, và tách lại lúc này tốn công kiểm hơn lợi ích thu được.
    file: `src/modules/imports/mark.ts`
    severity: low
    Đề xuất: wont-fix

- **Lời đầu cell-out.ts tự mâu thuẫn: nêu ba ngoại lệ rồi bảo luật dữ liệu người phải giữ ở «those two»**
    Người dùng thấy gì: Người dùng không thấy gì khác. Người làm việc che dữ liệu sau này có thể bỏ sót danh sách lựa chọn của trường mới, nơi cả sàn đọc được.
    Căn cứ: Chưa gây lộ thêm gì so với hôm nay và sửa sau rẻ, nhưng cần ghi lại để hàng che dữ liệu người không bỏ sót chỗ này.
    file: `src/modules/imports/cell-out.ts`
    severity: low
    Đề xuất: known-limits

- **Bấm «hỏi lại» một cột đã nhớ vào trường riêng thì máy quên trường ấy: «Giữ» tạo trường trùng, hoặc chặn cả hai cột**
    Người dùng thấy gì: Nạp lại tệp cũ, bỏ một cột đang vào trường riêng rồi bấm hỏi lại và Giữ: máy có thể tạo thêm một trường trùng làm dữ liệu nằm hai nơi, hoặc chặn cả hai cột trùng tên không cho nạp.
    Căn cứ: Hậu quả đáng kể vì dữ liệu của sàn có thể bị tách đôi, tốn thêm một chỗ trường và cách nhớ chung của cả sàn đổi theo, dù chỉ xảy ra khi người nạp chủ động hỏi lại nên đáng làm thành một việc riêng sớm.
    file: `src/modules/imports/mark.ts`
    severity: medium
    Đề xuất: new-contract

- **Hình dạng 3 (assert giá trị có mặt trong khi lời hứa là QUAN HỆ): ô ghi vào tin chỉ so theo tập đã sắp xếp, không theo căn**
    Người dùng thấy gì: Chưa thấy lỗi nào cho người dùng. Nhưng nếu sau này máy ghi nhầm ô của căn này sang căn khác thì các phép kiểm này không phát hiện.
    Căn cứ: Rủi ro là dữ liệu ghi nhầm căn mà không ai hay, chưa có dấu hiệu đang xảy ra, nên ghi thành hạn chế của phép đo và siết ở lần sửa sau.
    file: `tests/db/nap-tep-cot-la.db.test.ts`
    severity: medium
    Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc, không round-trip): ma trận 1.100 tổ hợp nạp lại dùng `learned` chép tay thay cho writer thật**
    Người dùng thấy gì: Chưa thấy lỗi nào cho người dùng. Phép kiểm diện rộng về nạp lại tệp chỉ thử trên bản mô phỏng của phần ghi nhớ, nên chỉ vài trường hợp được kiểm từ đầu tới cuối.
    Căn cứ: Vẫn có một số ca đo trọn vòng ghi rồi đọc thật, không mất dữ liệu, nên ghi nhận độ phủ hẹp hơn lời nói là đủ.
    file: `tests/nap-tep-cot-la.test.ts`
    severity: medium
    Đề xuất: known-limits

- **Hình dạng 4 (assertion âm một mình): «cột đã bỏ không để lại ô nào trong import_runs» không có đối chứng dương**
    Người dùng thấy gì: Chưa thấy lỗi nào cho người dùng. Phép kiểm rằng cột đã bỏ không để lại chữ trong lịch sử nạp có thể vẫn đạt ngay cả khi nó không nhìn đúng chỗ.
    Căn cứ: Liên quan dữ liệu người nhưng chưa có dấu hiệu lộ, thêm phép đối chứng sau rẻ, người ký nên biết mức chắc chắn này.
    file: `tests/db/nap-tep-cot-la.db.test.ts`
    severity: medium
    Đề xuất: known-limits

- **Hình dạng 4 (assertion âm một mình): «no cell of the 2 dropped past the cap is on the record» thay một assert dương cũ mà không có đối chứng**
    Người dùng thấy gì: Chưa thấy lỗi nào cho người dùng. Phép kiểm rằng cột vượt giới hạn không để lại chữ trong lịch sử nạp chưa chứng minh được là nó sẽ bắt được nếu có.
    Căn cứ: Chỉ là độ tin của một phép kiểm, không mất hay lộ dữ liệu theo những gì đã thấy, và bổ sung sau rẻ.
    file: `tests/db/nhap-tep-ghep-cot.db.test.ts`
    severity: low
    Đề xuất: known-limits

- **Hình dạng 4 (assertion âm một mình): `toBeHidden` ở khổ điện thoại xanh vì chữ không có trong trang**
    Người dùng thấy gì: Chưa thấy lỗi nào cho người dùng. Lời nói rằng điện thoại không hiện nội dung tệp chưa thật sự được kiểm.
    Căn cứ: Không đụng tới dữ liệu và sửa phép kiểm sau rẻ, chỉ cần người ký không coi điều này là đã được đo.
    file: `tests/e2e-db/nap-tep-cot-la.spec.ts`
    severity: low
    Đề xuất: known-limits

- **Gần hình dạng 5 (tổng viết trước không khớp số được assert): E9 hứa 128 lần bấm «đúng số trên thẻ đã duyệt», bài đo ghim 126**
    Người dùng thấy gì: Người dùng không bị ảnh hưởng, thực tế còn ít hơn hai lần bấm. Mô tả phép kiểm ghi 128 lần trong khi số đo được là 126.
    Căn cứ: Không phải lỗi sản phẩm, nhưng người ký cần biết con số đúng là 126 khi đối chiếu với thẻ đã duyệt.
    file: `_acceptance/nap-tep-cot-la-cho-bam-giu/evals.yaml`
    severity: low
    Đề xuất: known-limits

## Chi tiết từng mục (đọc kèm, cùng thứ tự)

1. `src/modules/company-config/layer-types.ts:74`, nguồn: conventions. `TemplateTarget` có dạng lưu mới `{ skip: true, auto: true }`. `import-learn.ts` ngừng dùng mẫu cũ cùng chữ ký khi câu trả lời khác (`setTemplateAside`) và dùng lại khi hoàn tác (`putTemplateBack`). `ontology/entities/ImportTemplate.yaml` và `wiki/entities/import-template.md` chưa nói hai điều này; luật mới chỉ nằm ở learn-on-success của ImportRun, trong khi thực thể sở hữu thuộc company-config. Đã nêu ở vòng 3, vẫn còn.

2. `src/modules/imports/personal-cell.ts:1`, nguồn: conventions. Trong `src` chỉ `held-columns.ts` dùng tệp này, và chỉ dùng `personalIn`. `isPersonalWhy`, `PUT_IN_LISTING`, `keptText`, `withoutPersonal`, `cleanDraft`, `learnsPersonal`, `learnsPersonalCode` chỉ được bài thử gọi; đây là mã của NT-C4, ngoài phạm vi. Lời đầu tệp nói lúc xem trước, lúc ghi và từ sàn học đều hỏi một luật, và số máy không bao giờ vào tin; ở HEAD cả hai đều sai (`cellOut` trả nguyên ô, `rememberable` trong `store.ts` vẫn dùng `redactCell`).

3. `_acceptance/nap-tep-cot-la-cho-bam-giu/evals.yaml:153`, nguồn: conventions. E16 chỉ khai `targets.ts` và `mark.ts`, thiếu `held-columns.ts`, `guess.ts`, `table.ts`, `standard-columns.ts`. E20 (dòng 198) chạy cùng lệnh với E1, E7, E11 nhưng thiếu `tests/nap-tep-cot-la-so-main.test.ts`, `tests/nap-tep-cot-la-kieu-main.test.ts`, `tests/cot-mau-87.ts` và `tests/fixtures/nhap-excel/**`.

4. `src/modules/imports/mark.ts:587`, nguồn: conventions. So với `f1d5212d5`, `mark.ts` tăng từ 680 lên 889 dòng, `ui/column-mapping.tsx` từ 684 lên 804. `matchColumns` (587-815) gánh thêm việc đọc mẫu, xử lý cột cùng tên và hai lần gọi lại chính nó. Đã nêu ở vòng 3.

5. `src/modules/imports/cell-out.ts:5`, nguồn: conventions. Lời đầu tệp liệt kê ba thứ không đi qua cửa `cellOut` rồi bảo luật dữ liệu người phải giữ ở «those two», không nói hai thứ nào. Lựa chọn của trường mới là chữ của ô mà cả sàn đọc được. `wiki/entities/import-run.md` cũng không nhắc ngoại lệ này.

6. `src/modules/imports/mark.ts:437`, nguồn: bugs. Nhánh `c.why === "returned"` trong `guessUnknown` chỉ tìm trường cũ theo tên, không đọc đích `{custom: code}` mà mẫu đã nhớ. Đường đi: nạp lại tệp đã nhớ, bấm «Bỏ cột», bấm «hỏi lại» (`column-mapping.tsx:677`), bấm «Giữ». Người tìm lỗi đã chạy `markTable` trên HEAD: (a) sàn đã đổi tên trường thì máy đề nghị trường mới trùng; (b) hai cột cùng tên thì cột sau được đề nghị vào trường của cột trước, cả hai thành `same-target`. Hướng sửa: lấy đúng mã trường mẫu đã nhớ trước khi so theo tên.

7. `tests/db/nap-tep-cot-la.db.test.ts:244`, nguồn: measurement. Bài so `sort()` của ô đã ghi với `sort()` của ô mong đợi; `customOf` không lấy mã căn hay số dòng. Cùng kiểu ở nhiều bài khác. `tests/db/nhap-tep-ghep-cot.db.test.ts` có cách đo theo từng căn nhưng không nằm trong lệnh nào của `rang/chay.sh`. `evidence/vong-3.md` ghi một lần đo riêng, ngoài bộ chấm, không thấy ô sai chỗ.

8. `tests/nap-tep-cot-la.test.ts:825`, nguồn: measurement. Hàm `learned` là bản viết tay của đoạn dựng `TemplateTarget[]` trong `store.ts`, thiếu nhánh `isKeepable`, nhánh bỏ mẫu khi mã trường rỗng, nhãn và cách viết được học. E8 dẫn 1.100 tổ hợp này làm bằng chứng cho AC-6.

9. `tests/db/nap-tep-cot-la.db.test.ts:431`, nguồn: measurement. Hai assert phủ định trên `run.columns` và `run.kept` không kèm ca giữ cột để cho thấy chữ ấy khi đó có xuất hiện. Cùng dạng ở `tests/e2e-db/nap-tep-cot-la.spec.ts:292`.

10. `tests/db/nhap-tep-ghep-cot.db.test.ts:283`, nguồn: measurement. Assert dương cũ về `import_runs.kept` được thay bằng `not.toMatch` mà không có ca nào cho thấy cùng câu truy vấn bắt được chữ ấy.

11. `tests/e2e-db/nap-tep-cot-la.spec.ts:514`, nguồn: measurement. Ở bước `xong` màn không vẽ giá trị ô, nên `long[0]` không có trong DOM và `toBeHidden` luôn xanh.

12. `_acceptance/nap-tep-cot-la-cho-bam-giu/evals.yaml:90`, nguồn: measurement. `expected` của E9 ghi 128 lần bấm; `tests/nap-tep-cot-la-tep-mau.test.ts:75` ghim 126. Người tìm lỗi đã chạy lại bài này, 4/4 xanh.

⚠ Cụm ngoài vùng phủ: 3/12 lỗi rơi vào file không bộ đo nào phủ (_acceptance/nap-tep-cot-la-cho-bam-giu/evals.yaml, tests/db/nhap-tep-ghep-cot.db.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
