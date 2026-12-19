# Review findings: bang-hang-mot-dong-cong-cu (round 1)

## Trong hợp đồng

- **Shape 1 (measures the instruction, not the output), plus shape 4 (passes on nothing): E12's "height floor not loosened" check greps the text of the file, not the floor the test enforces** — `_acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh:148` · high · AC: AC-10
  The heights() function (lines 148-155) collects the floors by grepping the literal text `wanted at least [0-9]+ px` in the file at main and at HEAD, then compares the two lists. In tests/e2e/khung-luoi-3.spec.ts the real floor is worked out at run time: line 231 sets `least = MAIN_SCROLL_HEIGHT[width] + GROWTH_PX` and line 233 prints `wanted at least ${least} px`. That is a template, so the grep does not match it. The only literal match is the regex inside the red test at line 343 (`/^grid body is \d+ px, wanted at least 614 px$/`). So E12 reads the red test's message string. It does not read the floor itself. Lowering GROWTH_PX or MAIN_SCROLL_HEIGHT (lines 42-43) loosens the real floor, and heights() still prints identical lists and passes. The red side (line 225) breaks the same text: its sed changes 'wanted at least 614 px' to '600 px', which edits only the regex at line 343. So the red side shows the guard catches an edit to a message string, not a looser threshold. The loop at line 184 also checks tests/e2e-db/khung-luoi-3.spec.ts, which has 0 matches for this pattern. There both lists are empty, compare equal, and the check passes on nothing. No positive control asserts that at least one floor was found in each file.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The new 'shown unit code' rule is applied only to the inventory read; other places still name a catalog unit by its bare number**
  Người dùng thấy gì: Khi một thao tác bị từ chối hoặc tranh chấp, thông báo gọi căn bằng số trần như «0501», trong khi lưới và tiêu đề hồ sơ ghi «A-0501». Người dùng có thể thấy hai tên khác nhau cho cùng một căn.
  Căn cứ: Chỉ là chênh lệch cách gọi tên trong thông báo, không mất hay lộ dữ liệu, người dùng vẫn nhận ra căn; nhưng sửa chạm nhiều chỗ đọc dữ liệu nên nên làm thành việc riêng.
  file: `src/modules/listings/listings-http.ts`
  severity: medium
  Đề xuất: new-contract

- **Shape 2 (fixture written by hand in the exact shape the reader expects): the ⌘K low-rise-twins test builds rows with `findBy` by hand**
  Người dùng thấy gì: Bài thử gợi ý mã căn của hai căn thấp tầng trùng mã dùng dữ liệu tự dựng, nên nếu cách đọc dữ liệu đổi thì bài vẫn xanh dù tính năng có thể hỏng. Người dùng có thể gặp gợi ý ⌘K sai mà không ai được báo trước.
  Căn cứ: Đây là điểm yếu của bài thử chứ không phải lỗi người dùng đang gặp, không mất dữ liệu, và sửa rẻ khi hồ sơ mã căn được mở lại.
  file: `tests/bang-hang-ma-can-tron-goi-y.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Luật mới «mã căn hiện» chỉ được áp ở một đường đọc; các đường khác của listings vẫn trả số căn trần (r1)**
  Người dùng thấy gì: Khi chuyển căn bị lỗi, thông báo có thể ghi số căn ngắn (như «0501») trong khi bảng ghi mã đầy đủ (như «S1.01-0501»). Người dùng thấy hai cách gọi cho cùng một căn.
  Căn cứ: Chỉ là lệch chữ trong thông báo lỗi hiếm gặp, không mất dữ liệu, người dùng vẫn hiểu được căn nào nên sửa sau cũng được.
  file: `src/modules/listings/listings-http.ts`
  severity: medium
  Đề xuất: known-limits

- **Luật lọc chữ của mọi lưới đổi (coi các loại gạch là một) mà design/behaviors.md chưa ghi (r1)**
  Người dùng thấy gì: Ở các lưới khác như Danh bạ, gõ dấu gạch dài hay ngắn giờ đều khớp nhau, nhưng tài liệu hành vi chưa ghi điều này. Người dùng không bị hại, chỉ là tài liệu chưa theo kịp.
  Căn cứ: Hành vi mới còn dễ dùng hơn trước, không mất dữ liệu, chỉ thiếu một dòng ghi chú nên sửa rẻ và không gấp.
  file: `src/components/candidate/grid-view.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 6 (measures a saved snapshot instead of the tree under test): E10 ui-check opens images that no command of the record makes from the graded commit, at paths that do not exist (r1)**
  Người dùng thấy gì: Phần chấm giao diện sáng và tối dựa trên ảnh chụp cũ hoặc ảnh không có sẵn, chưa chụp từ bản đang chấm. Có thể bỏ sót lỗi hiển thị ở nền tối.
  Căn cứ: Chỉ ảnh hưởng độ tin của lượt chấm giao diện, không ảnh hưởng người dùng trực tiếp, và người quyết có thể tự xem màn thật khi duyệt.
  file: `_acceptance/bang-hang-mot-dong-cong-cu/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative check with no positive control): bai-cu-chi-them.sh reports «no line lost» against a base computed at run time, which becomes empty once BH-2 is in main (r1)**
  Người dùng thấy gì: Phép kiểm «không mất dòng bài cũ» của hàng mã căn đã gộp giờ so một tệp với chính nó nên luôn báo đạt. Người dùng không thấy gì, chỉ là một lưới an toàn cũ không còn tác dụng.
  Căn cứ: Hàng đó đã gộp và ký xong, lỗi chỉ làm một phép kiểm lịch sử vô hiệu, sửa tốn công mà không đổi gì cho người dùng.
  file: `_acceptance/bang-hang-ma-can-tron/rang/bai-cu-chi-them.sh`
  severity: low
  Đề xuất: wont-fix

- **Shape 2 (fixture written by hand in the reader's format): E4 accepts the 145-case run on the mini from a hand-typed summary file (r1)**
  Người dùng thấy gì: Một kết quả chạy 145 bài trên máy khác được ghi tay thành tệp tóm tắt, nên sửa số trong tệp vẫn qua phép kiểm. Người dùng không bị ảnh hưởng, chỉ là bằng chứng kém chắc.
  Căn cứ: Không đụng tới sản phẩm người dùng và có rào chặn bản cũ đi kèm, nên rủi ro thấp và chỉ nên ghi nhận.
  file: `_acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/3 lỗi rơi vào file không bộ đo nào phủ (src/modules/listings/listings-http.ts, _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
