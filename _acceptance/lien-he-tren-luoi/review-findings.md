# Review findings: lien-he-tren-luoi (round 6)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The fix only half-applies: the normal/dense text choice still ignores the «…» column, so the last column can still sit under «…» in a 7 ch band of widths**
  Người dùng thấy gì: Ở một dải khổ rộng hẹp, cột cuối của lưới có thể bị nút «…» ghim đè lên khi chưa cuộn. Người dùng vẫn cuộn ngang hoặc đổi khổ cửa sổ để xem được cột đó.
  Căn cứ: Lỗi nhẹ, chỉ hiện ở một dải khổ hẹp, không mất hay lộ dữ liệu, người dùng tự gỡ được bằng cách cuộn hoặc đổi khổ; sửa rẻ nhưng nằm ngoài các tiêu chí đã duyệt.
  file: `src/components/candidate/data-region.tsx`
  severity: medium
  Đề xuất: known-limits

- **E9U step omits the menu-mo frame that point 4 of the question needs, and names a folder the evidence does not use (r5)**
  Người dùng thấy gì: Nguoi dung cuoi khong bi anh huong, man Lien he van chay dung. Chi la huong dan cham bang chung co the khien nguoi cham khong thay anh cua menu va bao do nham.
  Căn cứ: Hau qua nhe: chi co the lam buoc cham thu cong bao do nham, khong mat hay lo du lieu cua nguoi dung, nguoi cham chay lai la go duoc va sua rat re.
  file: `_acceptance/lien-he-tren-luoi/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Mọi lần lên bản sẽ đỏ: len-ban giờ bắt buộc SUPABASE_URL và PHOTO_STORE_KEY nhưng deploy.yml không truyền hai biến này (r3)**
  Người dùng thấy gì: Cho tới khi tệp quy trình lên bản được sửa, mọi lần lên bản staging hay production từ việc Deploy đều báo đỏ, nên chưa đưa được bản mới lên. Người dùng cuối chưa thấy gì, nhưng các thay đổi mới không tới được họ.
  Căn cứ: Nặng với việc phát hành nhưng không mất dữ liệu và không đụng người dùng hiện tại; sửa rẻ bằng một PR riêng do chủ kho gộp, nên tách khỏi hàng này.
  file: `tools/deploy/len-ban.mjs`
  severity: medium
  Đề xuất: new-contract

- **Cửa thêm căn và cửa tìm căn nuốt lỗi máy chủ, trả 500 mà không ghi log (r3)**
  Người dùng thấy gì: Khi «Thêm căn» hoặc ô tìm mã căn gặp lỗi bất ngờ, người dùng chỉ thấy báo lỗi chung và người vận hành không có dấu vết để biết vì sao hỏng.
  Căn cứ: Nhẹ với người dùng, họ thử lại được và không mất dữ liệu; chỉ làm khó việc dò lỗi, sửa sau vẫn rẻ.
  file: `src/modules/listings/add-listing.ts`
  severity: low
  Đề xuất: known-limits

- **Dọn byte ảnh cũ chạy trong mọi lần ghi ảnh: kho tệp lỗi khi dọn thì lần thêm, đặt bìa, chuyển ngăn, xoá hay hoàn tác đều hỏng theo (r3)**
  Người dùng thấy gì: Nếu kho ảnh gặp lỗi khi dọn một ảnh cũ, người dùng có thể không thêm, xoá hay đổi bìa được ảnh nào của sàn cho tới khi lỗi hết. Trường hợp lệch hiếm còn có thể để lại ảnh hoàn tác được mà không mở ra được.
  Căn cứ: Ảnh hợp lệ có thể bị từ chối nhưng người dùng thử lại được khi kho hết lỗi, và không lộ dữ liệu; nên xử lý trong việc riêng của ảnh căn.
  file: `src/modules/listings/photos-server.ts`
  severity: low
  Đề xuất: new-contract

- **Hinh dang 2 (fixture viet tay dung khuon ben doc): canh noi hang 15 doi bang `unit_photos`, hang 15 that lai tao `listing_photos` (r3)**
  Người dùng thấy gì: Phép kiểm báo ảnh có đi theo khi gắn tin sang căn Danh mục sẽ luôn xanh, nên nếu ảnh bị mất khi gắn thì không ai được báo.
  Căn cứ: Không ảnh hưởng người dùng ngay, chỉ là lưới an toàn bị hở; sửa rẻ khi làm việc liên quan tới Thêm căn.
  file: `tests/them-can-canh-noi.test.ts`
  severity: medium
  Đề xuất: new-contract

- **Hinh dang 2 (fixture viet tay dung khuon ben doc): canh trang khach chi doc module sharing, trong khi du lieu trang khach da nam o listings (r3)**
  Người dùng thấy gì: Phép kiểm chặn dữ liệu nội bộ lọt ra trang khách đang nhìn sai chỗ, nên có thể bỏ sót nếu thông tin nội bộ đi qua đường mới.
  Căn cứ: Rủi ro tiềm ẩn về lộ dữ liệu nhưng chưa có lỗi thật xảy ra; cần sửa trong việc của trang khách, không phải hàng Liên hệ.
  file: `tests/them-can-canh-trang-khach.test.ts`
  severity: medium
  Đề xuất: new-contract

- **Hinh dang 1 + 2 (do chi dan/ma nguon thay dau ra, DOM viet tay): A-14 «…» dau ho so (r3)**
  Người dùng thấy gì: Phép kiểm vị trí nút «…» ở đầu hồ sơ có thể báo đỏ khi chỉ đổi cách viết mã, hoặc báo xanh khi nút thật đã lệch chỗ.
  Căn cứ: Chỉ ảnh hưởng độ tin của bài kiểm, không ảnh hưởng người dùng; ghi lại là đủ.
  file: `tests/may-giu-nut-ban-do.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hinh dang 4 (am tinh mot minh, khong ghim thong diep): doi ten voi version cu chi kiem kind (r3)**
  Người dùng thấy gì: Bài kiểm việc đổi tên từ bản cũ chỉ xác nhận bị từ chối, không xác nhận từ chối vì xung đột phiên bản, nên nếu phép kiểm phiên bản hỏng mà bị từ chối vì lý do khác thì không ai biết.
  Căn cứ: Chỉ làm bài kiểm lỏng hơn, người dùng chưa gặp hậu quả nào và sửa thêm một dòng khẳng định rất rẻ.
  file: `tests/contacts-screen.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hinh dang 4 (am tinh mot minh, khong doi chung duong): quet than tra loi lookup khong co so day du (r3)**
  Người dùng thấy gì: Bài kiểm trình duyệt xác nhận số đầy đủ không lọt vào các câu trả lời của máy chủ có thể xanh dù không quét được câu trả lời nào, nên chưa chắc chặn được lộ số.
  Căn cứ: Chỉ là lưới kiểm yếu, chưa có lộ số thật; các lớp kiểm khác của hàng vẫn giữ, nên ghi lại và vá khi tiện.
  file: `tests/e2e-db/lien-he.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Gộp liên hệ bỏ qua phép kiểm chung contactInputProblems: ghi chú nối lại có thể vượt 1000 ký tự và chạm CHECK của DB, số điện thoại có thể vượt 5 (r2)**
  Người dùng thấy gì: Hai liên hệ có ghi chú dài hoặc nhiều số có thể không gộp được, hoặc gộp xong thì liên hệ có quá nhiều số và lần sửa sau bị từ chối.
  Căn cứ: Chỉ gặp ở liên hệ có ghi chú rất dài hoặc nhiều số, không mất dữ liệu; người dùng tự rút gọn ghi chú hoặc bớt số rồi gộp lại.
  file: `src/modules/contacts/contacts-http.ts`
  severity: medium
  Đề xuất: known-limits

- **mergeContacts khai thiếu cửa DB: lệnh gộp còn ghi listing_owners và gọi app.contact_phones (r2)**
  Người dùng thấy gì: Bảng quyền không cho thấy lệnh gộp còn cần hai quyền khác, nên sau này đổi quyền một vai có thể làm gộp bị từ chối mà không rõ vì sao.
  Căn cứ: Hôm nay người dùng không bị ảnh hưởng vì Trưởng nhóm có đủ quyền; chỉ là nợ tài liệu và rẻ để sửa khi quyền đổi.
  file: `ontology/actions.yaml`
  severity: low
  Đề xuất: known-limits

- **Xoá liên hệ thất bại vẫn báo «Đã xoá» (r2)**
  Người dùng thấy gì: Khi xoá không thành công, màn vẫn báo «Đã xoá» trong khi liên hệ còn nguyên trên lưới, người dùng tưởng đã xoá.
  Căn cứ: Báo sai kết quả gây hiểu nhầm, nhưng không mất dữ liệu và tải lại trang là thấy liên hệ còn đó; nên sửa sớm vì sửa rẻ.
  file: `src/modules/contacts/ui/contacts-grid.tsx`
  severity: high
  Đề xuất: new-contract

- **Lỗi đọc danh sách, bấm «Thử lại» lại thành danh sách trống (r2)**
  Người dùng thấy gì: Khi tải danh sách bị lỗi, bấm «Thử lại» lại hiện «sàn chưa có liên hệ», làm người dùng tưởng danh bạ trống.
  Căn cứ: Dễ gây hiểu nhầm là mất dữ liệu nhưng dữ liệu vẫn còn; tải lại trang là xem được bình thường.
  file: `src/modules/contacts/ui/contacts-grid.tsx`
  severity: medium
  Đề xuất: new-contract

- **Tra số bị chặn hạn mức hoặc lỗi thì im lặng thành «không có ai», và không tra lại (r2)**
  Người dùng thấy gì: Khi tra số gặp lỗi hoặc bị chặn quá 30 lần một phút, màn nói «không có liên hệ nào», dù thực ra chưa tra được.
  Căn cứ: Có thể khiến người dùng tạo trùng liên hệ, nhưng chỉ gặp khi lỗi mạng hoặc tra dồn dập; ràng buộc số duy nhất vẫn chặn trùng khi lưu.
  file: `src/modules/contacts/ui/contacts-door.ts`
  severity: medium
  Đề xuất: known-limits

- **Xung đột phiên bản không cập nhật bản lưu của cửa: «Dùng bản của họ» không hiện bản mới, sửa tên trong ô kẹt xung đột mãi (r2)**
  Người dùng thấy gì: Sau khi hai người sửa cùng lúc, bấm «Dùng bản mới» không hiện dữ liệu mới và các lần sửa tiếp vẫn báo xung đột cho đến khi tải lại trang.
  Căn cứ: Người dùng bị kẹt và không lưu được cho đến khi tải lại trang, nhưng không mất dữ liệu và tự gỡ được.
  file: `src/modules/contacts/ui/contacts-door.ts`
  severity: medium
  Đề xuất: new-contract

- **Lỗi 400 không có danh sách lỗi trường: bấm Lưu không thấy phản hồi gì (r2)**
  Người dùng thấy gì: Trong vài trường hợp hiếm, như người phụ trách đã rời sàn, bấm Lưu không báo gì và thay đổi không được lưu.
  Căn cứ: Hiếm gặp và không mất dữ liệu đã có, nhưng người dùng không biết vì sao; chọn lại người phụ trách là xong.
  file: `src/modules/contacts/ui/contacts-grid.tsx`
  severity: medium
  Đề xuất: known-limits

- **Gộp hai liên hệ có ghi chú dài luôn thất bại; gộp có thể tạo liên hệ quá 5 số rồi không sửa được (r2)**
  Người dùng thấy gì: Hai liên hệ có ghi chú dài hoặc nhiều số có thể không gộp được, hoặc gộp xong thì không sửa được cho đến khi bớt số.
  Căn cứ: Chỉ gặp ở liên hệ có nhiều dữ liệu và không mất dữ liệu; người dùng tự rút gọn trước khi gộp.
  file: `src/modules/contacts/contacts-http.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 5 (class claimed, only point cases): E7 promises a 5 people x 7 commands x 2 rows matrix, but the graded database test is one case (r2)**
  Người dùng thấy gì: Phép kiểm về quyền từng vai chỉ thử một ô, nên một lỗi quyền ở ô khác có thể lọt mà không ai biết.
  Căn cứ: Không ảnh hưởng người dùng hôm nay; chỉ làm lưới an toàn mỏng hơn khi mã đổi về sau.
  file: `tests/db/lien-he.db.test.ts`
  severity: high
  Đề xuất: known-limits

- **Shape 5 (class claimed, only point cases): E2 at the database promises every role refused 42501 on phones and a 6 x 1 contact_phones matrix, but the test runs two people (r2)**
  Người dùng thấy gì: Việc kiểm ai thấy được số đầy đủ chỉ thử hai người, nên lỗi lộ số cho vai khác có thể không bị bắt.
  Căn cứ: Hôm nay chưa thấy lộ số; rủi ro nằm ở lần đổi sau và có thể bổ sung phép kiểm bất cứ lúc nào.
  file: `tests/db/lien-he.db.test.ts`
  severity: high
  Đề xuất: known-limits

- **Shape 5 (class claimed, no case at all): the E8 filter "vai công khai" matches no test, and the filter also drops every test in cach-ly.db.test.ts (r2)**
  Người dùng thấy gì: Phép kiểm quyền của vai công khai không thật sự chạy, nên chưa có bằng chứng tự động rằng họ không đọc được bảng liên hệ.
  Căn cứ: Chưa có dấu hiệu lộ dữ liệu, nhưng đây là lớp bảo vệ riêng tư nên đáng bổ sung sớm khi có dịp.
  file: `_acceptance/lien-he-tren-luoi/rang/chay.sh`
  severity: high
  Đề xuất: known-limits

- **Shape 5 (class claimed, no case at all): E3 grades the case table through contact-input.test.ts, a file that does not exist (r2)**
  Người dùng thấy gì: Phép kiểm các ca nhập sai tên, loại, số trỏ vào một tệp không có, nên bảng ca nhập liệu không được chạy ở bước chấm này.
  Căn cứ: Không ảnh hưởng người dùng; bảng ca vẫn chạy ở bộ bài khác, chỉ cần chỉnh đường dẫn.
  file: `_acceptance/lien-he-tren-luoi/rang/chay.sh`
  severity: high
  Đề xuất: known-limits

- **Shapes 3 and 5: the database «danh sách» test counts `>= 2` where E1 promises exactly 10 ids, compared as a set written beforehand (r2)**
  Người dùng thấy gì: Phép kiểm danh sách chỉ đếm tối thiểu hai dòng, nên liên hệ đã xoá hoặc đã gộp có thể lọt lại danh sách mà không bị bắt.
  Căn cứ: Hôm nay danh sách vẫn đúng ở các bài khác; chỉ là lưới bảo vệ lỏng hơn lời hứa.
  file: `tests/db/lien-he.db.test.ts`
  severity: high
  Đề xuất: known-limits

- **Shape 4 (negative assertion alone): «danh sách: never a number» cannot go red because the stub rows carry no number (r2)**
  Người dùng thấy gì: Phép kiểm danh sách không lộ số đủ không thể báo đỏ, nên nếu sau này danh sách lộ số thì bài này vẫn xanh.
  Căn cứ: Chưa có lỗi lộ số thật; đây là chốt an toàn yếu cho dữ liệu riêng tư, sửa rẻ.
  file: `src/modules/contacts/contacts-http.test.ts`
  severity: high
  Đề xuất: known-limits

- **Shape 4 (negative assertion alone): the address and browser-storage check runs in the node environment, so it checks nothing (r2)**
  Người dùng thấy gì: Phép kiểm số đủ không nằm trong địa chỉ hay bộ nhớ trình duyệt thực ra không kiểm gì, nên không có bảo đảm tự động ở điểm này.
  Căn cứ: Chưa có dấu hiệu lộ số; chỉ thiếu lưới bảo vệ và sửa rẻ.
  file: `src/modules/contacts/ui/contacts-door.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 2 (hand-written fixture in the reader's format): the door's 409 bodies are typed by hand instead of taken from the handlers' answers (r2)**
  Người dùng thấy gì: Nếu máy chủ đổi dạng câu trả lời xung đột, màn có thể hỏng mà bài kiểm vẫn xanh.
  Căn cứ: Chưa có lỗi thật; rủi ro chỉ xuất hiện khi hai bên lệch nhau về sau.
  file: `src/modules/contacts/ui/contacts-door.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (class claimed, only point cases): E9 promises every state of the state table and every button at least 44 px, but the test checks 2 states and 1 button (r2)**
  Người dùng thấy gì: Chỉ vài trạng thái và một nút được kiểm trên các khổ màn, nên một trạng thái hay nút khác có thể bị lệch mà không ai biết.
  Căn cứ: Lỗi hiển thị nếu có chỉ là thẩm mỹ, tự thấy được bằng mắt và sửa được.
  file: `tests/e2e/lien-he.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion alone): «ai làm được gì» on e2e-db counts a missing «…» button as a pass and never checks that row L is on screen (r2)**
  Người dùng thấy gì: Phép kiểm vai nào không được xoá hay gộp có thể xanh khi dòng chưa hiện, nên không chứng minh được nút thật sự bị ẩn.
  Căn cứ: Quyền thật vẫn bị chặn ở máy chủ và cơ sở dữ liệu, nên người dùng không bị lộ quyền.
  file: `tests/e2e-db/lien-he.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion alone): «tra số» scans response bodies that the capture turns into "" on error, with no check that any body was captured (r2)**
  Người dùng thấy gì: Phép kiểm câu trả lời tra số không chứa số có thể xanh dù không bắt được câu trả lời nào.
  Căn cứ: Chưa có dấu hiệu lộ số; chỉ là chốt kiểm yếu và sửa rẻ.
  file: `tests/e2e-db/lien-he.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion alone): «sàn khác» expects company B's list to be empty, but company B has no contact of its own (r2)**
  Người dùng thấy gì: Phép kiểm sàn khác không thấy liên hệ của sàn mình có thể xanh vì sàn kia vốn trống, nên chưa chứng minh được cách ly.
  Căn cứ: Là ranh giới riêng tư giữa các sàn nên đáng bổ sung, nhưng chưa có lỗi lộ thật được thấy.
  file: `tests/db/lien-he.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion alone): the empty and refused states assert only that a name is absent, never that the state rendered (r2)**
  Người dùng thấy gì: Phép kiểm màn trống và màn không đủ quyền không xác nhận câu thông báo hiện ra, nên màn trắng vẫn qua.
  Căn cứ: Hậu quả nhẹ vì lỗi màn trắng dễ thấy bằng mắt và có bài e2e khác che.
  file: `tests/contacts-screen-ui.test.tsx`
  severity: low
  Đề xuất: wont-fix

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
