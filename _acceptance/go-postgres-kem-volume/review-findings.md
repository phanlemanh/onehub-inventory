# Review findings: go-postgres-kem-volume (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E2 và E6 thiếu tests/support/lenh-go-container.ts trong `paths`, nên lượt ghim lại có thể mang kết quả cũ sang bộ đọc mới**
  Người dùng thấy gì: Sau này nếu bộ đọc lệnh gỡ được sửa, vài phép đo có thể vẫn báo đạt bằng kết quả cũ mà không chạy lại. Người dùng sản phẩm không thấy khác gì.
  Căn cứ: Hậu quả nhẹ: chỉ ảnh hưởng độ tươi của kết quả kiểm về sau, không chạm dữ liệu của ai, và các phép đo chính dùng cùng bộ đọc vẫn chạy lại.
  file: `_acceptance/go-postgres-kem-volume/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): ca đỏ «mất một trong sáu chỗ» chỉ có 5 ca theo tệp, không ca nào mất một trong hai chỗ của ci-db-chia-phan.sh**
  Người dùng thấy gì: Nếu một trong hai lệnh gỡ ở cùng một kịch bản kiểm tự động bị mất, chưa có ca thử nào bảo đảm việc đó sẽ được báo; ổ dữ liệu thừa có thể lại dồn trên máy chạy.
  Căn cứ: Hậu quả nhẹ: chỉ tốn đĩa của máy làm việc, không mất hay lộ dữ liệu người dùng, dọn tay được và bổ sung ca thử về sau rẻ.
  file: `tests/go-postgres-kem-volume.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): bảng cách viết thiếu -v bỏ sót danh sách đối số để trong biến và lời gọi đối số rời, cả hai lọt qua bài quét**
  Người dùng thấy gì: Một lệnh gỡ mới được viết theo kiểu khác thường mà quên gỡ ổ dữ liệu có thể không bị bài kiểm phát hiện, khiến đĩa máy lại đầy dần.
  Căn cứ: Hiện chưa có chỗ nào viết như vậy; nếu sau này có thì chỉ tốn đĩa máy làm việc, không mất hay lộ dữ liệu, và dọn tay được.
  file: `tests/go-postgres-kem-volume.test.ts`
  severity: low
  Đề xuất: known-limits

## Chi tiết kỹ thuật (tham khảo)

### 1. `paths` của E2, E6 (và E3)

Vị trí: `_acceptance/go-postgres-kem-volume/evals.yaml:16`. Nguồn: conventions.

Kho bật `repin_scope: diff` (`_acceptance/config.yaml:314`): lượt ghim lại chỉ chạy lại eval có `paths` hoặc tệp lệnh giao với diff. E2 (dòng 16) dùng `findContainerRemovals` qua `rang/do-docker.mjs`; E6 (dòng 44) lấy năm tệp mã từ `KNOWN_SITES` qua `rang/kiem-diff.mjs`. Cả hai không khai `tests/support/lenh-go-container.ts`, còn E1 có khai. E3 (dòng 23) cũng nạp tệp này qua `do-docker.mjs`, dù không gọi hàm quét. Khi một hàng sau sửa bộ đọc, E1 và E4 chạy lại, còn E2, E3, E6 giữ kết quả cũ. Hướng sửa: thêm tệp ấy vào `paths` của ba eval.

Lý do ngoài hợp đồng: đây là khai báo phạm vi chạy lại của phép đo ở lượt ghim sau, không làm AC nào từ AC-1 đến AC-5 thất bại trên bản hiện tại.

### 2. Phần `count` của `lostSites` không có chiều đỏ

Vị trí: `tests/go-postgres-kem-volume.test.ts:46`. Nguồn: measurement.

E4 hứa «Mất một trong sáu chỗ thì đỏ và nêu tên chỗ ấy». Ca ở dòng 46-48 chạy `it.each(KNOWN_SITES.map((s) => s.file))`, tức 5 phần tử, mỗi ca bỏ mọi chỗ của một tệp. `db/scripts/ci-db-chia-phan.sh` có hai chỗ (`count: 2`), nên ca «còn một trong hai» không được đo. Một bản sai của `lostSites` bỏ qua `count` đã được thử và bài vẫn xanh. Khối dòng 51-65 trải đủ sáu chỗ nhưng chỉ đo việc bỏ `-v` (`problems`), không đo `lostSites`. Dòng 34 chỉ cộng hằng số khai tay.

Lý do ngoài hợp đồng: AC-4 đòi đỏ khi lệnh gỡ thiếu `-v` và cây đã sửa tìm đủ sáu chỗ; không AC nào đòi đỏ khi một chỗ gỡ biến mất, lời hứa đó chỉ nằm trong mô tả phép đo.

### 3. Danh sách đối số trong biến và đối số rời

Vị trí: `tests/go-postgres-kem-volume.test.ts:68`. Nguồn: measurement.

Bảng ở dòng 68-86 và ca dòng 99-102 chỉ có mẫu mà danh sách nằm ngay trong lời gọi, đúng khuôn `LIST_CALL` (`tests/support/lenh-go-container.ts:33`). `findContainerRemovals` trả danh sách rỗng cho các mẫu thiếu `-v` sau: `const a = ["rm","-f",x]; spawnSync("docker", a)`, `docker("rm", "-f", x)`, `run("docker", "rm", "-f", x)`. Kiểu truyền đối số qua biến có trong kho (`tests/db/rieng-cum.ts:29-30`). Hiện chưa có chỗ gỡ nào trong mã được quét dùng các dạng ấy. Sổ quyết định (`d-20261224T053814Z-18`) có ghi bỏ hàm bọc nhận từng đối số rời; mục Known limits của hợp đồng không nêu các dạng này.

Lý do ngoài hợp đồng: AC-4 chỉ nêu cách viết kiểu shell hoặc kiểu danh sách đối số của Node; danh sách để trong biến hay đối số rời không được AC nào nêu đích danh.

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
