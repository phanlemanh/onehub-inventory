# Review findings: nhan-can-va-doi-nguoi-giu (round 8)

## Trong hợp đồng

Không có finding nào map được vào AC của hợp đồng này.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The value-to-label map for closed fields is copied from imports into company-config**
  Người dùng thấy gì: Màn từ điển và các nút chọn khi nạp tệp giữ hai bản danh sách từ riêng. Khi thêm một giá trị mới ở một nơi mà quên nơi kia, hai màn có thể hiện hai từ khác nhau cho cùng một giá trị.
  Căn cứ: Hôm nay hai bản còn khớp nhau nên người dùng chưa thấy gì sai; lỗi chỉ lộ khi sau này thêm giá trị, và sửa là gom về một chỗ, không mất dữ liệu.
  file: `src/modules/company-config/ui/layer-screen.tsx`
  severity: medium
  Đề xuất: known-limits

- **Leftover JSDoc block in mark.ts describes a function that no longer exists**
  Người dùng thấy gì: Một đoạn chú thích cũ trong mã nạp tệp mô tả việc không còn tồn tại. Người dùng không thấy khác biệt nào.
  Căn cứ: Chỉ là chú thích dư, không đổi gì với người dùng và không mất dữ liệu; dọn lúc nào tiện, không đáng mở việc riêng.
  file: `src/modules/imports/mark.ts`
  severity: low
  Đề xuất: wont-fix

- **Leftover JSDoc block in value-questions.tsx is not attached to anything**
  Người dùng thấy gì: Một đoạn chú thích cũ nằm lạc chỗ ở màn hỏi giá trị khi nạp tệp. Người dùng không thấy khác biệt nào.
  Căn cứ: Không ảnh hưởng hành vi hay dữ liệu; chi phí sửa nhỏ nhưng lợi ích với người dùng bằng không.
  file: `src/modules/imports/ui/value-questions.tsx`
  severity: low
  Đề xuất: wont-fix

- **Land and road field lists and guards are defined again in UI files**
  Người dùng thấy gì: Các danh sách trường diện tích đất và đường được viết lại ở nhiều nơi. Nếu sau này đổi bộ trường, màn xem, gợi ý và kiểm bản nháp có thể hiểu khác nhau.
  Căn cứ: Hiện các bản sao còn khớp nên người dùng chưa gặp lỗi; rủi ro chỉ có khi đổi bộ trường sau này, và người dùng tự gỡ được bằng cách tải lại hay nhập lại.
  file: `src/modules/listings/ui/draft-unit-values.ts`
  severity: low
  Đề xuất: known-limits

- **bai-cu.mjs ignores vitest's exit code, so E10 can pass when vitest has failed**
  Người dùng thấy gì: Bài đo các bộ kiểm cũ của tính năng đất và đường có thể báo xanh dù bộ kiểm báo lỗi ở ngoài từng ca. Người dùng không gặp trực tiếp, nhưng một lỗi có thể lọt qua mà không ai biết.
  Căn cứ: Chỉ làm công cụ đo lỏng đi trong trường hợp hiếm, không đụng dữ liệu hay màn của người dùng; sửa rẻ và làm trong hồ sơ của tính năng ấy.
  file: `_acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): bài đếm lần gọi luật che chỉ so hai số đếm với nhau, không chốt rằng luật che có chạy**
  Người dùng thấy gì: Bài kiểm tốc độ khi nạp tệp có thể vẫn xanh dù việc che dữ liệu cá nhân đã ngừng chạy. Nếu có lỗi như vậy, thông tin người có thể lộ ra mà bài kiểm không báo.
  Căn cứ: Đây là lỗ hổng của bài kiểm chứ chưa phải lỗi đã xảy ra, và thuộc tính năng nạp tệp; nên ghi lại để tính năng ấy bổ sung, vì liên quan tới che dữ liệu cá nhân.
  file: `tests/nhap-tep-gia-tri-nhom-toc-do.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): hai ca E3 «không được nhớ» thiếu đối chứng dương ngay trong ca**
  Người dùng thấy gì: Hai bài kiểm về việc không ghi nhớ tên người khi nạp tệp có thể xanh dù việc ghi nhớ cách viết hỏng hẳn. Người dùng sẽ không biết tính năng nhớ cách viết đã ngừng hoạt động.
  Căn cứ: Chỉ là bài kiểm thiếu đối chứng, không làm mất hay lộ dữ liệu; các ca cùng tệp đã kiểm phần đúng nên rủi ro thấp, và sửa rẻ khi tính năng nạp tệp được mở lại.
  file: `tests/db/nhap-tep-gia-tri-nhom.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **The list of area fields is written twice, and differs from the generated display kind (r7 · tệp đã đổi)**
  Người dùng thấy gì: Hiện hai nơi cùng nói trường nào là diện tích, trường nào là chiều dài. Nếu sau này đổi cách hiển thị một trường, gợi ý nhập và bản xem hồ sơ có thể lệch nhau, người dùng thấy đơn vị không khớp.
  Căn cứ: Chưa gây sai dữ liệu nào hôm nay, chỉ có nguy cơ lệch chữ hiển thị khi mô hình đổi, và sửa lúc đó rẻ vì người dùng chỉ thấy sai nhãn, không mất dữ liệu.
  file: `src/modules/listings/ui/land-road-edit.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình, không ghim thông điệp): ở cả hai cửa, lời từ chối 400 của E7 chỉ được kiểm là có một chuỗi lỗi bất kỳ (r7 · tệp đã đổi)**
  Người dùng thấy gì: Khi nhập sai giá trị đất và đường, hệ thống vẫn từ chối, nhưng bài kiểm chưa chứng minh câu báo lỗi nêu đúng trường sai. Nếu sau này báo lỗi chung chung, người dùng khó biết sửa chỗ nào mà bài kiểm vẫn xanh.
  Căn cứ: Việc từ chối vẫn xảy ra nên dữ liệu không bị hỏng; rủi ro chỉ là câu báo lỗi kém rõ, người dùng tự sửa được bằng cách thử lại.
  file: `tests/db/dat-va-duong-thap-tang.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp): E3 của NT-C2 hứa hai chiều đỏ có tên nhưng không bài nào nói ra hai câu ấy (r7 · tệp đã đổi)**
  Người dùng thấy gì: Khi nạp tệp lần hai, hệ thống có thể hỏi lại một nhóm giá trị đã trả lời. Bài kiểm chỉ đỏ với một so sánh trần, không nói rõ vì sao, nên người sửa mất thêm thời gian tìm nguyên nhân.
  Căn cứ: Không ảnh hưởng dữ liệu hay thao tác của người dùng cuối, chỉ làm việc dò lỗi của người làm máy chậm hơn, và bổ sung lúc nào cũng được.
  file: `_acceptance/nap-tep-gia-tri-theo-nhom/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **The land/road field predicate and the area-field set are written in several places, not one (r6 · tệp đã đổi)**
  Người dùng thấy gì: Nếu sau này thêm hoặc đổi một trường về đất và đường, các màn có thể hiểu khác nhau: ô chọn đơn vị hiện m² nhưng gợi ý và câu báo lỗi lại nói mét.
  Căn cứ: Hiện chưa sai gì trên màn, chỉ là rủi ro khi sửa sau này; người dùng thấy sai thì chỉ lệch chữ chứ không mất dữ liệu, và sửa không gấp.
  file: `src/modules/listings/ui/listing-record-edit.tsx`
  severity: low
  Đề xuất: known-limits

- **labelOf falls back to the raw identifier (`lotSizeArea`…) as the label shown to the user (r6 · tệp đã đổi)**
  Người dùng thấy gì: Hiện chưa màn nào hiện tên kỹ thuật tiếng Anh cho người dùng, nhưng nếu sau này có chỗ gọi thiếu tên thì nhãn của trường đất sẽ hiện bằng tên kỹ thuật.
  Căn cứ: Hôm nay không ai gặp lỗi này, và nếu có gặp thì chỉ là một nhãn xấu, tự hết khi thêm tên; không mất dữ liệu.
  file: `src/modules/listings/ui/listing-record-edit.tsx`
  severity: low
  Đề xuất: known-limits

- **E10 old-suite check ignores vitest's exit code, so a run that vitest marks failed can still pass (r6 · tệp đã đổi)**
  Người dùng thấy gì: Phép đo bài cũ của tính năng đất và đường có thể báo xanh dù bộ kiểm thử có lỗi ngầm, nên người nghiệm thu có thể tin nhầm là mọi thứ đã ổn.
  Căn cứ: Người dùng không thấy ngay, nhưng một lỗi thật có thể lọt qua mà không ai biết; sửa rẻ nhưng thuộc một tính năng khác nên cần việc riêng.
  file: `_acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs`
  severity: medium
  Đề xuất: new-contract

- **pinned() quits the whole run with no message when the vitest output has no 'Tests N passed' line (same set -e + pipefail shape that 18d fixed) (r6 · tệp đã đổi)**
  Người dùng thấy gì: Khi một bước kiểm không có ca nào chạy, lần nghiệm thu của tính năng đất và đường dừng im lặng và không nói lý do, nên người đọc phải tự đoán.
  Căn cứ: Kết quả vẫn đỏ nên không lọt lỗi; chỉ mất lời giải thích, người nghiệm thu chạy lại là thấy, không ảnh hưởng người dùng sản phẩm.
  file: `_acceptance/dat-va-duong-thap-tang/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (claims a whole class but has no matrix written before the code): NT-C2 E1 promises 'số assert bằng tích các trục', but nothing pins the 8 × 7 matrix size (r6 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm cách viết giá trị khi nạp tệp có thể âm thầm bỏ bớt một loại cột hay một kiểu cách viết mà vẫn báo xanh, nên một kiểu viết có thể nạp sai mà không ai biết.
  Căn cứ: Nếu thiếu ca kiểm, một cách viết lạ trong tệp của khách có thể nạp sai vào hàng hóa; sửa không đắt nhưng thuộc tính năng nạp tệp nên cần hợp đồng riêng.
  file: `tests/nhap-tep-gia-tri-nhom.test.ts`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 5 (claims a sweep over every old suite but checks only one total): NT-C2 E7 'mọi bài đã có … vẫn xanh' accepts any run with one passing case (r6 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm các bài cũ của tính năng nạp tệp có thể vẫn xanh dù một bài cũ đã bị xóa hoặc đổi, nên việc nạp tệp cũ hỏng có thể không bị phát hiện.
  Căn cứ: Một hành vi nạp tệp đã có có thể hỏng mà không báo, ảnh hưởng người dùng nạp tệp; sửa vừa phải và thuộc tính năng khác nên cần việc riêng.
  file: `_acceptance/nap-tep-gia-tri-theo-nhom/rang/chay.sh`
  severity: medium
  Đề xuất: new-contract

- **E15 is pinned to a base commit that only a side branch keeps alive (r5 · tệp đã đổi)**
  Người dùng thấy gì: Tính năng nhận căn và đổi người giữ vẫn chạy đúng với người dùng. Chỉ có điều sau khi gộp và xoá nhánh phụ, người kiểm có thể không chạy lại được bài kiểm E15 từ hồ sơ nghiệm thu.
  Căn cứ: Người dùng không bị ảnh hưởng và không mất dữ liệu; chỉ việc chạy lại một bài kiểm cũ có thể hỏng, nên ghi lại là một hạn chế đã biết thì rẻ hơn nhiều so với sửa.
  file: `_acceptance/nhan-can-va-doi-nguoi-giu/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): bộ đếm ca mới của dem-ca.mjs không có đối chứng dương nào chạy kèm (r5 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy khác biệt nào ở màn hình hay dữ liệu. Rủi ro là về sau công cụ đếm ca kiểm có thể báo xanh nhầm mà không ai hay biết.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; lần thử ngược đã làm tay một lần trên bản chạy thật, nên chỉ cần ghi lại hạn chế và để dành cho một việc riêng nếu cần.
  file: `_acceptance/nhan-can-va-doi-nguoi-giu/rang/dem-ca.mjs`
  severity: low
  Đề xuất: known-limits

- **sameKeeper sentence hard-codes the KeepingNow label word instead of reading label() (r4)**
  Người dùng thấy gì: Nếu một công ty đổi chữ «Đang giữ» thành chữ khác, câu báo lỗi khi chọn trùng người giữ vẫn dùng chữ cũ, nên trong cùng một hộp có hai cách gọi.
  Căn cứ: Hậu quả nhẹ: chỉ lệch chữ khi công ty tự đổi tên nhãn, không mất hay lộ dữ liệu, và việc đổi người giữ vẫn đúng.
  file: `src/modules/listings/ui/record-parts/keeper-copy.ts`
  severity: low
  Đề xuất: known-limits

- **E4's grep filter also matches 'nhan-can-tren-man', so the zero-case guard can pass even if the 'nhan-can-tre' case is gone (r4 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra việc nhận căn đến sau có thể vẫn báo xanh dù ca riêng của nó đã bị xoá hay đổi tên, nên một lỗi sau này ở đó có thể không bị phát hiện.
  Căn cứ: Không ảnh hưởng người dùng hôm nay vì ca vẫn đang có và chạy; rủi ro chỉ là bỏ sót lỗi về sau, sửa rẻ nhưng không gấp.
  file: `_acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3: bộ chặn không-ca của E4 chỉ kiểm chuỗi con, nên 'nhan-can-tre' được tính là có nhờ ca 'nhan-can-tren-man' (r4 · tệp đã đổi)**
  Người dùng thấy gì: Công cụ đếm ca có thể coi một ca đã mất là vẫn còn, nên người nhận căn đến sau được báo ai đã nhận có thể không còn được kiểm mà không ai biết.
  Căn cứ: Hiện chưa có ca nào mất nên người dùng chưa gặp gì; chỉ là lưới an toàn của kiểm thử yếu hơn dự định, và sửa chung với điểm trước.
  file: `_acceptance/nhan-can-va-doi-nguoi-giu/rang/dem-ca.mjs`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 3: E11 hứa câu trên màn khớp bảng trạng thái của thiết kế, nhưng bên chấm lấy chính KEEPER_COPY mà bên vẽ dùng (r4)**
  Người dùng thấy gì: Các câu báo trên màn có thể lệch với bảng trạng thái trong thiết kế mà bài kiểm tra vẫn xanh, nên người dùng có thể thấy câu khác với câu đã duyệt.
  Căn cứ: Hậu quả chỉ là chữ lệch nhẹ, không mất dữ liệu, người dùng vẫn hiểu việc đã xảy ra; sửa tương đối rẻ nhưng chưa có bằng chứng câu nào đang sai.
  file: `tests/e2e/nhan-can-doi-nguoi-giu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4: bộ dò 'spills' chỉ bị đòi trả mảng rỗng, không có đối chứng dương rằng nó bắt được chữ tràn hay từ vỡ dòng (r4)**
  Người dùng thấy gì: Bộ kiểm tra chữ tràn hay vỡ dòng có thể bỏ sót lỗi, nên trên một số khổ màn người dùng có thể thấy chữ bị tràn hoặc ngắt giữa từ mà không bị báo.
  Căn cứ: Lỗi nếu có chỉ là xấu giao diện, không mất dữ liệu, người dùng vẫn thao tác được; có ảnh chụp người nhìn bổ sung nên rủi ro thấp.
  file: `tests/e2e/nhan-can-doi-nguoi-giu.spec.ts`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

⚠ Cụm ngoài vùng phủ: 2/7 lỗi rơi vào file không bộ đo nào phủ (_acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs, tests/nhap-tep-gia-tri-nhom-toc-do.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
