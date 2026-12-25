# Review findings: canh-mot-khoi-mot-kieu (round 2)

## Trong hợp đồng

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có danh sách viết tay): hàm mở hồ sơ mới trong record-panel.tsx không hỏi thì phép quét «mở đè» vẫn xanh** — `tests/mot-khoi-mot-kieu/reader.ts:1149` · medium · AC: AC-5
  typed.test.ts tuyên «nothing opens over a record without that question» và «every place asks, or has a reason». Nhưng checkOpeners bỏ qua toàn bộ tệp chủ (`if (file === d.home) return;`, dòng 1135 và 1149). Các hàm đi thẳng của tệp ấy chỉ lấy từ danh sách tay OPENERS.straight (declared.ts:484), còn các hàm có hỏi lấy từ bảng OPENERS năm dòng trong frame.test.tsx:214. Không assert nào đối chiếu hai danh sách với các hàm mà record-panel.tsx thật sự export.  Đã chạy checkOpeners trên bản chép: thêm vào record-panel.tsx `export function openOtherAddress(id) { pushAddress(recordHref(...)) }`, tức đổi hồ sơ mà không qua leaveOpenRecord, rồi gọi nó từ một tệp màn mới. Kết quả `problems = []`. Cách lọt này không có trong «Known limits» của contract. Thiếu một assert toàn phần: tập hàm export đổi địa chỉ của tệp chủ = straight + asksAll + các hàm được bấm thử trong frame.test.tsx.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **A late answer for an expired session is reported as a server fault on Contacts and in the owner part**
  Người dùng thấy gì: Nếu phiên đăng nhập hết hạn đúng lúc bạn đã rời ô đang lưu ở Liên hệ hay Chủ nhà, máy báo là máy chủ chưa làm được và bảo thử lại sau, trong khi cách duy nhất là đăng nhập lại. Khi bản ghi không còn nữa, lời bảo thử lại cũng vô ích.
  Căn cứ: Chỉ xảy ra trong tình huống hiếm và không lộ dữ liệu, người dùng sẽ biết phải đăng nhập lại ở thao tác kế tiếp, nhưng câu báo nêu sai nguyên nhân nên đáng ghi lại để sửa sau với chi phí thấp.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: medium
  Đề xuất: known-limits

- **Late-answer toasts still use sentences written for a form that is open**
  Người dùng thấy gì: Sau khi bạn đã đóng ô sửa hay ngăn ghi cuộc gọi, lời báo lỗi về muộn vẫn bảo bấm «Lưu» hay đóng ngăn, dù những thứ ấy không còn trên màn, và không nói rõ mục nào bị từ chối.
  Căn cứ: Người dùng vẫn biết là việc lưu không thành và có thể mở lại hồ sơ để làm lại, nên hậu quả là gây bối rối chứ không lộ hay làm sai dữ liệu đã lưu.
  file: `src/modules/listings/ui/listing-record-edit.tsx`
  severity: medium
  Đề xuất: known-limits

- **Fields silently swallow typing while saving instead of being read-only**
  Người dùng thấy gì: Trong lúc đang lưu, gõ vào một số ô thì chữ không hiện lên mà ô trông vẫn bình thường, người dùng có thể tưởng bàn phím hỏng.
  Căn cứ: Chỉ kéo dài trong khoảnh khắc đang lưu, không mất dữ liệu đã nhập trước đó và gõ lại được ngay, nên có thể ship rồi thống nhất cách hiển thị sau.
  file: `src/modules/contacts/ui/contacts-grid.tsx`
  severity: low
  Đề xuất: known-limits

- **New 1,575-line test helper is about twice the 800-line file limit**
  Người dùng thấy gì: Người dùng không thấy gì khác; chỉ người bảo trì bộ kiểm sẽ khó đọc và khó sửa hơn vì một tệp kiểm quá dài.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, còn tách tệp ngay lúc này tốn công chấm lại mà không đổi kết quả nào.
  file: `tests/mot-khoi-mot-kieu/reader.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 3 (đo tổng số thay vì QUAN HỆ): E12 so số đếm expect, nên bỏ đúng câu «0 lần ghi» của bài cũ mà vẫn xanh**
  Người dùng thấy gì: Phép kiểm hứa rằng không bài thử cũ nào bị yếu đi, nhưng thật ra chỉ đếm tổng: bỏ một điều kiểm quan trọng (như đóng ngăn thì không được ghi gì) rồi thêm một điều khác thì vẫn báo đạt.
  Căn cứ: Chưa làm hỏng gì cho người dùng và chưa thấy điều kiểm nào bị bỏ thật, nhưng người ký không nên tin dòng «không bài nào bị yếu đi» là đã được máy giữ chắc.
  file: `_acceptance/canh-mot-khoi-mot-kieu/rang/old-tests.mjs`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng danh sách thẻ viết tay không có kiểm toàn phần): ô gõ có sẵn trong bộ khối bị bỏ sót**
  Người dùng thấy gì: Nếu sau này một màn mới dùng kiểu ô tìm trong danh sách nhiều tầng, bộ kiểm sẽ không nhắc việc phải hỏi trước khi bỏ chữ đã gõ ở ô đó.
  Căn cứ: Hôm nay chưa màn nào dùng loại ô này nên không ai mất chữ, và bổ sung sau khi có màn dùng tới là rẻ.
  file: `tests/mot-khoi-mot-kieu/declared.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt»): bằng chứng của dòng miễn chỉ cần tên ca nằm đâu đó trong chữ của tệp**
  Người dùng thấy gì: Một số ô được miễn hỏi vì có bài thử chứng minh chữ vẫn được giữ; nếu bài thử ấy bị tắt đi, bộ kiểm vẫn coi lý do miễn còn đúng.
  Căn cứ: Chỉ có hậu quả khi sau này ai đó tắt bài thử, hiện không làm mất chữ của người dùng và có thể siết sau với chi phí nhỏ.
  file: `tests/mot-khoi-mot-kieu/typed.test.ts`
  severity: low
  Đề xuất: known-limits

- **Lưu trễ bị từ chối vì hết phiên (401) lại báo là lỗi máy chủ ở Liên hệ và phần Chủ nhà (r1)**
  Người dùng thấy gì: Ở Liên hệ và phần Chủ nhà, nếu đã rời form rồi lần lưu mới bị từ chối vì hết phiên đăng nhập, người dùng thấy câu «Máy chủ chưa làm được. Thử lại sau.». Họ không biết việc cần làm là đăng nhập lại.
  Căn cứ: Câu báo chỉ sai lý do và người dùng gỡ được bằng cách đăng nhập lại, không lộ dữ liệu; nhưng thử lại khi chưa đăng nhập sẽ hỏng tiếp nên cần ghi lại để sửa sau.
  file: `src/modules/contacts/ui/contacts-grid.tsx`
  severity: medium
  Đề xuất: known-limits

- **toldLater của bản nháp căn suy ra loại lỗi bằng cách so chuỗi tiếng Việt đã dựng (r1)**
  Người dùng thấy gì: Hôm nay người dùng chưa gặp gì. Nếu sau này câu báo lỗi được đổi chữ, thông báo có thể hứa rằng chữ đã gõ còn nguyên trong khi bản nháp đã bị bỏ.
  Căn cứ: Rủi ro chỉ xuất hiện khi có người sửa câu chữ về sau, hiện chưa gây sai gì, nên ghi lại để sửa khi chạm tới.
  file: `src/modules/listings/ui/record-parts/draft-submit.ts`
  severity: low
  Đề xuất: known-limits

- **behaviors.md ghi «riêng Bảng hàng» nhưng cùng diff đã cho ô Liên hệ và ô Tuỳ chỉnh sàn chạy cùng luật (r1)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Trang luật hành vi nói chỉ Bảng hàng đóng ô chưa gõ mà không ghi, trong khi Liên hệ và Tuỳ chỉnh sàn cũng làm vậy, nên người dựng màn sau dễ hiểu sai.
  Căn cứ: Chỉ lệch ở tài liệu, không mất hay lộ dữ liệu, sửa sau rẻ.
  file: `design/behaviors.md`
  severity: low
  Đề xuất: known-limits

- **Tệp mới reader.ts dài 1575 dòng, vượt trần 800 dòng (r1)**
  Người dùng thấy gì: Người dùng không gặp gì. Chỉ người bảo trì bộ kiểm sẽ khó đọc và khó sửa hơn.
  Căn cứ: Không ảnh hưởng sản phẩm hay dữ liệu, trong khi tách phần này ra tốn công và dễ làm xáo trộn các phép canh vừa dựng.
  file: `tests/mot-khoi-mot-kieu/reader.ts`
  severity: low
  Đề xuất: wont-fix

- **Vùng khai của hàng NQ-B thiếu 13 tệp src mà diff đã sửa (r1)**
  Người dùng thấy gì: Người dùng không gặp gì. Kế hoạch ghi thiếu phần việc hàng này đã chạm, nên việc khác có thể được xếp chạy song song rồi đụng nhau.
  Căn cứ: Chỉ ảnh hưởng việc xếp lịch nội bộ, không đụng dữ liệu, và bổ sung danh sách rất rẻ.
  file: `docs/plan/lo-trinh.json`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3/4 (assert «có mặt» thay cho quan hệ, không đối chứng): ca «Ghi cuộc gọi on a narrow page opens its own sheet» xanh dù ngăn cuộc gọi không mở (r1)**
  Người dùng thấy gì: Hôm nay chưa thấy người dùng bị gì. Nếu sau này nút «Ghi cuộc gọi» trên màn hẹp hỏng, không mở gì cả, bộ kiểm vẫn báo đạt.
  Căn cứ: Là lỗ hổng của bài kiểm chứ không phải lỗi đang xảy ra, không mất dữ liệu; nên ghi lại vì một nút chính hỏng mà không ai báo là đáng lưu ý.
  file: `tests/mot-khoi-mot-kieu/page.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): bộ quét nút khoá khai 6 loại thẻ, bỏ `button`, AlertDialogAction, AlertDialogCancel hay InputGroupButton thì bài vẫn xanh (r1)**
  Người dùng thấy gì: Người dùng chưa gặp gì. Nếu sau này bộ kiểm lỡ thôi soi một vài loại nút, nút mờ không lý do ở các loại đó sẽ lọt mà không có báo động.
  Căn cứ: Bộ kiểm hôm nay vẫn soi đủ, rủi ro chỉ đến khi có người thu hẹp nó, không liên quan dữ liệu, bổ sung sau rẻ.
  file: `tests/mot-khoi-mot-kieu/locked.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): «câu hỏi của hồ sơ đặt trong một ngăn hay hộp khác» khai 11 thẻ, chỉ thử Sheet (r1)**
  Người dùng thấy gì: Người dùng chưa gặp gì. Nếu bộ kiểm sau này bị thu hẹp, một chỗ gõ chữ đặt trong hộp thoại có thể mất chữ mà không được báo trước khi phát hành.
  Căn cứ: Là lỗ hổng phòng ngừa của bộ kiểm, chưa gây mất chữ hôm nay; hậu quả nếu xảy ra là mất chữ đang gõ nên đáng ghi lại để bổ sung.
  file: `tests/mot-khoi-mot-kieu/typed.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): bốn thư viện ngày được khai, chỉ `date-fns` có ca đỏ (r1)**
  Người dùng thấy gì: Người dùng chưa gặp gì. Nếu bộ kiểm lỡ thôi nhận ra vài công cụ viết ngày, ngày viết khác kiểu chung có thể lọt qua.
  Căn cứ: Hậu quả xấu nhất là một ngày hiện khác kiểu, không sai dữ liệu, và xác suất xảy ra rất thấp.
  file: `tests/mot-khoi-mot-kieu/dates.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (assert âm tính một mình): hàng `leaveOpenRecord` của ca «goes at once» chỉ đòi 0 hộp hỏi, không đòi việc đã chạy (r1)**
  Người dùng thấy gì: Người dùng không gặp gì. Một trường hợp kiểm tự nó chưa chứng minh được thao tác đã chạy, nhưng các trường hợp bên cạnh vẫn bắt được lỗi này.
  Căn cứ: Lỗi nếu xảy ra hôm nay vẫn bị phát hiện, nên sửa thêm không đem lại gì đáng kể.
  file: `tests/mot-khoi-mot-kieu/frame.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 3 (assert «chuỗi có mặt»): dòng miễn «chữ được giữ» chỉ được kiểm bằng việc tên ca xuất hiện đâu đó trong tệp (r1)**
  Người dùng thấy gì: Người dùng chưa gặp gì. Nếu bài kiểm chứng minh một ô được giữ chữ bị tắt đi, ô đó vẫn được miễn hỏi và có thể mất chữ về sau mà không ai được báo.
  Căn cứ: Chỉ xảy ra khi có người tắt bài kiểm liên quan, hôm nay không mất dữ liệu; ghi lại để siết sau.
  file: `tests/mot-khoi-mot-kieu/typed.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
