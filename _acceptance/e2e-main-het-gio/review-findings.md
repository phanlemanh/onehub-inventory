## Trong hợp đồng

- **bao-e4 never checks that every register walk ran at each width (AC-4), so missing walks or widths pass silently** — `_acceptance/e2e-main-het-gio/rang/bao-e4.mjs:24` · medium · AC: AC-4
  AC-4 and E4's `expected` require every screen × role walk of the register to run at each width, with N equal to the register walk count, counted as in E2. bao-e4.mjs only prints `N lượt đi xanh ở <khổ> (của M)`. It exits 1 only when rows.length === 0 or a row is not passed. It never compares M, or N, with the register's walk count, and it does not require all four widths to be present. If a width or some walks are missing from the report (filtered out, or not declared after a register or spec change), the report shows a smaller or zero count for that width and still exits 0, as long as at least one walk passed somewhere. The 'every walk runs at every width' part of AC-4 is not enforced by the machine.
- **Hình dạng 5 — E4 tuyên «mọi lượt đi ở bốn khổ» mà không đối chiếu với ma trận màn × vai × khổ của sổ** — `_acceptance/e2e-main-het-gio/rang/bao-e4.mjs:27` · medium · AC: AC-4
  Theo evals.yaml E4, mỗi khổ in 'N lượt đi xanh ở <khổ>' với «N bằng số lượt màn × vai của sổ (đếm như E2)». Nhưng bao-e4.mjs không đọc sổ và không có ma trận viết trước. Dòng 27 chỉ in `${at.length}` lấy từ chính báo cáo. Điều kiện đạt chỉ có `rows.length === 0` (dòng 21, tính chung mọi khổ) và `rows.every((r) => r.ok)` (dòng 33). Một khổ có 0 dòng (in '0 lượt đi xanh ở 414 (của 0)'), hay một lượt đi không còn được khai hay biến khỏi báo cáo, vẫn cho thoát 0. Phép đo tuyên phủ cả lớp (mọi lượt × 4 khổ, AC-4), nhưng số điều kiện không bằng số phần tử: không có điều kiện nào kiểm từng khổ có đủ số lượt mà sổ quy định.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E3 contract text still says the base is the merge-base with origin/main, but chay.sh compares with the pinned commit a4d0ce1b**
  Người dùng thấy gì: Lời mô tả của phép kiểm còn nêu mốc so sánh cũ, trong khi phép đo dùng mốc cố định. Kết quả hiện vẫn đúng, chỉ có người đọc hồ sơ dễ hiểu nhầm.
  Căn cứ: Chỉ là chữ mô tả lệch, không làm sai kết quả nào và không ảnh hưởng người dùng; sửa lại sau rất rẻ.
  file: `_acceptance/e2e-main-het-gio/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **E5's 'N ≥ 1 green cases' guard counts the vai.setup.ts project, so a run where every may-giu-nut walk is skipped still passes**
  Người dùng thấy gì: Nếu mọi lượt đi của lane có phiên đều bị bỏ qua, phép kiểm vẫn báo xanh. Khi đó ta tưởng nút chờ đỏ đã được kiểm với vai thật nhưng thực ra chưa chạy lượt nào.
  Căn cứ: Chỉ xảy ra khi cả loạt bị bỏ qua, hiếm và người ký thấy ngay khi đọc số ca; không mất dữ liệu và chạy lại là biết.
  file: `_acceptance/e2e-main-het-gio/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **kiem-diff swallows every git diff failure and treats it as an empty diff for that file**
  Người dùng thấy gì: Khi lệnh so sánh tệp hỏng, phép kiểm có thể bỏ sót một tệp mà vẫn báo xanh. Một thay đổi ngoài phép có thể lọt qua mà không ai thấy.
  Căn cứ: Cần lỗi môi trường hiếm xảy ra cùng lúc mới lộ ra; không ảnh hưởng người dùng cuối và người duyệt vẫn xem được diff.
  file: `_acceptance/e2e-main-het-gio/rang/kiem-diff.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 — số đo của job main là bảng viết tay theo đúng khuôn kiem-60, không rút ra từ nhật ký bằng máy**
  Người dùng thấy gì: Bảng thời gian từng lượt đi được chép tay, nên một con số chép sai có thể làm phép kiểm báo xanh dù có lượt đi chậm hơn hạn cũ. Bài vẫn có thể đỏ trên máy chủ sau này.
  Căn cứ: Chỉ làm yếu bằng chứng cho việc chọn nhóm 60 giây; không mất dữ liệu, bản chép đối chiếu lại được với nhật ký gốc.
  file: `_acceptance/e2e-main-het-gio/so-do/luot-job-main.txt`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 — E1 chỉ xem chuỗi `page.locator(LAYER)…count()` có mặt, không ràng quan hệ giữa `before` và bộ định vị mà dongLop so với nó**
  Người dùng thấy gì: Phép kiểm cách đóng lớp chỉ xem chuỗi chữ, nên một sửa sau này đếm lớp sai có thể lọt qua. Khi đó bài đi nút có thể lại chờ nhầm lớp và hết giờ.
  Căn cứ: Chỉ rủi ro cho thay đổi tương lai và sẽ lộ ra thành bài đỏ khi chạy, người dùng không bị ảnh hưởng, thử lại là thấy.
  file: `_acceptance/e2e-main-het-gio/rang/kiem-dong-lop.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 — phép kiểm «tập 60 s đi theo sổ» chỉ so số lượng tăng, không so tập lượt đi tăng thêm**
  Người dùng thấy gì: Phép kiểm chỉ đếm số lượt được thêm 60 giây khi thêm vai, không kiểm đúng lượt nào. Một sửa sai khổ vẫn qua, khiến lượt đi cần thêm giờ vẫn giữ hạn 30 giây và đỏ trên máy chủ.
  Căn cứ: Hậu quả nhẹ là một bài đỏ sau này, tự lộ ra khi chạy và không mất dữ liệu.
  file: `_acceptance/e2e-main-het-gio/rang/kiem-60.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
