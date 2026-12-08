# Review findings: sua-nhanh-tren-dien-thoai (round 4)

## Trong hợp đồng

Không có finding nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): E1 hứa ma trận 2 khổ × 5 bước = 10 ca, đếm đúng 10, nhưng spec không có ma trận và không đếm**
  Người dùng thấy gì: Bài kiểm tra việc mở ngăn đổi giá có thể vẫn xanh dù bị bớt một khổ màn hình hay một bước. Hành vi thật cho người dùng không sai, chỉ là lưới an toàn thưa hơn đã hứa.
  Căn cứ: Không ảnh hưởng người dùng hôm nay, chỉ làm lỗi tương lai khó bị bắt hơn; dữ liệu không mất và bổ sung bộ đếm sau là việc rẻ.
  file: `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): E9 hứa ma trận 5 khổ, đếm đúng 5, nhưng spec không đếm và đo 768 hai lần bằng cách đổi khung nhìn**
  Người dùng thấy gì: Bài kiểm tra việc hồ sơ trên máy tính giữ nguyên có thể không báo nếu bị bỏ sót một khổ màn hình. Người dùng vẫn thấy hồ sơ đúng như hôm nay.
  Căn cứ: Hậu quả chỉ là bắt lỗi chậm hơn ở một khổ màn hình, không làm mất dữ liệu hay hỏng giao diện hiện tại.
  file: `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): E3 hứa 24 ca và đỏ 'measured <n> of 24 cases', nhưng vòng for sinh các `it` rời mà không đếm**
  Người dùng thấy gì: Bài kiểm tra danh sách trạng thái được phép đi tới có thể vẫn xanh nếu ai đó bớt một nấc hay một trường hợp. Người dùng hiện tại vẫn thấy đúng các nấc.
  Căn cứ: Rủi ro chỉ nằm ở lần sửa sau có thể lọt qua bài kiểm tra; không gây mất dữ liệu và thêm bộ đếm sau là rẻ.
  file: `tests/sua-nhanh-tren-dien-thoai.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): với cặp giá «không hỏi lại», bài AC-2 chỉ đo là khối hỏi lại vắng mặt, không đo lần ghi**
  Người dùng thấy gì: Với thay đổi giá nhỏ, bài kiểm tra chỉ xác nhận không có câu hỏi lại, chưa xác nhận giá đã thật sự được lưu. Nếu sau này nút Lưu âm thầm không lưu, bài này có thể không phát hiện.
  Căn cứ: Người dùng có thể thấy ngay giá không đổi và thử lại, nên hậu quả nhẹ; nhưng lỗi này sẽ lọt qua bài kiểm tra nếu xảy ra.
  file: `tests/sua-nhanh-tren-dien-thoai.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): E5 chạy riêng «AC-5 · » chỉ có assert vắng mặt (không ô nhập, không «Lưu», saves rỗng), thiếu đối chứng dương mà eval đòi**
  Người dùng thấy gì: Bài kiểm tra căn Đã bán bị khóa giá có thể xanh ngay cả khi trang không còn ghi nhận lần lưu nào. Người dùng vẫn không sửa được giá căn đã bán như mong muốn.
  Căn cứ: Hậu quả nhẹ vì khóa giá là trạng thái an toàn, nhưng bài kiểm tra có thể bỏ lọt việc khóa hỏng; sửa sau rẻ.
  file: `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
