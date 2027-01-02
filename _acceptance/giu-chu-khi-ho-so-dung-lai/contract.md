---
schema_version: 1
feature: Đang gõ dở trong hồ sơ một căn mà lọc trạng thái, xoay điện thoại hay đổi dự án thì chữ vừa gõ không mất lặng lẽ
slug: giu-chu-khi-ho-so-dung-lai
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: []
status: signed-off
design_doc: _acceptance/giu-chu-khi-ho-so-dung-lai/design.md
approved_by: Manh Phan
approved_at: 2027-01-01
---

# Acceptance Contract: giu-chu-khi-ho-so-dung-lai

## Context

Hàng NQ-E. Khi ký hàng BL-1, chủ kho nhận rằng đổi bộ lọc có thể làm mất chữ chưa lưu mà không hỏi, và sẽ sửa ở hàng riêng; đây là hàng
ấy. Có ba đường làm mất chữ không hỏi trên Bảng hàng: chọn trạng thái ở danh sách bên cạnh, xoay ngang điện thoại khi đang ghi cuộc gọi, và
bấm một dự án khi căn được mở bằng liên kết. Đường thứ tư là căn đang mở bị người khác gỡ.

Chủ kho duyệt phạm vi ngày 1/1/2027 trên trang `cong-pham-vi.html`, nguyên văn «Duyệt như khuyên»: Hỏi-1 giữ chữ để chép, Hỏi-2 giữ câu
hỏi khi bấm dự án khác. Các tiêu chí dưới đây viết sau lời duyệt, theo đúng trang ấy; chỗ nào hẹp hay rộng hơn trang thì có dòng riêng ở Notes.

Không có màn mới, không có chữ mới, không đổi dữ liệu, quyền hay cửa API.

Source input: `docs/plan/lo-trinh.json` mã `NQ-E` · `cong-pham-vi.html` · `_acceptance/canh-mot-khoi-mot-kieu/decisions.jsonl`

## Criteria

«Bốn việc» là sửa căn, ghi chủ nhà, ghi cuộc gọi và soạn căn mới. «Chữ còn nguyên» là chữ trong ô, ô đang mở và trạng thái của việc ấy như
ngay trước lúc bấm.

- AC-1: Given đang gõ dở một trong bốn việc, When chọn, đổi rồi bỏ trạng thái ở danh sách bên cạnh, Then hồ sơ đứng yên, chữ còn nguyên,
  không câu hỏi nào hiện; danh sách, nút trạng thái và địa chỉ theo trạng thái vừa chọn.
- AC-2: Given đang gõ dở trong hồ sơ một căn, When chọn một trạng thái mà căn ấy không thuộc về, Then như AC-1, dù căn không còn trong danh sách.
- AC-3: Given không gõ gì, When chọn trạng thái, Then tiêu điểm ở lại nút trạng thái; góc nhìn đang mở, các bộ lọc khác, cách sắp xếp và cột
  đã ẩn còn nguyên; trạng thái vừa chọn không theo sang góc nhìn khác; bấm ngay khi màn vừa mở thì lần bấm không bị bỏ qua.
- AC-4: Given điện thoại đang dọc, ngăn ghi cuộc gọi mở và có chữ, When xoay ngang rồi xoay lại, Then ngăn còn mở và chữ còn nguyên; ba
  việc còn lại cũng giữ chữ khi xoay như trước hàng này. Đóng ngăn sau khi xoay thì bàn phím về nút «Ghi cuộc gọi».
- AC-5: Given căn mở bằng liên kết và đang gõ dở, When bấm một dự án, phân khu hay toà ở cột trái, kể cả mục đang sáng, Then màn hỏi
  trước như khi mở căn từ danh sách; ở lại thì hồ sơ, chữ và danh sách còn nguyên; bỏ thay đổi thì danh sách sang đúng nơi vừa bấm; không gõ
  gì thì không hỏi. Khung soạn căn mới mở bằng liên kết cũng vậy.
- AC-6: Given hồ sơ một căn đang mở, When người khác gỡ căn ấy và màn đọc lại, Then thông tin căn rời màn, khung nói lý do như màn Hôm
  nay, chữ đang gõ nằm lại để chép, kể cả chữ trong ngăn ghi cuộc gọi và ô sửa nhanh giá của điện thoại; đóng khung thì về danh sách; không
  kèm một lời nhắn thứ hai ở góc.
- AC-7: Given đang gõ dở, When người ấy mất quyền xem và màn đọc lại, Then cả trang nhường chỗ cho màn không có quyền, không còn thông
  tin căn nào trên màn; đo ở Bảng hàng và Hôm nay.
- AC-8: Given đang gõ dở, When phiên đăng nhập ở trình duyệt đã sang người khác hoặc sàn khác và màn đọc lại, Then không còn chữ của
  người trước ở đâu trên màn; sàn khác thì hồ sơ đóng, cùng sàn mà căn còn thì hồ sơ đọc theo quyền của người mới.
- AC-9: Given Bảng hàng, Danh bạ và Đã gửi, When tự gỡ căn từ «…» của hồ sơ, mở một liên kết tới căn không còn, hoặc lần đọc lại hỏng, Then
  mỗi màn ra đúng như trước hàng này.

## Coverage

Quét theo ma trận kiểm thử. Trục:

- Việc đang gõ: sửa căn | ghi chủ nhà | ghi cuộc gọi | soạn căn mới | không gõ gì [SUY-TỪ-REPO: bảng `PLACES` của
  `tests/mot-khoi-mot-kieu/page.test.tsx`] [thước CE: mọi chỗ gọi `useRecordLeave` trong `src/modules/listings/ui`]
- Thứ làm hồ sơ bị dựng lại hay rời màn: chọn trạng thái | xoay qua mốc 768 | bấm một nơi ở cột trái | căn rời dữ liệu [thước CE: mọi chỗ
  đổi khoá của vùng bảng, mọi chỗ gỡ khung hồ sơ trong `data-region.tsx`; phép thử ngày 31/12/2026]
- Trạng thái của căn so với trạng thái vừa chọn: thuộc | không thuộc
- Cách mở căn: từ danh sách | bằng liên kết
- Vì sao căn rời dữ liệu: người khác gỡ | tự gỡ | mất quyền | đổi người | đổi sàn | đọc hỏng | liên kết cũ
- Khổ: 1440 và 1024 cho AC-1, AC-5, AC-6; 390 cho hai ngăn trượt ở AC-6; 390 dọc sang ngang cho AC-4 [SUY-TỪ-REPO: design/screen-sizes.json; điện thoại không có danh sách
  cạnh hồ sơ nên AC-1 không xảy ra ở đó]

Core: AC-1 tới AC-9. Later: danh sách đọc lại mà hỏng (NQ-I); ba chuỗi bấm rất nhanh (BL-4). Never: hồ sơ của căn này nằm cạnh danh sách của
dự án khác khi chưa hỏi (Hỏi-2).

## Vai × Màn

Không đổi quyền hay đường vào của vai nào, không màn mới. Vai nào hôm nay gõ được trong hồ sơ một căn thì vẫn gõ được như vậy; hàng này chỉ
giữ chữ vai ấy đang gõ.

## Out of scope

- Danh sách tự đọc lại mà lỗi thì hồ sơ đóng và chữ mất: hàng riêng NQ-I.
- Giữ nút Quay lại của trình duyệt để nhảy lùi hai bước một lần: giới hạn đã nêu trên trang duyệt. `grid-visit.tsx` không chạm.
- Câu hỏi đang hiện mà bấm Quay lại lần nữa: đi luôn, như hôm nay.
- Ba chuỗi bấm rất nhanh: hàng BL-4.
- Safari cũ hơn 26.2.
- `record-panel.tsx`, `record-footer.ts`, `notice-regions.tsx`: không chạm.

## Notes

- AC-6 khi không gõ gì: khung nói lý do vẫn hiện, như màn Hôm nay; trước hàng này hồ sơ tự đóng kèm một dòng ở góc. Trang duyệt chỉ nói ca đang gõ,
  nên đây là một dòng sổ sau lời duyệt, chờ chủ kho xem ở Cổng Bằng chứng.
- Đang có một ô của bảng chờ trả lời (giá cần xác nhận) mà chọn trạng thái thì ô ấy đóng và danh sách lọc, như trước hàng này.
- Chỗ đang cuộn và nhóm đang gập nay được giữ khi đổi trạng thái, vì bảng không dựng lại.
- Xoay ngang thì ngăn ghi cuộc gọi vẫn là ngăn cho tới khi đóng, như màn Hôm nay.
- Câu «người vừa mất quyền xem căn cũng gặp khung này» ở bản nháp trước của trang đã bỏ: quyền xem cấp theo cả sàn nên mất quyền là mất cả trang (AC-7).
- AC-8 sửa lời sau khi có bản rà lỗ hổng: câu đầu đòi «hồ sơ đóng» ở mọi ca, nhưng người mới cùng sàn mà căn còn thì địa chỉ vẫn mở đúng căn ấy
  cho người mới. Điều phải giữ là chữ của người trước không còn. Chủ kho xem câu này ở Cổng Bằng chứng.
- Ngăn ghi cuộc gọi và ô sửa nhanh giá của điện thoại nay khai chữ với khung hồ sơ, nên bấm Quay lại khi đang gõ ở đó cũng hỏi trước. Trước hàng
  này thì mất không hỏi. Rộng hơn trang duyệt một chút; cùng một chỗ sửa với việc giữ chữ ở AC-6.
- Chính mình bấm gỡ một căn mà người khác vừa gỡ: lời báo của lần bấm ấy vẫn hiện ở góc như hôm nay, và khung nói lý do hiện khi màn đọc lại.
- Mất quyền thì chữ đang gõ cũng rời màn cùng cả trang; khung giữ chữ chỉ dành cho căn bị gỡ khi người ấy còn quyền.
  Hàng NQ-I đổi chính chỗ này thì sửa theo hai ca «the person may see nothing any more» của bài trình duyệt.
- Trang duyệt trong hồ sơ có 12 ảnh thu nhỏ để vừa mức 500 KB của kho; chữ giữ nguyên từng ký tự. Bản gốc chủ kho đã xem có băm SHA-256 bắt đầu
  bằng `f182c10c3afda44e`, giữ ở máy làm việc.
- Từ hồ sơ `trang-cu-khong-ghi-nham`, lưu ở một thẻ còn vẽ cho sàn trước thì hộp «Việc vừa bấm chưa được làm» hiện, lối đi tiếp duy nhất là tải lại
  trang, và hộp ấy nói trước là chữ đang gõ sẽ mất. AC-8 đo cả đường ấy lẫn đường màn tự đọc lại; điều đòi ở cuối không đổi.
- Mục «ngoài phạm vi» ghi `record-panel.tsx` không chạm, nhưng lần chạy trình duyệt đầu tiên cho thấy phải chạm: xoay ngang rồi xoay lại thì khung
  hồ sơ vẽ sau và nằm đè lên ngăn ghi cuộc gọi, chữ còn mà không bấm tới được, nên AC-4 chưa đạt. Khung ấy do chính tệp này vẽ. Nay còn ngăn dưới đáy
  đang mở thì hồ sơ giữ nguyên khung. Mọi ngăn dưới đáy mở trên một hồ sơ đi theo, gồm ngăn hỏi chủ nhà ở Hộp thư. Hai tệp còn lại của dòng ấy vẫn
  không chạm. Chủ kho xem câu này ở Cổng Bằng chứng.
- Đang nằm ngang mà ngăn còn mở thì hồ sơ phía sau vẫn choán cả màn; đóng ngăn thì hồ sơ về cột bên phải.
- Lỗi có sẵn ở `main`, sửa trong hàng này: mở trang khi màn hẹp hơn 768 rồi xoay ngang thì bảng không đo bề rộng của mình, vì phép đo chỉ gắn một lần
  vào thứ được vẽ lúc đầu. Sửa ở đây vì việc xoay là chính AC-4, và bảng chưa đo thì không bao giờ báo sẵn sàng, ca chụp màn sau khi xoay đứng chờ.
  Chỉ phép đo của máy vừa qua mốc 768 đổi; màn mở sẵn từ 768 đo như cũ. Ca giữ: «the list behind reads its width again once the phone is turned», và
  một dòng phá ở E8.
- Bản sửa đầu của chỗ trên làm hỏng một thứ khác, lượt khan 1/1 bắt được trước khi chấm: trên điện thoại, màn không có thẻ (như «Căn chờ khớp») vẫn
  vẽ bảng, và bảng ấy thôi không đo bề rộng. Người dùng thấy cột bị cắt và dòng giãn, mỗi khi tới màn ấy bằng cách bấm trong ứng dụng; mở thẳng trang
  thì không. Nay chỉ màn vẽ thẻ mới không đo; màn vẽ bảng đo như ở `main`. Xét mọi màn dùng bảng chung:
  - Vẽ thẻ trên điện thoại: Bảng hàng, và Gắn dự án ở cài đặt.
  - Vẽ bảng: Danh bạ và Đã gửi (`bang-tren-dien-thoai.spec.ts`, ở E5), các bảng của Cài đặt như Căn chờ khớp (ca `pending` của `bam-quay-lai.spec.ts`).
  - Nạp tệp chỉ dùng bảng này làm khung chờ, không có dòng. Bảng liên kết đã gửi kiểu cũ không màn nào vẽ.
  - Bài đơn vị chung cho mọi màn vẽ bảng: `table-on-phone.test.tsx`, và một dòng phá ở E8.
- Sau bản sửa ấy, lượt chốt 1/1 chạy lại phép đo của hàng có dính điện thoại hay trình duyệt, mọi phép phá, bài của các màn vẽ bảng ở 360 và 414, ba
  mươi ca Bấm quay lại ở hai khổ ấy, bản dựng và `make check`. Các bài ở 1024 và 1440, hộp thư cạnh hồ sơ và ngăn gửi khách đã xanh trên `cdcf00655` thì
  không chạy lại: bản sửa chỉ đổi màn vẽ bảng khi hẹp hơn 768.
- AC-7, thứ nhường chỗ đo được trên màn thật: ở Bảng hàng là màn đăng nhập, có câu «Tài khoản của bạn không còn thuộc sàn nào…»; ở Hôm nay chỉ còn tên
  màn, không câu nào nói lý do. Cả hai có từ trước hàng này và không lộ gì của căn. Hôm nay khác lời «màn không có quyền» của AC-7; chủ kho xem ở
  Cổng Bằng chứng.
- Lượt chấm 1 không dùng được dù mọi phép máy xanh: một tác tử soát mã nạp `rang/faults.py` để đọc, Python để lại bản biên dịch trong `rang/`, nên bộ
  đo coi thước đã đổi giữa lượt. Nội dung thước không đổi. Lượt 2 chấm lại trọn; bản biên dịch được tạo sẵn trước khi chụp thước.
- Sau lượt chấm 1, trước lượt 2: ngăn ghi cuộc gọi chỉ nghe phím tắt khi không hộp nào đè lên nó, và mở lại một căn thì bàn phím luôn vào tên căn.
  Cả hai là lỗi của chính hàng này, không đổi câu nào đã duyệt.
- Lượt chấm 2 dừng 20:18 ngày 1/1/2027, không có kết luận; nhận xét và bảng cả lớp «vùng dựng lại khi không đáng» ở `luot-2-va-bang-dung-lai.md`. Bảng
  hàng nay chỉ dựng lại khi đọc ra một người hay một sàn khác có tên; dấu trống thì giữ người có tên gần nhất. Đúng lời AC-9, không đổi câu nào.
- Giới hạn, có từ trước hàng này và giữ nguyên: khi máy chủ tạm không đọc được phiên đăng nhập, chữ đang gõ vẫn có thể mất. Việc ấy chuyển cho hàng NQ-I.
- Giới hạn của đường đo: các ca trình duyệt chạy bằng Chromium trên dữ liệu mẫu.
- Ngoài-1 (máy định tuyến 2027-01-01, đề xuất S4 known-limits): Người dùng không thấy gì khác. Có hai ghi chú nội bộ còn mô tả cách bảng hoạt động trước đây, có thể khiến người sửa sau làm sống lại lỗi mất chữ đang gõ. — `src/modules/listings/ui/record-parts/call-lost.ts:7`
- Ngoài-2 (máy định tuyến 2027-01-01, đề xuất S4 known-limits): Trường hợp đồng nghiệp gỡ căn trong lúc bạn đang gõ mới chỉ được thử bằng cách chính bạn gỡ ở một thẻ khác, trên cơ sở dữ liệu thật chưa thử với hai người. — `tests/e2e-db/giu-chu-dang-go.spec.ts:397`
- Ngoài-3 (máy định tuyến 2027-01-01, đề xuất S4 known-limits): Việc tự gỡ căn từ menu của hồ sơ chỉ được thử với máy chủ giả, chưa thử trên cơ sở dữ liệu thật như bản mô tả phép đo đã kê. — `_acceptance/giu-chu-khi-ho-so-dung-lai/evals.yaml:55`
- Ngoài-4 (máy định tuyến 2027-01-01, đề xuất S4 known-limits): Người dùng không thấy gì khác. Bản mô tả phép thử còn kê một phép thử ngược không còn thực hiện được sau khi thiết kế đã đổi. — `_acceptance/giu-chu-khi-ho-so-dung-lai/evals.yaml:76`
- Ngoài-5 (máy định tuyến 2027-01-01, đề xuất S4 known-limits): Ở trường hợp đang ghi cuộc gọi mà căn bị gỡ, phép thử không thực sự chứng minh được là tên chủ nhà đã rời màn, vì tên vốn đã không hiện lúc đó. — `tests/giu-chu-dang-go/page.test.tsx:672`
