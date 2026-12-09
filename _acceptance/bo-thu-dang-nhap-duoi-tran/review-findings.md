## Trong hợp đồng

- **E6 still picks a run that a newer push cancelled partway, even though the expected text says it skips such runs** — `_acceptance/bo-thu-dang-nhap-duoi-tran/rang/do-luot.mjs:94` · medium · AC: AC-6
  `ranParts` uses `jobs.some(...)`: it accepts a run as soon as ONE `e2e-db-phan (…)` job finished with success or failure. CI has `concurrency: cancel-in-progress: true` (ci.yml line 13-15), and the parts end at different times (about 4 to 13 minutes). A push that lands while some parts are done and others are still running gives a run where a few parts are `success` and the rest are `cancelled`. That run passes `ranParts`, gets chosen as the run to measure, and then fails on `1W-6 HONG: e2e-db-phan (…) is cancelled` or `e2e-db is cancelled`. The run is never skipped. This contradicts the new expected text in evals.yaml line 48 («các phần chạy tới cuối (không bỏ qua, không bị huỷ)») and decision d-…-31 («bỏ qua lượt có các phần bị huỷ»). It is the same kind of measuring-tool fault that rounds 1 and 2 rejected. Requiring all 10 parts to have finished (`every` over the parts, conclusion success/failure) would match the contract.
- **The E9b expected text promises a failure case that no command ever runs** — `_acceptance/bo-thu-dang-nhap-duoi-tran/evals.yaml:76` · medium · AC: AC-9
  The new expected text of E9b says «lệnh khác khổ hay khác tệp:dòng thoát 1 với '1W-9b HONG: the command is not the trial's red test'». But the eval's cmd is only `bash …/rang/bai-do-that.sh`. That script has no break mode (no `--pha`), and hai-chieu.sh only handles E2/E6/E7/E10. So no command shows this failure path turning red. This breaks the row's own two-way grading rule, stated in the hai-chieu.sh header: «A break that comes out green is a check that cannot see the fault». It also means the grader cannot check that half of the expected text from any evidence. Either add a break run (for example, a different `du_an:` or `bai:` must exit 1 with the pinned line) through hai-chieu.sh, or remove the failure clause from the expected text.
- **E6 run picker still selects a run that a newer push cancelled part-way** — `_acceptance/bo-thu-dang-nhap-duoi-tran/rang/do-luot.mjs:94` · medium · AC: AC-6
  In this round, the comment on line 93 and the E6 `expected` text in evals.yaml both say the default run must be one whose parts 'ran to an end (not skipped, not cancelled)'. The code does not enforce that. `ranParts` uses `jobs.some(...)`, so one `e2e-db-phan (...)` job with conclusion success or failure is enough to accept a run. The `--status completed` filter does not prevent this. ci.yml has `concurrency: cancel-in-progress: true`, so a newer push cancels an older run's parts that are still running, while the parts that already finished (for example the short `cach-ly-bai-db`) keep `success`. The case this round is meant to fix is common: a record-only commit under `_acceptance/` is pushed while a code run is in progress. The older run is cancelled, ends in `completed`, still has some successful parts, and differs from HEAD only under `_acceptance/`. The picker chooses it, and lines 126-127 then report `1W-6 HONG: e2e-db-phan (...) is cancelled`. That is a false red, when the picker should have moved on to the next older run that finished. Fix: require every part to have finished, for example `const parts = jobs.filter(j => /^e2e-db-phan \(/.test(j.name)); parts.length > 0 && parts.every(j => j.conclusion === 'success' || j.conclusion === 'failure')`.
- **Hình dạng 5 (tuyên quét LỚP, chỉ đo điểm-case): E6 chọn lượt mặc định khi MỘT phần chạy xong, trong khi lời hứa là MỌI phần chạy tới cuối** — `_acceptance/bo-thu-dang-nhap-duoi-tran/rang/do-luot.mjs:94` · medium · AC: AC-6
  Vòng này evals.yaml (E6 expected) thêm lời hứa: lượt chọn mặc định là lượt mới nhất của nhánh mà các phần chạy tới cuối, không bị bỏ qua và không bị huỷ. Lời chú thích ở dòng 93 cũng nói vậy. Nhưng điều kiện chọn ở dòng 94 là `const ranParts = (jobs) => jobs.some((j) => /^e2e-db-phan \(/.test(j.name) && (j.conclusion === "success" || j.conclusion === "failure"))`. Hàm dùng `some`, nên chỉ cần MỘT trong mười phần xong là đủ, không đòi CẢ LỚP phần. ci.yml có `cancel-in-progress: true` (dòng 15), và các phần xong lệch nhau (18.9 đến 21.4 phút). Vì thế một lượt bị lần đẩy mới huỷ giữa chừng, khi đã có vài phần xanh, vẫn lọt qua bước chọn. Sau đó dòng 126-127 ghi `1W-6 HONG: e2e-db-phan (...) is cancelled`, thay vì bỏ lượt ấy để đo lượt đầy đủ trước đó. Nghĩa là điều kiện 'không bị huỷ' chỉ được kiểm trên một phần tử, không trên cả mười. hai-chieu.sh E6 cũng không có ca nào (lành hay phá) dùng một lượt bị huỷ một phần để chứng minh luật chọn mới, nên chỗ lệch này không lộ ra. Muốn khớp lời hứa thì điều kiện phải là `every` trên mười phần, hoặc đếm đủ 10 phần có kết luận success hay failure.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **No break test covers the round-1 E6 fix (skipping runs whose parts did not run) (r2 · tệp đã đổi)**
  Người dùng thấy gì: If the fix that skips runs where the login test parts never ran were removed later, the timing check could quietly measure the wrong run and still look fine. Nothing breaks for users today.
  Căn cứ: It only affects the internal timing check, not the product; the risk is a future silent regression, and it is cheap to add a test later.
  file: `_acceptance/bo-thu-dang-nhap-duoi-tran/rang/hai-chieu.sh`
  severity: medium
  Đề xuất: known-limits

- **E6 skips the newest red run on the HEAD code and measures an older green run instead (r2 · tệp đã đổi)**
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
