## Trong hợp đồng

- **The ready-to-list button slot sits at the foot of part 4, not at its head** — `src/modules/listings/ui/listing-record-full.tsx:480` · medium · AC: AC-6
  The spec puts the `record-ready` slot at the head of part 4 (design/patterns/ho-so-can.md, Khe table: «Đầu phần 4 | record-ready»), and the code's own comments say the same («ready-to-list button at the part's head», «places its ready-to-list button on this line, beside the count»). But `frame["listing-confirmation"]` renders `<RecordSlotHead><RecordSlotAction slot=record-ready/></RecordSlotHead>` as the last child of the fragment. That puts it after the confirmation line, the earlier-listing note and the whole completeness block (Progress plus «Còn thiếu»). So when row 15 fills `ready.tsx`, «Sẵn sàng bán» will show below the part instead of at its head. E6 only checks that the button is visible and that its parent has no `data-buttons`, which is always true for RecordSlotHead, so no test catches where it sits.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Authorization and input: own-scope check fails open when a slot omits `mine`**
  Người dùng thấy gì: Nếu một hàng sau quên khai báo căn là của ai, nhân viên chỉ có quyền trên căn của mình vẫn có thể thấy một nút mà lẽ ra bị ẩn. Bấm vào thì máy chủ vẫn từ chối nên không lộ dữ liệu.
  Căn cứ: Hậu quả nhẹ vì máy chủ vẫn chặn, không mất hay lộ dữ liệu, và các hàng sau sẽ điền phần này nên sửa lúc đó còn rẻ.
  file: `src/modules/listings/ui/record-slot-action.tsx`
  severity: medium
  Đề xuất: known-limits
- **Design: the head «…» gets different slot data from the other slots**
  Người dùng thấy gì: Khi người dùng đã xem một lần chào cũ, nút «…» ở đầu hồ sơ có thể tác động lên lần chào mới nhất thay vì lần đang xem. Hiện chưa có việc thật nào gắn vào nút này.
  Căn cứ: Chưa có tính năng thật dùng nút này nên chưa ai gặp, và hàng 12 sẽ gặp rõ khi điền nên sửa sau không đắt.
  file: `src/modules/listings/ui/listing-record.tsx`
  severity: low
  Đề xuất: known-limits
- **Domain/language: one rule, two wordings for 'saving' in the same copy object**
  Người dùng thấy gì: Trong hồ sơ căn, hai nút lưu hiện chữ «Đang lưu» khác nhau, một có dấu ba chấm, một không. Chỉ lệch về câu chữ.
  Căn cứ: Chỉ là khác biệt nhỏ về chữ, không ảnh hưởng thao tác, và lát sau đã định chuyển các nút lưu về một chữ.
  file: `src/modules/listings/ui/record-copy.ts`
  severity: low
  Đề xuất: known-limits
- **Design/module boundary: the stand-in provider is on the listings module's public door**
  Người dùng thấy gì: Phần đứng thay chỉ dành cho trang thử có thể bị một màn thật vô tình dùng và đổi các nút trong hồ sơ. Hiện chưa có màn nào làm vậy.
  Căn cứ: Chỉ xảy ra nếu một lập trình viên cố ý dùng nhầm, người dùng không gặp, và bài kiểm tra hiện đã canh các tệp khung.
  file: `src/modules/listings/ui/index.tsx`
  severity: low
  Đề xuất: known-limits
- **chay.sh E1 hides the screen-register check's message when it fails**
  Người dùng thấy gì: Khi bước kiểm sổ màn đỏ, người chạy sẽ không thấy lý do. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Bước kiểm vẫn báo đỏ, chỉ thiếu lời giải thích cho người vận hành, và đọc lại bằng tay là ra.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh`
  severity: medium
  Đề xuất: wont-fix
- **The record head «…» always gets the newest listing, even when the body shows an earlier one**
  Người dùng thấy gì: Sau khi xem một lần chào cũ, các nút trong thân hồ sơ theo lần chào đó nhưng nút «…» ở đầu vẫn theo lần chào mới nhất.
  Căn cứ: Chưa có việc thật gắn vào nên chưa ai bị ảnh hưởng, và sửa dễ hơn khi hàng 12 điền việc.
  file: `src/modules/listings/ui/listing-record.tsx`
  severity: low
  Đề xuất: known-limits
- **Assertion âm-tính-một-mình (hình 4): E6 kiểm 'phần 4 một nút cùng dòng tên' bằng một toBeNull lúc nào cũng đúng**
  Người dùng thấy gì: Bài kiểm vị trí nút ở phần 4 không bắt được lỗi bố cục nếu nút lệch khỏi dòng tên. Người dùng có thể thấy nút sai chỗ mà bài vẫn xanh.
  Căn cứ: Không mất dữ liệu, chỉ là lưới kiểm thưa nên lỗi bố cục có thể lọt, và người dùng tự thấy được.
  file: `tests/e2e/ho-so-can-khuon.spec.ts`
  severity: high
  Đề xuất: known-limits
- **Assert 'chuỗi có mặt' khi lời hứa là quan hệ (hình 3): E7 hứa đúng một nút đặc nhưng primariesWrong cho qua khi không có nút nào**
  Người dùng thấy gì: Nếu nút chính ở đáy ngăn biến mất, bài kiểm vẫn xanh. Người dùng Trưởng nhóm khi đó mất nút chính mà không ai báo.
  Căn cứ: Chỉ rủi ro nếu về sau có thay đổi làm mất nút, người dùng tự thấy và tải lại không giúp, nhưng lỗi sẽ lộ ngay khi hàng sau điền khe.
  file: `tests/e2e/ho-so-can-khuon.spec.ts`
  severity: high
  Đề xuất: known-limits
- **Assert quan hệ bị nới (hình 3): E3 hứa SHA mốc là merge-base nhưng bài chỉ kiểm 'là tổ tiên'**
  Người dùng thấy gì: Mốc so sánh bố cục có thể lấy từ một điểm cũ hơn điểm đáng lẽ dùng, nên so sánh có thể kém chặt. Người dùng không thấy gì.
  Căn cứ: Chỉ làm bài so sánh kém chặt, không ảnh hưởng người dùng, sửa sau không đắt.
  file: `tests/e2e/ho-so-can-khuon.spec.ts`
  severity: high
  Đề xuất: known-limits
- **Fixture viết tay đúng khuôn bên đọc (hình 2): E4 kiểm bảng SLOT_FILES chép tay, không đọc order.ts**
  Người dùng thấy gì: Bài kiểm mỗi khe một tệp riêng chạy trên bảng chép tay, nên nếu hai khe dùng chung một tệp thì có thể không bị bắt. Người dùng không thấy ngay.
  Căn cứ: Chỉ làm lưới kiểm thưa cho lập trình viên, không ảnh hưởng người dùng, và sai sót sẽ lộ lúc các hàng điền khe.
  file: `src/modules/listings/ui/record-parts/khuon.test.tsx`
  severity: high
  Đề xuất: known-limits
- **Tuyên quét lớp nhưng chỉ có điểm-case (hình 5): E15 hứa 'không tệp nào dưới src/modules/**' nhưng chỉ quét một danh sách tay**
  Người dùng thấy gì: Bài kiểm chỉ canh một số tệp, nên phần đứng thay chỉ dành cho trang thử có thể lọt sang tệp khác mà không bị báo.
  Căn cứ: Chỉ là lưới kiểm thưa, chưa có tệp nào làm vậy, người dùng chưa gặp và sửa sau không đắt.
  file: `src/modules/listings/ui/record-parts/khuon.test.tsx`
  severity: high
  Đề xuất: known-limits
- **Đo chỉ dẫn thay vì đầu ra (hình 1): E15 coi vị trí chuỗi NODE_ENV trong page.tsx là bằng chứng trang thử bị chặn ở production**
  Người dùng thấy gì: Trang thử có thể không bị chặn ở bản thật mà bài kiểm vẫn xanh nếu mã được viết lại theo cách khác. Hiện mã đang chặn đúng.
  Căn cứ: Hiện trang thử vẫn bị chặn đúng nên người dùng không bị ảnh hưởng, chỉ là cách kiểm gián tiếp.
  file: `src/modules/listings/ui/record-parts/khuon.test.tsx`
  severity: medium
  Đề xuất: known-limits
- **Assert 'chuỗi có mặt' khi lời hứa là quan hệ (hình 3): E5 kiểm tiêu điểm và tên «…» chỉ bằng dạng chữ, không bằng mã căn**
  Người dùng thấy gì: Bài kiểm tiêu điểm vào tên căn chỉ xét có một tiêu đề, không xét đúng căn đang mở, và chưa chạy cả hai lối mở bằng phím và chuột.
  Căn cứ: Chỉ là lưới kiểm thưa, hành vi thật chưa thấy sai, và bổ sung sau không đắt.
  file: `tests/e2e/ho-so-can-khuon.spec.ts`
  severity: medium
  Đề xuất: known-limits
- **Assertion âm-tính-một-mình (hình 4): thông điệp đỏ của E1 không được ghim, và ca 'xoá dòng Lịch sử' cho thông điệp khác hợp đồng**
  Người dùng thấy gì: Khi ai đó xoá một dòng khỏi bảng thứ tự, thông báo lỗi nói khác với lời hứa trong hợp đồng, nhưng bài kiểm vẫn đỏ.
  Căn cứ: Lỗi vẫn bị bắt, chỉ khác lời nhắn, người dùng cuối không thấy và sửa không đáng công.
  file: `src/modules/listings/ui/record-parts/khuon.test.tsx`
  severity: medium
  Đề xuất: wont-fix

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
