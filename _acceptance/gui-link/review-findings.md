# Review findings: gui-link (round 2)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Shape 3: checks a 'per card' promise with a total count and a name pattern**
  Người dùng thấy gì: Bài kiểm trên điện thoại có thể bỏ lọt trường hợp một thẻ căn có hai ô chọn còn thẻ khác không có, hoặc ô chọn mang nhầm mã căn. Hiện chưa thấy người dùng gặp lỗi này, nhưng nếu xảy ra thì bài kiểm vẫn báo xanh.
  Căn cứ: Chỉ là khe hở của bài kiểm, giao diện đang chạy đúng; nếu sau này có lỗi thật thì người dùng tải lại là qua, và siết bài kiểm sau này vẫn rẻ.
  file: `tests/e2e/the-dien-thoai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 3: the refusal line is checked for the unit code only, not for the reason**
  Người dùng thấy gì: Khi máy chủ từ chối căn cuối cùng, bài kiểm chỉ chắc rằng ngăn nêu đúng mã căn, chưa chắc nêu đúng lý do. Nếu lý do sai hoặc thiếu, người gửi vẫn biết căn nào bị từ chối nhưng không biết vì sao.
  Căn cứ: Hậu quả nhẹ: người dùng vẫn thấy căn nào bị từ chối và không mất dữ liệu; sửa bài kiểm sau cũng rẻ.
  file: `tests/inventory-gui-link.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Shape 2: the 422 response is a hand-written literal, not taken from the server code that produces it**
  Người dùng thấy gì: Nếu máy chủ đổi dạng câu trả lời khi từ chối căn, bài kiểm giao diện vẫn xanh trong khi ngăn thực tế có thể không còn bỏ căn bị từ chối đúng cách. Người gửi khi đó có thể thấy ngăn không báo căn nào bị từ chối.
  Căn cứ: Chỉ xảy ra khi có người đổi máy chủ sau này, không ảnh hưởng người dùng hôm nay; người dùng thử lại được, nên ghi lại là đủ.
  file: `tests/inventory-gui-link.test.tsx`
  severity: low
  Đề xuất: known-limits

- **The default message hard-codes the status word «đang bán», so lease units are described as for sale (r1)**
  Người dùng thấy gì: Khi gửi căn cho thuê, tin soạn sẵn vẫn ghi là «đang bán». Người gửi có thể sửa tin trước khi gửi, nhưng nếu quên thì khách đọc sai.
  Căn cứ: Hậu quả nhẹ và chỉ xảy ra với căn cho thuê, người gửi nhìn thấy và sửa được tin trước khi bấm gửi, nên ghi hạn chế đã biết.
  file: `src/modules/sharing/send.ts`
  severity: medium
  Đề xuất: known-limits

- **The "not ready" reason drops the transaction, so lease units get the sale wording (r1)**
  Người dùng thấy gì: Với căn cho thuê chưa sẵn sàng, lý do hiện bằng chữ của căn bán («chưa sẵn sàng bán»). Người dùng vẫn biết căn nào không gửi được, chỉ là chữ chưa khớp.
  Căn cứ: Chỉ sai từ ngữ, không mất dữ liệu, người dùng vẫn hiểu được căn nào bị loại; sửa có thể để sau.
  file: `src/app/(app)/inventory-send-input.ts`
  severity: low
  Đề xuất: known-limits

- **The "Active" part of the send rule is written twice in sharing, against decision 0072 («Không chép lại luật nào») (r1)**
  Người dùng thấy gì: Luật «căn nào gửi được» nằm ở hai chỗ, nên sau này đổi luật mà sót một chỗ thì màn hình và máy chủ có thể không khớp. Hiện người dùng chưa gặp lỗi nào.
  Căn cứ: Chưa gây hại cho người dùng hôm nay; chỉ rủi ro khi luật đổi, và sửa gộp lại có thể làm khi thật sự đổi luật.
  file: `src/modules/sharing/create-share-link.ts`
  severity: low
  Đề xuất: known-limits

- **Undoing an import fails with a 500 once one of its listings has been sent in a link (FK without ON DELETE) (r1)**
  Người dùng thấy gì: Nếu một căn nhập từ tệp đã được gửi cho khách trong một link, thì bấm «Hoàn tác nhập» sẽ báo lỗi chung và không hoàn tác được nữa, người dùng không biết vì sao.
  Căn cứ: Lỗi chặn một thao tác dọn dẹp và không rõ lý do, nhưng không mất hay lộ dữ liệu; cần quyết định xử lý căn đã gửi nên đáng mở việc riêng.
  file: `db/migrations/029_lan_gui.sql`
  severity: medium
  Đề xuất: new-contract

- **The panel's copy-link button fails silently (r1)**
  Người dùng thấy gì: Nút chép link có thể không chép được trên một số trình duyệt mà không báo gì, người dùng tưởng đã chép rồi dán nhầm.
  Căn cứ: Xảy ra ở môi trường hiếm, người dùng thử lại hoặc dùng nút Gửi được; không mất dữ liệu.
  file: `src/modules/sharing/ui/send-panel.tsx`
  severity: low
  Đề xuất: known-limits

- **Every 422 refusal without per-listing detail is shown as a network error (r1 · tệp đã đổi)**
  Người dùng thấy gì: Khi link bị từ chối vì lý do không thử lại được (quá 30 căn, trùng căn), ngăn lại bảo «kiểm tra mạng rồi thử lại», làm người dùng mất công đoán.
  Căn cứ: Giao diện đã khoá nút ở mức 30 căn nên hiếm khi gặp; không mất dữ liệu và người dùng tự xử lý được.
  file: `src/modules/sharing/ui/inventory-send.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3: kiểm Đã gửi bằng «dòng có chữ 3» trong khi lời hứa là cột số căn bằng 3 (r1)**
  Người dùng thấy gì: Màn Đã gửi vẫn có thể hiện sai số căn của lần gửi mà bài kiểm vẫn báo xanh. Người dùng thật chỉ gặp chuyện này nếu cột số căn bị lỗi, và hiện chưa có dấu hiệu lỗi ấy.
  Căn cứ: Không ảnh hưởng người dùng ngay vì sản phẩm chưa thấy sai, chỉ là lưới kiểm bắt lỗi yếu hơn lời hứa; không mất dữ liệu, và siết lại bài kiểm sau này cũng rẻ.
  file: `tests/e2e-db/gui-link.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4: «Bảng hàng theo vai» chỉ kiểm phía Quản trị sàn KHÔNG có ô chọn và dải chọn, không có đối chứng dương (r1)**
  Người dùng thấy gì: Bài kiểm vai có thể xanh dù lưới của Quản trị sàn trống hoặc lỗi. Người dùng chưa gặp lỗi nào từ việc này.
  Căn cứ: Chỉ là bài kiểm thiếu đối chứng, không ảnh hưởng người dùng; thêm đối chứng sau rẻ.
  file: `tests/e2e-db/gui-link.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4: «không gửi ra ngoài» chỉ kiểm danh sách request ra host khác rỗng, mà luồng của sàn mẫu không gửi request ghi nào (r1)**
  Người dùng thấy gì: Bài kiểm «không gọi ra ngoài» chạy trên sàn mẫu nên không chứng minh được đường ghi thật không gửi dữ liệu ra ngoài.
  Căn cứ: Chưa có dấu hiệu rò dữ liệu, chỉ là phép đo chưa đủ mạnh; bổ sung được sau mà không ảnh hưởng người dùng.
  file: `tests/e2e/gui-link.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4: lỗi được đặt tên «sender taken from the request body» không bao giờ đỏ được trong luồng E1, và không có cặp phá (r1)**
  Người dùng thấy gì: Bài kiểm chưa chứng minh được là sẽ đỏ nếu người gửi bị lấy từ yêu cầu thay vì từ người đăng nhập. Hiện sản phẩm chưa có lỗi này.
  Căn cứ: Chỉ là phép kiểm thiếu cặp phá, người dùng không bị ảnh hưởng; thêm sau là đủ.
  file: `tests/e2e-db/gui-link.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4: kiểm «nhật ký không chứa tên» không có đối chứng rằng nhật ký có ghi gì (r1)**
  Người dùng thấy gì: Bài kiểm «nhật ký không chứa tên người nhận» có thể xanh dù nhật ký không được đọc đúng chỗ. Hiện chưa thấy tên lọt vào nhật ký.
  Căn cứ: Chỉ làm bài kiểm yếu đi, không ảnh hưởng người dùng; sửa rẻ và làm sau được.
  file: `src/modules/sharing/create-share-link.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4: tên test «shows the links the door gives» nhưng cửa đọc giả trả về rỗng, test chỉ kiểm được «không có dòng» (r1)**
  Người dùng thấy gì: Bài kiểm trang Đã gửi chưa chứng minh trang hiện đủ các link mà hệ thống trả về. Người dùng chưa gặp lỗi nào từ việc này.
  Căn cứ: Bài kiểm khác ở tầng cơ sở dữ liệu đã đọc dòng thật; thiếu ca dương ở đây không gây hại cho người dùng.
  file: `tests/sent-page.test.tsx`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

⚠ Cụm ngoài vùng phủ: 3/3 lỗi rơi vào file không bộ đo nào phủ (tests/e2e/the-dien-thoai.spec.ts, tests/inventory-gui-link.test.tsx) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
