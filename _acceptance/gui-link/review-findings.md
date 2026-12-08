## Trong hợp đồng

- **Removing the last unit from the open send panel swaps the panel for the 'new listing' draft and loses the refusal line** — `src/modules/sharing/ui/inventory-send.tsx:205` · medium · AC: AC-3
  The pick sets `draft: open && pick.picked > 0 ? view : null`. When the last ticked unit leaves the pick, `pickDraft` becomes null. Two ways this happens: the person presses X on the last unit, or the server refuses every unit and `create()` calls `onRemove` for each refused id. The address still holds `?them=1&gui=1` (the address effect only closes it on the first open, `!wasOpen.current`). In inventory-grid.tsx (around line 222), `record` then falls back to `listingDraft`. That fallback is set whenever `draftFilled && fullRecord && words`, and `DRAFT_SAVE_FILLED = true` in record-parts/draft-save.tsx, so a role that may add listings sees the 'Thêm căn' new-listing draft form in place of the send panel. The `refusedLine` saying why the server refused the units is never shown. The comment two lines above claims the opposite: 'A panel already open stays when its last unit is taken out, so the line saying why is still read'. For a role with no listing draft, the panel disappears while the address keeps `them=1&gui=1`.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The default message hard-codes the status word «đang bán», so lease units are described as for sale**
  Người dùng thấy gì: Khi gửi căn cho thuê, tin soạn sẵn vẫn ghi là «đang bán». Người gửi có thể sửa tin trước khi gửi, nhưng nếu quên thì khách đọc sai.
  Căn cứ: Hậu quả nhẹ và chỉ xảy ra với căn cho thuê, người gửi nhìn thấy và sửa được tin trước khi bấm gửi, nên ghi hạn chế đã biết.
  file: `src/modules/sharing/send.ts`
  severity: medium
  Đề xuất: known-limits

- **The "not ready" reason drops the transaction, so lease units get the sale wording**
  Người dùng thấy gì: Với căn cho thuê chưa sẵn sàng, lý do hiện bằng chữ của căn bán («chưa sẵn sàng bán»). Người dùng vẫn biết căn nào không gửi được, chỉ là chữ chưa khớp.
  Căn cứ: Chỉ sai từ ngữ, không mất dữ liệu, người dùng vẫn hiểu được căn nào bị loại; sửa có thể để sau.
  file: `src/app/(app)/inventory-send-input.ts`
  severity: low
  Đề xuất: known-limits

- **The "Active" part of the send rule is written twice in sharing, against decision 0072 («Không chép lại luật nào»)**
  Người dùng thấy gì: Luật «căn nào gửi được» nằm ở hai chỗ, nên sau này đổi luật mà sót một chỗ thì màn hình và máy chủ có thể không khớp. Hiện người dùng chưa gặp lỗi nào.
  Căn cứ: Chưa gây hại cho người dùng hôm nay; chỉ rủi ro khi luật đổi, và sửa gộp lại có thể làm khi thật sự đổi luật.
  file: `src/modules/sharing/create-share-link.ts`
  severity: low
  Đề xuất: known-limits

- **Undoing an import fails with a 500 once one of its listings has been sent in a link (FK without ON DELETE)**
  Người dùng thấy gì: Nếu một căn nhập từ tệp đã được gửi cho khách trong một link, thì bấm «Hoàn tác nhập» sẽ báo lỗi chung và không hoàn tác được nữa, người dùng không biết vì sao.
  Căn cứ: Lỗi chặn một thao tác dọn dẹp và không rõ lý do, nhưng không mất hay lộ dữ liệu; cần quyết định xử lý căn đã gửi nên đáng mở việc riêng.
  file: `db/migrations/029_lan_gui.sql`
  severity: medium
  Đề xuất: new-contract

- **The panel's copy-link button fails silently**
  Người dùng thấy gì: Nút chép link có thể không chép được trên một số trình duyệt mà không báo gì, người dùng tưởng đã chép rồi dán nhầm.
  Căn cứ: Xảy ra ở môi trường hiếm, người dùng thử lại hoặc dùng nút Gửi được; không mất dữ liệu.
  file: `src/modules/sharing/ui/send-panel.tsx`
  severity: low
  Đề xuất: known-limits

- **Every 422 refusal without per-listing detail is shown as a network error**
  Người dùng thấy gì: Khi link bị từ chối vì lý do không thử lại được (quá 30 căn, trùng căn), ngăn lại bảo «kiểm tra mạng rồi thử lại», làm người dùng mất công đoán.
  Căn cứ: Giao diện đã khoá nút ở mức 30 căn nên hiếm khi gặp; không mất dữ liệu và người dùng tự xử lý được.
  file: `src/modules/sharing/ui/inventory-send.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3: kiểm Đã gửi bằng «dòng có chữ 3» trong khi lời hứa là cột số căn bằng 3**
  Người dùng thấy gì: Màn Đã gửi vẫn có thể hiện sai số căn của lần gửi mà bài kiểm vẫn báo xanh. Người dùng thật chỉ gặp chuyện này nếu cột số căn bị lỗi, và hiện chưa có dấu hiệu lỗi ấy.
  Căn cứ: Không ảnh hưởng người dùng ngay vì sản phẩm chưa thấy sai, chỉ là lưới kiểm bắt lỗi yếu hơn lời hứa; không mất dữ liệu, và siết lại bài kiểm sau này cũng rẻ.
  file: `tests/e2e-db/gui-link.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4: «Bảng hàng theo vai» chỉ kiểm phía Quản trị sàn KHÔNG có ô chọn và dải chọn, không có đối chứng dương**
  Người dùng thấy gì: Bài kiểm vai có thể xanh dù lưới của Quản trị sàn trống hoặc lỗi. Người dùng chưa gặp lỗi nào từ việc này.
  Căn cứ: Chỉ là bài kiểm thiếu đối chứng, không ảnh hưởng người dùng; thêm đối chứng sau rẻ.
  file: `tests/e2e-db/gui-link.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4: «không gửi ra ngoài» chỉ kiểm danh sách request ra host khác rỗng, mà luồng của sàn mẫu không gửi request ghi nào**
  Người dùng thấy gì: Bài kiểm «không gọi ra ngoài» chạy trên sàn mẫu nên không chứng minh được đường ghi thật không gửi dữ liệu ra ngoài.
  Căn cứ: Chưa có dấu hiệu rò dữ liệu, chỉ là phép đo chưa đủ mạnh; bổ sung được sau mà không ảnh hưởng người dùng.
  file: `tests/e2e/gui-link.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4: lỗi được đặt tên «sender taken from the request body» không bao giờ đỏ được trong luồng E1, và không có cặp phá**
  Người dùng thấy gì: Bài kiểm chưa chứng minh được là sẽ đỏ nếu người gửi bị lấy từ yêu cầu thay vì từ người đăng nhập. Hiện sản phẩm chưa có lỗi này.
  Căn cứ: Chỉ là phép kiểm thiếu cặp phá, người dùng không bị ảnh hưởng; thêm sau là đủ.
  file: `tests/e2e-db/gui-link.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4: kiểm «nhật ký không chứa tên» không có đối chứng rằng nhật ký có ghi gì**
  Người dùng thấy gì: Bài kiểm «nhật ký không chứa tên người nhận» có thể xanh dù nhật ký không được đọc đúng chỗ. Hiện chưa thấy tên lọt vào nhật ký.
  Căn cứ: Chỉ làm bài kiểm yếu đi, không ảnh hưởng người dùng; sửa rẻ và làm sau được.
  file: `src/modules/sharing/create-share-link.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4: tên test «shows the links the door gives» nhưng cửa đọc giả trả về rỗng, test chỉ kiểm được «không có dòng»**
  Người dùng thấy gì: Bài kiểm trang Đã gửi chưa chứng minh trang hiện đủ các link mà hệ thống trả về. Người dùng chưa gặp lỗi nào từ việc này.
  Căn cứ: Bài kiểm khác ở tầng cơ sở dữ liệu đã đọc dòng thật; thiếu ca dương ở đây không gây hại cho người dùng.
  file: `tests/sent-page.test.tsx`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
