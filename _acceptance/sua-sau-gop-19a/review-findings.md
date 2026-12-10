# Review findings: sua-sau-gop-19a (round 2)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **chay.sh exits 0 without running any test when CHAY_IN_LENH=1 is set, so E1, E2 and E3 can pass on nothing**
  Người dùng thấy gì: Nếu máy chấm vô tình đặt một biến môi trường riêng, ba bài kiểm của vòng này sẽ báo qua mà thực ra chưa chạy gì. Người dùng cuối không bị ảnh hưởng, nhưng kết quả nghiệm thu có thể xanh giả.
  Căn cứ: Chỉ ảnh hưởng độ tin cậy của lần chấm, không làm mất hay lộ dữ liệu của người dùng, và chỉ xảy ra khi ai đó đặt biến ấy; ghi lại là đủ, sửa sau cũng rẻ.
  file: `_acceptance/sua-sau-gop-19a/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Header comment of the row 9c word-lock test still says the database tests do not change (r1)**
  Người dùng thấy gì: Một dòng ghi chú đầu tệp vẫn nói bài cơ sở dữ liệu không đổi, trong khi lần này có ba dòng được phép đổi. Người dùng không thấy gì, chỉ người đọc mã có thể hiểu nhầm.
  Căn cứ: Chỉ là lời ghi chú lệch, không ảnh hưởng người dùng, không mất dữ liệu, và phần ngoại lệ đã được ghi ở chỗ khác trong cùng tệp.
  file: `tests/thanh-vien-khoa-bai.test.ts`
  severity: low
  Đề xuất: wont-fix

- **E7 diff check does not hold the Settings test to what AC-6 says (r1)**
  Người dùng thấy gì: Phép kiểm tra lần này chưa chặn được mọi kiểu sửa lạ trong bài Cài đặt, nên lần sau ai đó sửa thêm mà không để ý thì máy có thể không báo. Hôm nay bài đó đúng như đã duyệt.
  Căn cứ: Hiện chưa có sai lệch nào xảy ra và bài vẫn đúng như đã duyệt; chỉ là lưới an toàn cho các lần sau còn lỏng.
  file: `_acceptance/sua-sau-gop-19a/rang/diff-bai.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (đo chuỗi/đếm thay cho quan hệ): «không mất dòng expect» được đo bằng so số lượng, không bằng quan hệ trước ⊆ sau (r1)**
  Người dùng thấy gì: Phép kiểm tra chỉ đếm số khẳng định chứ không đối chiếu từng khẳng định, nên đổi một khẳng định này lấy khẳng định khác có thể lọt. Bản hiện tại vẫn đúng ý đã duyệt.
  Căn cứ: Không có lỗi thật nào lọt ở bản này; rủi ro chỉ là các lần sửa sau có thể đổi nhầm bài mà máy không bắt, và tự thấy được khi soát diff.
  file: `_acceptance/sua-sau-gop-19a/rang/diff-bai.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên bố cho cả lớp, chỉ dò vài mẫu): «chỉ đổi đúng các ô được phép» chỉ được dò bằng ba regex, không có danh sách trắng viết trước (r1)**
  Người dùng thấy gì: Phép kiểm tra chỉ dò vài kiểu thay đổi quen thuộc, nên một sửa đổi lạ ở bài quyền có thể không bị máy chặn. Bản hiện tại chưa có sửa đổi lạ nào.
  Căn cứ: Hậu quả chỉ xảy ra nếu sau này có sửa đổi sai mà không ai soát, hiện không ảnh hưởng người dùng và không mất dữ liệu.
  file: `_acceptance/sua-sau-gop-19a/rang/diff-bai.mjs`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
