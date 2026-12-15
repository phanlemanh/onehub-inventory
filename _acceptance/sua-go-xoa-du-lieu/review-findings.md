# Review findings: sua-go-xoa-du-lieu (round 4)

## Trong hợp đồng

- **E12 «sàn khác» does not run the cross-company HTTP calls and direct updates that evals.yaml declares (SP-1)** — `tests/db/sua-go-xoa-du-lieu.db.test.ts:400` · medium · AC: AC-4
  E12 in _acceptance/sua-go-xoa-du-lieu/evals.yaml, with AC-4 and AC-9, says a person of company B calling …/erase with L's id and DELETE with X2's id gets 404, and that `update erased_at` / `update removed_at` on A's rows changes 0 rows. The two «sàn khác» cases that `chay.sh E12` selects (lines 400-408 and 1104-1109) only call the SQL functions app.erase_contact and app.remove_listing and expect `not-found`. Neither goes through the real handlers (`contactsAs("TL", w.B).erase`, `removerAs("TL", w.B)`), and neither issues a direct UPDATE from a session of B against a row of A. db/tests/cach-ly.sql cases 43 and 44 have the same gap: B only calls the functions, and the direct updates there run inside company A. The 404 mapping is measured only with a stand-in database in erase.test.ts and remove.test.ts. E12 can therefore be green while part of its company-isolation claim was never run. This is a gap in the measure; I found no isolation defect in the code.
- **E5 «dấu vết» declares a check of admin_events that no test in its command performs** — `tests/db/sua-go-xoa-du-lieu.db.test.ts:1273` · medium · AC: AC-5
  AC-5 and the E5 entry in evals.yaml say the company's `admin_events` gains no row carrying the erased name or number. The string `admin_events` appears in none of the three files `chay.sh E5` runs: src/modules/contacts/erase.test.ts, tests/db/sua-go-xoa-du-lieu.db.test.ts and tests/e2e-db/sua-go-xoa-du-lieu.spec.ts. The «dấu vết» database case scans only the text columns of `contacts`, through textOf. A later change that copies the old name or number into the admin log would leave E5 green. This is a personal-data promise without a measure. The current erase path does not appear to write to that table.
- **Hình dạng 4 (assertion âm tính một mình, không ghim thông điệp): «khoá sau khi xoá: sửa thẳng bị từ chối» xanh cả khi bỏ nhánh khoá liên hệ đã xoá** — `tests/db/sua-go-xoa-du-lieu.db.test.ts:290` · medium · AC: AC-3
  Dòng 281-294: với L và M đã xoá, ca nhận một trong hai kết quả: `if (typeof r === "string") expect(r).toBe("42501"); else expect(r.rowCount).toBe(0)`, cộng digest không đổi. Eval E3 và contract AC-3 hứa câu sửa thẳng «bị trigger từ chối (42501)», chiều đỏ là «bỏ nhánh khoá trong contact_change_guard cho 'erased contact edited again'». Liên hệ đã xoá luôn có removed_at (ràng buộc contacts_erased_is_removed, migration 044), còn luật contacts_update_by_permission (migration 028, dòng 255-256) có `using (removed_at is null ...)`. Vì vậy câu update dưới vai API luôn đổi 0 dòng, không bao giờ tới trigger. Bỏ nhánh `if old.erased_at is not null` của contact_change_guard thì ca vẫn xanh; nhánh ấy không được ca này đo. Ca cũng không có đối chứng dương (cùng câu update tên trên liên hệ N chưa xoá đổi được 1 dòng), và chỉ thử full_name, trong khi E3 ghi «full_name hay phones». rang/pha-thu.mjs không có cặp phá nào cho nhánh này. Ca cach-ly 43 (lien-he-da-xoa) cũng chỉ kiểm row_count = 0.
- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): «sàn khác» của E12 chỉ gọi hàm SQL, thiếu lớp API 404 và lớp sửa thẳng dấu xoá** — `tests/db/sua-go-xoa-du-lieu.db.test.ts:400` · medium · AC: AC-9
  E12 trong evals.yaml tuyên cho tests/db «sàn khác»: người sàn B gọi …/erase với mã L và DELETE với mã X2 của sàn A «nhận 404», và «update erased_at, removed_at trên dòng của A đổi 0 dòng». Tức là 2 đối tượng × 2 lớp (API, câu dưới vai API). Hai ca thật (dòng 400-409 và 1104-1109) chỉ gọi `erase("TL", w.B, L, ...)` và `removeListing("TL", w.B, X)`, là hai helper chạy thẳng `select * from app.erase_contact / app.remove_listing`, rồi assert `code: "not-found"`. Không ca nào dựng contactsAs("TL", w.B).erase hay removerAs("TL", w.B) với mã của A để đo 404. Không ca nào chạy `update contacts set erased_at` hay `update listings set removed_at` từ phiên sàn B lên dòng của A. Hai ca khác mà bộ lọc -t "sàn khác" của chay.sh E12 bắt được (tra số liên hệ đã gỡ, căn đã gửi) đo việc khác. Cả bốn ô đã tuyên không có assert riêng và không có bảng viết trước, nên E12 xanh không chứng minh được điều nó ghi. Phần hàm SQL thì đã đo.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Eval `paths` match only migration 044; migration 045 of the same row is outside every eval's paths**
  Người dùng thấy gì: Nếu sau này chỉ sửa một phần của cơ sở dữ liệu thì kết quả kiểm cũ có thể được giữ lại là xanh dù chưa kiểm lại. Người dùng cuối không thấy gì ngay, chỉ rủi ro lỗi lọt qua kiểm.
  Căn cứ: Hiện chưa gây sai kết quả nào và chỉ xảy ra nếu có thay đổi sau này; ghi lại để người sửa sau biết là đủ, sửa rất rẻ khi cần.
  file: `_acceptance/sua-go-xoa-du-lieu/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **No eval's `paths` covers migration 045, so a later change to it can keep stale green results without a warning**
  Người dùng thấy gì: Một thay đổi về sau ở phần tra liên hệ đã gỡ hoặc khoá căn đã xoá có thể không bị kiểm lại, nên lỗi có thể lọt mà không ai biết. Hôm nay chưa có gì sai.
  Căn cứ: Không ảnh hưởng người dùng ở vòng này và không mất dữ liệu; chỉ là lưới an toàn cho lần sửa sau, nên ghi hạn chế đã biết.
  file: `_acceptance/sua-go-xoa-du-lieu/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (lời hứa là QUAN HỆ «by = người lưu sau cùng», phép đo không tách được khỏi người phụ trách): ca «bản cũ: 409 conflict»**
  Người dùng thấy gì: Khi hai người sửa cùng lúc, hộp báo xung đột có thể nêu tên người phụ trách thay vì người vừa lưu mà kiểm tra vẫn không phát hiện. Người dùng chỉ thấy sai tên trong thông báo.
  Căn cứ: Hậu quả nhẹ: chỉ sai tên trong một thông báo, không mất hay lộ dữ liệu, và người dùng vẫn biết có người vừa sửa nên tải lại được.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt» trong khi lời hứa là QUAN HỆ): ca «bản cũ: 409 conflict nêu người lưu sau cùng» chỉ kiểm `body.by.length > 0` (r3 · tệp đã đổi)**
  Người dùng thấy gì: Khi hai người cùng sửa một liên hệ, hộp báo xung đột có thể nêu sai tên người vừa lưu mà bài kiểm tra vẫn không bắt được. Người dùng chỉ thấy tên không đúng trong thông báo, dữ liệu không mất.
  Căn cứ: Hậu quả nhẹ vì chỉ lệch tên trong một thông báo, không mất hay lộ dữ liệu, và người dùng tải lại là thấy đúng; việc siết phép đo có thể làm sau với chi phí thấp.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay theo đúng khuôn bên đọc): lời hứa «gộp không đóng liên kết của căn đã xoá» chỉ đo trên DB giả đã trả sẵn kết quả đã lọc (r2)**
  Người dùng thấy gì: Khi gộp hai liên hệ, việc giữ nguyên liên kết chủ nhà của căn đã xoá chưa được kiểm bằng dữ liệu thật. Nếu sau này có người làm hỏng phần này, bài kiểm tra vẫn báo xanh.
  Căn cứ: Hành vi hiện tại không sai với người dùng và không mất dữ liệu, chỉ là lưới kiểm thiếu; bổ sung bài kiểm sau này rẻ và không gấp.
  file: `src/modules/contacts/contacts-http.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): app.listing_kept_by_me với X2 dưới năm vai chỉ là `.not.toBe(true)` (r2 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm xem một căn đã xoá có còn bị tính là căn mình giữ hay không đang quá lỏng, nên có thể bỏ sót lỗi. Người dùng không thấy gì khác đi hôm nay.
  Căn cứ: Chỉ là một bài kiểm phụ yếu, không ảnh hưởng người dùng và không làm lộ hay mất dữ liệu; các bên đọc chính đã có kiểm riêng, nên để nguyên.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 5 (tuyên quét lớp nhưng có ô trùng điểm): bảng «8 trạng thái» có hai hàng cùng một trạng thái (r2 · tệp đã đổi)**
  Người dùng thấy gì: Bảng kiểm các trạng thái căn khi xoá ghi 8 trạng thái nhưng thực chất chỉ đo 7, vì «Đã cho thuê» và «Đã bán» hiện là cùng một trạng thái trong hệ thống. Người dùng không bị ảnh hưởng.
  Căn cứ: Hệ thống chưa có loại cho thuê riêng nên chưa có gì để đo khác đi; chỉ cần ghi rõ giới hạn, và sẽ tự hết khi loại này được thêm.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **DELETE /api/v1/listings/[id] checks the body and id before the permission door, unlike the other handlers (r1)**
  Người dùng thấy gì: Một người chưa đăng nhập hoặc không có quyền xoá căn có thể nhận thông báo lỗi khác với dự kiến, và lần thử bị từ chối đó không được ghi vào nhật ký sử dụng.
  Căn cứ: Người không có quyền vẫn bị chặn, không mất hay lộ dữ liệu; chỉ thông báo lỗi và nhật ký thiếu, sửa rẻ và có thể làm sau.
  file: `src/modules/listings/remove.ts`
  severity: low
  Đề xuất: known-limits

- **Erase conflict: the dialog keeps resending the stale version, so it conflicts every time until the page is reloaded (r1)**
  Người dùng thấy gì: Nếu một người khác vừa sửa liên hệ, Trưởng nhóm bấm xoá tên và số sẽ luôn báo xung đột cho đến khi tải lại trang.
  Căn cứ: Không mất hay lộ dữ liệu và người dùng tự gỡ được bằng cách tải lại trang; chỉ gây phiền toái ở tình huống hiếm.
  file: `src/modules/contacts/ui/contacts-door.ts`
  severity: medium
  Đề xuất: known-limits

- **Remove listing on conflict: neither the version nor the record is refreshed, so 'xem lại rồi xoá lại' always conflicts again (r1)**
  Người dùng thấy gì: Khi có người khác vừa sửa căn, người xoá căn làm theo lời nhắc xem lại rồi xoá lại vẫn bị báo xung đột cho đến khi tải lại trang.
  Căn cứ: Không mất hay lộ dữ liệu, tải lại trang là xong; chỉ là trải nghiệm kém ở tình huống hiếm.
  file: `src/modules/listings/ui/record-parts/more.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 — căn Đã bán và căn đã gửi được chèn tay vào bảng thay vì dựng qua lệnh thật (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra dựng căn đã bán và căn đã gửi link bằng cách ghi thẳng vào dữ liệu, nên nếu lệnh thật ghi khác đi thì bài vẫn báo xanh.
  Căn cứ: Đây là độ tin cậy của bài kiểm tra chứ không phải lỗi người dùng thấy ngay; rủi ro chỉ xuất hiện nếu hai lệnh đó đổi cách ghi sau này.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 5 (và 2) — remove.test.ts «căn nào xoá được» không có bảng trạng thái, chỉ ánh xạ hai lý do giả (r1)**
  Người dùng thấy gì: Bài kiểm tra đơn vị chỉ thử hai lý do chặn xoá căn, chưa thử hết các trạng thái căn.
  Căn cứ: Việc chặn xoá thật nằm ở lớp dữ liệu có bài riêng; thiếu ở đây chỉ làm bài kiểm tra mỏng hơn, không ảnh hưởng người dùng.
  file: `src/modules/listings/remove.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — assert không thể đỏ: listing_units của X2 «≤ 1 dòng» (r1 · tệp đã đổi)**
  Người dùng thấy gì: Một phép kiểm tra về bảng đơn vị của căn đã xoá luôn xanh nên không phát hiện được nếu nó còn lộ ra.
  Căn cứ: Chỉ là một phép kiểm tra yếu, các bên đọc chính được kiểm ở chỗ khác; sửa rẻ và không gây hại ngay cho người dùng.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — «hỏng giữa chừng» chỉ assert âm, không ghim lỗi đến từ trigger cài (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra việc xoá hỏng giữa chừng có thể xanh dù chưa thật sự thử đúng tình huống hỏng giữa chừng.
  Căn cứ: Đây là độ chặt của bài kiểm tra, chưa có bằng chứng dữ liệu người dùng bị ảnh hưởng.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — reveal sau khi xoá: `status not 200` và quét số trên văn bản thô, không ghim, không đối chứng (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra việc hiện số sau khi xoá chấp nhận mọi mã lỗi và quét số hơi lỏng, nên có thể bỏ sót một câu trả lời lộ số.
  Căn cứ: Chỉ là bài kiểm tra chưa chặt, chưa thấy số thật bị lộ; sửa rẻ.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — tests/db «dấu vết»: quét sau khi xoá không có đối chứng trong ca, và email đặt cho L không nằm trong danh sách quét (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra dấu vết sau khi xoá không quét email cũ nên nếu email còn sót thì không bị phát hiện.
  Căn cứ: Là chỗ hở của bài kiểm tra, chưa chứng minh có dữ liệu sót; nên bổ sung nhưng không chặn việc ra mắt.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — erase.test.ts «dấu vết»: phép quét âm vô nghĩa vì client giả không bao giờ giữ tên hay số (r1)**
  Người dùng thấy gì: Bài kiểm tra đơn vị về nhật ký sau khi xoá không thể phát hiện việc ghi tên hay số cũ vào nhật ký.
  Căn cứ: Bài kiểm tra ở lớp khác vẫn quét dấu vết; đây chỉ là một lớp bảo vệ yếu, sửa rẻ.
  file: `src/modules/contacts/erase.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — e2e-db «lịch sử vẫn đúng»: quét số trên trang và câu trả lời không có đối chứng dương cho số (r1)**
  Người dùng thấy gì: Bài kiểm tra trình duyệt về việc không còn số sau khi xoá luôn xanh vì trang vốn không hiện đủ số.
  Căn cứ: Chỉ làm bài kiểm tra kém sắc, không có dữ liệu bị lộ; sửa rẻ.
  file: `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — e2e-db «ai xoá được căn»: các lần từ chối nhận cả 403 lẫn 409, không ghim lý do (r1)**
  Người dùng thấy gì: Bài kiểm tra việc từ chối xoá căn chấp nhận cả hai mã lỗi, nên không phân biệt được người không có quyền với căn bị chặn.
  Căn cứ: Người không có quyền vẫn bị từ chối, chỉ là bài kiểm tra chưa phân biệt rõ lý do; ảnh hưởng nhỏ.
  file: `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — e2e-db «căn đã xoá»: trang Hôm nay («/») chỉ có vế âm, không đối chứng rằng nó từng mang X2 (r1)**
  Người dùng thấy gì: Bài kiểm tra trang Hôm nay không chứng minh trang đó từng hiện căn trước khi xoá, nên phép kiểm tra sau khi xoá có thể vô nghĩa.
  Căn cứ: Chỉ làm yếu bằng chứng kiểm thử, người dùng chưa thấy căn đã xoá lộ ra; sửa rẻ.
  file: `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — e2e mẫu: ListAgent và BuyerAgent «không có mục xoá» có thể xanh mà không mở menu nào (r1)**
  Người dùng thấy gì: Bài kiểm tra việc ẩn mục xoá với Đầu chủ và Đầu khách có thể xanh mà thực tế chưa mở menu nào để xem.
  Căn cứ: Là điểm yếu của bài kiểm tra, quyền thật được chặn ở lớp API và dữ liệu; sửa rẻ.
  file: `tests/e2e/sua-go-xoa-du-lieu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 — đo nguồn khai chữ thay vì đầu ra: grep contacts-words.ts và page.tsx để kết luận mục được vẽ (r1)**
  Người dùng thấy gì: Bài kiểm tra kiểm chuỗi trong mã nguồn thay vì xem trang thật, nên có thể đỏ oan khi đổi cách viết hoặc xanh oan khi trang không dùng chuỗi đó.
  Căn cứ: Không ảnh hưởng người dùng và các bài trình duyệt khác đã kiểm mục hiển thị; chi phí sửa lớn hơn lợi ích.
  file: `src/modules/contacts/ui/erase-item.test.tsx`
  severity: low
  Đề xuất: wont-fix

⚠ Cụm ngoài vùng phủ: 2/7 lỗi rơi vào file không bộ đo nào phủ (_acceptance/sua-go-xoa-du-lieu/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
