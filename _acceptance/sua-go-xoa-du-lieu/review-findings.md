# Review findings: sua-go-xoa-du-lieu (round 12)

## Trong hợp đồng

Không có phát hiện nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Form sửa chủ nhà viết lại luật kiểm liên hệ thay vì dùng contactInputProblems, nên thiếu luật «tối đa năm số» và «số trùng»**
  Người dùng thấy gì: Khi sửa chủ nhà trong hồ sơ căn, nếu gõ số thứ sáu hoặc gõ một số hai lần thì form vẫn cho lưu, rồi báo lỗi chung chung và không chỉ ra ô nào sai.
  Căn cứ: Không mất dữ liệu và người dùng tự sửa lại được, chỉ khó chịu vì câu báo lỗi không chỉ đúng chỗ.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: medium
  Đề xuất: known-limits

- **Module contacts đọc thẳng bảng `listings` của module listings, trái luật ranh giới module và quyết định 0063**
  Người dùng thấy gì: Người dùng không thấy gì khác; chỉ là phần liên hệ đang dựa ngầm vào luật đọc căn của phần khác, dễ lệch khi phần kia đổi.
  Căn cứ: Không ảnh hưởng người dùng hiện tại và đã được hoãn có ghi sổ; chỉ là nợ kỹ thuật cần ghi lại.
  file: `src/modules/contacts/contacts-http.ts`
  severity: low
  Đề xuất: known-limits

- **Cách tính «ngày ở Việt Nam» bị viết thêm một bản trong contacts**
  Người dùng thấy gì: Hiện người dùng không gặp gì; hai nơi tính ngày cho cùng kết quả, chỉ có nguy cơ lệch nhau về sau.
  Căn cứ: Chưa gây lỗi nào cho người dùng, sửa tốn công gộp mà lợi ích nhỏ nên chấp nhận và ghi vết.
  file: `src/modules/contacts/vn-day.ts`
  severity: low
  Đề xuất: wont-fix

- **Sửa chủ nhà trong hồ sơ căn: chữ đã gõ bị bỏ im lặng khi rời hồ sơ, hoặc khi bấm «Sửa» ở chủ nhà khác**
  Người dùng thấy gì: Đang sửa tên hoặc số chủ nhà mà đóng hồ sơ, nhấn Esc, chuyển căn khác hoặc bấm Sửa ở chủ nhà khác thì chữ đã gõ mất luôn, không có lời hỏi.
  Căn cứ: Chỉ mất phần chưa lưu, gõ lại được trong vài giây, bản đã lưu không bị ảnh hưởng.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: medium
  Đề xuất: known-limits

- **Dòng liên hệ đã gỡ (muted) vẫn mở ô sửa tên, nhưng ô ấy trống rỗng**
  Người dùng thấy gì: Trưởng nhóm chọn ô tên của một dòng đã gỡ rồi bấm Enter hoặc gõ chữ thì hiện một khung trống không có ô nhập, và chữ vừa gõ biến mất.
  Căn cứ: Chỉ gây khó hiểu cho Trưởng nhóm, không mất dữ liệu thật, đóng khung đi là xong và việc xoá dòng ấy vẫn làm được.
  file: `src/modules/contacts/ui/contacts-grid.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng thiếu phần tử): bảng «every way through one request» không có câu trả lời bị mất; thêm hàng ấy thì 6 ô đỏ**
  Người dùng thấy gì: Nếu việc xoá đã xong ở máy chủ nhưng câu trả lời bị mất giữa đường, màn có thể để người còn lại trên lưới mà không có câu nhắc nên làm gì tiếp.
  Căn cứ: Chỉ xảy ra khi mạng hoặc máy chủ trục trặc đúng lúc, người dùng tải lại trang là thấy đúng trạng thái và không lộ dữ liệu.
  file: `src/modules/contacts/ui/erase-paths.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt» trong khi lời hứa là THỨ TỰ): ca «what an erase left stays when another number is typed, and comes first» không đo thứ tự**
  Người dùng thấy gì: Người dùng không gặp lỗi; chỉ là nếu sau này thứ tự các dòng còn lại bị đảo thì bộ thử không báo.
  Căn cứ: Không có hậu quả cho người dùng và thứ tự nào cũng dùng được, nên chấp nhận.
  file: `src/modules/contacts/ui/erase-item.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 5 (tuyên cả lớp, chỉ có một điểm): ca «a muted row stands above the list, past every filter and sort» không đặt kiểu sắp xếp nào**
  Người dùng thấy gì: Chưa thấy lỗi thật; nhưng nếu dòng mờ bị chôn khi người dùng sắp xếp thì câu nhắc «các dòng ấy ở đầu danh sách» sẽ sai mà không ai biết.
  Căn cứ: Chưa có lỗi xảy ra, chỉ là thiếu lưới bảo vệ cho một lời hứa nhỏ trên màn.
  file: `tests/data-region-muted.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, thiếu một phần tử): ca «the erase trace and the removal mark …, none of them personal data» kiểm `pii` ở 4 trên 5 trường**
  Người dùng thấy gì: Người dùng không gặp gì; chỉ là nếu trường ghi người xoá căn bị khai nhầm là dữ liệu cá nhân thì bộ thử không phát hiện.
  Căn cứ: Rủi ro rất nhỏ, sửa không đáng và đã được chấp nhận ở vòng trước.
  file: `tests/sua-go-xoa-du-lieu-mo-hinh.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (không ghim thông điệp): pha-thu.mjs tính «đỏ đúng» khi ca bị ghim hỏng vì bất kỳ lý do gì**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng; chỉ là phép thử phá có thể báo đúng dù ca hỏng vì lý do khác, nên độ tin cậy của bằng chứng giảm.
  Căn cứ: Chỉ làm bằng chứng nghiệm thu kém chặt, không đụng tới sản phẩm, đã ghi nhận từ vòng 11.
  file: `_acceptance/sua-go-xoa-du-lieu/rang/pha-thu.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên chặn ca bị đổi tên, chỉ đếm theo tệp): dem-ca.mjs không thấy một vế rỗng của bộ lọc `-t "a|b|c"`**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng; chỉ là nếu một ca thử bị đổi tên thì bước nghiệm thu vẫn xanh mà không ai hay.
  Căn cứ: Chưa mất phép đo nào và không đụng sản phẩm, chỉ cần ghi lại để lần sau chú ý.
  file: `_acceptance/sua-go-xoa-du-lieu/rang/dem-ca.mjs`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

⚠ Cụm ngoài vùng phủ: 3/11 lỗi rơi vào file không bộ đo nào phủ (tests/data-region-muted.test.tsx, _acceptance/sua-go-xoa-du-lieu/rang/pha-thu.mjs, _acceptance/sua-go-xoa-du-lieu/rang/dem-ca.mjs) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
