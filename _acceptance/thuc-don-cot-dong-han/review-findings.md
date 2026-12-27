# Review findings: thuc-don-cot-dong-han (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Viết lại mục 14 của trang hướng dẫn làm đỏ phép đo E11 của hồ sơ đã ký du-lieu-thu, và nhánh không sửa phép đo ấy**
  Người dùng thấy gì: Người dùng sản phẩm không thấy gì. Nhưng một phép kiểm của hồ sơ dữ liệu thử đã ký vẫn đòi trang hướng dẫn ghi là đang chờ một thay đổi đã gộp, nên lần kiểm lại hồ sơ ấy sẽ báo đỏ.
  Căn cứ: Không mất hay lộ dữ liệu, nhưng phép kiểm sẽ đỏ thật ở lần kiểm lại và hàng này không được phép sửa nó, nên đáng làm thành một việc riêng nhỏ.
  file: `docs/van-hanh/du-lieu-thu.md`
  severity: high
  Đề xuất: new-contract

- **Hình dạng 3 (assert «chuỗi có mặt»): E3 vẫn xanh khi lời chờ bị biến thành chú thích**
  Người dùng thấy gì: Người dùng sản phẩm không bị ảnh hưởng. Nếu sau này lời chờ trong bài kiểm bị vô hiệu, phép soát phạm vi vẫn có thể báo là còn nguyên và bộ kiểm lại đỏ oan.
  Căn cứ: Hậu quả nhẹ, chỉ ở bộ kiểm, không đụng dữ liệu; phép đo chạy hai chiều của hàng này vẫn dừng lại khi gặp trường hợp ấy.
  file: `_acceptance/thuc-don-cot-dong-han/rang/vung.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): E3 đạt cả khi diff đọc được là rỗng, và trộn HEAD với cây làm việc**
  Người dùng thấy gì: Người dùng sản phẩm không bị ảnh hưởng. Phép soát phạm vi có thể báo đạt về một bản bài kiểm khác với bản đang chạy, nếu còn chỗ sửa chưa được lưu vào lịch sử.
  Căn cứ: Chỉ xảy ra khi chấm trên bản còn sửa dở, không đụng dữ liệu người dùng, chạy lại trên bản đã lưu là thấy đúng.
  file: `_acceptance/thuc-don-cot-dong-han/rang/vung.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): 14 ca --thu không đi qua đầu ra thật của git**
  Người dùng thấy gì: Người dùng sản phẩm không bị ảnh hưởng. Trong một trường hợp hiếm, phép soát phạm vi có thể không gọi tên một dòng bài kiểm đã bị bỏ.
  Căn cứ: Trường hợp rất hẹp, chỉ ở công cụ soát của riêng hàng này, công sửa lớn hơn lợi ích.
  file: `_acceptance/thuc-don-cot-dong-han/rang/vung.mjs`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 1 (đo CHỈ DẪN thay vì ĐẦU RA): E4 so trang hướng dẫn với một bản chép tay, không so với nhãn sản phẩm**
  Người dùng thấy gì: Nếu tên một nút trên màn đổi sau này, trang hướng dẫn dùng thử có thể vẫn ghi tên cũ mà không phép kiểm nào báo, người thử phải tự tìm nút.
  Căn cứ: Chỉ ảnh hưởng người đọc trang hướng dẫn, không mất hay lộ dữ liệu, sửa câu chữ sau rất rẻ.
  file: `tests/db/du-lieu-thu-buoc.ts`
  severity: low
  Đề xuất: known-limits

## Chi tiết kỹ thuật của các mục ngoài hợp đồng

### 1. docs/van-hanh/du-lieu-thu.md:285 (high, source: conventions)

Diff bỏ câu «Phần này **chờ PR #316 gộp**, và gộp sau 18a.» ở mục 14. Hồ sơ `_acceptance/du-lieu-thu` (status: signed-off) có eval E11 (AC-10) chạy `bash _acceptance/du-lieu-thu/rang/chay.sh huong-dan`, và nhóm này đòi mục 14 có chữ đó: `sec '### 14. ' | grep -q 'chờ PR #316' || do_ "huong-dan: 18b does not name #316"`.

Người tìm lỗi báo đã chạy cả hai phía, cùng một kịch bản:
- Trang ở 5944d61ad: exit 0, «huong-dan: fifteen sections whole, ... 18b waits for #316, sign-in as chosen».
- Trang ở HEAD: exit 1, «DO huong-dan: 18b does not name #316».

Trang mới đúng hơn vì #316 đã gộp. Lỗi là đổi hành vi mà không đổi phép đo đi cùng: E11 khai `docs/van-hanh/du-lieu-thu.md` trong `paths`, nên lần ghim lại hồ sơ du-lieu-thu sẽ đỏ thật, không chỉ hoá cũ. OOS-3 của contract hàng này ghi «chỉ ghim lại nếu lưới trước khi gộp đòi», tức giả định ghim lại là xanh; giả định đó sai.

Hàng này cũng tự chặn đường sửa: `FREE` trong `_acceptance/thuc-don-cot-dong-han/rang/vung.mjs` (dòng 20-26) chỉ cho qua evidence-report.md, run-log.jsonl, usage-report.md và evidence/ của du-lieu-thu. Sửa `_acceptance/du-lieu-thu/rang/chay.sh` hay `evals.yaml` trên nhánh này sẽ làm E3 đỏ với «outside the row». E4 của hàng chỉ chạy hai ca soát danh sách bước và 24 ca cơ sở dữ liệu, không chạy nhóm `huong-dan`, nên bộ đo của hàng không thấy lỗi này.

Phân loại: không AC nào của hàng này đòi phép đo của hồ sơ đã ký khác còn xanh; OOS-3 để việc ghim lại hồ sơ cũ ra ngoài, trừ khi lưới trước khi gộp đòi.

### 2. _acceptance/thuc-don-cot-dong-han/rang/vung.mjs:41 (medium, source: measurement)

Dòng 41 đếm lời chờ bằng `text.split(WAIT).length - 1`, tức chỉ hỏi chuỗi có trong tệp. Nó không hỏi câu ấy có phải lệnh đang chạy, cũng không hỏi nó có đứng giữa lần bấm «Ghim bên trái» và lần mở thực đơn cột sau. Dòng 38 lại bỏ qua mọi dòng thêm bắt đầu bằng `//`.

Người tìm lỗi báo đã chạy hàm `problems()` với diff `+    // await expect(page.getByRole("menu")...` và text là chính dòng chú thích ấy: trả về [], tức đạt. Khi đó E3 in «bài kiểm chỉ thêm một lời chờ» dù bài không chờ gì.

Sau khi gộp (`merged` = true), files và diff đều rỗng, nên phép đếm chuỗi này là assert duy nhất còn lại cho câu «lời chờ còn nguyên», và nó cũng đạt với dòng chú thích. Bộ --thu chỉ có ca text rỗng («stands 0 times»), không có ca chú thích, ca đặt sai chỗ hay ca hai lần. E1 (`hai-chieu.mjs`) có regex neo đầu dòng nên sẽ dừng ở exit 2; riêng E3 thì không thấy.

Phân loại: lỗ của phép đo trong tình huống giả định; finding không chỉ ra thay đổi hiện tại của nhánh làm AC-3 sai.

### 3. _acceptance/thuc-don-cot-dong-han/rang/vung.mjs:81 (medium, source: measurement)

Trước khi gộp, E3 chỉ kiểm rằng không có dòng xấu trong `git diff -U0 base HEAD -- SPEC`. Không có đối chứng dương nào đòi diff ấy chứa đúng một dòng `+` là WAIT. Người tìm lỗi báo đã chạy `problems({files:[], diff:"", text:WAIT})`: trả về [], tức đạt.

Hai nguồn lại lệch nhau: files và diff lấy từ HEAD (dòng 82-83), còn text lấy từ cây làm việc (dòng 84). Một chỗ nới hay một dòng bị bỏ chưa commit trong spec sẽ không vào diff, trong khi E1 và E2 chạy đúng bản chưa commit đó. E3 vẫn in «chỉ thêm một lời chờ, không nới, không bỏ dòng nào» về một bản khác với bản được chạy.

Phân loại: phép đo thiếu đối chứng dương, không chỉ ra thay đổi của nhánh vi phạm AC-3.

### 4. _acceptance/thuc-don-cot-dong-han/rang/vung.mjs:47 (low, source: measurement)

Ca đúng và cả 14 ca sai (dòng 47-68) là các object {files, diff, text} gõ tay theo đúng khuôn mà `problems()` đọc: một hai dòng `+`/`-`, không có header `diff --git`, `---`, `+++`, `@@`. Không ca nào tạo một thay đổi thật rồi đọc lại bằng `git diff`, nên chiều đỏ chỉ chứng minh hàm lọc, không chứng minh đường đọc ở dòng 79-85.

Một lỗ cụ thể mà bộ này không thấy: bộ lọc header `/^(\+\+\+|---)/` ở dòng 34 cũng nuốt mọi dòng bị bỏ có nội dung bắt đầu bằng `--` (ví dụ chú thích SQL trong template), vì git in nó thành `--- ...`. Người tìm lỗi báo đã chạy `problems()` với diff `--- and x = 1` kèm WAIT: trả về [], tức một dòng bị bỏ mà không bị gọi tên.

Phân loại: giới hạn của ca tự thử cho phép đo, không AC nào đòi, và không chỉ ra dòng nào thực sự bị bỏ trên nhánh.

### 5. tests/db/du-lieu-thu-buoc.ts:58 (low, source: measurement)

Ca soát trong tests/du-lieu-thu.test.ts chỉ kiểm `l.line.includes(s.line)`, tức chữ của trang hướng dẫn trùng chữ gõ tay trong GUIDE_STEPS. Không assert nào đọc nhãn nút thật trong ontology/labels.yaml hay trên màn.

Chính diff này cho thấy lỗ: ở bản gốc, trang và danh sách cùng ghi «Bấm Gọi, rồi chọn một kết quả» trong khi nhãn RecordOwnerCall đã là «Ghi cuộc gọi», và phép đo vẫn xanh. Diff sửa tay cả hai bên cùng lúc (dòng 58 và trang mục 5). Nếu nhãn đổi lần nữa, E4 vẫn in «danh sách bước khớp trang hướng dẫn». Hợp đồng có ghi rằng các câu mô tả màn khác không có phép đo riêng, nhưng chữ của chính bước ghi này cũng không được đo với sản phẩm.

Phân loại: AC-4 chỉ đòi đối chiếu trang hướng dẫn với danh sách bước, không đòi đối chiếu với nhãn trên màn.

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
