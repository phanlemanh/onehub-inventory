# Review findings: don-bai-chap-chon (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **No wiki/log entry for a finished behaviour change to the test suite**
  Người dùng thấy gì: Người dùng sản phẩm không thấy khác gì. Người làm việc trên kho sau này có thể không tìm thấy trong nhật ký dự án vì sao thời gian chờ của một số bài kiểm đã được nới.
  Căn cứ: Chỉ thiếu một ghi chép nội bộ, không đụng dữ liệu hay hành vi sản phẩm và bổ sung sau rất rẻ; vì đây là việc kho yêu cầu khi hoàn tất, nên ghi thêm trước khi gộp.
  file: `_acceptance/don-bai-chap-chon/plan.md`
  severity: low
  Đề xuất: known-limits

- **E5 passes without naming browser specs that no CI run has measured, while E4 does name them**
  Người dùng thấy gì: Một số bài kiểm trên trình duyệt đã có trong nhánh nhưng chưa được lượt máy chủ nào đo thời gian, và phép đo không nói ra điều đó. Nếu bài nào trong số đó chạy sát hạn, nó có thể thỉnh thoảng đỏ và làm phải chạy lại.
  Căn cứ: Chưa có bằng chứng bài nào trong số đó chạy chậm, không đụng dữ liệu hay người dùng cuối, chạy lại là qua và đo lại sau khi có số mới rất rẻ.
  file: `_acceptance/don-bai-chap-chon/rang/sat-tran-e2e.mjs`
  severity: low
  Đề xuất: known-limits

- **E5 xanh oan: lượt đi mới từ 20 giây ở may-giu-nut không có hạn riêng vẫn được cho qua**
  Người dùng thấy gì: Kết quả hiện tại đúng, nhưng nếu sau này một lượt đi trong nhóm bài giữ nút chậm lên ở cỡ màn chưa được nới giờ, phép đo vẫn báo ổn. Khi đó bài có thể đỏ ngẫu nhiên mà không được báo trước.
  Căn cứ: Không ảnh hưởng người dùng sản phẩm hay dữ liệu, chỉ xảy ra khi đo lại trong tương lai, và hợp đồng đã chấp nhận rằng ca chậm thêm về sau chỉ lộ khi có người đọc lại.
  file: `_acceptance/don-bai-chap-chon/rang/sat-tran-e2e.mjs`
  severity: medium
  Đề xuất: known-limits

- **E5 chấp nhận mọi hạn riêng, kể cả hạn ngắn hơn trần chung hoặc ngắn hơn số đo**
  Người dùng thấy gì: Phép đo chỉ xem bài chậm có đặt giờ riêng hay không, không xem giờ đó có đủ dài. Nếu sau này ai đặt giờ quá ngắn, phép đo vẫn báo ổn và bài sẽ đỏ khi chạy.
  Căn cứ: Hiện không có bài nào bị đặt giờ quá ngắn, người dùng sản phẩm không bị ảnh hưởng, và nếu xảy ra thì bài đỏ ngay nên dễ thấy, dễ sửa.
  file: `_acceptance/don-bai-chap-chon/rang/sat-tran-e2e.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (assert «có mặt» thay cho QUAN HỆ): E5 miễn cả tệp cho hạn riêng nằm trong nhánh if, nên «chỗ mới chưa soát thì đỏ» không giữ**
  Người dùng thấy gì: Với số đo hiện tại mọi bài chậm đều đã được nới giờ đúng chỗ. Nhưng một bài chậm mới, ở cỡ màn chưa được nới, có thể không bị phép đo gọi tên và sẽ thỉnh thoảng đỏ.
  Căn cứ: Không lộ hay mất dữ liệu, chỉ ảnh hưởng khả năng cảnh báo sớm cho bài kiểm thêm sau này, chạy lại được và hợp đồng đã ghi giới hạn cùng loại.
  file: `_acceptance/don-bai-chap-chon/rang/sat-tran-e2e.mjs`
  severity: medium
  Đề xuất: known-limits

## Chi tiết kỹ thuật (vị trí, nguồn, mô tả)

### 1. Nhật ký wiki — `_acceptance/don-bai-chap-chon/plan.md` (không nêu dòng), low, source: conventions

AGENTS.md mục "After you finish a task" đòi `make log m="..."`. `git diff --name-only aa56d4bde...HEAD -- wiki` rỗng, trong khi contract.md đã ghi `status: implemented`. Hồ sơ anh em #400 ghi mục nhật ký ở commit 7473cc32f trước khi đánh dấu implemented. plan.md không có bước này. E6 (rang/kiem-diff.mjs) đã loại wiki/ khỏi phép đếm 12 tệp, nên thêm mục này không làm hỏng phép đo nào.

### 2. Spec chưa đo — `_acceptance/don-bai-chap-chon/rang/sat-tran-e2e.mjs:87`, low, source: conventions

E4 (sat-tran-vitest.mjs) in các tệp có trong mã mà chưa được đo; E5 thì không. Bốn lượt CI cố định, mới nhất ở d1ddb5d94. Ba tệp không có ca nào được đo: `tests/e2e/luoi-mot-kieu.spec.ts`, `tests/e2e/tieu-diem-ve-nut-trang-thai.spec.ts`, `tests/e2e/nap-tep-chon-tep-ro.spec.ts`. Bốn ca của hai tệp đầu chạy dưới trần chung 30 giây (`luoi-mot-kieu.spec.ts:136`, `tieu-diem-ve-nut-trang-thai.spec.ts:67`, `:76`, `:91`). Không chứng minh các ca đó chậm. Known limits của hợp đồng chỉ nói ca chậm thêm sau khi gộp. Gợi ý: E5 in tệp chưa đo như E4, hoặc thêm một lượt CI mới.

### 3. may-giu-nut — `_acceptance/don-bai-chap-chon/rang/sat-tran-e2e.mjs:72`, medium, source: bugs

NHANH (dòng 54) khớp theo cặp «tệp + hạn» vì dòng 72 bỏ số dòng, còn `max` đã gộp mọi khổ màn. `test.setTimeout(60_000)` ở may-giu-nut chỉ chạy khi `màn|vai|khổ` nằm trong SAU_MUOI_GIAY. Dựng lại: `--them "tests/e2e/may-giu-nut.spec.ts|today × khach|29"` thoát 0 và in «0 ca từ 20 giây thiếu hạn riêng», dù ở 1024 và 1440 lượt này chỉ có 30 giây. Số đo của bốn lượt hiện tại không sai. Gợi ý: giữ khổ màn trong khoá, ghi NHANH theo từng ca cùng khổ.

### 4. Giá trị hạn — `_acceptance/don-bai-chap-chon/rang/sat-tran-e2e.mjs:67`, low, source: bugs

Dòng 67 chỉ hỏi `!c.budget`, không so giá trị với trần 30 giây hay số đo; giá trị chỉ được kiểm cho 13 chỗ trong muoi-ba.json. Dựng lại: bản sao `tests/e2e/settle.spec.ts` đổi hai `test.setTimeout(90_000)` thành `20_000` (ba ca đo 22,3, 22,5, 25,1 giây) vẫn thoát 0. sat-tran-vitest.mjs dòng 63 cùng dáng kiểm.

### 5. Nhánh if — `_acceptance/don-bai-chap-chon/rang/sat-tran-e2e.mjs:72`, medium, source: measurement

Dòng 72 bỏ số dòng (`cho.replace(/:\d+ /, " ")`), nên một mục miễn trừ phủ mọi ca cùng tệp có cùng số hạn; dòng 29-32 và 38-43 (`put`) gộp thời gian lớn nhất mọi khổ và bỏ tên khổ. Đã chạy thử, cả hai thoát 0: (1) bản sao may-giu-nut.spec.ts thêm ca mới `if (info.project.name === "360") test.setTimeout(60_000);` kèm `--them "...|ca nhanh moi|29.5"`, chỉ được in là «không chắc»; (2) `--them "tests/e2e/may-giu-nut.spec.ts|may giu nut: lan khong phien › contacts × CompanyAdmin|29.5"`, ở 360 và 414 lượt này sống dưới trần 30 giây. Chiều đỏ trong chay.sh (dòng 39-48) không có ca cho nhánh không chắc. Với bốn lượt CI hiện có kết luận vẫn đúng.

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
