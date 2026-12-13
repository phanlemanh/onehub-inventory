# Review findings: khung-luoi-va-ngan-chi-tiet-3 (round 3)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Khung bang-hang-1024-sang cuộn dải thẻ trạng thái, không cuộn lưới: sai bước 2 của E11 ở cả sau/ và truoc/**
  Người dùng thấy gì: Một ảnh minh hoạ Bảng hàng ở khổ 1024 cho thấy dải thẻ trạng thái bị cuộn, còn bảng vẫn ở mép trái. Người duyệt xem ảnh này sẽ không thấy đúng cảnh bảng cuộn ngang ở giữa, nhưng sản phẩm chạy cho người dùng không bị ảnh hưởng.
  Căn cứ: Chỉ làm ảnh duyệt chưa đúng cảnh định chụp, người dùng cuối không gặp gì; chụp lại rẻ nhưng không đổi hành vi sản phẩm.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-3/evidence/chup-e11/zz-chup-e11.spec.ts.txt`
  severity: high
  Đề xuất: known-limits

- **Bước 3 của E11 đổi sang evidence/design-pass/, nhưng bộ ảnh này không có «cùng các khung» cho hơn nửa số 13 khung**
  Người dùng thấy gì: Với nhiều khung, người chấm không có bản bấm chủ kho đã duyệt để so, nên phần «khớp bản đã duyệt» chỉ so được trước và sau. Người dùng sản phẩm không thấy ảnh hưởng.
  Căn cứ: Chỉ làm yếu một bước kiểm của người chấm, không làm mất hay lộ dữ liệu của ai, và ghi rõ khung nào không có bản đối chiếu là đủ.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-3/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Bộ chạy chay.sh.txt chép spec DB từ scratchpad của phiên, tệp này không được commit**
  Người dùng thấy gì: Người khác khó chạy lại đúng cách đã chụp ảnh bằng chứng, vì một tệp trung gian không có trong kho. Người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Hậu quả rất nhẹ, chỉ ảnh hưởng việc tái hiện ảnh minh hoạ; ảnh đã có sẵn nên không đáng mở việc riêng.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-3/evidence/chup-e11/chay.sh.txt`
  severity: low
  Đề xuất: wont-fix

- **bang-hang-1024-sang.png is not scrolled to the middle: middle() scrolled the tab strip and the grid stayed at scrollLeft 0**
  Người dùng thấy gì: Ảnh Bảng hàng ở khổ 1024 không thể hiện bảng đang cuộn ngang ở giữa như bước duyệt yêu cầu. Người dùng thật vẫn cuộn bảng bình thường.
  Căn cứ: Lỗi chỉ nằm ở ảnh minh hoạ cho người duyệt, không ảnh hưởng người dùng, và chụp lại là xong.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-3/evidence/chup-e11/zz-chup-e11.spec.ts.txt`
  severity: high
  Đề xuất: known-limits

- **E11 step 3 now points to evidence/design-pass/ 'for the same frames', but most of the 13 frames have no counterpart there**
  Người dùng thấy gì: Nhiều khung không có bản chủ kho đã duyệt để so, nên người chấm có thể bị chặn hoặc phán đoán trên khung không ghép được. Sản phẩm người dùng không đổi.
  Căn cứ: Chỉ ảnh hưởng độ rõ của quy trình chấm, không gây mất dữ liệu hay lỗi cho người dùng, ghi chú là đủ.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-3/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 6 (đường dẫn hardcode ROOT): khung E11 chụp từ checkout cứng của tác giả, «trước» ghim ở main f1a80b3e cũ chứ không ở base d74769a0 của cây đang chấm**
  Người dùng thấy gì: Ảnh «trước» lấy từ một bản cũ của kho, nên khác biệt trước/sau lẫn cả thay đổi không thuộc lượt làm này. Người duyệt có thể đọc nhầm nguồn gốc thay đổi, người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ làm ảnh so sánh kém chính xác cho người duyệt, không đụng tới dữ liệu hay trải nghiệm người dùng, và có thể ghi rõ giới hạn.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-3/evidence/chup-e11/chay.sh.txt`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): bước «khớp bản bấm đã duyệt» trỏ tới evidence/design-pass/ «for the same frames», nhưng bộ đó thiếu phần lớn trong 13 khung**
  Người dùng thấy gì: Với nhiều khung, vế «khớp bản đã duyệt» không có gì để đối chiếu nhưng vẫn được coi là đã kiểm. Người dùng sản phẩm không thấy khác biệt.
  Căn cứ: Chỉ làm bằng chứng duyệt nói hơi quá so với thực tế, không gây hại cho người dùng, và ghi rõ khung nào chỉ so trước/sau là đủ.
  file: `_acceptance/khung-luoi-va-ngan-chi-tiet-3/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **AC-2b's list of required buttons leaves out the views button, though its comment says every button must be there (r2)**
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

## Chưa adversarial-verify (refuter chết)

(không có)

⚠ Cụm ngoài vùng phủ: 7/7 lỗi rơi vào file không bộ đo nào phủ (_acceptance/khung-luoi-va-ngan-chi-tiet-3/evidence/chup-e11/zz-chup-e11.spec.ts.txt, _acceptance/khung-luoi-va-ngan-chi-tiet-3/evals.yaml, _acceptance/khung-luoi-va-ngan-chi-tiet-3/evidence/chup-e11/chay.sh.txt) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
