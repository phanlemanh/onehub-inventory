# Review findings: nang-kit-3-3-0 (round 3)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **pickRun treats a cancelled CI run as finished and reads it ahead of the run that will finish (r2)**
  Người dùng thấy gì: When a CI run is cancelled because a newer one started, the acceptance check may read the cancelled run and report a failure when it should say 'not finished yet'. The user only has to re-run the check once CI has finished.
  Căn cứ: The consequence is mild: a false alarm that disappears on retry, loses no data, and the check was green on the real commit.
  file: `_acceptance/nang-kit-3-3-0/rang/ci-run.mjs`
  severity: medium
  Đề xuất: known-limits

- **pickRun treats a cancelled CI run as finished, so a run that cancel-in-progress cut short can still be read while the newer run on the same commit is running (r2)**
  Người dùng thấy gì: If CI cancels an older run when a newer one starts, the acceptance check can read the cancelled one and wrongly report a failure. Re-running the check after CI finishes gives the right answer.
  Căn cứ: The consequence is mild: a transient false alarm that goes away on retry and does not touch any data. Fixing it later costs little.
  file: `_acceptance/nang-kit-3-3-0/rang/ci-run.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims to cover a class with point cases only): the E7 (b) relation cases break 2 of the 4 equalities in onlyCarryLines, and nothing breaks the old-side a + c = n (r2 · tệp đã đổi)**
  Người dùng thấy gì: The check on signed cards is proven to fail for some tampering but not for every kind of number mismatch. A later edit could silently weaken one comparison without any test turning red.
  Căn cứ: The consequence is mild and invisible to users today. It only matters if someone edits the check later, and the gap can be closed any time without user impact.
  file: `_acceptance/nang-kit-3-3-0/rang/two-way.mjs`
  severity: medium
  Đề xuất: known-limits

- **Vòng nâng kit đã sang 'implemented' nhưng chưa có mục wiki log (AGENTS.md 'After you finish a task'), lệch tiền lệ nang-kit-3-1-1 (r1)**
  Người dùng thấy gì: Nhật ký wiki của kho chưa ghi việc nâng kit lên bản 3.3.0, nên người đọc nhật ký sau này sẽ không thấy mốc này. Sản phẩm chạy bình thường, chỉ thiếu một dòng ghi vết.
  Căn cứ: Hậu quả nhẹ: chỉ thiếu ghi chép nội bộ, không ảnh hưởng người dùng, và có thể bổ sung bất cứ lúc nào bằng một dòng nhật ký.
  file: `wiki/log/`
  severity: low
  Đề xuất: known-limits

- **gate-control accepts a run that printed `rules ran=0` as having run rules (r1)**
  Người dùng thấy gì: Phép đo nội bộ có thể báo xanh dù cổng kiểm tra không chạy luật nào, nhưng việc đó chỉ xảy ra nếu kit hỏng bất thường. Người dùng cuối không thấy ảnh hưởng.
  Căn cứ: Hậu quả nhẹ: chỉ ảnh hưởng độ chặt của công cụ nghiệm thu nội bộ, các phép đo khác đã bắt trường hợp không chạy luật, và sửa rẻ khi cần.
  file: `_acceptance/nang-kit-3-3-0/rang/gate-control.mjs`
  severity: low
  Đề xuất: known-limits

- **worktree() leaves its mkdtemp parent folder behind on every call (r1)**
  Người dùng thấy gì: Mỗi lần chạy phép đo để lại vài thư mục rỗng trong thư mục tạm của máy. Không ảnh hưởng người dùng sản phẩm.
  Căn cứ: Hậu quả rất nhẹ: chỉ là vài thư mục rỗng trên máy dev, hệ điều hành tự dọn, không mất dữ liệu.
  file: `_acceptance/nang-kit-3-3-0/rang/kit.mjs`
  severity: low
  Đề xuất: wont-fix

- **E8 red path in evals.yaml does not match the test that runs (r1)**
  Người dùng thấy gì: Lời mô tả trong hồ sơ nghiệm thu nói khác với cách phép đo thực sự chạy, có thể làm người đọc hồ sơ hiểu nhầm. Sản phẩm không bị ảnh hưởng.
  Căn cứ: Hậu quả nhẹ: chỉ là chữ mô tả trong tài liệu nội bộ, phép đo vẫn đúng, và sửa một câu là xong.
  file: `_acceptance/nang-kit-3-3-0/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (hand-written fixture shaped for the reader): E4 (b)/(c) build summary lines «ĐẠT 7/8» and «ĐẠT 0/0» that kiem-ban-cai never prints, and the reader misreads the real red line (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phép đo nội bộ kiểm dòng tổng kết bằng dòng giả, nên chưa chứng minh được cách đọc dòng đỏ thật. Người dùng cuối không bị ảnh hưởng, vì lỗi thật vẫn bị chặn bằng mã thoát.
  Căn cứ: Hậu quả nhẹ: lỗi thật vẫn bị bắt bằng đường khác, chỉ độ tin cậy của một phép đo phụ bị yếu, và có thể củng cố sau.
  file: `_acceptance/nang-kit-3-3-0/rang/two-way.mjs`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
