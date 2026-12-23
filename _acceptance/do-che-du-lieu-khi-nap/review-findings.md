# Review findings: do-che-du-lieu-khi-nap (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E4 mô tả lệnh `chay.sh E4-tu-kiem` không tồn tại, và phép tự kiểm không làm điều E4 nói**
  Người dùng thấy gì: Người dùng sản phẩm không gặp gì. Người chấm đọc hồ sơ sẽ thấy một bước tự kiểm được mô tả nhưng không chạy được như đã viết, và có thể tưởng việc bỏ qua ca đã được thử là đỏ.
  Căn cứ: Không đụng tới dữ liệu hay màn hình người dùng, chỉ làm hồ sơ kiểm thử nói quá điều đã thử; ghi lại để người đọc sau không tin nhầm.
  file: `_acceptance/do-che-du-lieu-khi-nap/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **`paths` của E3 và E4 thiếu `src/modules/imports/**` dù hai eval chạy bước đọc tệp thật**
  Người dùng thấy gì: Khi phần đọc tệp hay che dữ liệu cá nhân được sửa sau này, hai phép kiểm của hồ sơ này có thể vẫn hiện kết quả đạt cũ mà không chạy lại.
  Căn cứ: Người dùng không bị ảnh hưởng ngay và hai phép kiểm khác của hồ sơ vẫn chạy lại khi phần đó đổi; ghi hạn chế là đủ, sửa sau cũng rẻ.
  file: `_acceptance/do-che-du-lieu-khi-nap/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **AC-5/E5 cấm mọi tệp ngoài hồ sơ và bài kiểm, nên không ghi được mục sổ wiki mà AGENTS.md bắt buộc**
  Người dùng thấy gì: Người dùng sản phẩm không gặp gì. Người trong nhóm sẽ không thấy việc này trong sổ ghi chép của kho, trừ khi nó được ghi ở một lượt thay đổi khác.
  Căn cứ: Không có dữ liệu nào bị lộ hay mất; mục sổ có thể ghi bù sau với chi phí rất nhỏ mà không phải mở lại phạm vi đã duyệt.
  file: `_acceptance/do-che-du-lieu-khi-nap/rang/vung.mjs`
  severity: low
  Đề xuất: known-limits

- **evals.yaml E4 dẫn lệnh `chay.sh E4-tu-kiem` không tồn tại, và mô tả sai cách tự kiểm**
  Người dùng thấy gì: Người dùng sản phẩm không gặp gì. Người chấm làm theo mô tả sẽ gặp lỗi hoặc tin rằng một đường kiểm đã được thử trong khi chưa.
  Căn cứ: Chỉ là độ chính xác của hồ sơ kiểm thử, không đụng tới dữ liệu người dùng; ghi lại hạn chế là đủ.
  file: `_acceptance/do-che-du-lieu-khi-nap/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **E5 bỏ sót tệp src/ bị chuyển vào vùng của hàng, vì `git diff --name-only` chỉ in tên mới khi đổi tên**
  Người dùng thấy gì: Nếu sau này có ai dời một tệp của sản phẩm vào thư mục hồ sơ, phép kiểm giới hạn phạm vi có thể không báo. Lần thay đổi này không có việc dời nào như vậy.
  Căn cứ: Tình huống hiếm và cố ý mới xảy ra, người xem thay đổi vẫn thấy tệp bị dời; không ảnh hưởng người dùng ở lần này.
  file: `_acceptance/do-che-du-lieu-khi-nap/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): tự kiểm của E4 đưa mảng tên dựng tay vào allFaults, không đi qua tệp kết quả vitest; lệnh E4-tu-kiem mà evals.yaml nêu không tồn tại**
  Người dùng thấy gì: Nếu phần đếm kết quả sau này hỏng và tính cả ca bị bỏ qua là đạt, bước tự kiểm sẽ không phát hiện. Người dùng sản phẩm không thấy khác gì.
  Căn cứ: Đây là lớp kiểm của chính phép kiểm, cách người dùng khá xa và không lộ dữ liệu; ghi hạn chế để làm sau nếu cần.
  file: `_acceptance/do-che-du-lieu-khi-nap/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): ca «the company's spellings are read once per file» vẫn xanh khi bộ đếm groupKey bằng 0**
  Người dùng thấy gì: Phép kiểm tốc độ về cách viết riêng của công ty có thể vẫn báo đạt dù phần đó không còn được đo. Nếu nạp tệp chậm đi vì chỗ này, sẽ không có cảnh báo.
  Căn cứ: Chỉ liên quan tốc độ, không lộ hay mất dữ liệu, và nằm ngoài lời hứa về che dữ liệu cá nhân của lần này.
  file: `tests/nhap-tep-gia-tri-nhom-toc-do.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): tự kiểm của bộ đếm chỉ phủ 2 trong các trường hợp đỏ AC-4 liệt kê**
  Người dùng thấy gì: Người dùng sản phẩm không gặp gì. Một số tình huống như thừa ca hay ca bị bỏ qua chưa được thử riêng, nên nếu phần đếm bị sửa hỏng ở đó thì không ai được báo.
  Căn cứ: Hậu quả chỉ nằm ở độ chắc của phép kiểm, không đụng dữ liệu; bổ sung sau rẻ khi có dịp sửa phần này.
  file: `_acceptance/do-che-du-lieu-khi-nap/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): chiều đỏ «origin/main cũ hơn nhánh» của E5 chỉ thử bằng [true, false] gõ tay**
  Người dùng thấy gì: Người dùng sản phẩm không gặp gì. Cảnh báo dành cho máy chấm dùng bản nhánh chính đã cũ mới được thử một phần, nên nếu nó hỏng thì có thể không ai biết.
  Căn cứ: Chỉ ảnh hưởng việc chấm nội bộ trong một tình huống hẹp, không lộ hay mất dữ liệu; ghi hạn chế là đủ.
  file: `_acceptance/do-che-du-lieu-khi-nap/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
