# Review findings: nap-tep-khoa-khi-dang-ghi (round 2)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **data-sends-out dùng cho nút ghi nội bộ, trái định nghĩa của dấu; luật chờ 0,6 giây mới không được ghi vào design/behaviors.md**
  Người dùng thấy gì: Người dùng không thấy gì khác: cú bấm thứ hai vẫn không ghi và không gỡ. Cái lệch là quy ước nội bộ và tài liệu hành vi chưa nói đúng điều màn đang làm, nên màn làm sau có thể làm khác đi.
  Căn cứ: Không ảnh hưởng người dùng, không mất hay lộ dữ liệu, chỉ là quy ước và tài liệu cần cập nhật và bổ sung sau vẫn rẻ.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: low
  Đề xuất: known-limits

- **Số 700 ms viết cứng 28 lần trong 9 bài e2e-db thay vì tính từ OWN_PRESS_MS như các bài sẵn có**
  Người dùng thấy gì: Người dùng không gặp gì. Nếu sau này thời gian chờ chống bấm đúp được kéo dài, một số bài kiểm tự động sẽ báo đỏ mà không nói rõ vì sao.
  Căn cứ: Chỉ tốn công người bảo trì nếu thời gian chờ đổi, không chạm sản phẩm hay dữ liệu, và lúc ấy sửa vẫn được.
  file: `tests/e2e-db/nhap-excel.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Hai khối catch mới nuốt lỗi lập trình: màn báo «lỗi máy chủ» mà không ghi lại lỗi ở đâu**
  Người dùng thấy gì: Khi có lỗi bất ngờ, màn báo lỗi máy chủ nhưng không để lại dấu vết nào, nên nếu «Thử lại» cứ hỏng thì người hỗ trợ khó tìm ra nguyên nhân.
  Căn cứ: Người dùng vẫn được báo và tải lại trang được, dòng đã ghi không mất; hại chính là khó chẩn đoán, bổ sung sau rẻ.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): E11 xanh vì không có dòng «lệch:», trong khi bước chấm khuôn báo không đo được đúng tệp màn của hàng này**
  Người dùng thấy gì: Phép so màn Nạp tệp với khuôn giao diện thực ra không đo được tệp màn này, nên nếu màn lệch khuôn thì sẽ không ai được báo.
  Căn cứ: Chưa thấy lỗi nào ở màn, không chạm dữ liệu; chỗ yếu là bằng chứng kiểm tra và đã được ghi nhận trong sổ quyết định của hàng.
  file: `_acceptance/nap-tep-khoa-khi-dang-ghi/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên ma trận, chỉ có điểm-case): ô chọn Đầu chủ chỉ được thử ở lượt ghi đầu, trong khi E1 nói «mỗi lúc»**
  Người dùng thấy gì: Hiện ô chọn Đầu chủ vẫn khoá đúng, nhưng nếu sau này nó mở lại lúc đang ghi dở thì kiểm tra tự động không phát hiện.
  Căn cứ: Không có lỗi nào người dùng gặp lúc này, rủi ro chỉ là lọt lỗi về sau và thêm phép thử sau vẫn rẻ.
  file: `tests/nap-tep-khoa-khi-dang-ghi.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, danh sách không trọn): E6 nói «trọn bài nạp tệp và hộp dán đang có xanh» nhưng danh sách bỏ sót bài và chặn dưới quá lỏng**
  Người dùng thấy gì: Một vài bài kiểm cũ của màn Nạp tệp không được chạy trong lượt nghiệm thu này, nên nếu một việc cũ bị hỏng ở đó thì lượt nghiệm thu không thấy.
  Căn cứ: Chưa thấy việc nào của người dùng bị hỏng, đây là độ phủ của bằng chứng và mở rộng danh sách sau vẫn rẻ.
  file: `_acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp): bai-cu.mjs in «nothing else» nhưng chỉ nhìn tệp đuôi .test/.spec, nên không thấy bảng miễn trừ đã được nới**
  Người dùng thấy gì: Báo cáo nghiệm thu nói không bài kiểm cũ nào bị đổi ngoài danh sách đã nêu, nhưng thực ra có thêm một ngoại lệ cho phép nút được khoá mà báo cáo không nhắc.
  Căn cứ: Ngoại lệ ấy khớp với việc khoá mà hàng này chủ ý làm, không chạm dữ liệu; người ký chỉ cần biết câu kết luận rộng hơn phép đo.
  file: `_acceptance/nap-tep-khoa-khi-dang-ghi/rang/bai-cu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp): «more than one region is read out» ở ca hoàn tác chỉ đếm role=status, bỏ qua vùng aria-live trên chính nút**
  Người dùng thấy gì: Lúc hoàn tác, người dùng trình đọc màn có thể nghe cả chữ trên nút lẫn câu giải thích, và kiểm tra tự động không bắt được điều này.
  Căn cứ: Nhiều nhất là nghe thêm một cụm ngắn, không mất dữ liệu, không chặn việc gì, chỉnh sau vẫn rẻ.
  file: `tests/nap-tep-khoa-khi-dang-ghi.test.tsx`
  severity: low
  Đề xuất: known-limits

## Chi tiết từng mục (dòng, nguồn)

### 1. src/modules/imports/ui/import-wizard.tsx:1227 — low — nguồn: conventions
Diff gắn `data-sends-out` quanh «Áp»/«Thử lại» (dòng 1227) và «Hoàn tác» (dòng 1319). Định nghĩa của dấu ở src/components/candidate/second-press.ts dòng 7-9 là: vùng quanh mọi nút gửi thứ gì đó ra người NGOÀI công ty (SP-3); tests/gui-ra-ngoai-co-dau.test.ts cũng dùng dấu theo nghĩa ấy. Áp và Hoàn tác chỉ ghi vào dữ liệu của chính sàn, nên một dấu nay mang hai nghĩa mà nơi định nghĩa không đổi. Đồng thời .claude/rules/ui.md quy định «Behaviour comes from design/behaviors.md; do not improvise it», nhưng behaviors.md (dòng 200-202) vẫn chỉ nói luật 0,6 giây cho hộp xác nhận, không nói cho các nút chính thay chỗ nhau ở chân luồng nhiều bước. Diff không chạm tệp nào dưới design/ hay src/components/. Mục này đã nêu ở vòng 1 (review-findings.md mục 2, đề xuất known-limits) và ở HEAD f1d5212d5 vẫn còn nguyên. Hướng sửa: mở rộng định nghĩa hoặc đổi tên dấu trong second-press.ts, và thêm hành vi vào behaviors.md.

### 2. tests/e2e-db/nhap-excel.spec.ts:287 — low — nguồn: conventions
Diff chép cùng một dòng `await page.waitForTimeout(700); // longer than OWN_PRESS_MS: ...` 28 lần vào 9 tệp (riêng nhap-excel.spec.ts 18 lần). Kho đã có mẫu nhập hằng số rồi cộng thêm: tests/e2e-db/the-can-anh-san.ts dòng 57, khuon-tao-moi.spec.ts dòng 269, xoa-bam-dup.spec.ts dòng 104; bài mới của chính hàng này cũng làm vậy qua `pressMeant` (OWN_PRESS_MS + 100). Con số chỉ gắn với hằng số bằng lời chú thích: nếu OWN_PRESS_MS (đang 600) tăng tới 700 trở lên thì cú bấm trong các bài này bị khoá bỏ qua và bài đỏ vì hết giờ chờ, không chỉ ra nguyên nhân. rang/bai-cu.mjs dòng 21 (WAIT) và phép so `<= 600` cũng viết cứng số này, nên muốn đổi sang hằng số phải sửa cùng lúc. Không ảnh hưởng người dùng. Hướng sửa: một hàm chung trong tests/e2e-db (như `pressMeant`) dùng OWN_PRESS_MS.

### 3. src/modules/imports/ui/import-wizard.tsx:1132 — low — nguồn: bugs
Diff thêm hai chỗ bắt lỗi ở màn Nạp tệp. (1) `run()` của ApplyBatches, dòng 1132: `catch (error)` khi `holds` là true chỉ gọi `setFailed("server")` hoặc nhả khoá; biến `error` không được dùng nữa. (2) Dòng 920: `openRun().catch(() => (setBanner("failed"), null))` bỏ hẳn đối tượng lỗi.

Lỗi mạng và mã trả lời hỏng đã được `answer()` đổi thành status 0 hoặc mã HTTP, nên thứ rơi vào hai catch này gần như chỉ là lỗi phía trình duyệt: JSON.stringify ném, hay câu trả lời 200 sai hình dạng (ví dụ `leftOut: 5` làm `.map` ném, đúng ca «an error nobody foresaw» trong bài của hàng).

Hậu quả: người dùng đọc «lỗi máy chủ. Bấm Thử lại để ghi tiếp». Nếu lỗi lặp lại theo dữ liệu thì «Thử lại» hỏng mãi, máy chủ chỉ có nhật ký 200, còn console trình duyệt không có gì. Trước diff, lỗi này thoát ra thành unhandled rejection nên còn thấy ở console.

Kho đã có cách làm cho đúng ca này: `attempt()` ở src/components/candidate/use-change.tsx, dòng 220, gọi `console.error("write failed", failure)` trước khi trả `fault`. Hướng sửa: ghi lỗi (tên và thông điệp, không kèm dữ liệu dòng) ở cả hai catch, giữ nguyên câu hiện cho người dùng.

Tìm ra bằng đọc mã, chưa dựng lại trên trình duyệt.

### 4. _acceptance/nap-tep-khoa-khi-dang-ghi/evals.yaml:80 — medium — nguồn: measurement
E11 (AC-6) chỉ đòi «exit 0; không in dòng «lệch:» nào cho tệp thuộc nhóm luong-nhieu-buoc». Tôi chạy lại đúng lệnh đó ở HEAD: nó in «không đo được: src/modules/imports/ui/import-wizard.tsx — nhập động» và «2 tệp giao diện ngoài bản đồ», rồi thoát 0. khuon-cham.json của hồ sơ cũng ghi theo_khuon: [], khong_do: [import-wizard.tsx], ngoai_ban_do: 2. Vậy số tệp được chấm theo khuôn là 0. Không có dòng «lệch:» là vì không tệp nào được đo, không phải vì màn đúng khuôn: import-wizard.tsx có lệch khuôn thì E11 vẫn xanh. Expected không có đối chứng dương nào (ví dụ đòi tệp nằm trong theo_khuon, hoặc đòi không có dòng «không đo được»). decisions.jsonl dòng -27 đã tự ghi «Phép so khuôn E11 cũng không đo được tệp màn», nhưng evals.yaml vẫn tính E11 là bằng chứng của AC-6.

### 5. tests/nap-tep-khoa-khi-dang-ghi.test.tsx:239 — medium — nguồn: measurement
E1 trong evals.yaml hứa giữ câu trả lời ở lúc mở lần nạp, lượt đầu, giữa, cuối, và «mỗi lúc thử ... ô chọn Đầu chủ». Hợp đồng định nghĩa «khoá» (AC-1, AC-2) gồm cả ô này. Ma trận bốn lúc (dòng 220-237) và bảy ca ghi dở của AC-2 (dòng 272-307) đều gọi toApply() với vai mặc định ListAgent, vai này không có ô chọn. tryEveryWay() (dòng 183-193) cũng không đụng tới combobox. Chỉ có một ca riêng ở dòng 239-251 với keep(isBatch(0)). Mã là `disabled={held !== null}`; đổi thành `held === "writing"` thì ô mở lại lúc ghi dở mà không ca nào ở tệp này đỏ. rang/pha.json cũng không có phép phá nào cho ô chọn. Vòng một đã nêu điểm này, ở HEAD vẫn còn.

### 6. _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh:20 — medium — nguồn: measurement
Danh sách E6 dựng từ bảy glob ở tầng gốc tests/ (dòng 20-22), không từ mọi tệp có dùng ImportWizard/ApplyBatches. Quét cả cây thì thiếu tests/don-mot-kieu/choice.test.tsx (dòng 156, đi tới bước giá trị bằng thanh bước) và tests/don-mot-kieu/dates.test.tsx (dòng 31, 43): cả hai đều render ImportWizard thật. Mười tệp tests/e2e-db/*.spec.ts cũ bị diff thêm lượt chờ 700 ms cũng không được lệnh eval nào của hồ sơ này gọi: E6 chỉ so diff của chúng, E7 chỉ chạy spec của chính hàng. Chốt số lượng là `-lt 15` trong khi hiện có 24 tệp, nên mất 9 tệp vẫn xanh. Glob tests/cot-gia*.test.ts* không khớp tệp nào; grep báo lỗi ra stderr nhưng process substitution nuốt mã thoát. Không có danh sách viết trước để đối chiếu số tệp.

### 7. _acceptance/nap-tep-khoa-khi-dang-ghi/rang/bai-cu.mjs:65 — medium — nguồn: measurement
Bộ lọc dòng 65 là /\.(test|spec)\.tsx?$/, nên tệp hỗ trợ phép đo bị bỏ ngoài. Diff này sửa tests/mot-khoi-mot-kieu/declared.ts, thêm một miễn trừ `locked` cho import-wizard.tsx (`held !== null`). Đó là danh sách mà tests/mot-khoi-mot-kieu/locked.test.ts đọc để quyết định nút nào được phép khoá, tức một bài cũ được nới. Tôi chạy script ở HEAD: nó in «12 old test files changed ..., by 28 waits ... and 1 change named, 1 taken word for word from another row, nothing else», không nhắc declared.ts. tests/e2e/khach-trang-thai.ts, nơi chứa các câu `says` mà khach.spec.ts so, cũng bị sửa và cũng không được xét. Câu kết luận phủ cả lớp «bài cũ», còn phép đo chỉ phủ các tệp có đuôi đó.

### 8. tests/nap-tep-khoa-khi-dang-ghi.test.tsx:447 — low — nguồn: measurement
statuses() (dòng 357) chỉ gom screen.queryAllByRole("status"), và dòng 447 kết luận chỉ có một vùng được đọc ra. Nhưng chữ trên nút hoàn tác nằm trong `<span aria-live="polite">` (import-wizard.tsx dòng 1288) và đổi từ C.undo sang C.undoing cùng lúc với vùng vi-sao-khoa. Vậy có hai vùng live đổi chữ mà assert vẫn xanh. Ca «Áp» có kiểm riêng `button.querySelector("[aria-live]")` là null (dòng 370), ca hoàn tác không có câu tương đương. Vòng một đã nêu, ở HEAD vẫn còn.

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
