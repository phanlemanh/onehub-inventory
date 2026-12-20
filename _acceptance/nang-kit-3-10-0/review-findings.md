# Review findings: nang-kit-3-10-0 (round 2)

## Trong hợp đồng

Không có finding nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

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

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
