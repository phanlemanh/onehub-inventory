## Trong hợp đồng

- **E9b now grades a different run than the signed AC-9 and the E9b eval describe** — `_acceptance/bo-thu-dang-nhap-duoi-tran/rang/bai-do-that.sh:15` · medium · AC: AC-9
  The command now reads rang/luot-do.txt, a separate red run that was not run again (47549447565). The signed contract still says something else. contract.md AC-9 reads «Given lượt CI của AC-7 (đỏ ở lần 1)», evals.yaml E9b `expected` reads «make bai-do RUN=<số lượt AC-7> IN=1 … bài bị làm đỏ ở lần 1», and gap-probe.md P1 still marks the gap fixed because «AC-9 và E9b đọc lượt thật của AC-7». The only record of the switch is decision d-20261205T174215Z-28, which admits the mismatch. So a green E9b no longer proves the criterion as written and signed at Gate 1: the grader changed and the contract did not. Either the AC-9 and E9b wording change through the usual signing path, or the gap is shown at the Evidence Gate as an open deviation. A line in the decision log alone is not enough. The decision also shows that a run whose red part was run again keeps no red report, because the upload overwrites it. AC-9 assumes the opposite, and that belongs in the contract, not only in the log.
- **Shape 3 (asserts a string is present when the promise is a relation): E9b compares only file:line with the trial's red test and never checks the project, 414** — `_acceptance/bo-thu-dang-nhap-duoi-tran/rang/bai-do-that.sh:28` · medium · AC: AC-9
  Line 7 promises that (1) prints the command for 'the test the trial made red'. The red commit 3d3b1a8d made that test red only on one project: `expect(process.env["GITHUB_RUN_ATTEMPT"] === "1" && info.project.name === "414").toBe(false)`. The new record luot-do.txt says so only in free text (`dau: ... do o kho 414`). It has no field for the project, and the script never reads `dau`. Step (1) checks only that the project has the right shape, at line 26 (`--project=[a-z0-9-]+`). It compares only the file and line of the command with `bai:`, at line 28 (`[ "${in##* tests/e2e-db/}" != "$bai" ]`). The project in the command is never compared with 414. Line 54 only prints it. Step (2) cannot catch a wrong project either. It runs at HEAD, where the red line has been reverted and `GITHUB_RUN_ATTEMPT` is not set, so the test passes on any project. If `make bai-do` names `--project=360` (or any other size) for the same file:line, E9b still prints `1W-9b ok`. The check needs to compare the whole (project, file:line) pair with the test the run actually failed: either a `project:` field in luot-do.txt that is compared with `${in##* --project=}`, or the value read from the red run's report.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **No break test covers the round-1 E6 fix (skipping runs whose parts did not run)**
  Người dùng thấy gì: If the fix that skips runs where the login test parts never ran were removed later, the timing check could quietly measure the wrong run and still look fine. Nothing breaks for users today.
  Căn cứ: It only affects the internal timing check, not the product; the risk is a future silent regression, and it is cheap to add a test later.
  file: `_acceptance/bo-thu-dang-nhap-duoi-tran/rang/hai-chieu.sh`
  severity: medium
  Đề xuất: known-limits

- **E6 skips the newest red run on the HEAD code and measures an older green run instead**
  Người dùng thấy gì: If the newest run on the same code failed early, the timing check can report on an older green run and not mention the red one. The red run still shows up in the normal CI view.
  Căn cứ: The red result is still visible to the team in CI itself, so nothing is lost or hidden from users; the gap is only in this one report and it can be tightened later.
  file: `_acceptance/bo-thu-dang-nhap-duoi-tran/rang/do-luot.mjs`
  severity: medium
  Đề xuất: known-limits

- **make bai-do không chạy lại được bài cơ sở dữ liệu đỏ từ một lượt CI thật: lệnh vitest mang đường dẫn tuyệt đối của máy chạy CI (r1)**
  Người dùng thấy gì: Khi một lượt kiểm tra trên mạng đỏ ở phần bài cơ sở dữ liệu, lệnh chạy lại ở máy dãy sẽ không tìm thấy bài nào để chạy. Người dùng thấy bài vẫn đỏ dù đã sửa, phải tự chạy tay.
  Căn cứ: Chỉ ảnh hưởng người làm kho khi chạy lại bài đỏ, không mất dữ liệu và không đến tay khách; có đường chạy tay thay thế, nhưng làm hỏng đúng lời hứa một lệnh chạy lại bài đỏ nên nên sửa trong một việc riêng.
  file: `tools/rerun_red/red_list.mjs`
  severity: medium
  Đề xuất: new-contract

- **Một công cụ còn đọc việc e2e-db (ci-that.mjs) bị gãy sau khi tách việc, dù chú thích trong ci.yml khẳng định mọi chỗ đọc vẫn giữ được (r1)**
  Người dùng thấy gì: Phép kiểm tra cũ của hàng trước (có Postgres trên CI) sẽ báo đỏ nếu chạy lại trên các lượt mới, dù sản phẩm không có lỗi. Người kiểm sẽ thấy báo động giả.
  Căn cứ: Không ảnh hưởng người dùng cuối hay dữ liệu, chỉ gây nhiễu khi chạy lại phép kiểm cũ; sửa rẻ nhưng thuộc hồ sơ khác nên tách việc riêng.
  file: `db/scripts/ci-that.mjs`
  severity: medium
  Đề xuất: new-contract

- **Việc tổng e2e-db mang if: always() nên đỏ cả khi quick đỏ hoặc lượt bị huỷ; trước đây việc ấy chỉ bị bỏ qua (r1)**
  Người dùng thấy gì: Khi bước kiểm nhanh đã đỏ, sẽ có thêm một dấu đỏ nữa ở bộ thử có đăng nhập. Người xem thấy thêm một dấu đỏ trùng ý, không có lỗi mới.
  Căn cứ: Chỉ là nhiễu hiển thị, không mất dữ liệu, không sai kết quả; hành vi này khớp điều đã ký nên ghi lại là hạn chế đã biết.
  file: `.github/workflows/ci.yml`
  severity: low
  Đề xuất: known-limits

- **Tên tệp, đích make, tên việc CI, định danh và dòng log mới đặt bằng tiếng Việt, trái luật «English, always» của AGENTS.md (r1)**
  Người dùng thấy gì: Một số tên tệp và dòng thông báo của công cụ nội bộ viết bằng tiếng Việt không dấu thay vì tiếng Anh. Khách hàng không thấy gì, chỉ người làm kho thấy.
  Căn cứ: Chỉ là quy ước đặt tên, không đổi cách sản phẩm chạy; kho đã có nhiều tiền lệ, và đổi tên sau này tốn công lớn hơn nhiều so với hậu quả.
  file: `db/scripts/bai-do.sh`
  severity: low
  Đề xuất: known-limits

- **bai-do: database-test reruns from a CI run name the runner's absolute path, so they never select a test on a lane (r1)**
  Người dùng thấy gì: Khi một lượt kiểm tra trên mạng đỏ ở phần bài cơ sở dữ liệu, lệnh chạy lại ở máy dãy không chọn được bài nào và báo vẫn đỏ. Người dùng không chạy lại được bài đỏ bằng một lệnh như đã hứa.
  Căn cứ: Chỉ ảnh hưởng người làm kho, không mất dữ liệu, có thể chạy tay thay thế; nhưng phá lời hứa chính của hàng nên nên sửa trong một việc riêng sớm.
  file: `tools/rerun_red/red_list.mjs`
  severity: high
  Đề xuất: new-contract

- **bai-do says there are no red tests for a red run whose failed part left no red test in a report (unreadable reports are skipped without a word) (r1)**
  Người dùng thấy gì: Khi một phần bị quá giờ hoặc không để lại báo cáo, lệnh chạy lại có thể báo là không có bài đỏ trong khi lượt vẫn đỏ. Người dùng có thể tưởng không cần làm gì.
  Căn cứ: Gây hiểu nhầm nhưng lượt CI vẫn hiện đỏ nên không lọt lỗi ra sản phẩm; người dùng tự nhận ra khi xem lượt, sửa vừa phải.
  file: `db/scripts/bai-do.sh`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): báo cáo Vitest viết tay có `location.line: 12`, trường mà Vitest của kho không ghi ra (r1)**
  Người dùng thấy gì: Dòng số hiển thị trong lệnh chạy lại bài vitest đỏ có thể hiện 0 thay vì số dòng thật. Người dùng vẫn chạy lại đúng tệp, chỉ thiếu số dòng.
  Căn cứ: Hậu quả nhẹ, chỉ thiếu thông tin phụ, không mất dữ liệu và không sai bài chạy lại; ghi lại là hạn chế đã biết.
  file: `tests/rerun-red.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (bản chép tay thay cho nguồn): E10 tự giữ một bản chép danh sách chữ Inventory thay vì đọc danh sách của bài ghim (r1)**
  Người dùng thấy gì: Nếu sau này thêm một chữ vào danh sách cấm, phép kiểm của hàng này có thể vẫn quét theo danh sách cũ. Hiện hai danh sách đang trùng nhau nên chưa có hậu quả.
  Căn cứ: Chưa gây hại gì và chỉ có thể lệch khi có người sửa danh sách sau này; phép kiểm đó chạy lại được nên không mất dữ liệu.
  file: `_acceptance/bo-thu-dang-nhap-duoi-tran/rang/khong-noi.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
