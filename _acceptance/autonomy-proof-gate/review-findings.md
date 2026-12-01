## Trong hợp đồng

- **change-set copies the base policy but never uses it, so the PR is ranked under HEAD's policy, not the base's** — `_acceptance/autonomy-proof-gate/rang/change-set.mjs:107` · medium · AC: AC-6
  The loop writes the base's governance/autonomy.yaml to tmp/autonomy.yaml. The comment says "The base's classifier and the base's policy judge the pull request", and contract AC-6 requires `tools/autonomy.py` and the base's policy to rank the PR `high`. But the call is `python3 -I tmp/autonomy.py --root <dir> --base <base> --head HEAD` with no `--policy`. tools/autonomy.py load_policy() then reads `<root>/governance/autonomy.yaml`, which is the working tree's policy at HEAD (the policy this PR changes). The copied base policy is never read. The result is `high` today only because governance/** is `high` in both versions. The measure does not do what its line and AC-6 claim, and it would keep passing if the base's rules ranked the PR differently. Fix: pass `--policy <tmp>/autonomy.yaml`.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **A change to who merges code has no decision page in the wiki**
  Người dùng thấy gì: Wiki chưa có trang giải thích vì sao luật gộp đổi: người đọc sau này hỏi 'vì sao' sẽ chỉ thấy mô tả cách làm cũ.
  Căn cứ: Không ảnh hưởng người dùng cuối và không mất dữ liệu; chỉ làm người đọc sau khó hiểu lý do, và bổ sung trang sau rất rẻ.
  file: `governance/autonomy.yaml`
  severity: low
  Đề xuất: known-limits

- **signoff-still computes the identity tier but never checks it is low (AC-4)**
  Người dùng thấy gì: Một phép đo phụ không tự báo đỏ nếu mã đăng nhập bị xếp sai bậc, nhưng phép đo khác vẫn bắt được lỗi ấy.
  Căn cứ: Rủi ro thấp vì đã có phép đo khác che cùng điều này, không mất dữ liệu, và có thể bổ sung sau với chi phí nhỏ.
  file: `_acceptance/autonomy-proof-gate/rang/signoff-still.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 1 (measures the instructions, not the output): AC-4 shows the gate ignores the new policy only by searching the kit's source text; the real gate run happens under the OLD policy**
  Người dùng thấy gì: Việc kiểm rằng chữ ký vẫn bắt buộc được chạy dưới luật cũ và dựa một phần vào tìm chữ, nên chưa chứng minh trọn vẹn dưới luật mới.
  Căn cứ: Hồ sơ nhạy cảm vẫn được giữ bằng cách khác và không mất dữ liệu; nâng độ chắc cần dựng lại phép đo khá tốn công so với rủi ro.
  file: `_acceptance/autonomy-proof-gate/rang/signoff-still.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 1 (measures the instructions, not the output): 'the gate job reads no policy' is a word search over the job's YAML text**
  Người dùng thấy gì: Phép kiểm bước kiểm tự động không đọc luật bậc chỉ tìm vài từ khoá, nên một cách đọc gián tiếp có thể lọt qua.
  Căn cứ: Khả năng xảy ra thấp, không mất dữ liệu, người xem lại diff sẽ thấy; chấp nhận như hiện tại.
  file: `_acceptance/autonomy-proof-gate/rang/gate-every-pr.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (hand-written fixture shaped for the reader): the GitHub check-run fixture for 'gate skipped' is written by hand, not fetched from GitHub**
  Người dùng thấy gì: Bài thử 'bước kiểm bị bỏ qua' dùng dữ liệu viết tay nên không chứng minh đường lấy dữ liệu thật từ GitHub báo đỏ đúng.
  Căn cứ: Đường lấy dữ liệu thật vẫn được chạy ở lượt đo xanh, không ảnh hưởng người dùng và không mất dữ liệu; sửa thêm ít giá trị.
  file: `_acceptance/autonomy-proof-gate/rang/two-way.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
