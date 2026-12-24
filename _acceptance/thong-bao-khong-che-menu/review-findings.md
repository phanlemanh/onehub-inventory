# Review findings: thong-bao-khong-che-menu (round 1)

## Trong hợp đồng

- **E3 báo xanh khi một khẳng định cũ của Review Focus 5 bị bỏ: REMOVED_BAD chỉ bắt «expect(»** — `_acceptance/thong-bao-khong-che-menu/rang/kiem-diff.mjs:48` · medium · AC: AC-3
  AC-3 đòi hai tệp cũ không bỏ dòng `expect` nào, và kiem-diff in «không dòng expect nào bị bỏ». Nhưng `REMOVED_BAD = /expect\(/` soi từng dòng, nên không thấy khẳng định mà Prettier ngắt thành `await expect` rồi xuống dòng `.poll(...)`. Khẳng định cuối của Review Focus 5 (tests/e2e-db/san-sang-ban.spec.ts:194, «ảnh còn 2») có đúng dạng này, và AC-1 đòi giữ nguyên nó.  Đã chạy thử trên bản clone tạm, không đụng cây thật: bỏ trọn khối `await expect .poll(...) .toBe(2);` rồi chạy `kiem-diff.mjs --base 03521dded… --tep tests/e2e-db/san-sang-ban.spec.ts=<bản đã bỏ>`. Kết quả là thoát 0 với dòng «kiem-diff: 3 tệp, 300 dòng thêm, 13 dòng bỏ, đều trong phép; không dòng expect nào bị bỏ».  Ma trận two-way không lộ lỗ này, vì chiều 8 và 9 chỉ bỏ dòng chứa `await expect(`. Diff hiện tại không bỏ khẳng định nào. Lỗi nằm ở phép đo: nó cho qua đúng kiểu nới bài mà AC-3 và luật «Never delete or weaken a test to get green» cấm. Hướng sửa: bắt `\bexpect\b` (hoặc soi theo câu lệnh thay vì theo dòng) và thêm một chiều đỏ bỏ khối `await expect` nhiều dòng.
- **E4 báo xanh từ báo cáo JSON cũ khi Playwright chết: mã thoát của pw bị bỏ và <name>.json không được xoá trước lượt chạy** — `_acceptance/thong-bao-khong-che-menu/rang/chay.sh:100` · high · AC: AC-4
  Nhánh E4 (dòng 100-102) gọi `pw` ba lần nhưng không đọc mã thoát. `pw` (dòng 48-56) cũng không xoá `$OUT/<name>.json` trước khi chạy. Nếu tiến trình Playwright chết trước khi ghi báo cáo (bị kill, hết bộ nhớ, npx hỏng), bao.mjs đọc báo cáo của lượt trước còn trong .acceptance-runs/ và in 20/20, 5/5, 10/10 xanh.  Đã tái hiện trên bản clone ở scratchpad: đặt sẵn ba JSON xanh, thay `npx` bằng lệnh giả luôn thoát 137, thay `nc` bằng lệnh giả thoát 0. `chay.sh E4` in 'bao: RF5 1440: 20/20 xanh', 'bao: RF5 360: 5/5 xanh', 'bao: che-menu 1440: 10/10 xanh' và thoát 0, dù không bài nào chạy.  E1 và E2 không bị vì cuối nhánh có `exit "$code"`. Cách sửa: `rm -f "$OUT/$name.json"` ở đầu `pw`, và ở E4 đặt fail=1 khi một trong ba lượt `pw` bắt buộc thoát khác 0.
- **kiem-diff không thấy khi khẳng định `await expect\n.poll(...)` của Review Focus 5 bị bỏ hay bị nới, vẫn in «không dòng expect nào bị bỏ»** — `_acceptance/thong-bao-khong-che-menu/rang/kiem-diff.mjs:48` · medium · AC: AC-3
  `REMOVED_BAD = /expect\(/` chỉ khớp chuỗi liền `expect(` trên cùng một dòng bị bỏ. Khẳng định cuối của chính Review Focus 5 (san-sang-ban.spec.ts:194-205, «ảnh còn hai») viết là `await expect` xuống dòng `.poll(...)` rồi `.toBe(2)`, nên không dòng nào khớp. `expect.poll(` ở anh-can-the-gioi.ts:110 cũng không khớp.  Đã chạy thử với --tep trên bản clone: - Bỏ cả khối `await expect.poll(...).toBe(2)`: thoát 0, in '13 dòng bỏ, đều trong phép; không dòng expect nào bị bỏ'. - Đổi `.toBe(2)` thành `.toBeGreaterThan(0)`: cũng thoát 0.  Vì vậy E3 xanh trong khi AC-3 («Hai tệp cũ không bỏ dòng expect nào») và AC-1 («Mọi khẳng định cũ giữ nguyên») bị phá. Ma trận 10 chiều của two-way.mjs chỉ bỏ dòng có `await expect(` nên không lộ lỗ này. Cần bắt cả `expect` cuối dòng, `expect.poll`/`expect.soft` và các dòng matcher `.to...(` bị bỏ, kèm một chiều đỏ cho dạng này.
- **Hình dạng 5 (ma trận viết trước không phủ từng phần tử): 10/10 chiều đỏ nhưng chuỗi cấm describe.configure không có chiều đỏ riêng** — `_acceptance/thong-bao-khong-che-menu/rang/two-way.mjs:36` · medium · AC: AC-3
  AC-3 hứa ma trận gồm «bảy chuỗi cấm», mỗi chuỗi một chiều đỏ. Chiều 1 chèn `test.describe.configure({ retries: 1 });`, một dòng chứa cả `describe.configure` lẫn `retries`; chiều 7 (`const retries = 2;`) lại thử `retries` lần nữa. Vậy chỉ 6/7 chuỗi được thử độc lập. Đã thử trên bản sao: bỏ hẳn `|describe\.configure` khỏi ADDED_BAD của kiem-diff.mjs thì two-way.mjs vẫn in «two-way: 10/10 chiều đỏ đúng thông điệp». Khi đó, một dòng như `test.describe.configure({ timeout: 300_000 })` lọt mà ma trận vẫn xanh. Nhánh «tệp bị xoá» (kiem-diff.mjs dòng 82) cũng không có chiều đỏ nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **`--reporter=list,json` tắt chốt gac-hydration của cấu hình, nên E1/E2/E4 vẫn xanh khi React báo lệch hydration**
  Người dùng thấy gì: Khi chấm hồ sơ này, nếu trang dựng lên bị lệch nội dung giữa máy chủ và trình duyệt thì lượt chấm vẫn báo đạt. Lỗi loại đó chỉ lộ ra khi chạy bộ kiểm theo cách thường.
  Căn cứ: Người dùng không bị gì trực tiếp vì hồ sơ không đổi sản phẩm, và cách chạy kiểm thường vẫn còn chốt này.
  file: `_acceptance/thong-bao-khong-che-menu/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Bài mới báo «passed» ở 360, 414 và 1024 dù không kiểm gì**
  Người dùng thấy gì: Báo cáo kiểm đếm bài mới là đạt ở ba khổ màn hình nhỏ hơn dù ở đó không kiểm gì. Người đọc báo cáo có thể tưởng cả bốn khổ đã được kiểm.
  Căn cứ: Không ảnh hưởng người dùng sản phẩm hay dữ liệu; chỉ làm số bài đạt trông nhiều hơn thực tế, và khổ cần kiểm vẫn được kiểm thật.
  file: `tests/e2e-db/thong-bao-che-menu.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Đối chứng của E4 in «không tái hiện (0/0 đỏ)» khi bài cũ không chạy lượt nào**
  Người dùng thấy gì: Khi lượt chạy thử bài cũ để so sánh không chạy được, màn hình vẫn ghi là không tái hiện được lỗi. Người đọc có thể hiểu nhầm sự cố máy là một kết quả đo.
  Căn cứ: Lượt so sánh chỉ để tham khảo, không chặn việc chấm và không chạm tới người dùng hay dữ liệu.
  file: `_acceptance/thong-bao-khong-che-menu/rang/bao.mjs`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 2 (fixture không đi qua bên đọc thật): tự kiểm của bao.mjs chỉ thử nhánh đọc log chữ, còn mọi lượt chấm thật đi nhánh đọc JSON**
  Người dùng thấy gì: Phần tự thử của bộ đếm lượt không chạm tới cách đọc kết quả được dùng khi chấm thật. Nếu cách đọc đó hỏng và tính lượt đỏ thành xanh, không có gì báo.
  Căn cứ: Đây là chỗ thiếu bằng chứng cho công cụ chấm chứ chưa phải kết quả sai, và không ảnh hưởng người dùng sản phẩm.
  file: `_acceptance/thong-bao-khong-che-menu/rang/bao.mjs`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 4 (chiều đỏ đỏ vì lý do khác, thông điệp ghim không phân biệt): mẫu đỏ của bao.mjs đỏ do thiếu lượt, không do có lượt đỏ**
  Người dùng thấy gì: Mẫu thử của bộ đếm không đạt chỉ vì thiếu lượt, nên chưa chứng được rằng một lượt đỏ sẽ bị bắt. Nếu sau này bộ đếm tính nhầm lượt đỏ thành xanh, phần tự thử vẫn báo ổn.
  Căn cứ: Chỉ là phần tự thử của công cụ chấm còn yếu, người dùng và dữ liệu không bị ảnh hưởng.
  file: `_acceptance/thong-bao-khong-che-menu/rang/bao.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): kiem-diff tuyên không nới/không bỏ qua bài nhưng để lọt nhiều dạng nới, gồm một dạng đang có trong chính diff**
  Người dùng thấy gì: Phép soi chỉ bắt một số cách nới bài kiểm đã kể tên. Đổi giá trị mong đợi, cho bài dừng sớm hay kéo dài giờ chờ theo cách khác vẫn lọt, nên câu báo không nới gì rộng hơn điều thực sự được kiểm.
  Căn cứ: Không ảnh hưởng người dùng sản phẩm; bắt mọi cách nới bằng máy là việc khó, người đọc thay đổi vẫn là chốt còn lại.
  file: `_acceptance/thong-bao-khong-che-menu/rang/kiem-diff.mjs`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên mọi phép đo đều có chiều đỏ, thực tế chỉ hai điểm): kiem-goi --json, lớp chính của E1, không có chiều đỏ**
  Người dùng thấy gì: Phép chấm chính cho việc chờ thông báo tắt chưa từng được thử với kết quả xấu. Nếu nó luôn cho qua thì không ai biết.
  Căn cứ: Đây là thiếu bằng chứng cho công cụ chấm, chưa thấy kết quả sai, và không chạm tới người dùng hay dữ liệu.
  file: `_acceptance/thong-bao-khong-che-menu/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo giấy tờ thay vì đầu ra): E4 nhận ra «cây có chân DT-2» bằng sự có mặt của contract.md, không bằng mã chân hồ sơ**
  Người dùng thấy gì: Phép chấm coi phần chân hồ sơ mới đã có chỉ vì giấy tờ của nó có mặt. Nếu phần đó bị gỡ mà giấy tờ còn, lượt chấm vẫn chạy như thường.
  Căn cứ: Cách nhận biết này đã được ghi trong hợp đồng và có bước kiểm khác đỡ, khả năng xảy ra thấp và không chạm tới người dùng.
  file: `_acceptance/thong-bao-khong-che-menu/rang/chay.sh`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
