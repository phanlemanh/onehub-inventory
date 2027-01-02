---
schema_version: 1
feature: "Chữ gốc của tệp không nằm mãi trong lần nạp: hoàn tác thì mất, xoá dữ liệu một người thì mất, còn lại giữ 30 ngày"
slug: nap-tep-xoa-chu-goc
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [db, cli]
screens: []
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-31
design_doc: _acceptance/nap-tep-xoa-chu-goc/design.md
---

# Acceptance Contract: nap-tep-xoa-chu-goc

## Context

Ô nào trong tệp không vào được căn thì máy chép nguyên chữ của ô ấy vào bản ghi của lần nạp. Chữ ấy có thể mang tên hay số máy của chủ nhà. Đọc mã ngày
31/12/2026: hoàn tác lần nạp không xoá nó, yêu cầu xoá dữ liệu của một người không chạm tới nó, và không có hạn giữ. Không màn nào cho xem lại chữ ấy.

Chủ kho duyệt đáng làm, phạm vi và kế hoạch ngày 31/12/2026, 20:58, theo khuyến nghị của thẻ: giữ 30 ngày; một người yêu cầu xoá thì mọi chữ gốc của sàn ấy mất.

**Chữ gốc** ở dưới là: `raw` và `value` của từng ô trong `kept`; `spellingOf`, `partKeys` và các lựa chọn của trường mới (`target.newField.options`) trong
`columns`; và trọn `contexts`. **Lần nạp dở** là lần chưa
ghi lượt cuối và chưa hoàn tác.

## Acceptance Criteria

- **AC-1** — Given một lần nạp có ô không vào căn, When người nạp hoàn tác, Then chữ gốc của lần ấy mất; số ô, dòng, tên cột và lý do y nguyên.
- **AC-2** — Given lần nạp B đã hoàn tác và đã mất chữ, When hoàn tác lần nạp A, Then A gỡ đủ căn và căn chờ như hôm nay.
- **AC-3** — Given một lần hoàn tác hay một lần xoá dữ liệu người hỏng giữa chừng, When giao dịch quay lui, Then không mất chữ nào.
- **AC-4** — Given một sàn có nhiều lần nạp của nhiều người, When Trưởng nhóm xoá dữ liệu cá nhân của một liên hệ, Then chữ gốc của mọi lần nạp của sàn ấy mất, cùng giao dịch; lần
  nạp của sàn khác không đổi một byte.
- **AC-5** — Given tệp có tên và số một người ở ô không vào căn, When người ấy được xoá, Then không bảng nào của sàn còn tên hay số ấy.
- **AC-6** — Given lần nạp mở đã 31 ngày và một lần đã 29 ngày, When ai đó của sàn ấy mở lần nạp mới, Then lần 31 ngày mất chữ gốc, lần 29 ngày còn, sàn khác không đổi. Lần cũ mà
  `make tin-rao-doc-lai` chưa đọc thì giữ chữ tới khi đọc xong. Lần đang có người giữ thì để lần sau, không ai phải chờ.
- **AC-7** — Given sàn thôi nạp tệp, When chạy `make don-chu-goc`, Then lệnh đếm từng sàn và không đổi gì; chỉ khi có `XOA=1` và tên đúng một sàn thì chữ quá hạn của sàn ấy mất. Chạy lại
  không đổi gì thêm. Số xoá được khác số đã đếm thì lệnh báo đỏ và trả mã khác 0. Lệnh không in chữ nào của tệp và không in giá trị khoá.
- **AC-8** — Given cơ sở dữ liệu có lần nạp từ trước, When áp migration 093, Then lần đã hoàn tác và lần quá 30 ngày mất chữ; lần trong hạn và lần chưa đọc lại còn.
- **AC-9** — Given lần nạp đã xong và đã mất chữ, When màn gửi lại lượt cuối, Then câu trả lời y như trước, gồm danh sách dòng chưa thêm được.
- **AC-10** — Given một phiên ở sàn A, When phiên ấy đòi bỏ chữ gốc quá hạn, Then chỉ chữ quá hạn của A mất, không dòng nào của B đổi, kể cả khi người ấy cũng làm ở B. Chỉ người hoàn tác được mọi lần nạp của sàn mới bỏ được: Đầu chủ bị từ chối cả với lần nạp của mình, Đầu khách và Quản trị sàn không bỏ được lần nào. Lần còn trong hạn, hay chưa đọc lại, thì Trưởng nhóm cũng bị từ chối. Vai API không gọi được hàm nào của 093.
- **AC-11** — Given một lần nạp dở, When chữ gốc của sàn bị bỏ, Then lượt ghi sau bị từ chối và màn mời mở lại tệp; các dòng đã ghi còn nguyên và lần ấy vẫn hoàn tác được. Không dòng nào vào mà mất dự án.

## Coverage

Không quét bằng skill: không gian kê thẳng được, bốn trục.

| Trục | Giá trị | AC |
|---|---|---|
| Lúc mất chữ | hoàn tác · xoá người · quá hạn khi mở lần mới · lệnh dọn · áp migration | AC-1 · AC-4, AC-5 · AC-6 · AC-7 · AC-8 |
| Trạng thái lần nạp | xong · dở · đã hoàn tác · cũ chưa đọc lại | AC-1, AC-9 · AC-11 · AC-1, AC-8 · AC-6, AC-8 |
| Ai | người nạp · người khác cùng sàn · Trưởng nhóm · sàn khác · người làm hai sàn | AC-1 · AC-6 · AC-4 · AC-4, AC-6, AC-10 · AC-10 |
| Trục trặc | quay lui · lần đang có người giữ · gửi lại lượt cuối | AC-3 · AC-6 · AC-9 |

## Vai × Màn

Hàng nền, không dựng hay đổi màn nào (`screens: []`): luật nằm trong cơ sở dữ liệu, thêm một lệnh vận hành. Màn Nạp tệp giữ nguyên, chỉ hiện câu mời mở lại tệp đã có sẵn khi lần nạp dở mất chữ gốc.

## Out of scope

- OOS-1: chữ đã vào căn, trường riêng, lịch sử căn hay từ điển của sàn, và phần bản ghi lần nạp nhớ nó đã dạy từ điển những gì (`learned`), vì hoàn tác cần nó. Phần nhớ ấy gồm cả tên phân khu của khu vực công ty học từ tệp, nên ai gõ tên người vào cột phân khu thì tên ấy còn, kể cả sau khi xoá người. Hàng NT-C4 lo số máy trong ô lúc nạp.
- OOS-2: tên tệp, tên trang, tên cột, mã căn và tên dự án trong bản ghi lần nạp: máy còn cần để hoàn tác cho đúng.
- OOS-3: màn xem lại chữ gốc; câu trên màn nói hạn 30 ngày. Bảy câu hôm nay chỉ nói «giữ chữ gốc».
- OOS-4: lịch tự chạy hằng ngày. Sàn còn nạp thì tự dọn ở lần nạp kế tiếp, sàn thôi nạp thì dùng lệnh.
- OOS-5: bản sao lưu hằng ngày của Supabase giữ 7 ngày, nên chữ vừa xoá còn trong đó tới 7 ngày.
- OOS-6: tệp ở máy của sàn. Nạp lại tệp ấy sau khi xoá người thì tên và số lại vào.

## Notes

- Known limits — chọn ở Cổng Bằng chứng 2027-01-02:
  - Ngoài-1: nếu lệnh dọn chữ quá hạn bị sửa về sau, phép thử trên cơ sở dữ liệu thật có thể không được chạy lại.
  - Ngoài-2: đổi hạn giữ chữ hoặc hạn giữ ảnh về sau thì câu in ra của lệnh dọn có thể nói sai số ngày.
  - Ngoài-3: phép chạy lại bài cũ chưa gồm hết các bài có xoá dữ liệu người; 25 bài bị sót đã chạy riêng một lượt.
  - Ngoài-4: một bài cũ bị tắt bớt ca thì phép chạy lại vẫn báo đạt.
  - Ngoài-5: lời «người chưa đăng nhập đúng sàn không xoá được chữ» chưa được chứng minh chắc.
  - Ngoài-6: lớp chặn mở một lần nạp đã mang dấu bỏ chữ từ đầu chưa được thử ngược.

- **AC-10 đổi lời sau Cổng Phạm vi, chủ kho đồng ý ngày 01/01/2027** (`d-20270101T100741Z-16`), cùng hàm quyền cao `app.import_text_expires`, trường `text_dropped_at` và số đếm ở ba bài cũ. So với lời cũ, không ai được thêm quyền.
- Hạng T3: `db/migrations/**`. Mô hình dữ liệu thêm một luật, `original-text-forgotten`, và một trường, `textDroppedAt`: lúc chữ của lần nạp được bỏ. Không thêm bảng, không thêm thao tác.
- **Lệnh `make don-chu-goc` đi theo quyền hoàn tác ở mức cả sàn** (`undoImport`), hôm nay chỉ Trưởng nhóm có. Sau này sàn đổi ai được hoàn tác cả sàn thì người ấy cũng dọn được chữ gốc quá hạn.
- **Khác thẻ một điểm, và chặt hơn thẻ (AC-11).** Thẻ nói chỉ bỏ chữ. Lúc viết mã thấy: bỏ chữ của một lần nạp dở rồi để lượt sau ghi tiếp thì dòng mất dự án mà không ai được báo, và chữ
  mới lại vào. Nên lần dở bị dừng bằng câu từ chối đã có từ migration 036.
- **Vai nội bộ không đọc chữ.** Vai `quy_hang_identity` không bị tường ngăn giữa các sàn chặn, nên nó chỉ ghi được dấu `text_dropped_at` và không đọc cột nào có chữ. Chữ được cắt ngay trên dòng đang ghi. Vai API chỉ ghi được dấu ấy cho lần đã quá hạn, qua một người hoàn tác được cả sàn; ngoài ra cơ sở dữ liệu từ chối, và không ai gỡ được dấu.
- **Chỗ nào được giữ thì kê tên, chỗ không kê thì mất.** Hai lớp canh: thêm một khoá vào kiểu dữ liệu của lần nạp mà chưa nói nó có chứa chữ hay không thì `make check` đỏ; nạp một tệp đủ loại cột rồi bỏ chữ, còn chữ ở chỗ chưa kê thì bài Postgres đỏ.
- **Chữ còn ở trường riêng của sàn.** Cột có giá trị lặp lại, thí dụ «Người dẫn», thành trường riêng, và mỗi giá trị thành một lựa chọn của trường ấy (OOS-1). Lần nạp bỏ chữ rồi thì tên vẫn còn ở đó.
- Giá chốt và ngày chốt trong tệp cũng mất theo: hôm nay chúng chỉ nằm ở bản ghi này và không màn nào cho xem.
- Lần nạp đang được **mở** đúng lúc một người bị xoá thì có thể còn chữ: lần ấy chưa có trong cơ sở dữ liệu để mà bỏ. Nó mất theo hạn 30 ngày, hay ở lần xoá người kế tiếp.
- **Lệnh xoá người chạy trước khi có 093 không được tính lại.** Lần nạp còn trong 30 ngày vẫn giữ chữ của người ấy tới hạn, hay tới lần xoá người kế tiếp. AC-8 giữ lần trong hạn, nên không tự xoá. Đếm chiều 31/12/2026 thì bản thật chưa có lần nạp tệp nào.
- Vai API sửa được ngày mở và dấu đã đọc lại (`file_values_read_at`) của lần nạp từ trước (quyền cả bảng của 015), nên một lỗi trong mã ứng dụng có thể làm lần ấy không bao giờ quá hạn. Không lối nào của sản phẩm làm việc này; hoàn tác và xoá người vẫn bỏ được chữ.
- `make don-chu-goc` xoá dữ liệu: mặc định chỉ đếm; không phiên nào của máy chạy lối xoá trên bản thử hay bản thật, chủ kho là người gõ.
- **Lần nạp cũ chưa đọc lại có thể giữ chữ mãi.** Người nạp nó đã bị khoá hay mất quyền nạp thì `make tin-rao-doc-lai` không đọc được, nên hạn 30 ngày không tới. Chỉ có ở lần nạp từ trước
  cuối tháng 11; lệnh đếm in ra số lần ấy của từng sàn. Hoàn tác lần nạp hay xoá một người thì chữ vẫn mất. Không tự xoá, vì xoá rồi thì giá trị chưa đọc mất hẳn. Gỡ bằng một trong hai cách: Quản trị sàn mở khoá người ấy rồi chạy lại `make tin-rao-doc-lai`, hoặc Trưởng nhóm hoàn tác lần nạp ấy. Đếm chiều 31/12/2026 thì bản thật chưa có lần nạp tệp nào.
- **Lần nạp dở mất chữ vẫn giữ chỗ các căn của dòng chưa ghi, tới khi có người hoàn tác nó.** Nạp lại chính tệp ấy thì căn tự khớp như thường (đo ngày 01/01/2027). Theo mã, tệp khác ghi cùng căn nhà bằng một mã khác thì căn ấy chờ: bấm nút khớp căn, hay hoàn tác lần dở, là khớp. Có từ trước 093, ở mọi lần dở; với lần đã mất chữ thì suy từ mã, chưa dựng. Khác ở chỗ lần mất chữ không ghi tiếp được nữa.
- 093 không dựa vào 090, 091, 092 và không chạm ràng buộc nào của nhật ký quản trị.
