# Review findings: doi-vai-khong-de-len-nhau (round 2)

## Trong hợp đồng

- **«Mở khoá» gặp phiên hết hạn (401) vẫn báo «máy chủ báo lỗi», trong khi «Đổi vai» cùng tệp đã báo đúng lý do** — `src/app/(app)/settings/members/member-dialogs.tsx:557` · low · AC: AC-2
  Nhánh từ chối của UnlockAction chỉ tách riêng 403. Các mã còn lại đi qua lockRefusal(await errorCode(res), …). Khi phiên hết hạn, guarded() trong src/modules/identity/members-http.ts trả 401 với mã "unauthenticated". lockRefusal (copy.ts) không biết mã này nên trả COPY.failed, và refuse() mới thêm ở vòng này đổi câu đó thành COPY.unlockFailed: «Chưa mở lại được <tên> — máy chủ báo lỗi. Thử lại sau ít phút.» Lý do nêu ra sai, và thử lại cũng không được vì người bấm phải đăng nhập lại.  Cùng tệp, RolesDialog.submit() đã có nhánh riêng cho 401, dùng FRAME_COPY.sessionExpired (title và next). AC-2 nói «Mở khoá» bị từ chối thì báo theo cùng luật với đổi vai. Phần mô tả «mở khoá» của tests/hop-doi-vai.test.tsx có ca 409, 403, 500 và mất mạng, không có ca 401, nên không bài nào bắt được.  Trước thay đổi này câu báo cũng đã là lỗi máy chủ chung (COPY.failed), nên đây không phải hồi quy; đây là chỗ sót khi hai đường được gộp về một luật. Không có gì bị ghi sai. Kết luận từ đọc mã, chưa chạy dựng lại.
- **Đổi vai bị từ chối 404 «not-member» vẫn bị báo là «máy chủ báo lỗi, thử lại sau ít phút» và danh sách không đọc lại** — `src/app/(app)/settings/members/member-dialogs.tsx:363` · low · AC: AC-6
  Đã có trong sổ vòng 1, tệp này đổi ở vòng 2 nhưng lỗi còn nguyên. setMemberRoles trả not-member (404) khi người ấy vừa bị quản trị khác gỡ khỏi sàn. RolesDialog.submit chỉ đọc thân câu trả lời khi status là 409, nên mã not-member bị bỏ và 404 rơi vào nhánh else cuối: hộp đã đóng thì dải báo hiện COPY.rolesServerFailed(name) «... máy chủ báo lỗi. Thử lại sau ít phút», hộp còn mở thì hiện COPY.failed «Máy chủ đang gặp lỗi». Cả hai đều sai nguyên nhân, và thử lại không bao giờ được. Không có onRoles hay reload nên dòng của người đã gỡ vẫn đứng trong danh sách. Hai hộp cùng tệp đã xử đúng mã này qua lockRefusal và removeRefusal (copy.ts dòng 91-104, lockStale/removeStale). tests/hop-doi-vai.test.tsx và spec trình duyệt không có ca 404. Kết luận từ đọc mã, chưa chạy dựng lại. Hướng sửa: đọc mã lỗi cho cả 404, nói người này không còn trong sàn và đọc lại danh sách.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Sau lần từ chối «vai vừa đổi», chọn lại đúng bộ vai lúc mở hộp rồi đóng thì mất lựa chọn mà không được hỏi**
  Người dùng thấy gì: Sau khi được báo vai vừa bị người khác đổi, nếu bạn chọn lại đúng bộ vai ban đầu rồi đóng hộp, lựa chọn đó bị bỏ mà không hỏi lại.
  Căn cứ: Hậu quả nhẹ và hiếm gặp: không có gì bị ghi sai, người dùng mở lại hộp và chọn lại là được.
  file: `src/app/(app)/settings/members/member-dialogs.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): E2 hứa luật dải báo cho «đổi vai hay mở khoá», phía «Mở khoá» thiếu các ô «không gỡ» và «dải nhường chỗ»**
  Người dùng thấy gì: Hiện người dùng chưa gặp lỗi gì; nhưng nếu sau này phần «Mở khoá» báo từ chối sai cách ở dải báo đầu màn, bộ bài kiểm tra có thể không phát hiện.
  Căn cứ: Sản phẩm hiện đúng vì hai việc dùng chung một cách báo, không mất hay lộ dữ liệu, chỉ là bài kiểm tra chưa phủ đủ.
  file: `tests/hop-doi-vai.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Dải báo của hộp «Đổi vai» hiện ở màn khác và không tự tắt khi câu trả lời về sau lúc người bấm đã rời màn Thành viên (r1 · tệp đã đổi)**
  Người dùng thấy gì: Nếu bấm «Lưu», đóng hộp rồi sang màn khác trước khi có trả lời, câu báo chưa đổi được vai có thể đứng lại trên màn không liên quan. Nó không có nút đóng và có thể còn đó tới khi tải lại trang.
  Căn cứ: Phiền nhưng không mất hay lộ dữ liệu, chỉ xảy ra khi rời màn rất nhanh, và tải lại trang là hết.
  file: `src/app/(app)/settings/members/member-dialogs.tsx`
  severity: medium
  Đề xuất: known-limits

- **Lời từ chối 404 «not-member» của đổi vai bị báo là «máy chủ báo lỗi», khác hai hộp cùng tệp (r1 · tệp đã đổi)**
  Người dùng thấy gì: Nếu người được đổi vai vừa bị gỡ khỏi sàn và bạn đã đóng hộp, màn báo máy chủ lỗi và khuyên thử lại sau, dù thử lại cũng không được. Dòng của người đã gỡ vẫn còn trong danh sách.
  Căn cứ: Chỉ là câu báo sai trong tình huống hiếm, không có gì bị ghi nhầm, và tải lại trang sẽ thấy đúng danh sách.
  file: `src/app/(app)/settings/members/member-dialogs.tsx`
  severity: low
  Đề xuất: known-limits

- **Câu trả lời về sau khi đã rời màn Thành viên để lại dải báo «Chưa đổi được vai…» không gì trên màn gỡ được, kể cả sau khi lưu lại thành công (r1 · tệp đã đổi)**
  Người dùng thấy gì: Câu báo chưa đổi được vai có thể đứng trên mọi màn và vẫn còn sau khi bạn đã quay lại lưu thành công, khiến bạn tưởng thay đổi chưa vào.
  Căn cứ: Thông tin gây hiểu lầm nhưng dữ liệu vẫn đúng, không lộ gì, chỉ xảy ra khi rời màn trước khi có trả lời, và tải lại trang là hết.
  file: `src/app/(app)/settings/members/member-dialogs.tsx`
  severity: medium
  Đề xuất: known-limits

- **Sau khi bị từ chối vì vai đã đổi, chọn lại đúng bộ vai lúc mở hộp rồi đóng thì lựa chọn mất mà không được hỏi (r1 · tệp đã đổi)**
  Người dùng thấy gì: Sau khi bị báo vai đã được người khác đổi, nếu bạn chọn lại đúng bộ vai cũ rồi đóng hộp, lựa chọn mất mà không được hỏi lại.
  Căn cứ: Chỉ mất vài ô vừa chọn chưa lưu, không gì bị ghi, và mở lại hộp chọn lại rất nhanh.
  file: `src/app/(app)/settings/members/member-dialogs.tsx`
  severity: low
  Đề xuất: known-limits

- **Lời từ chối đổi vai đè mất dải «Chưa lưu được vì mất kết nối mạng» của việc khác, cùng nút «Thử lại» của nó (r1 · tệp đã đổi)**
  Người dùng thấy gì: Nếu một thay đổi khác đang chờ bạn bấm «Thử lại» vì mất mạng, câu báo từ chối đổi vai có thể đè mất nó. Bạn không còn được nhắc và thay đổi kia có thể không bao giờ được lưu.
  Căn cứ: Có thể mất một thay đổi chưa lưu của người dùng nhưng cần hai sự cố trùng nhau, không lộ dữ liệu, và người dùng làm lại việc đó được nếu nhận ra.
  file: `src/app/(app)/settings/members/member-dialogs.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính không đối chứng dương): bản phá «moi-409-la-quan-tri-cuoi» không hề tạo ra lỗi mà nó mang tên (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp gì khác. Phép thử chưa chứng minh được nó sẽ bắt lỗi nếu sau này hộp báo nhầm lý do là quản trị cuối cùng.
  Căn cứ: Không ảnh hưởng dữ liệu hay người dùng hiện tại, chỉ làm lưới bảo vệ về sau mỏng hơn lời đã nêu.
  file: `_acceptance/doi-vai-khong-de-len-nhau/rang/hai-chieu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): «roles seen and held in any order» không hề hoán vị bộ vai đang có (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp gì. Nếu sau này thứ tự vai đang có làm một lần lưu hợp lệ bị từ chối, bài thử này không báo.
  Căn cứ: Chỉ là khoảng trống trong phép thử, không ảnh hưởng dữ liệu, bổ sung sau cũng rẻ.
  file: `src/modules/identity/members-http.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (assert «dòng có mặt» trong khi lời hứa là quan hệ): ngoại lệ «whole swap, word for word» không kiểm thứ tự hay vị trí các dòng (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp gì. Khoá bảo vệ một bài thử cũ vẫn cho qua nếu các dòng được phép đổi bị đặt sai thứ tự hoặc sai chỗ.
  Căn cứ: Không chạm sản phẩm hay dữ liệu, và muốn lợi dụng khe này phải cố ý sửa bài thử theo cách người đọc duyệt dễ thấy.
  file: `tests/thanh-vien-khoa-bai.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): bộ mẫu KNOWN tự kiểm nem.mjs không lấy từ đầu ra thật của vitest hay Playwright (r1)**
  Người dùng thấy gì: Người dùng không gặp gì. Công cụ chấm có thể đọc nhầm kết quả nếu sau này công cụ chạy thử đổi cách in.
  Căn cứ: Không chạm sản phẩm hay dữ liệu, các lỗi thật đã thử hiện vẫn được đọc đúng, và hậu quả chỉ nằm trong việc nghiệm thu.
  file: `_acceptance/doi-vai-khong-de-len-nhau/rang/nem.mjs`
  severity: low
  Đề xuất: wont-fix

## Chi tiết kỹ thuật (tham khảo cho các mục ngoài hợp đồng mới của vòng 2)

«Chọn lại đúng bộ vai lúc mở hộp». `src/app/(app)/settings/members/member-dialogs.tsx:402`, source: bugs. Đã có trong sổ vòng 1 và vẫn còn ở bản này. askBeforeDiscard={!sameRoles(roles, seen)} chỉ là một nửa điều kiện: FormDialog.changeOpen còn đòi changed(), tức trạng thái form khác ảnh chụp opened.current lấy lúc form được dựng (watchForm là useCallback với mảng phụ thuộc rỗng, nên ảnh không cập nhật sau 409). Kịch bản: mở hộp khi R có {ListAgent}; lưu bị 409 conflict với roles {TeamLead}, các ô chuyển sang {TeamLead} và seen = {TeamLead}; người dùng chọn lại {ListAgent} rồi bấm Esc hoặc «Thôi». Lúc này roles khác seen nên askBeforeDiscard là true, nhưng formState bằng đúng ảnh chụp ban đầu nên changed() là false: hộp đóng ngay, lựa chọn chưa lưu mất lặng lẽ. Không có dữ liệu nào bị ghi sai. Vòng 2 không thêm ca đo cho đường này; kết luận lần này từ đọc mã, sổ vòng 1 ghi đã chạy dựng lại. Không AC nào đòi hỏi lại trước khi bỏ lựa chọn chưa lưu; AC-2 chỉ nói đóng hộp không lưu thì dòng và hộp mở lại hiện bộ vai mới.

«Phía Mở khoá thiếu ô đo». `tests/hop-doi-vai.test.tsx:468`, source: measurement. evals.yaml E2 hứa cho cả hai việc: «lời từ chối đổi vai hay mở khoá không thay và không gỡ dải «Chưa lưu được» của việc khác, không đứng lại ở màn khác, … và hiện ở dải khi dải chỉ giữ «Mất kết nối mạng» hay lời nhắc đứng của trang». Trong describe «mở khoá — a refusal shares the banner's one place too» chỉ có ca không đè lời nhắc chưa lưu, ca rời màn trước hoặc sau câu trả lời, và các ca về câu chữ. Hai ô còn lại không có ca nào cho UnlockAction. (1) Dải là FRAME_COPY.offline hoặc setStandingBanner rồi «Mở khoá» bị từ chối: it.each «%s gives way: told in the banner, not in a toast» chỉ dùng closedWhileSaving() của RolesDialog. (2) Lời nhắc của việc khác còn đứng sau khi rời màn hoặc bấm mở khoá lần nữa: ca «other work's banner stays when this dialog, told in a toast, is opened again or leaves» cũng chỉ dùng RolesDialog. Hiện hai việc dùng chung hook useTell nên sản phẩm chưa sai, nhưng nếu UnlockAction tách khỏi hook hay truyền sai `until` thì `dai` và E2 vẫn xanh. Ngưỡng `least: 38` chỉ đếm số ca, không cho biết ô nào của ma trận việc × trạng thái dải đang trống.

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
