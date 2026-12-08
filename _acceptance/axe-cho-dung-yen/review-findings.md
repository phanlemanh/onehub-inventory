# Review findings: axe-cho-dung-yen (round 1)

## Trong hợp đồng

Không có finding nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E1 (red direction 2) and E2 measure against `git merge-base HEAD origin/main`, so both stop working once the branch is merged, and repin lanes will then run them and get a false red**
  Người dùng thấy gì: Sau khi nhánh được gộp, các lần ghim lại sau này của hai hồ sơ có thể báo đỏ giả dù không có gì hỏng. Mỗi lần như vậy tốn một lượt làn chạy và làm người xem tưởng có lỗi thật.
  Căn cứ: Không ảnh hưởng người dùng cuối và không mất dữ liệu, nhưng báo đỏ giả sẽ lặp lại và tốn công mỗi lần ghim lại; sửa lúc này còn rẻ, để sau thì tốn thêm lượt chạy.
  file: `_acceptance/axe-cho-dung-yen/rang/chay.sh`
  severity: high
  Đề xuất: new-contract

- **kiem-cho.mjs passes a scan with no wait when the scan sits in a test body, because it counts a wait from an earlier function**
  Người dùng thấy gì: Nếu sau này ai đó thêm một lần quét axe thẳng vào thân một ca kiểm thử mà quên chờ, phép đo vẫn báo đạt. Khi đó ca có thể đỏ ngẫu nhiên vì quét lúc trang còn đang hiện dần.
  Căn cứ: Hiện hai tệp đều đúng nên người dùng không bị ảnh hưởng; rủi ro chỉ xảy ra khi có người thêm lần quét mới, và lúc đó ca đỏ ngẫu nhiên sẽ lộ ra, tự gỡ được bằng cách chạy lại và thêm lời chờ.
  file: `_acceptance/axe-cho-dung-yen/rang/kiem-cho.mjs`
  severity: medium
  Đề xuất: known-limits

- **The so-chu-nha repin moves verified_commit past a change on E9U's paths that was never checked again, and no eval of this row checks it**
  Người dùng thấy gì: Hồ sơ so-chu-nha giờ ghi là bằng chứng còn mới, trong khi một mục kiểm bằng mắt chưa được chấm lại sau khi lời báo lỗi số điện thoại đổi. Rủi ro nhỏ vì thay đổi chỉ là câu chữ của một thông báo lỗi.
  Căn cứ: Hậu quả nhẹ, chỉ là một câu thông báo lỗi đổi chữ và không mất dữ liệu; mục này có thể được chấm bù ở một vòng sau mà không cần sửa gì ngay.
  file: `_acceptance/so-chu-nha/evidence-report.md`
  severity: low
  Đề xuất: known-limits

- **Shape 5 (claims to cover a class, only point cases): kiem-cho's 'function boundary' is tested on one opener form only, and the test-callback form leaks**
  Người dùng thấy gì: Phép đo chỉ được thử với một kiểu viết hàm, nên một lần quét axe thêm sau này ở kiểu viết khác có thể lọt mà không bị bắt. Hiện hai tệp thật vẫn đúng.
  Căn cứ: Người dùng không thấy gì và hai tệp hiện tại đúng; chỉ là phép đo kém chắc chắn hơn lời hứa ban đầu, và sai sót nếu có sẽ hiện ra dưới dạng ca đỏ ngẫu nhiên, chạy lại được.
  file: `_acceptance/axe-cho-dung-yen/rang/kiem-cho.mjs`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Không có.

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
