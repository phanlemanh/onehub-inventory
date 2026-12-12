---
slug: e2e-main-het-gio
at: 2026-12-12T02:54:55.167Z
sha: 4760592b288c83e01d855a9678d112fa4fe3dad7
nen: do
cong_cu: xanh
suite: do
luoi: do
engine: xanh
---

## Dòng đỏ

- nen suite: DO SAN executors.script.check ma 2
- nen luoi: 1 vi pham co san
- VIOLATION [upgrade-design-assembly-0-140-2]: evidence is stale — code changed after verify (verified_commit 2953217327ec98f25d745a33aa1e43e198140e5e); re-run verify before merge. Changed:

## Dòng vàng

- nen luoi: 1 vi pham cua chinh vong (khong tinh)
- VIOLATION [e2e-main-het-gio]: hồ sơ có bằng chứng nhưng status chưa arm cổng — status=approved; PR đổi code chịu cổng (tools/design-assembly/adapters/playwright-steps.d.mts…) mà hồ sơ trong PR chưa arm. Cổng chỉ chấm hồ sơ ở implemented/verified/signed-off, hồ sơ này đang tàng hình. Đặt status: implemented để cổng chấm, hoặc gỡ evidence-report.md / tách hồ sơ khỏi PR nếu bằng chứng thuộc phạm vi đã bỏ.
