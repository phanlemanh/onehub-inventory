# Review findings: khung-luoi-va-ngan-chi-tiet-2 (round 6)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Authorization (check 6): slot buttons default to «own record» when ownership is not given**
  Người dùng thấy gì: Khi một hàng sau thêm nút vào hồ sơ căn mà quên khai báo ai giữ căn, người chỉ được thao tác trên căn của mình vẫn có thể thấy nút ở căn của đồng nghiệp. Bấm vào vẫn bị hệ thống từ chối.
  Căn cứ: Hiện chưa có nút nào bị ảnh hưởng, người dùng chỉ thấy thừa một nút và việc ghi vẫn bị chặn ở phía máy chủ, nên nhẹ và có thể ghi lại để các hàng sau lưu ý.
  file: `src/modules/listings/ui/record-slot-action.tsx`
  severity: medium
  Đề xuất: known-limits

- **«…» rule (design/behaviors.md): the record head's «…» drops `destructive`**
  Người dùng thấy gì: Nếu sau này có một việc xoá được đặt vào menu «…» của hồ sơ căn, nó sẽ hiện như việc thường, không nằm cuối, không màu đỏ và chạy ngay không hỏi lại.
  Căn cứ: Hiện chưa có việc xoá nào trong menu nên người dùng chưa gặp gì, và lỗi chỉ lộ khi một hàng sau thêm việc xoá, lúc đó sửa còn rẻ.
  file: `src/modules/listings/ui/record-more-menu.tsx`
  severity: low
  Đề xuất: known-limits

- **Design (check 9): photos slot calls a component as a plain function**
  Người dùng thấy gì: Khi hàng ảnh thay phần đứng thay bằng phần thật, phần ảnh của hồ sơ căn có thể báo lỗi khó truy ra và không hiện được.
  Căn cứ: Chưa ảnh hưởng người dùng ở bản hiện tại, chỉ có thể xảy ra khi hàng ảnh vào; tải lại không chữa được nhưng lỗi sẽ bị phát hiện ngay khi hàng ấy thử, nên nên ghi lại để hàng đó biết.
  file: `src/modules/listings/ui/listing-record-full.tsx`
  severity: low
  Đề xuất: known-limits

- **E1: when the screen-register check fails, its output is swallowed and the script exits with no message**
  Người dùng thấy gì: Người dùng cuối không bị ảnh hưởng. Khi kiểm tra sổ màn thất bại, người chấm chỉ thấy lỗi trống mà không biết lý do.
  Căn cứ: Không đụng tới người dùng và phép kiểm vẫn đỏ đúng khi sai, chỉ làm người chấm mất thêm ít phút tìm nguyên nhân, nên chấp nhận.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh`
  severity: low
  Đề xuất: wont-fix

- **Assertion âm-tính-một-mình (hình dạng 4): E12 trong chay.sh chỉ khẳng định 'không có diff', không có ca đỏ đối chứng**
  Người dùng thấy gì: Phép kiểm xác nhận không có tệp bộ kit nào bị sửa chưa có ca thử chứng minh nó thật sự đỏ khi tệp bị sửa, nên có thể báo xanh nhầm nếu lệnh gõ sai. Người dùng không thấy ảnh hưởng trực tiếp.
  Căn cứ: Không ảnh hưởng người dùng cuối, chỉ làm giảm độ tin của một chốt chặn nội bộ, và thêm ca đối chứng sau này khá rẻ.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **Design: non-null assertion on the newest listing in the head slot (r5)**
  Người dùng thấy gì: Nếu một căn chưa có lần chào nào, nút «…» ở đầu hồ sơ có thể nhận dữ liệu rỗng. Hôm nay chưa ai thấy lỗi vì menu đang trống, nhưng hàng sau thêm việc vào đó thì hồ sơ căn như vậy có thể hỏng.
  Căn cứ: Hiện không ảnh hưởng người dùng nào và chỉ thành lỗi khi hàng sau dùng đến chỗ này, nên ghi lại để hàng ấy tự xử lý rồi sửa lúc đó vẫn rẻ.
  file: `src/modules/listings/ui/listing-record.tsx`
  severity: low
  Đề xuất: known-limits

- **E3's red self-check on baseline provenance can never fail (r5 · tệp đã đổi)**
  Người dùng thấy gì: Bước tự kiểm tra gốc của bản so sánh chiều cao luôn báo qua, nên nếu bản gốc bị chọn sai thì bài so sánh vẫn có thể xanh. Người dùng không thấy gì khác, nhưng độ tin của bài chấm giảm.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; chỉ làm một bài chấm nội bộ bớt chặt, ghi lại rồi sửa sau rất rẻ.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4: phép đối chứng đỏ của nguồn gốc mốc E3 không chạm phép đo tổ tiên (r5 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm tra nguồn gốc của mốc so sánh chỉ có một ca đúng mà không có ca sai thật, nên có thể bỏ lọt mốc chọn sai. Người dùng không thấy ảnh hưởng nào trên màn.
  Căn cứ: Chỉ làm bài chấm nội bộ kém chặt, không mất dữ liệu và không chạm người dùng; sửa sau rẻ nên ghi lại là đủ.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Gate card and evidence page claim the round-3 result is all green, but the code has changed since and CI was red (r4 · tệp đã đổi)**
  Người dùng thấy gì: Thẻ trình chủ kho nói mọi phép đo đều xanh, nhưng mã đã đổi sau đó và một lần chạy kiểm tự động từng đỏ. Chủ kho có thể ký dựa trên bằng chứng cũ hơn bản thật.
  Căn cứ: Không ảnh hưởng người dùng cuối của hồ sơ căn, chỉ làm chủ kho đọc bằng chứng cũ; dựng lại trang sau một lượt chấm mới là rẻ và làm được bất cứ lúc nào.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-2/card-plain.json`
  severity: medium
  Đề xuất: known-limits

- **Card says three rounds failed, but only two did; round 3 is the passing one (r4 · tệp đã đổi)**
  Người dùng thấy gì: Thẻ trình ghi ba lượt đầu đỏ trong khi thật ra chỉ hai lượt đỏ. Người đọc thấy một câu tự mâu thuẫn nhưng không hiểu sai kết quả sản phẩm.
  Căn cứ: Chỉ là một câu chữ sai nhẹ trên trang nội bộ, không mất dữ liệu và không đổi điều người dùng thấy; công sửa lớn hơn hậu quả.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-2/card.html`
  severity: low
  Đề xuất: wont-fix

- **Resources section of the evidence page reports zero grading rounds and zero tokens (r4 · tệp đã đổi)**
  Người dùng thấy gì: Trang bằng chứng ghi 0 lượt chấm và 0 token trong khi thật ra đã chấm ba lượt. Chủ kho nhìn con số chi phí sai.
  Căn cứ: Chỉ sai số liệu thống kê chi phí trên trang nội bộ, không ảnh hưởng người dùng sản phẩm và không quyết định việc ký.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-2/evidence-page.html`
  severity: low
  Đề xuất: wont-fix

- **Assert quan hệ bị nới (hình dạng 3): eval hứa mốc là merge-base nhưng chỉ đo 'là tổ tiên của merge-base' (r4 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm mốc so sánh chiều cao cho qua cả một mốc cũ hơn dự định. Nếu mốc sai thì phép so sánh với bản trên main có thể không đúng bản cần so mà vẫn xanh.
  Căn cứ: Chỉ làm bài kiểm lỏng hơn lời hứa, người dùng không thấy gì sai ngay; có thể siết lại sau mà không mất dữ liệu.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Fixture viết tay đúng khuôn bên đọc (hình dạng 2): trường platform được chèn tay vào tệp mốc, bên ghi không bao giờ làm mới trường này (r4)**
  Người dùng thấy gì: Nhãn hệ máy trong tệp mốc chiều cao được gõ tay. Nếu chụp lại mốc trên máy khác, phép so chiều cao có thể so sai hoặc bị bỏ qua mà bài vẫn xanh.
  Căn cứ: Rủi ro chỉ xảy ra khi chụp lại mốc trên máy khác, không chạm người dùng cuối và tự lộ ra khi đó; ghi lại để người chụp mốc biết là đủ.
  file: `tests/e2e/ho-so-can-khuon.moc.json`
  severity: medium
  Đề xuất: known-limits

- **Authorization and input: own-scope check opens by default when a slot leaves out `mine` (r3)**
  Người dùng thấy gì: Khi các hàng sau điền nút vào hồ sơ căn mà quên khai báo đây có phải căn của chính mình không, một nhân viên chỉ được làm việc trên căn của mình có thể thấy nút trên căn của đồng nghiệp.
  Căn cứ: Hiện chưa có nút thật nào bị lộ vì các khe còn rỗng; rủi ro chỉ xuất hiện khi hàng sau điền khe, và sửa lúc đó rẻ.
  file: `src/modules/listings/ui/record-slot-action.tsx`
  severity: medium
  Đề xuất: known-limits

- **Design: slot hooks are called through a variable, so the rules-of-hooks lint cannot check them (r3)**
  Người dùng thấy gì: Người dùng chưa gặp gì hôm nay. Về sau nếu các hàng thêm nút theo cách dễ vỡ, hồ sơ căn có thể báo lỗi hoặc nút nhảy lung tung.
  Căn cứ: Hôm nay không ảnh hưởng ai, nếu lỗi xảy ra thì tải lại trang là hết, và việc chặn sớm có thể làm cùng lúc với các hàng điền khe.
  file: `src/modules/listings/ui/record-slot-action.tsx`
  severity: low
  Đề xuất: known-limits

- **Design: the head «…» always gets the newest listing, by a non-null assertion (r3)**
  Người dùng thấy gì: Nếu người dùng đang xem một lần chào cũ mà bấm «…» ở đầu hồ sơ, việc có thể áp lên lần chào mới nhất thay vì lần đang xem. Căn chưa có lần chào nào thì có thể lỗi.
  Căn cứ: Hiện «…» chưa có việc thật nào nên chưa làm sai dữ liệu; hàng 12 cần chốt lần chào nào khi thêm việc và sửa lúc đó rẻ.
  file: `src/modules/listings/ui/listing-record.tsx`
  severity: low
  Đề xuất: known-limits

- **E14 sets a capture flag that turns off the record guard for the whole signed-in suite (r3 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng cuối không thấy gì. Khi chạy bài kiểm này, bộ thử không còn bắt được việc ghi nhầm vào thư mục hồ sơ nghiệm thu.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu thật, chỉ làm bài kiểm yếu đi trong lần chạy có chụp; chạy tuần tự hai việc là xử lý được.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **PhotosPart calls the slot component as a plain function, so its empty check covers only a direct null (r3)**
  Người dùng thấy gì: Khi hàng ảnh được điền mà căn không có ảnh, đầu hồ sơ có thể để một khoảng trống thừa. Một số cách viết phần ảnh cũng có thể làm hồ sơ báo lỗi.
  Căn cứ: Hôm nay khe rỗng không để lại gì; lỗi chỉ là khoảng trống nhìn thấy, tải lại không mất dữ liệu, và hàng 15 có thể sửa khi điền khe.
  file: `src/modules/listings/ui/listing-record-full.tsx`
  severity: medium
  Đề xuất: known-limits

- **Authorization and input: own-scope check fails open when a slot omits `mine` (r1)**
  Người dùng thấy gì: Nếu một hàng sau quên khai báo căn là của ai, nhân viên chỉ có quyền trên căn của mình vẫn có thể thấy một nút mà lẽ ra bị ẩn. Bấm vào thì máy chủ vẫn từ chối nên không lộ dữ liệu.
  Căn cứ: Hậu quả nhẹ vì máy chủ vẫn chặn, không mất hay lộ dữ liệu, và các hàng sau sẽ điền phần này nên sửa lúc đó còn rẻ.
  file: `src/modules/listings/ui/record-slot-action.tsx`
  severity: medium
  Đề xuất: known-limits

- **Design: the head «…» gets different slot data from the other slots (r1)**
  Người dùng thấy gì: Khi người dùng đã xem một lần chào cũ, nút «…» ở đầu hồ sơ có thể tác động lên lần chào mới nhất thay vì lần đang xem. Hiện chưa có việc thật nào gắn vào nút này.
  Căn cứ: Chưa có tính năng thật dùng nút này nên chưa ai gặp, và hàng 12 sẽ gặp rõ khi điền nên sửa sau không đắt.
  file: `src/modules/listings/ui/listing-record.tsx`
  severity: low
  Đề xuất: known-limits

- **Domain/language: one rule, two wordings for 'saving' in the same copy object (r1)**
  Người dùng thấy gì: Trong hồ sơ căn, hai nút lưu hiện chữ «Đang lưu» khác nhau, một có dấu ba chấm, một không. Chỉ lệch về câu chữ.
  Căn cứ: Chỉ là khác biệt nhỏ về chữ, không ảnh hưởng thao tác, và lát sau đã định chuyển các nút lưu về một chữ.
  file: `src/modules/listings/ui/record-copy.ts`
  severity: low
  Đề xuất: known-limits

- **Design/module boundary: the stand-in provider is on the listings module's public door (r1)**
  Người dùng thấy gì: Phần đứng thay chỉ dành cho trang thử có thể bị một màn thật vô tình dùng và đổi các nút trong hồ sơ. Hiện chưa có màn nào làm vậy.
  Căn cứ: Chỉ xảy ra nếu một lập trình viên cố ý dùng nhầm, người dùng không gặp, và bài kiểm tra hiện đã canh các tệp khung.
  file: `src/modules/listings/ui/index.tsx`
  severity: low
  Đề xuất: known-limits

- **chay.sh E1 hides the screen-register check's message when it fails (r1 · tệp đã đổi)**
  Người dùng thấy gì: Khi bước kiểm sổ màn đỏ, người chạy sẽ không thấy lý do. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Bước kiểm vẫn báo đỏ, chỉ thiếu lời giải thích cho người vận hành, và đọc lại bằng tay là ra.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh`
  severity: medium
  Đề xuất: wont-fix

- **The record head «…» always gets the newest listing, even when the body shows an earlier one (r1)**
  Người dùng thấy gì: Sau khi xem một lần chào cũ, các nút trong thân hồ sơ theo lần chào đó nhưng nút «…» ở đầu vẫn theo lần chào mới nhất.
  Căn cứ: Chưa có việc thật gắn vào nên chưa ai bị ảnh hưởng, và sửa dễ hơn khi hàng 12 điền việc.
  file: `src/modules/listings/ui/listing-record.tsx`
  severity: low
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình (hình 4): E6 kiểm 'phần 4 một nút cùng dòng tên' bằng một toBeNull lúc nào cũng đúng (r1)**
  Người dùng thấy gì: Bài kiểm vị trí nút ở phần 4 không bắt được lỗi bố cục nếu nút lệch khỏi dòng tên. Người dùng có thể thấy nút sai chỗ mà bài vẫn xanh.
  Căn cứ: Không mất dữ liệu, chỉ là lưới kiểm thưa nên lỗi bố cục có thể lọt, và người dùng tự thấy được.
  file: `tests/e2e/ho-so-can-khuon.spec.ts`
  severity: high
  Đề xuất: known-limits

- **Assert 'chuỗi có mặt' khi lời hứa là quan hệ (hình 3): E7 hứa đúng một nút đặc nhưng primariesWrong cho qua khi không có nút nào (r1)**
  Người dùng thấy gì: Nếu nút chính ở đáy ngăn biến mất, bài kiểm vẫn xanh. Người dùng Trưởng nhóm khi đó mất nút chính mà không ai báo.
  Căn cứ: Chỉ rủi ro nếu về sau có thay đổi làm mất nút, người dùng tự thấy và tải lại không giúp, nhưng lỗi sẽ lộ ngay khi hàng sau điền khe.
  file: `tests/e2e/ho-so-can-khuon.spec.ts`
  severity: high
  Đề xuất: known-limits

- **Assert quan hệ bị nới (hình 3): E3 hứa SHA mốc là merge-base nhưng bài chỉ kiểm 'là tổ tiên' (r1)**
  Người dùng thấy gì: Mốc so sánh bố cục có thể lấy từ một điểm cũ hơn điểm đáng lẽ dùng, nên so sánh có thể kém chặt. Người dùng không thấy gì.
  Căn cứ: Chỉ làm bài so sánh kém chặt, không ảnh hưởng người dùng, sửa sau không đắt.
  file: `tests/e2e/ho-so-can-khuon.spec.ts`
  severity: high
  Đề xuất: known-limits

- **Fixture viết tay đúng khuôn bên đọc (hình 2): E4 kiểm bảng SLOT_FILES chép tay, không đọc order.ts (r1)**
  Người dùng thấy gì: Bài kiểm mỗi khe một tệp riêng chạy trên bảng chép tay, nên nếu hai khe dùng chung một tệp thì có thể không bị bắt. Người dùng không thấy ngay.
  Căn cứ: Chỉ làm lưới kiểm thưa cho lập trình viên, không ảnh hưởng người dùng, và sai sót sẽ lộ lúc các hàng điền khe.
  file: `src/modules/listings/ui/record-parts/khuon.test.tsx`
  severity: high
  Đề xuất: known-limits

- **Tuyên quét lớp nhưng chỉ có điểm-case (hình 5): E15 hứa 'không tệp nào dưới src/modules/**' nhưng chỉ quét một danh sách tay (r1)**
  Người dùng thấy gì: Bài kiểm chỉ canh một số tệp, nên phần đứng thay chỉ dành cho trang thử có thể lọt sang tệp khác mà không bị báo.
  Căn cứ: Chỉ là lưới kiểm thưa, chưa có tệp nào làm vậy, người dùng chưa gặp và sửa sau không đắt.
  file: `src/modules/listings/ui/record-parts/khuon.test.tsx`
  severity: high
  Đề xuất: known-limits

- **Đo chỉ dẫn thay vì đầu ra (hình 1): E15 coi vị trí chuỗi NODE_ENV trong page.tsx là bằng chứng trang thử bị chặn ở production (r1)**
  Người dùng thấy gì: Trang thử có thể không bị chặn ở bản thật mà bài kiểm vẫn xanh nếu mã được viết lại theo cách khác. Hiện mã đang chặn đúng.
  Căn cứ: Hiện trang thử vẫn bị chặn đúng nên người dùng không bị ảnh hưởng, chỉ là cách kiểm gián tiếp.
  file: `src/modules/listings/ui/record-parts/khuon.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Assert 'chuỗi có mặt' khi lời hứa là quan hệ (hình 3): E5 kiểm tiêu điểm và tên «…» chỉ bằng dạng chữ, không bằng mã căn (r1)**
  Người dùng thấy gì: Bài kiểm tiêu điểm vào tên căn chỉ xét có một tiêu đề, không xét đúng căn đang mở, và chưa chạy cả hai lối mở bằng phím và chuột.
  Căn cứ: Chỉ là lưới kiểm thưa, hành vi thật chưa thấy sai, và bổ sung sau không đắt.
  file: `tests/e2e/ho-so-can-khuon.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình (hình 4): thông điệp đỏ của E1 không được ghim, và ca 'xoá dòng Lịch sử' cho thông điệp khác hợp đồng (r1)**
  Người dùng thấy gì: Khi ai đó xoá một dòng khỏi bảng thứ tự, thông báo lỗi nói khác với lời hứa trong hợp đồng, nhưng bài kiểm vẫn đỏ.
  Căn cứ: Lỗi vẫn bị bắt, chỉ khác lời nhắn, người dùng cuối không thấy và sửa không đáng công.
  file: `src/modules/listings/ui/record-parts/khuon.test.tsx`
  severity: medium
  Đề xuất: wont-fix

⚠ Cụm ngoài vùng phủ: 2/5 lỗi rơi vào file không bộ đo nào phủ (_acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
