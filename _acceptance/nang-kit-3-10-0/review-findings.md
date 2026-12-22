# Review findings: nang-kit-3-10-0 (round 3)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Round 3 records two infrastructure failures as code FAIL/REJECT, and the exit card tells the owner to fix code**
  Người dùng thấy gì: Báo cáo của lượt chấm thứ ba ghi hai phép đo là hỏng do mã, trong khi thực ra máy chấm chưa đo được. Người quyết có thể hiểu nhầm là mã còn lỗi và tốn thêm một lượt chấm.
  Căn cứ: Hậu quả nhẹ: không mất hay lộ dữ liệu nào, chỉ làm sai cách đếm lượt chấm, và chạy lại hai phép đo khi máy chấm sạch sẽ cho kết quả đúng.
  file: `_acceptance/nang-kit-3-10-0/evidence-report.md`
  severity: medium
  Đề xuất: known-limits

- **Round 3 records two failures that were really 'could not grade' as code failures (REJECT), so the verdict is wrong**
  Người dùng thấy gì: Một lượt chấm chưa đo được gì về mã lại bị tính như mã đã hỏng, nên lượt này chiếm mất một suất trong trần ba lượt. Người dùng sản phẩm không bị ảnh hưởng, chỉ người duyệt bị đẩy sớm vào quyết định lối ra.
  Căn cứ: Hậu quả nhẹ và tự gỡ được bằng cách chấm lại hai phép đo; không ảnh hưởng dữ liệu hay người dùng cuối, sửa việc ghi sổ rẻ.
  file: `_acceptance/nang-kit-3-10-0/evidence-report.md`
  severity: medium
  Đề xuất: known-limits

- **The exit card tells the owner to fix code and gives a false reason for its recommendation**
  Người dùng thấy gì: Thẻ đưa cho chủ kho nói rằng phải quay lại sửa mã và lý do khuyến nghị là vòng đang tiến, nhưng cả hai đều không đúng. Chủ kho có thể quyết định vượt trần dựa trên chẩn đoán sai.
  Căn cứ: Hậu quả vừa nhưng chỉ ở khâu quyết định của người duyệt: không mất dữ liệu, và ghi rõ chẩn đoán đúng trong sổ hạn chế là đủ để người ký không bị dẫn sai.
  file: `_acceptance/nang-kit-3-10-0/card.html`
  severity: medium
  Đề xuất: known-limits

- **The reason field in the evidence-report front matter is a JSON array, not the plain string the template asks for, and the blocked: list was dropped (r3 · tệp đã đổi)**
  Người dùng thấy gì: The line on the sign-off card that says why the run could not finish will show raw technical text instead of one readable sentence. The owner can still read the verdict, but has to look past the clutter.
  Căn cứ: Impact is cosmetic and light: nothing is lost or wrong, the owner only sees a messier line on the card, and the report can be tidied later at low cost.
  file: `_acceptance/nang-kit-3-10-0/evidence-report.md`
  severity: low
  Đề xuất: known-limits

- **The Iterations section erased the round 1 history instead of keeping it (r3 · tệp đã đổi)**
  Người dùng thấy gì: Someone reading the report cannot see from it alone why the first round was blocked. The reason is still in the other run records.
  Căn cứ: Impact is light: no data is lost for good because the round 1 details survive in the run logs, and redoing the report just to restore one line costs more than it gives.
  file: `_acceptance/nang-kit-3-10-0/evidence-report.md`
  severity: low
  Đề xuất: wont-fix

- **evidence-report.md gives the timed-out e2e suite exit_code 1, which contradicts run-log (exit_code null, cannot_run) and the kit's tool-kill rule (r3 · tệp đã đổi)**
  Người dùng thấy gì: The report says the long browser-test run failed outright, when it was actually cut off for taking too long. A reader could take it for a real failure, though the overall result still says blocked.
  Căn cứ: Impact is light to moderate: the headline verdict is right and nothing is lost, but the number is misleading to anyone reading only that line, so it should be noted as a known limit.
  file: `_acceptance/nang-kit-3-10-0/evidence-report.md`
  severity: low
  Đề xuất: known-limits

- **Bài hai chiều để lại thư mục tạm trong os.tmpdir() sau mỗi lượt chạy, kể cả một bản kéo git của kit (r1)**
  Người dùng thấy gì: Mỗi lần chạy kiểm tra nâng kit đều để lại vài thư mục rác trên máy, trong đó có một bản kéo kit. Chạy nhiều lần thì ổ đĩa của máy chấm có thể đầy dần.
  Căn cứ: Hậu quả nhẹ với người dùng cuối vì chỉ ảnh hưởng máy chấm, không mất hay lộ dữ liệu, nhưng nó tích tụ qua nhiều lượt và máy Mini từng đầy ổ, nên nên dọn trong một việc riêng; sửa rẻ.
  file: `_acceptance/nang-kit-3-10-0/rang/two-way.mjs`
  severity: medium
  Đề xuất: new-contract

- **Notes của hợp đồng không còn đúng sau khi E6 đổi sang đo trên bản clone và lượt chấm chạy trên khe phu-2 (r1)**
  Người dùng thấy gì: Phần ghi chú của hồ sơ mô tả cách đo cũ, còn sổ quyết định mô tả cách đo mới. Người đọc thẻ duyệt có thể thấy hai lời kể khác nhau về chỗ đo.
  Căn cứ: Chỉ gây lệch tài liệu, không ảnh hưởng người dùng hay dữ liệu, và chỉ cần một dòng ghi nhận vào sổ là người đọc tự hiểu được.
  file: `_acceptance/nang-kit-3-10-0/contract.md`
  severity: low
  Đề xuất: known-limits

- **settings.mjs measure() reads HEAD settings from `root` but the baseline from repoRoot()/mergeBase() without root (r1)**
  Người dùng thấy gì: Phép đo cấu hình hiện cho kết quả đúng. Nếu sau này ai đó chạy nó trên một bản sao khác, nó có thể so sai với cây của máy chấm.
  Căn cứ: Hiện chưa gây sai kết quả cho ai và không đụng đến dữ liệu; nếu có sai thì tự lộ ra khi chạy lại, nên ghi nhận là đủ.
  file: `_acceptance/nang-kit-3-10-0/rang/settings.mjs`
  severity: low
  Đề xuất: known-limits

- **Hinh dang 2 (fixture viet tay dung khuon ben doc): E4 (b) va (c) tu dung dong tong ket 'ĐẠT n-1/n' va 'ĐẠT 0/0' voi exit 0, ma kiem-ban-cai.mjs khong bao gio in hai dang nay (r1)**
  Người dùng thấy gì: Hai bài thử dùng dòng kết quả tự viết mà công cụ thật không bao giờ in ra. Vì vậy chúng chưa chứng minh được bộ chấm bắt được mọi đầu ra hỏng thật.
  Căn cứ: Không ảnh hưởng người dùng cuối và không mất dữ liệu; các bài thử khác vẫn phủ phần chính, nên ghi là hạn chế đã biết.
  file: `_acceptance/nang-kit-3-10-0/rang/two-way.mjs`
  severity: low
  Đề xuất: known-limits

- **Hinh dang 3 (assert 'chuoi co mat' khi loi hua la quan he): E5 xac nhan viec gate 'chay pre-merge-check.sh cua chinh ban keo theo the' bang ba regex doc lap (r1)**
  Người dùng thấy gì: Kiểm tra việc cổng CI chạy đúng bản kit theo thẻ chỉ nhìn thấy các chuỗi chữ có mặt, nên một thay đổi làm đứt liên hệ đó vẫn có thể qua mặt.
  Căn cứ: Hiện cổng chạy đúng và người dùng không bị ảnh hưởng; rủi ro chỉ có nếu ai đó sau này sửa tệp CI sai tinh vi, và việc đó có người duyệt, nên ghi nhận là đủ.
  file: `_acceptance/nang-kit-3-10-0/rang/kit-diff.mjs`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
