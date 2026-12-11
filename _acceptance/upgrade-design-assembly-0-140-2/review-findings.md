## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The new rules page tells agents that list rows already take --list-row from the stylesheet, but no element in this repo matches the selector**
  Người dùng thấy gì: The instructions for AI agents say list rows are already 2.75rem tall, but in this product's lists they are not. An agent may assume the row height is already applied and skip applying it. Nothing changes for end users today.
  Căn cứ: The effect is on how agents work, not on anything users see. It is easy to correct later with a one-line edit, and the contract already names bringing the row height into the tables as separate work.
  file: `.claude/rules/design-assembly.md`
  severity: medium
  Đề xuất: known-limits

- **Red exits skip the finally blocks, so every failing gate/states/audit run leaves full clones in the temp folder**
  Người dùng thấy gì: When a measurement run ends red, it leaves large temporary copies of the repo on the developer's machine. They use disk space over time but affect no user and no product data.
  Căn cứ: The impact is only disk use on a developer machine, with no loss of data and no effect on users. The folders can be deleted by hand at any time, and the scripts are run rarely.
  file: `_acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs`
  severity: medium
  Đề xuất: known-limits

- **In the measurement clones the gate compares the branch with itself, so its branch checks see no change**
  Người dùng thấy gì: In the test copies, a few of the gate's checks that compare the branch with main see no changes, so those checks are not truly exercised there. Real runs of the gate on the repo are not affected.
  Căn cứ: This weakens the proof in the acceptance record but breaks nothing for users. The real gate still runs on the actual branch in CI, so a miss would show up there, and the record can be tightened later at low cost.
  file: `_acceptance/upgrade-design-assembly-0-140-2/rang/lib.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims to sweep a CLASS but has only point cases): the 'either length' check in lengths has no cases for --focus-ring-width, and its regex catches fewer forms for that token**
  Người dùng thấy gì: The check could miss a future screen that uses the focus ring width in an unusual way. Today no screen uses it, so nothing looks different to users.
  Căn cứ: Nothing is affected now because no screen uses that length, and the check only matters if someone adds one later. If that happens it would be a visible, easily reversible change, and the check can be widened then.
  file: `_acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
