# Review findings: ve-sinh-bai-do-va-luat-cham (round 4)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The new CI check skips any record listed in no.tsv without checking the reason or whether the entry is stale**
  Người dùng thấy gì: Sau này có người thêm một hồ sơ vào danh sách nợ với lý do tuỳ ý thì bước kiểm trên CI vẫn cho qua, dù hồ sơ đó thiếu vùng tệp. Chỉ ảnh hưởng độ chặt của lưới về sau, không ảnh hưởng người dùng cuối.
  Căn cứ: Lỗ hổng chỉ mở ra khi có người cố ý ghi sai danh sách, lỗi lộ ra khi soát và sửa sau không tốn kém.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs`
  severity: medium
  Đề xuất: known-limits

- **E14 now runs doc-ci.mjs, but its declared paths leave that script out, so a later edit to it will not reopen E14**
  Người dùng thấy gì: Nếu sau này ai đó sửa bộ đọc kết quả CI, phép đo của hai hồ sơ ấy không tự bị coi là cũ. Một lỗi trong bộ đọc có thể không bị phát hiện cho đến lần ghim lại kế tiếp.
  Căn cứ: Hợp đồng cấm đổi vùng của hai hồ sơ này, và khoảng hở chỉ lộ khi bộ đọc bị sửa, nên ghi lại rồi xử lý ở hàng khai vùng sau.
  file: `_acceptance/bo-kiem-chung-khi-dang-nhap/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **doc-ci.mjs waits forever when --cho is not a number**
  Người dùng thấy gì: Nếu người chạy gõ sai tham số thời gian chờ, phép đo treo mãi thay vì báo không chạy được. Người chạy dừng tay và chạy lại là xong.
  Căn cứ: Chỉ xảy ra khi gõ sai lệnh, không mất dữ liệu, tự dừng và chạy lại được, sửa không đáng công.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs`
  severity: low
  Đề xuất: wont-fix

- **The new scripts use Vietnamese names and comments, against the repo's English-only rule for code**
  Người dùng thấy gì: Mã của hai công cụ kiểm dùng tên và chú thích tiếng Việt, trái quy ước viết bằng tiếng Anh của kho. Người dùng cuối không thấy gì.
  Căn cứ: Chỉ là vấn đề đọc và bảo trì mã, không ảnh hưởng hành vi, đổi tên về sau rẻ nhưng không gấp.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs`
  severity: low
  Đề xuất: known-limits

- **doc-ci: the fetch for a main commit missing from the local clone can never run; the script crashes and exits 1 (red) instead of fetching or exiting 2**
  Người dùng thấy gì: Khi máy chấm thiếu một commit của nhánh chính, phép đo báo đỏ như thể đo ra lỗi thật, thay vì báo không chạy được. Người chấm có thể tưởng hồ sơ hỏng trong khi chỉ thiếu dữ liệu.
  Căn cứ: Gây báo đỏ nhầm chứ không báo xanh nhầm, người chấm lấy lại nhánh chính rồi chạy lại là hết.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs`
  severity: medium
  Đề xuất: known-limits

- **doc-ci: a failed `playwright --list` leaves a registered git worktree behind, because process.exit skips the finally**
  Người dùng thấy gì: Khi phép đo thất bại giữa chừng, một thư mục làm việc tạm còn sót lại trên máy chấm. Không ảnh hưởng người dùng, chỉ để rác trên máy.
  Căn cứ: Chỉ để lại rác trên máy chấm, dọn tay được trong vài giây, sửa không đáng công.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs`
  severity: low
  Đề xuất: wont-fix

- **kiem-vung --luat-khai decides 'an entry once matched a file' from every ref in the clone (`git log --all`), not from the pinned range**
  Người dùng thấy gì: Kết quả kiểm việc bỏ một mục vùng tệp có thể khác nhau giữa các máy, tuỳ máy đó giữ những nhánh nào. Có thể gây báo đỏ nhầm trên máy khác.
  Căn cứ: Sai lệch chỉ nghiêng về báo đỏ nhầm, không bỏ lọt lỗi, người chấm thử lại trên bản chép sạch là rõ.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2: dòng nhật ký trong bài kiểm do-ci được viết tay đúng khuôn bên đọc, không lấy từ câu echo của ci.yml**
  Người dùng thấy gì: Nếu ai đổi chữ trong dòng báo của CI, bài kiểm vẫn xanh nhưng bộ đọc thật có thể đọc hỏng. Phép đo hai hồ sơ có thể báo sai mà không ai hay.
  Căn cứ: Lỗi chỉ lộ khi chữ CI bị đổi, sẽ bị bắt ở lần đo thật trên CI, nên ghi lại và vá sau.
  file: `tests/doc-ci.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1: E9 hứa có lượt CI thật chạy bước và thoát 0, nhưng phép đo chỉ đọc tệp ci.yml**
  Người dùng thấy gì: Phép đo chỉ xác nhận bước kiểm đã được ghi vào cấu hình CI, chưa xác nhận bước đã chạy thật và thoát tốt. Cho đến khi có lượt CI thật, lưới này chưa được chứng minh chạy.
  Căn cứ: Chủ kho vẫn thấy ngay lượt CI đầu tiên sau khi thêm bước, và nếu bước hỏng thì nó đỏ rõ ràng, nên rủi ro thấp.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5: E9t nói «mỗi dòng đỏ của lối ci-may» một bản phá, nhưng ma trận không khớp danh sách dòng đỏ của E9**
  Người dùng thấy gì: Một trường hợp báo đỏ của bước kiểm CI chưa có bài thử riêng, nên nếu nó hỏng thì có thể không ai thấy ngay. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ là khoảng trống trong bộ bài thử của công cụ nội bộ, bổ sung sau rẻ và không gấp.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5: E8t nhận là chiều đỏ của phép chặn E8, nhưng bỏ sót nhánh đỏ «khong-ap»**
  Người dùng thấy gì: Một nhánh báo đỏ của phép chặn thiếu vùng tệp chưa có bài thử riêng. Nếu nhánh đó hỏng, có thể không ai biết.
  Căn cứ: Các chiều đỏ chính đã có bài thử, nhánh còn lại hiếm gặp, bổ sung bài thử sau rẻ.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3: bài đọc ci.yml thật chỉ kiểm chuỗi có mặt, trong khi lời hứa là bằng đúng giá trị shell nhận**
  Người dùng thấy gì: Bài kiểm chỉ xác nhận vài chuỗi có mặt, chưa chứng minh danh sách đọc ra trùng hệt danh sách CI dùng. Nếu hai danh sách lệch nhau, phép đo có thể coi hai lượt CI là cùng đầu vào khi chúng không phải.
  Căn cứ: Lệch chỉ có thể xảy ra khi cấu hình CI đổi, ảnh hưởng chỉ là đo nhầm trong công cụ nội bộ, vá sau rẻ.
  file: `tests/doc-ci.test.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 5/12 lỗi rơi vào file không bộ đo nào phủ (tests/doc-ci.test.ts, _acceptance/ve-sinh-bai-do-va-luat-cham/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
