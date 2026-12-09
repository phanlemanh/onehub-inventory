## Trong hợp đồng

- **E5 (AC-5) đỏ ở HEAD: lần gộp origin/main 29868e7b làm cũ bằng chứng của cả so-chu-nha và tin-rao-giu-gia-tri-rieng** — `_acceptance/axe-cho-dung-yen/rang/chay.sh:98` · high · AC: AC-5
  Tôi chạy `bash _acceptance/axe-cho-dung-yen/rang/chay.sh E5` ở HEAD fd7b1783 và nó thoát 2 ngay ở slug đầu tiên: `pr-san-sang: bằng chứng cũ: src/app/(app)/inventory/page.tsx, src/modules/identity/health.test.ts, src/modules/identity/health.ts, tests/vai-man-nut-sinh.test.ts` (so-chu-nha, verified_commit 5e62b460). Chạy riêng tin-rao-giu-gia-tri-rieng (verified_commit 4b6751b5) cũng báo cũ, gần 30 tệp: src/components/candidate/record-panel.tsx, src/modules/listings/ui/*, src/modules/imports/ui/*, design/patterns/luong-nhieu-buoc.md, … Các tệp này vào nhánh qua merge 29868e7b ('Merge remote-tracking branch origin/main'), sau cả hai lần repin. Hệ quả: expected của E5 ('exit 0 … ở HEAD', in 'còn mới' hai lần) không còn đúng, mà evidence-report của axe-cho-dung-yen vẫn ghi E5 PASS (đo trên c6874997). Hai hồ sơ phải ghim lại trên một commit sau 29868e7b thì AC-5 mới xanh. Lưu ý thêm: tin-rao có vật đo chạm vào src/components/candidate/record-panel.tsx và src/modules/listings/ui/**, đúng nơi sinh animation mà dungYen chờ, nên chạy lại E4/E6 cũng là việc thật, không chỉ thủ tục.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **kiem-cho.mjs misses test-body openers, so an unwaited axe scan passes on a wait from another test**
  Người dùng thấy gì: Nếu sau này ai đó thêm một lần quét màu chữ thẳng vào thân một bài kiểm thử mà quên chờ trang đứng yên, công cụ đo vẫn báo xanh nhầm. Hiện tại bốn chỗ quét đều đã chờ đúng nên người dùng chưa bị ảnh hưởng.
  Căn cứ: Chỉ là lỗ hổng của công cụ kiểm tra cho trường hợp chưa xảy ra, không làm hỏng gì cho người dùng, và có thể ghi lại để sửa khi thêm chỗ quét mới.
  file: `_acceptance/axe-cho-dung-yen/rang/kiem-cho.mjs`
  severity: medium
  Đề xuất: known-limits

- **kiem-diff.mjs skips removed lines starting with "--" and added lines starting with "++"**
  Người dùng thấy gì: Công cụ soi thay đổi có thể bỏ sót một dòng bị xoá hoặc thêm nếu dòng đó bắt đầu bằng hai dấu gạch hoặc hai dấu cộng. Trong hai tệp này gần như không có dòng nào như vậy nên người dùng không bị ảnh hưởng.
  Căn cứ: Khả năng xảy ra rất thấp, không ảnh hưởng người dùng cuối, và công sức sửa công cụ vượt xa rủi ro.
  file: `_acceptance/axe-cho-dung-yen/rang/kiem-diff.mjs`
  severity: low
  Đề xuất: wont-fix

- **kiem-cho.mjs không nhận thân test(...) và callback là ranh giới hàm, nên một lần chờ ở test khác vẫn được tính là xanh**
  Người dùng thấy gì: Công cụ đo có thể báo xanh nhầm nếu một lần quét mới nằm trong thân bài kiểm thử và mượn lời chờ của bài khác. Hai tệp hiện tại vẫn đúng nên người dùng chưa gặp hậu quả.
  Căn cứ: Hậu quả chỉ xuất hiện khi có người thêm chỗ quét mới sau này, không làm sai gì cho người dùng bây giờ, nên ghi lại như một giới hạn đã biết.
  file: `_acceptance/axe-cho-dung-yen/rang/kiem-cho.mjs`
  severity: medium
  Đề xuất: known-limits

- **E1 (red direction 2) and E2 measure against `git merge-base HEAD origin/main`, so both stop working once the branch is merged, and repin lanes will then run them and get a false red (r1 · tệp đã đổi)**
  Người dùng thấy gì: Sau khi nhánh được gộp, các lần ghim lại sau này của hai hồ sơ có thể báo đỏ giả dù không có gì hỏng. Mỗi lần như vậy tốn một lượt làn chạy và làm người xem tưởng có lỗi thật.
  Căn cứ: Không ảnh hưởng người dùng cuối và không mất dữ liệu, nhưng báo đỏ giả sẽ lặp lại và tốn công mỗi lần ghim lại; sửa lúc này còn rẻ, để sau thì tốn thêm lượt chạy.
  file: `_acceptance/axe-cho-dung-yen/rang/chay.sh`
  severity: high
  Đề xuất: new-contract

- **kiem-cho.mjs passes a scan with no wait when the scan sits in a test body, because it counts a wait from an earlier function (r1)**
  Người dùng thấy gì: Nếu sau này ai đó thêm một lần quét axe thẳng vào thân một ca kiểm thử mà quên chờ, phép đo vẫn báo đạt. Khi đó ca có thể đỏ ngẫu nhiên vì quét lúc trang còn đang hiện dần.
  Căn cứ: Hiện hai tệp đều đúng nên người dùng không bị ảnh hưởng; rủi ro chỉ xảy ra khi có người thêm lần quét mới, và lúc đó ca đỏ ngẫu nhiên sẽ lộ ra, tự gỡ được bằng cách chạy lại và thêm lời chờ.
  file: `_acceptance/axe-cho-dung-yen/rang/kiem-cho.mjs`
  severity: medium
  Đề xuất: known-limits

- **The so-chu-nha repin moves verified_commit past a change on E9U's paths that was never checked again, and no eval of this row checks it (r1)**
  Người dùng thấy gì: Hồ sơ so-chu-nha giờ ghi là bằng chứng còn mới, trong khi một mục kiểm bằng mắt chưa được chấm lại sau khi lời báo lỗi số điện thoại đổi. Rủi ro nhỏ vì thay đổi chỉ là câu chữ của một thông báo lỗi.
  Căn cứ: Hậu quả nhẹ, chỉ là một câu thông báo lỗi đổi chữ và không mất dữ liệu; mục này có thể được chấm bù ở một vòng sau mà không cần sửa gì ngay.
  file: `_acceptance/so-chu-nha/evidence-report.md`
  severity: low
  Đề xuất: known-limits

- **Shape 5 (claims to cover a class, only point cases): kiem-cho's 'function boundary' is tested on one opener form only, and the test-callback form leaks (r1)**
  Người dùng thấy gì: Phép đo chỉ được thử với một kiểu viết hàm, nên một lần quét axe thêm sau này ở kiểu viết khác có thể lọt mà không bị bắt. Hiện hai tệp thật vẫn đúng.
  Căn cứ: Người dùng không thấy gì và hai tệp hiện tại đúng; chỉ là phép đo kém chắc chắn hơn lời hứa ban đầu, và sai sót nếu có sẽ hiện ra dưới dạng ca đỏ ngẫu nhiên, chạy lại được.
  file: `_acceptance/axe-cho-dung-yen/rang/kiem-cho.mjs`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
