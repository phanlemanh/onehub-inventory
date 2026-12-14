---
slug: can-cu-tra-gia
at: 2026-12-11T23:52:42.369Z
sha: d23662614120edfada07a55c7f1ec1a4f80a9e72
nen: do
cong_cu: xanh
suite: do
luoi: do
engine: xanh
---

## Dòng đỏ

- nen suite: DO SAN executors.script.check ma 2
- nen suite: DO SAN executors.script.e2e ma 2
- nen luoi: 3 vi pham co san
- VIOLATION [ghi-cuoc-goi]: hồ sơ có bằng chứng nhưng status chưa arm cổng — status=approved; PR đổi code chịu cổng (db/migrations/034_cuoc_goi_chu_nha.sql…) mà hồ sơ trong PR chưa arm. Cổng chỉ chấm hồ sơ ở implemented/verified/signed-off, hồ sơ này đang tàng hình. Đặt status: implemented để cổng chấm, hoặc gỡ evidence-report.md / tách hồ sơ khỏi PR nếu bằng chứng thuộc phạm vi đã bỏ.
- VIOLATION [thanh-ben-nhieu-vai]: evidence is stale — code changed after verify (verified_commit 44f9e1b2402984f1d42818726010eb5048703718); re-run verify before merge. Changed:
- VIOLATION [upgrade-design-assembly-0-140-2]: evidence is stale — code changed after verify (verified_commit 2953217327ec98f25d745a33aa1e43e198140e5e); re-run verify before merge. Changed:

## Dòng vàng

- nen luoi: 1 vi pham cua chinh vong (khong tinh)
- VIOLATION [can-cu-tra-gia]: hồ sơ có bằng chứng nhưng status chưa arm cổng — status=draft; PR đổi code chịu cổng (db/migrations/034_cuoc_goi_chu_nha.sql…) mà hồ sơ trong PR chưa arm. Cổng chỉ chấm hồ sơ ở implemented/verified/signed-off, hồ sơ này đang tàng hình. Đặt status: implemented để cổng chấm, hoặc gỡ evidence-report.md / tách hồ sơ khỏi PR nếu bằng chứng thuộc phạm vi đã bỏ.
