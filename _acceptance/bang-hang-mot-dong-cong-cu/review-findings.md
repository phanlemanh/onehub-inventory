# Review findings: bang-hang-mot-dong-cong-cu (round 1)

## Trong hợp đồng

- **Bài kiểm lấy giá trị mong đợi từ chính hàm đang được kiểm** — `tests/cot-thu-hai-chi-noi-chon.test.tsx:104` · low · AC: AC-10
  Trước đây `const ALL = `Tất cả ${label("Listing")…}`` là giá trị viết sẵn (chú thích ghi «Written ahead»). Nay đổi thành `const ALL = everyStatusWords();`, tức lấy kết quả của chính hàm trong status-menu.tsx mà bài này đang kiểm. Chú thích vẫn ghi «Written ahead» nhưng giá trị không còn viết sẵn: nếu `everyStatusWords`/`GRID_COPY.sheet.everyOf` sinh sai chữ, chẳng hạn bỏ mất phần hạ chữ thường, bài vẫn xanh. AGENTS.md có luật «Never delete or weaken a test». Nên giữ giá trị mong đợi viết sẵn từ `label("StandardStatus")`, ví dụ `Mọi ${label("StandardStatus").toLocaleLowerCase("vi")}`.
- **Shape 2 (red reading written by hand in the checker's format): «Hiển thị» staying open has no real red, and its reader cannot see a menu that is closing** — `tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts:619` · medium · AC: AC-6
  E6 promises a red side: a menu that closes on tick must fail with 'display menu closed on tick'. The red twin at line 619 is `expect(menuOpenProblems(false))`, a hand-typed `false` passed to the checker, so the page reader never runs. That reader is `menuOpen` (line 558), a single `getByRole("menuitemcheckbox").first().isVisible()` read right after the click (lines 591, 598). The shared helper `standsOpen` in tests/e2e/bang-hang-mot-dong-cong-cu-buoc.ts says that a Base UI menu that is shutting keeps its lines visible and marks them `data-closed` until they are hidden. A menu that closes on every tick would therefore still read as visible and pass. The next `tickDisplay` call goes through `openDisplay`, which opens the menu again and hides the close. The unit test has the same gap: tests/display-menu.test.tsx:130 checks only `getAllByRole("menuitemcheckbox").length > 1` straight after `fireEvent.click`, and nothing reads `data-closed`/`data-open`. Neither the e2e test nor the unit test has a red side where the real menu closes.
- **Shape 5 (class sweep with an incomplete written-ahead list): E12 sweeps three old names and leaves out «Tất cả hàng»** — `_acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh:30` · medium · AC: AC-10
  E12 says it sweeps every place that still reads `data-slot=status-strip`, `group-toggle`, `columns-toggle` «hay chữ «Tất cả hàng» làm nút trạng thái» and requires 0 files. The script has only two patterns: `OLD='(data-slot="|")(status-strip|group-toggle|columns-toggle)"'` (line 30) and `OLD_NAME='"(Nhóm theo Toà|Cột)"'` (line 47). Neither catches a test that still presses the old «Tất cả hàng» status chip by name, which was built as `Tất cả ${label("Listing")…}` or `[data-status="all"]` outside a status-strip selector. `e12_do` has no red case for that name either. So 0 files is reported for three of the four names the eval lists, while the pass line says «0 tệp đọc tên cũ».

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Luật mới «mã căn hiện» chỉ được áp ở một đường đọc; các đường khác của listings vẫn trả số căn trần**
  Người dùng thấy gì: Khi chuyển căn bị lỗi, thông báo có thể ghi số căn ngắn (như «0501») trong khi bảng ghi mã đầy đủ (như «S1.01-0501»). Người dùng thấy hai cách gọi cho cùng một căn.
  Căn cứ: Chỉ là lệch chữ trong thông báo lỗi hiếm gặp, không mất dữ liệu, người dùng vẫn hiểu được căn nào nên sửa sau cũng được.
  file: `src/modules/listings/listings-http.ts`
  severity: medium
  Đề xuất: known-limits

- **Luật lọc chữ của mọi lưới đổi (coi các loại gạch là một) mà design/behaviors.md chưa ghi**
  Người dùng thấy gì: Ở các lưới khác như Danh bạ, gõ dấu gạch dài hay ngắn giờ đều khớp nhau, nhưng tài liệu hành vi chưa ghi điều này. Người dùng không bị hại, chỉ là tài liệu chưa theo kịp.
  Căn cứ: Hành vi mới còn dễ dùng hơn trước, không mất dữ liệu, chỉ thiếu một dòng ghi chú nên sửa rẻ và không gấp.
  file: `src/components/candidate/grid-view.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 6 (measures a saved snapshot instead of the tree under test): E10 ui-check opens images that no command of the record makes from the graded commit, at paths that do not exist**
  Người dùng thấy gì: Phần chấm giao diện sáng và tối dựa trên ảnh chụp cũ hoặc ảnh không có sẵn, chưa chụp từ bản đang chấm. Có thể bỏ sót lỗi hiển thị ở nền tối.
  Căn cứ: Chỉ ảnh hưởng độ tin của lượt chấm giao diện, không ảnh hưởng người dùng trực tiếp, và người quyết có thể tự xem màn thật khi duyệt.
  file: `_acceptance/bang-hang-mot-dong-cong-cu/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative check with no positive control): bai-cu-chi-them.sh reports «no line lost» against a base computed at run time, which becomes empty once BH-2 is in main**
  Người dùng thấy gì: Phép kiểm «không mất dòng bài cũ» của hàng mã căn đã gộp giờ so một tệp với chính nó nên luôn báo đạt. Người dùng không thấy gì, chỉ là một lưới an toàn cũ không còn tác dụng.
  Căn cứ: Hàng đó đã gộp và ký xong, lỗi chỉ làm một phép kiểm lịch sử vô hiệu, sửa tốn công mà không đổi gì cho người dùng.
  file: `_acceptance/bang-hang-ma-can-tron/rang/bai-cu-chi-them.sh`
  severity: low
  Đề xuất: wont-fix

- **Shape 2 (fixture written by hand in the reader's format): E4 accepts the 145-case run on the mini from a hand-typed summary file**
  Người dùng thấy gì: Một kết quả chạy 145 bài trên máy khác được ghi tay thành tệp tóm tắt, nên sửa số trong tệp vẫn qua phép kiểm. Người dùng không bị ảnh hưởng, chỉ là bằng chứng kém chắc.
  Căn cứ: Không đụng tới sản phẩm người dùng và có rào chặn bản cũ đi kèm, nên rủi ro thấp và chỉ nên ghi nhận.
  file: `_acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 6/8 lỗi rơi vào file không bộ đo nào phủ (src/modules/listings/listings-http.ts, src/components/candidate/grid-view.ts, _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh, _acceptance/bang-hang-mot-dong-cong-cu/evals.yaml, _acceptance/bang-hang-ma-can-tron/rang/bai-cu-chi-them.sh, _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
