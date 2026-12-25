# Review findings: doi-vai-khong-de-len-nhau (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Dải báo của hộp «Đổi vai» hiện ở màn khác và không tự tắt khi câu trả lời về sau lúc người bấm đã rời màn Thành viên**
  Người dùng thấy gì: Nếu bấm «Lưu», đóng hộp rồi sang màn khác trước khi có trả lời, câu báo chưa đổi được vai có thể đứng lại trên màn không liên quan. Nó không có nút đóng và có thể còn đó tới khi tải lại trang.
  Căn cứ: Phiền nhưng không mất hay lộ dữ liệu, chỉ xảy ra khi rời màn rất nhanh, và tải lại trang là hết.
  file: `src/app/(app)/settings/members/member-dialogs.tsx`
  severity: medium
  Đề xuất: known-limits

- **Lời từ chối 404 «not-member» của đổi vai bị báo là «máy chủ báo lỗi», khác hai hộp cùng tệp**
  Người dùng thấy gì: Nếu người được đổi vai vừa bị gỡ khỏi sàn và bạn đã đóng hộp, màn báo máy chủ lỗi và khuyên thử lại sau, dù thử lại cũng không được. Dòng của người đã gỡ vẫn còn trong danh sách.
  Căn cứ: Chỉ là câu báo sai trong tình huống hiếm, không có gì bị ghi nhầm, và tải lại trang sẽ thấy đúng danh sách.
  file: `src/app/(app)/settings/members/member-dialogs.tsx`
  severity: low
  Đề xuất: known-limits

- **Câu trả lời về sau khi đã rời màn Thành viên để lại dải báo «Chưa đổi được vai…» không gì trên màn gỡ được, kể cả sau khi lưu lại thành công**
  Người dùng thấy gì: Câu báo chưa đổi được vai có thể đứng trên mọi màn và vẫn còn sau khi bạn đã quay lại lưu thành công, khiến bạn tưởng thay đổi chưa vào.
  Căn cứ: Thông tin gây hiểu lầm nhưng dữ liệu vẫn đúng, không lộ gì, chỉ xảy ra khi rời màn trước khi có trả lời, và tải lại trang là hết.
  file: `src/app/(app)/settings/members/member-dialogs.tsx`
  severity: medium
  Đề xuất: known-limits

- **Sau khi bị từ chối vì vai đã đổi, chọn lại đúng bộ vai lúc mở hộp rồi đóng thì lựa chọn mất mà không được hỏi**
  Người dùng thấy gì: Sau khi bị báo vai đã được người khác đổi, nếu bạn chọn lại đúng bộ vai cũ rồi đóng hộp, lựa chọn mất mà không được hỏi lại.
  Căn cứ: Chỉ mất vài ô vừa chọn chưa lưu, không gì bị ghi, và mở lại hộp chọn lại rất nhanh.
  file: `src/app/(app)/settings/members/member-dialogs.tsx`
  severity: low
  Đề xuất: known-limits

- **Lời từ chối đổi vai đè mất dải «Chưa lưu được vì mất kết nối mạng» của việc khác, cùng nút «Thử lại» của nó**
  Người dùng thấy gì: Nếu một thay đổi khác đang chờ bạn bấm «Thử lại» vì mất mạng, câu báo từ chối đổi vai có thể đè mất nó. Bạn không còn được nhắc và thay đổi kia có thể không bao giờ được lưu.
  Căn cứ: Có thể mất một thay đổi chưa lưu của người dùng nhưng cần hai sự cố trùng nhau, không lộ dữ liệu, và người dùng làm lại việc đó được nếu nhận ra.
  file: `src/app/(app)/settings/members/member-dialogs.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính không đối chứng dương): bản phá «moi-409-la-quan-tri-cuoi» không hề tạo ra lỗi mà nó mang tên**
  Người dùng thấy gì: Người dùng chưa gặp gì khác. Phép thử chưa chứng minh được nó sẽ bắt lỗi nếu sau này hộp báo nhầm lý do là quản trị cuối cùng.
  Căn cứ: Không ảnh hưởng dữ liệu hay người dùng hiện tại, chỉ làm lưới bảo vệ về sau mỏng hơn lời đã nêu.
  file: `_acceptance/doi-vai-khong-de-len-nhau/rang/hai-chieu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): «roles seen and held in any order» không hề hoán vị bộ vai đang có**
  Người dùng thấy gì: Người dùng chưa gặp gì. Nếu sau này thứ tự vai đang có làm một lần lưu hợp lệ bị từ chối, bài thử này không báo.
  Căn cứ: Chỉ là khoảng trống trong phép thử, không ảnh hưởng dữ liệu, bổ sung sau cũng rẻ.
  file: `src/modules/identity/members-http.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (assert «dòng có mặt» trong khi lời hứa là quan hệ): ngoại lệ «whole swap, word for word» không kiểm thứ tự hay vị trí các dòng**
  Người dùng thấy gì: Người dùng không gặp gì. Khoá bảo vệ một bài thử cũ vẫn cho qua nếu các dòng được phép đổi bị đặt sai thứ tự hoặc sai chỗ.
  Căn cứ: Không chạm sản phẩm hay dữ liệu, và muốn lợi dụng khe này phải cố ý sửa bài thử theo cách người đọc duyệt dễ thấy.
  file: `tests/thanh-vien-khoa-bai.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): bộ mẫu KNOWN tự kiểm nem.mjs không lấy từ đầu ra thật của vitest hay Playwright**
  Người dùng thấy gì: Người dùng không gặp gì. Công cụ chấm có thể đọc nhầm kết quả nếu sau này công cụ chạy thử đổi cách in.
  Căn cứ: Không chạm sản phẩm hay dữ liệu, các lỗi thật đã thử hiện vẫn được đọc đúng, và hậu quả chỉ nằm trong việc nghiệm thu.
  file: `_acceptance/doi-vai-khong-de-len-nhau/rang/nem.mjs`
  severity: low
  Đề xuất: wont-fix

## Chi tiết kỹ thuật (tham khảo cho chín mục trên, cùng thứ tự)

Mục 1. `src/app/(app)/settings/members/member-dialogs.tsx:288`, medium, source: conventions.
Chú thích dòng 278 hứa dải báo mất khi mở lại hộp hoặc rời màn, nhưng chỉ đúng nếu dải đã hiện trước lúc rời màn. Nếu bấm «Lưu», Esc, chuyển màn rồi câu trả lời lỗi mới về: phần dọn của useEffect (dòng 281-287) đã chạy khi said.current còn null, fetch không bị huỷ, nên refuse() (dòng 288-294) vẫn gọi say(). ScreenBanner (src/components/templates/app-shell.tsx:154) giữ trạng thái ở cấp mô-đun, notice «screen» không có nút đóng. Nhánh catch (dòng 348) đặt kind «offline» mà không xét navigator.onLine, nên sự kiện online có thể không tới để tắt. Khuôn sẵn có: useProblemBanner (src/modules/messaging/ui/inbox/inbox-screen.tsx:309). tests/hop-doi-vai.test.tsx chỉ đo thứ tự báo rồi mới rời màn. Kết luận từ đọc mã, chưa chạy dựng lại.

Mục 2. `src/app/(app)/settings/members/member-dialogs.tsx:340`, low, source: conventions.
setMemberRoles trả «not-member» (404) khi người ấy vừa bị gỡ. submit() chỉ đọc thân khi status 409 (dòng 319), nên 404 rơi vào nhánh cuối; nếu hộp đã đóng thì dải báo dùng COPY.rolesServerFailed và danh sách không đọc lại. lockRefusal và removeRefusal (copy.ts) đưa «not-member» về câu «vừa được người khác …». Câu COPY.failed khi hộp còn mở là hành vi có từ trước; phần diff thêm là câu ở dải báo. tests/hop-doi-vai.test.tsx không có ca 404.

Mục 3. `src/app/(app)/settings/members/member-dialogs.tsx:293`, medium, source: bugs. Cùng gốc với mục 1.
Sau khi component đã gỡ, refuse() thấy openNow.current là false, vẫn gọi notify("screen", …) và ghi said.current vào ref đã chết; hộp mới dựng có said = null nên không gỡ được. Đã chạy thử trên bản chép ở scratchpad bằng khung bài tests/hop-doi-vai.test.tsx: gỡ màn, trả 409 conflict, dải báo hiện ở màn khác; dựng lại, mở hộp, lưu thành công, dải báo vẫn còn.

Mục 4. `src/app/(app)/settings/members/member-dialogs.tsx:385`, low, source: bugs.
askBeforeDiscard={!sameRoles(roles, seen)} chỉ là một nửa điều kiện; FormDialog.changeOpen (src/components/candidate/form-dialog.tsx:177) còn đòi changed() so với ảnh chụp lúc dựng form (dòng 155), ảnh này không cập nhật sau 409. Mở khi R có {ListAgent}, bị từ chối, ô chuyển sang {TeamLead}, chọn lại {ListAgent}, bấm Esc: hộp đóng ngay. Đã chạy thử trên bản chép: không có alertdialog.

Mục 5. `src/app/(app)/settings/members/member-dialogs.tsx:326`, low, source: bugs.
Nhánh catch (dòng 346-348) cố ý không đè dải kind "save-failed", còn các nhánh conflict (326), last-admin (331), 403 (335), 401 (339) và còn lại (341) gọi thẳng notify("screen", …). Đã chạy thử trên bản chép: sau 409 dải save-failed bị thay, mở lại hộp thì dải rỗng.

Mục 6. `_acceptance/doi-vai-khong-de-len-nhau/rang/hai-chieu.mjs:53`, medium, source: measurement.
Phép phá chỉ đổi điều kiện 'conflict' (member-dialogs.tsx:321), nên 409 rơi vào nhánh cuối và hiện COPY.failed, không phải COPY.lastAdmin. Ca đỏ ở tests/e2e-db/doi-vai-khong-de.spec.ts:204 và dừng tại đó; dòng 205 (phép phủ định duy nhất canh câu quản trị cuối cùng trong E2) chưa từng được chứng minh đỏ.

Mục 7. `src/modules/identity/members-http.test.ts:277`, low, source: measurement.
Vòng lặp chỉ hoán vị seen (dòng 282) và wanted; held luôn theo thứ tự chuẩn (dòng 286). Đã thử trên bản chép ngoài kho: bỏ chuẩn hoá phía held thì ca vẫn xanh. E5 chỉ chạy đúng ca này của tệp HTTP theo tên, và chỉ có một bộ hai vai, một bộ ba vai.

Mục 8. `tests/thanh-vien-khoa-bai.test.ts:151`, low, source: measurement.
ROLES_SEEN_SWAP.every(...) coi diff như túi dòng, dòng @@ bị lọc. Đã chạy với [...ROLES_SEEN_SWAP].reverse(): trả về [] (được cho qua). Ca tự kiểm dòng 261 chỉ thử thiếu và thừa một dòng.

Mục 9. `_acceptance/doi-vai-khong-de-len-nhau/rang/nem.mjs:58`, low, source: measurement.
11 mẫu KNOWN là chuỗi gõ tay; misread luôn đi qua messagesIn, trong khi phần vitest của dem.mjs đưa failureMessages của báo cáo JSON thẳng vào marked. Đã thử bốn lỗi vitest thật và cả bốn được phân loại đúng; đầu ra Playwright thật chưa thử.

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
