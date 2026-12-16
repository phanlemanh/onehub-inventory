# Review findings: nang-kit-3-9-0 (round 2)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **sharedCache can delete a fresh cache that another parallel measure has just put in place and is already using**
  Người dùng thấy gì: Khi nhiều phép đo chạy cùng lúc trên bộ nhớ đệm cũ, một phép đo có thể xoá mất thư mục mà phép đo khác đang dùng. Kết quả là vòng chấm có thể báo kẹt vì hạ tầng, dù mã không sai.
  Căn cứ: Chỉ làm vòng chấm thỉnh thoảng bị kẹt, không mất dữ liệu và không cho kết quả sai. Chạy lại là qua, nên chấp nhận và ghi rõ là hạn chế đã biết.
  file: `_acceptance/nang-kit-3-9-0/rang/kit.mjs`
  severity: medium
  Đề xuất: known-limits

- **sharedCache can delete a fresh cache another process is already using (race between the stale check and the move-aside)**
  Người dùng thấy gì: Khi nhiều phép đo chạy cùng lúc, hoặc khi mạng chập chờn một lần, một phép đo có thể coi bộ nhớ đệm còn tốt là đã cũ và xoá nó khi phép đo khác đang dùng. Vòng chấm có thể bị kẹt vì hạ tầng.
  Căn cứ: Hậu quả nhẹ: chỉ làm một lượt đo thất bại tạm thời, không mất dữ liệu người dùng, chạy lại là hết. Sửa cần thêm cơ chế khoá nên khá tốn công so với tác hại.
  file: `_acceptance/nang-kit-3-9-0/rang/kit.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 6 (hardcoded ROOT): the E1 measure reads the base settings from the script's own checkout and ignores the root it is given (r1)**
  Người dùng thấy gì: Phép kiểm tra cấu hình chợ plugin, khi được trỏ sang một bản sao khác của kho, vẫn so với bản gốc của máy đang chạy chứ không phải bản sao đó. Trong lần chấm này nó chạy trên đúng kho nên kết quả không sai, nhưng dùng sang cây khác có thể cho kết quả xanh hoặc đỏ nhầm.
  Căn cứ: Hậu quả nhẹ vì chỉ là công cụ đo nội bộ của vòng nâng kit, không chạm dữ liệu hay người dùng cuối, và lần chấm hiện tại chạy đúng trên kho thật; nếu có sai thì chạy lại là thấy, sửa sau cũng rẻ.
  file: `_acceptance/nang-kit-3-9-0/rang/settings.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (hand-written fixture in the reader's shape): E7 (i) builds the v3.7.0 carry line by hand to fit the CARRY_LINE regex instead of taking it from a real v3.7.0 card (r1)**
  Người dùng thấy gì: Một phép thử kiểm xem việc bỏ qua dòng ghi chú cũ trên thẻ chỉ áp cho đúng các hồ sơ được ghim, nhưng dùng dòng mẫu viết tay thay vì lấy từ thẻ thật. Nếu dòng mẫu lệch khỏi thẻ thật thì phép thử này có thể xanh mà không kiểm đúng phạm vi.
  Căn cứ: Hậu quả nhẹ vì phần so thẻ thật của chín hồ sơ ở bước khác vẫn chạy và bắt được lệch; không ảnh hưởng người dùng hay dữ liệu, chỉ làm một phép thử phụ kém chặt, nên chấp nhận và ghi vết.
  file: `_acceptance/nang-kit-3-9-0/rang/two-way.mjs`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
