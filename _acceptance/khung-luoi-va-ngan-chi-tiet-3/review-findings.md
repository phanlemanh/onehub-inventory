# Review findings: khung-luoi-va-ngan-chi-tiet-3 (round 5)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E8 paths miss touch-target.tsx, which now supplies the 44 px finger area that AC-7 measures**
  Người dùng thấy gì: Nếu sau này ai đó chỉ sửa phần vùng bấm của hai nút lưu trên điện thoại, bài kiểm có thể không được chạy lại và lỗi vùng bấm nhỏ đi sẽ lọt qua.
  Căn cứ: Nhẹ với người dùng hôm nay vì nút đang đúng; chỉ có rủi ro ở lần sửa sau và dễ bổ sung khi chạm tới.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-3/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **OutsidePhoneToolbar doc comment says the opposite of what the same commit does**
  Người dùng thấy gì: Người dùng không thấy gì khác; chỉ người sửa mã sau này có thể hiểu nhầm chiều cao hai nút lưu trên điện thoại.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; sửa một dòng chú thích khi tiện tay là đủ, không đáng mở việc riêng.
  file: `src/components/candidate/phone-list.tsx`
  severity: low
  Đề xuất: wont-fix

- **Shape 2 (hand-written fixture, no writer-to-reader round trip): the red test of the saves row's 'takes a finger' check in ap-0312 feeds tap: 36 directly, and the browser reader cannot produce that value**
  Người dùng thấy gì: Nếu vùng bấm của nút lưu trên điện thoại bị mất, một bài kiểm của hồ sơ khác có thể vẫn báo đạt, nên lỗi có thể không bị bắt ở đó.
  Căn cứ: Nút hiện đúng nên người dùng chưa gặp gì; chỉ là lưới an toàn yếu hơn, sửa bài kiểm sau không đắt và không mất dữ liệu.
  file: `tests/e2e-db/ap-0312.spec.ts`
  severity: high
  Đề xuất: known-limits

- **Shape 1 (measures the instruction, not the output): the 44 px finger area is read from the declared CSS height of ::before, not from the area that actually takes a tap**
  Người dùng thấy gì: Nếu hàng nút lưu trên điện thoại bị cắt mất phần vùng bấm, bài kiểm vẫn có thể báo đạt và người dùng sẽ khó bấm trúng nút.
  Căn cứ: Hiện nút đang đúng nên chưa ai gặp; hậu quả chỉ xảy ra nếu có sửa sai sau này, không mất dữ liệu và người dùng bấm lại được.
  file: `tests/e2e-db/khung-luoi-3.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **shortDay adds a second date formatter outside src/lib/format, the declared single place for turning dates into text (r4)**
  Người dùng thấy gì: Today the short date on the offers list shows correctly. If the date format of the app is changed later, the short date could quietly go back to the long form on narrow screens.
  Căn cứ: Nothing is wrong for users now and a format change is a rare, visible event that a reload or fix would resolve, so noting it as a known weak spot is enough.
  file: `src/modules/listings/ui/short-day.ts`
  severity: medium
  Đề xuất: known-limits

- **The width measurement behind the 414 px threshold is given as two different numbers (r4)**
  Người dùng thấy gì: Users see no difference. Only a developer reading the notes could be confused about which width was measured.
  Căn cứ: It affects no screen and no data, and the behaviour the owner approved is already tested, so fixing a note is not worth a separate task.
  file: `src/modules/listings/ui/listing-record-full.tsx`
  severity: low
  Đề xuất: wont-fix

- **Hai dòng của «Các lần chào» theo bề ngang màn hình (max-[414px]) chứ không theo bề ngang hồ sơ, nên giá · ngày vẫn bị cắt trong ngăn nổi hẹp (768–~1000 px) và cột ghim 320 px (r4)**
  Người dùng thấy gì: On a tablet-size screen, or when the record panel is squeezed narrow, the price and date of an offer can be cut off with dots. Opening the record on a wider screen or phone shows them in full.
  Căn cứ: Users can still read the full values by widening the panel or switching screen, nothing is lost, but it is the very cut-off this round meant to remove, so it deserves its own follow-up.
  file: `src/modules/listings/ui/listing-record-full.tsx`
  severity: medium
  Đề xuất: new-contract

- **Bốn khung E11-step3/9/10/11.png vẫn là ảnh «sau» vòng 3 đã bị từ chối, không khớp với sau/ vừa chụp lại (r4)**
  Người dùng thấy gì: No effect on the product. A reviewer opening these four pictures would see old, already rejected screens and could wrongly judge the current result.
  Căn cứ: Users never see these files, but a reviewer could be misled, so it should be written down; copying the right pictures is cheap if the owner wants it.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-3/evidence/E11-step3.png`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (quét lớp, thiếu đếm toàn phần): bộ lọc E11_ONLY có thể chụp 0 hoặc thiếu khung mà vẫn xanh (r4)**
  Người dùng thấy gì: No effect on users. The helper that takes review pictures could skip some pictures after a typo without warning.
  Căn cứ: It is a throwaway tool used by the team, any miss shows up when someone looks at the pictures, and nothing reaches users.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-3/evidence/chup-e11/zz-chup-e11.spec.ts.txt`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (assert không có đối chứng, không thể đỏ): holdsTable trong middle() đúng theo cách dựng nên luôn true (r4)**
  Người dùng thấy gì: No effect on users. One safety check in the picture-taking helper can never fail, so it adds no protection.
  Căn cứ: It only affects an internal evidence tool, the actual scrolling logic still guards the case, and fixing it brings no user benefit.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-3/evidence/chup-e11/zz-chup-e11.spec.ts.txt`
  severity: low
  Đề xuất: wont-fix

- **Dev indicator is turned off only for the plain e2e suite. The DB browser suite still has the badge over the same call-save button at 1024 (r3)**
  Người dùng thấy gì: Chỉ ảnh hưởng người chạy bài kiểm tự động có cơ sở dữ liệu: nhãn báo của môi trường dev có thể che nút Lưu cuộc gọi và làm bài kiểm đỏ giả. Người dùng thật không thấy gì.
  Căn cứ: Không chạm người dùng thật và không mất dữ liệu; chỉ làm bài kiểm nội bộ đỏ giả, chạy lại hoặc sửa sau đều rẻ.
  file: `playwright.db.config.ts`
  severity: medium
  Đề xuất: wont-fix

- **New env var E2E_DEV_INDICATOR is read in next.config.ts but not documented in .env.example (r3)**
  Người dùng thấy gì: Người đọc cấu hình sẽ không biết có một công tắc chỉ dùng cho bài kiểm tự động. Người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ là thiếu ghi chú cho người làm, không có hậu quả với người dùng, thêm lúc nào cũng được.
  file: `next.config.ts`
  severity: low
  Đề xuất: wont-fix

- **useScrollEdge không chạy lại khi lưới được gắn mới mà density và status không đổi, nên dải 12 px và vệt mờ D2 bị mất (r3)**
  Người dùng thấy gì: Trong hai tình huống hiếm (sàn đang trống vừa thêm căn đầu tiên, hoặc xoay máy tính bảng qua khổ rộng), bảng có thể thiếu dải cuộn ngang và vệt mờ cạnh phải, thanh cuộn đè lên dòng cuối. Dữ liệu vẫn đủ và dùng được.
  Căn cứ: Chỉ lỗi hiển thị nhẹ, không mất dữ liệu, tải lại trang là hết, và chỉ gặp ở tình huống hiếm.
  file: `src/components/candidate/data-region.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hộp thoại chuyển trạng thái mở từ hồ sơ (quick-edit) gộp 'conflict' thành 'fault', nên vẫn mở sau xung đột, trái với lưới (r3)**
  Người dùng thấy gì: Khi đổi trạng thái căn từ hồ sơ mà người khác vừa đổi trước, hộp thoại vẫn mở và mời gửi lại dựa trên trạng thái cũ, trong khi ở bảng thì hộp thoại đóng và hiện bản mới nhất.
  Căn cứ: Không mất dữ liệu vì máy chủ đã từ chối lần ghi xung đột, người dùng đóng hộp thoại và tải lại là xong; chỉ gây bối rối nhẹ ở tình huống hai người sửa cùng lúc.
  file: `src/modules/listings/ui/record-parts/quick-edit.tsx`
  severity: low
  Đề xuất: new-contract

- **AC-2b's list of required buttons leaves out the views button, though its comment says every button must be there (r2 · tệp đã đổi)**
  Người dùng thấy gì: If the «Góc nhìn» button vanished from a changed view's toolbar, this one check would not notice. Users see nothing wrong today; the same button is already checked on the other toolbar test.
  Căn cứ: Nothing is broken for users now and another check already covers this button, so the cost of fixing outweighs the small chance of a missed regression.
  file: `tests/e2e-db/khung-luoi-3.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Negative-only assertion with a handwritten fixture (shapes 4 and 2): the photo card's 'no building tile' check looks for a selector the real tile never had (r2)**
  Người dùng thấy gì: On the phone, a listing that has a photo should show the photo and no grey building square. The test that guards this could miss the grey square coming back, so that case is only weakly protected.
  Căn cứ: The owner already accepted this half as a known limit, and no listing in the sample data has a photo, so users cannot meet the problem today; a wrong card would be fixed by reloading after a later fix.
  file: `tests/khung-luoi-3.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **An e2e assertion in behavior.spec.ts can no longer fail: it still looks for the count in the toolbar, which this change emptied (r1)**
  Người dùng thấy gì: Người dùng không thấy gì khác đi. Chỉ là một bài kiểm tra ở màn báo lỗi không còn bắt được trường hợp số dòng bỗng hiện lại sai chỗ.
  Căn cứ: Không ảnh hưởng người dùng hôm nay, không mất dữ liệu, chỉ làm lưới an toàn mỏng đi; sửa sau rẻ vì chỉ đổi một dòng kiểm tra.
  file: `tests/e2e/behavior.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Quick edit leaves the status dialog open on a 409 conflict, unlike the grid, so the move can be re-sent from stale state (r1)**
  Người dùng thấy gì: Khi hai người cùng đổi trạng thái một căn và bị xung đột, hộp đổi trạng thái ở sửa nhanh vẫn mở với trạng thái cũ. Bấm lại có thể gửi một thay đổi dựa trên thông tin đã lỗi thời.
  Căn cứ: Chỉ xảy ra khi hai người sửa cùng lúc, người dùng đóng hộp và tải lại là thoát, nhưng bấm lại có thể ghi đè nhầm nên nên xử lý trong một việc riêng.
  file: `src/modules/listings/ui/record-parts/quick-edit.tsx`
  severity: low
  Đề xuất: new-contract

- **Shape 2 (fixture viết tay đúng khuôn bên đọc, không round-trip qua writer): mốc ho-so-can-khuon.moc.json sửa tay 91 → 69 (r1)**
  Người dùng thấy gì: Người dùng không thấy lỗi. Chỉ là một con số chuẩn dùng để so khuôn trang hồ sơ căn được sửa tay, nên bài so khuôn có thể khớp với số không được đo thật.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; rủi ro chỉ là bài kiểm tra kém tin cậy, chụp lại mốc sau là rẻ.
  file: `tests/e2e/ho-so-can-khuon.moc.json`
  severity: medium
  Đề xuất: known-limits

- **Khung bang-hang-1024-sang cuộn dải thẻ trạng thái, không cuộn lưới: sai bước 2 của E11 ở cả sau/ và truoc/ (r3)**
  Người dùng thấy gì: Một ảnh minh hoạ Bảng hàng ở khổ 1024 cho thấy dải thẻ trạng thái bị cuộn, còn bảng vẫn ở mép trái. Người duyệt xem ảnh này sẽ không thấy đúng cảnh bảng cuộn ngang ở giữa, nhưng sản phẩm chạy cho người dùng không bị ảnh hưởng.
  Căn cứ: Chỉ làm ảnh duyệt chưa đúng cảnh định chụp, người dùng cuối không gặp gì; chụp lại rẻ nhưng không đổi hành vi sản phẩm.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-3/evidence/chup-e11/zz-chup-e11.spec.ts.txt`
  severity: high
  Đề xuất: known-limits

- **Bước 3 của E11 đổi sang evidence/design-pass/, nhưng bộ ảnh này không có «cùng các khung» cho hơn nửa số 13 khung (r3 · tệp đã đổi)**
  Người dùng thấy gì: Với nhiều khung, người chấm không có bản bấm chủ kho đã duyệt để so, nên phần «khớp bản đã duyệt» chỉ so được trước và sau. Người dùng sản phẩm không thấy ảnh hưởng.
  Căn cứ: Chỉ làm yếu một bước kiểm của người chấm, không làm mất hay lộ dữ liệu của ai, và ghi rõ khung nào không có bản đối chiếu là đủ.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-3/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Bộ chạy chay.sh.txt chép spec DB từ scratchpad của phiên, tệp này không được commit (r3)**
  Người dùng thấy gì: Người khác khó chạy lại đúng cách đã chụp ảnh bằng chứng, vì một tệp trung gian không có trong kho. Người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Hậu quả rất nhẹ, chỉ ảnh hưởng việc tái hiện ảnh minh hoạ; ảnh đã có sẵn nên không đáng mở việc riêng.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-3/evidence/chup-e11/chay.sh.txt`
  severity: low
  Đề xuất: wont-fix

- **bang-hang-1024-sang.png is not scrolled to the middle: middle() scrolled the tab strip and the grid stayed at scrollLeft 0 (r3)**
  Người dùng thấy gì: Ảnh Bảng hàng ở khổ 1024 không thể hiện bảng đang cuộn ngang ở giữa như bước duyệt yêu cầu. Người dùng thật vẫn cuộn bảng bình thường.
  Căn cứ: Lỗi chỉ nằm ở ảnh minh hoạ cho người duyệt, không ảnh hưởng người dùng, và chụp lại là xong.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-3/evidence/chup-e11/zz-chup-e11.spec.ts.txt`
  severity: high
  Đề xuất: known-limits

- **E11 step 3 now points to evidence/design-pass/ 'for the same frames', but most of the 13 frames have no counterpart there (r3 · tệp đã đổi)**
  Người dùng thấy gì: Nhiều khung không có bản chủ kho đã duyệt để so, nên người chấm có thể bị chặn hoặc phán đoán trên khung không ghép được. Sản phẩm người dùng không đổi.
  Căn cứ: Chỉ ảnh hưởng độ rõ của quy trình chấm, không gây mất dữ liệu hay lỗi cho người dùng, ghi chú là đủ.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-3/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 6 (đường dẫn hardcode ROOT): khung E11 chụp từ checkout cứng của tác giả, «trước» ghim ở main f1a80b3e cũ chứ không ở base d74769a0 của cây đang chấm (r3)**
  Người dùng thấy gì: Ảnh «trước» lấy từ một bản cũ của kho, nên khác biệt trước/sau lẫn cả thay đổi không thuộc lượt làm này. Người duyệt có thể đọc nhầm nguồn gốc thay đổi, người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ làm ảnh so sánh kém chính xác cho người duyệt, không đụng tới dữ liệu hay trải nghiệm người dùng, và có thể ghi rõ giới hạn.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-3/evidence/chup-e11/chay.sh.txt`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): bước «khớp bản bấm đã duyệt» trỏ tới evidence/design-pass/ «for the same frames», nhưng bộ đó thiếu phần lớn trong 13 khung (r3 · tệp đã đổi)**
  Người dùng thấy gì: Với nhiều khung, vế «khớp bản đã duyệt» không có gì để đối chiếu nhưng vẫn được coi là đã kiểm. Người dùng sản phẩm không thấy khác biệt.
  Căn cứ: Chỉ làm bằng chứng duyệt nói hơi quá so với thực tế, không gây hại cho người dùng, và ghi rõ khung nào chỉ so trước/sau là đủ.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-3/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **AC-2b's list of required buttons leaves out the views button, though its comment says every button must be there (r2 · tệp đã đổi)**
  Người dùng thấy gì: If the «Góc nhìn» button vanished from a changed view's toolbar, this one check would not notice. Users see nothing wrong today; the same button is already checked on the other toolbar test.
  Căn cứ: Nothing is broken for users now and another check already covers this button, so the cost of fixing outweighs the small chance of a missed regression.
  file: `tests/e2e-db/khung-luoi-3.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Negative-only assertion with a handwritten fixture (shapes 4 and 2): the photo card's 'no building tile' check looks for a selector the real tile never had (r2)**
  Người dùng thấy gì: On the phone, a listing that has a photo should show the photo and no grey building square. The test that guards this could miss the grey square coming back, so that case is only weakly protected.
  Căn cứ: The owner already accepted this half as a known limit, and no listing in the sample data has a photo, so users cannot meet the problem today; a wrong card would be fixed by reloading after a later fix.
  file: `tests/khung-luoi-3.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **An e2e assertion in behavior.spec.ts can no longer fail: it still looks for the count in the toolbar, which this change emptied (r1)**
  Người dùng thấy gì: Người dùng không thấy gì khác đi. Chỉ là một bài kiểm tra ở màn báo lỗi không còn bắt được trường hợp số dòng bỗng hiện lại sai chỗ.
  Căn cứ: Không ảnh hưởng người dùng hôm nay, không mất dữ liệu, chỉ làm lưới an toàn mỏng đi; sửa sau rẻ vì chỉ đổi một dòng kiểm tra.
  file: `tests/e2e/behavior.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Quick edit leaves the status dialog open on a 409 conflict, unlike the grid, so the move can be re-sent from stale state (r1)**
  Người dùng thấy gì: Khi hai người cùng đổi trạng thái một căn và bị xung đột, hộp đổi trạng thái ở sửa nhanh vẫn mở với trạng thái cũ. Bấm lại có thể gửi một thay đổi dựa trên thông tin đã lỗi thời.
  Căn cứ: Chỉ xảy ra khi hai người sửa cùng lúc, người dùng đóng hộp và tải lại là thoát, nhưng bấm lại có thể ghi đè nhầm nên nên xử lý trong một việc riêng.
  file: `src/modules/listings/ui/record-parts/quick-edit.tsx`
  severity: low
  Đề xuất: new-contract

- **Shape 2 (fixture viết tay đúng khuôn bên đọc, không round-trip qua writer): mốc ho-so-can-khuon.moc.json sửa tay 91 → 69 (r1)**
  Người dùng thấy gì: Người dùng không thấy lỗi. Chỉ là một con số chuẩn dùng để so khuôn trang hồ sơ căn được sửa tay, nên bài so khuôn có thể khớp với số không được đo thật.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; rủi ro chỉ là bài kiểm tra kém tin cậy, chụp lại mốc sau là rẻ.
  file: `tests/e2e/ho-so-can-khuon.moc.json`
  severity: medium
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/4 lỗi rơi vào file không bộ đo nào phủ (_acceptance/khung-luoi-va-ngan-chi-tiet-3/evals.yaml, tests/e2e-db/ap-0312.spec.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
