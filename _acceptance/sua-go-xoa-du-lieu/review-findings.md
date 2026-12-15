# Review findings: sua-go-xoa-du-lieu (round 5)

## Trong hợp đồng

Không có finding nào map được vào AC của hợp đồng ở round này.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E12 `paths` leaves out the two handler files its new cross-company cases now measure (SP-1)**
  Người dùng thấy gì: Sản phẩm chạy đúng. Nhưng nếu sau này có người sửa cách trả lời khi gọi record của sàn khác, kết quả kiểm tra cũ có thể vẫn được coi là còn hiệu lực.
  Căn cứ: Không ảnh hưởng người dùng hiện tại, chỉ làm bằng chứng kiểm tra cũ đi chậm một nhịp; người làm tự thấy khi chạy lại, sửa rẻ nhưng chưa cần ngay.
  file: `_acceptance/sua-go-xoa-du-lieu/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **The header and one message of pha-thu.mjs contradict what the runner now does**
  Người dùng thấy gì: Người dùng không gặp gì. Chỉ là lời chú thích trong công cụ kiểm tra nội bộ nói chưa đúng với cách nó chạy.
  Căn cứ: Không đụng tới dữ liệu hay màn hình của người dùng; chỉ có thể gây hiểu nhầm cho người bảo trì và đọc lại là thấy.
  file: `_acceptance/sua-go-xoa-du-lieu/rang/pha-thu.mjs`
  severity: low
  Đề xuất: wont-fix

- **Một căn đã xoá làm hỏng cả lần bàn giao (và hoàn tác bàn giao) của người giữ căn ấy: listing_remove_guard ném 42501 trong app.member_hand_over**
  Người dùng thấy gì: Nếu Đầu chủ đã xoá một căn tạo nhầm rồi người đó bị khoá, Trưởng nhóm không bàn giao được bất kỳ căn hay khách nào của người ấy, và bấm lại vẫn hỏng. Hoàn tác một lần bàn giao cũng hỏng nếu người nhận vừa xoá một căn vừa nhận.
  Căn cứ: Hậu quả nặng vì chặn hẳn việc chuyển hàng khi một người nghỉ việc và người dùng không tự gỡ được, nhưng chỉ xảy ra khi có căn đã xoá; nên sửa trong một việc riêng thuộc hàng bàn giao.
  file: `db/migrations/044_sua_go_xoa_du_lieu.sql`
  severity: high
  Đề xuất: new-contract

- **Hình dạng 4 (xanh mà không đo gì): chay.sh tuyên «Each case fails on zero tests run» nhưng vitest `-t` không khớp ca nào vẫn thoát 0; E3 đang có một tệp không chạy ca nào**
  Người dùng thấy gì: Sản phẩm không bị ảnh hưởng. Một phần bài kiểm tra có thể báo xanh dù thực tế không chạy ca nào, nên nếu đổi tên ca thì lỗi có thể lọt mà không ai biết.
  Căn cứ: Không mất dữ liệu hay hỏng màn hình hiện nay; rủi ro là bỏ sót lỗi về sau, và sửa không đắt nhưng không chặn ra mắt.
  file: `_acceptance/sua-go-xoa-du-lieu/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): e2e-db «đã gỡ» — Đầu chủ P «không thấy» liên hệ đã gỡ qua được trước khi câu tra số kịp trả lời**
  Người dùng thấy gì: Sản phẩm không có lỗi được chỉ ra. Bài thử trên màn Liên hệ có thể báo xanh sớm, trước khi biết liên hệ đã gỡ có hiện ra cho Đầu chủ hay không.
  Căn cứ: Chỉ làm bài kiểm tra kém chặt, người dùng không mất gì; nếu lỗi thật có thì ca khác trong bộ đo vẫn bắt phần lớn.
  file: `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng thiếu phần tử): pha-thu.mjs thiếu cặp phá cho hai trong ba chiều đỏ mà E1 khai; PAIR_COUNT chỉ so danh sách với chính nó**
  Người dùng thấy gì: Người dùng không gặp gì. Hai kiểu lỗi khi xoá tên và số chưa có bài thử cố ý làm hỏng để chứng tỏ bộ kiểm tra bắt được.
  Căn cứ: Không ảnh hưởng người dùng; các bài kiểm tra chính của việc xoá vẫn có, thiếu chỉ là lớp thử phá bổ sung nên chấp nhận.
  file: `_acceptance/sua-go-xoa-du-lieu/rang/pha-thu.mjs`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (assertion âm tính một mình): bên đọc «chủ nhà còn dùng của liên hệ» chỉ so `ownerListings` với [] mà không có đối chứng**
  Người dùng thấy gì: Sản phẩm chưa thấy lỗi. Bài kiểm tra có thể báo xanh dù màn Liên hệ không bao giờ hiện danh sách căn mà người đó làm chủ.
  Căn cứ: Chỉ làm bằng chứng yếu hơn mong muốn, người dùng không mất dữ liệu; thêm đối chứng rẻ nhưng có thể làm sau.
  file: `tests/db/sua-go-xoa-du-lieu.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): ca «focusCancel … and Enter there sends nothing» không hề nhấn Enter**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Một bài kiểm tra nhỏ có tên hứa kiểm tra phím Enter ở nút Thôi nhưng thực ra không bấm phím nào.
  Căn cứ: Hành vi này đã được bài chạy trên trình duyệt thật kiểm tra bằng phím thật, nên chấp nhận và ghi vết.
  file: `tests/form-dialog.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **Eval `paths` match only migration 044; migration 045 of the same row is outside every eval's paths (r4 · tệp đã đổi)**
  Người dùng thấy gì: Nếu sau này chỉ sửa một phần của cơ sở dữ liệu thì kết quả kiểm cũ có thể được giữ lại là xanh dù chưa kiểm lại. Người dùng cuối không thấy gì ngay, chỉ rủi ro lỗi lọt qua kiểm.
  Căn cứ: Hiện chưa gây sai kết quả nào và chỉ xảy ra nếu có thay đổi sau này; ghi lại để người sửa sau biết là đủ, sửa rất rẻ khi cần.
  file: `_acceptance/sua-go-xoa-du-lieu/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **No eval's `paths` covers migration 045, so a later change to it can keep stale green results without a warning (r4 · tệp đã đổi)**
  Người dùng thấy gì: Một thay đổi về sau ở phần tra liên hệ đã gỡ hoặc khoá căn đã xoá có thể không bị kiểm lại, nên lỗi có thể lọt mà không ai biết. Hôm nay chưa có gì sai.
  Căn cứ: Không ảnh hưởng người dùng ở vòng này và không mất dữ liệu; chỉ là lưới an toàn cho lần sửa sau, nên ghi hạn chế đã biết.
  file: `_acceptance/sua-go-xoa-du-lieu/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (lời hứa là QUAN HỆ «by = người lưu sau cùng», phép đo không tách được khỏi người phụ trách): ca «bản cũ: 409 conflict» (r4 · tệp đã đổi)**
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

- **Hình dạng 4 — erase.test.ts «dấu vết»: phép quét âm vô nghĩa vì client giả không bao giờ giữ tên hay số (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra đơn vị về nhật ký sau khi xoá không thể phát hiện việc ghi tên hay số cũ vào nhật ký.
  Căn cứ: Bài kiểm tra ở lớp khác vẫn quét dấu vết; đây chỉ là một lớp bảo vệ yếu, sửa rẻ.
  file: `src/modules/contacts/erase.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — e2e-db «lịch sử vẫn đúng»: quét số trên trang và câu trả lời không có đối chứng dương cho số (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra trình duyệt về việc không còn số sau khi xoá luôn xanh vì trang vốn không hiện đủ số.
  Căn cứ: Chỉ làm bài kiểm tra kém sắc, không có dữ liệu bị lộ; sửa rẻ.
  file: `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — e2e-db «ai xoá được căn»: các lần từ chối nhận cả 403 lẫn 409, không ghim lý do (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra việc từ chối xoá căn chấp nhận cả hai mã lỗi, nên không phân biệt được người không có quyền với căn bị chặn.
  Căn cứ: Người không có quyền vẫn bị từ chối, chỉ là bài kiểm tra chưa phân biệt rõ lý do; ảnh hưởng nhỏ.
  file: `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — e2e-db «căn đã xoá»: trang Hôm nay («/») chỉ có vế âm, không đối chứng rằng nó từng mang X2 (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra trang Hôm nay không chứng minh trang đó từng hiện căn trước khi xoá, nên phép kiểm tra sau khi xoá có thể vô nghĩa.
  Căn cứ: Chỉ làm yếu bằng chứng kiểm thử, người dùng chưa thấy căn đã xoá lộ ra; sửa rẻ.
  file: `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — e2e mẫu: ListAgent và BuyerAgent «không có mục xoá» có thể xanh mà không mở menu nào (r1 · tệp đã đổi)**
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

⚠ Cụm ngoài vùng phủ: 5/8 lỗi rơi vào file không bộ đo nào phủ (_acceptance/sua-go-xoa-du-lieu/evals.yaml, _acceptance/sua-go-xoa-du-lieu/rang/pha-thu.mjs, _acceptance/sua-go-xoa-du-lieu/rang/chay.sh, tests/form-dialog.test.tsx) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
