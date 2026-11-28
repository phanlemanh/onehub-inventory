---
slug: vai-dang-nhap-khong-dat-lai
at: 2026-11-28T14:57:34.935Z
sha: 5521c08f95025c5101d4e38fd8c0546835ee80c3
nen: do
cong_cu: xanh
suite: do
luoi: xanh
engine: xanh
---

## Dòng đỏ

- nen suite: DO SAN executors.script.e2e ma 2

## Dòng vàng

- nen luoi: 1 vi pham cua chinh vong (khong tinh)
- VIOLATION [vai-dang-nhap-khong-dat-lai]: hồ sơ có bằng chứng nhưng status chưa arm cổng — status=draft; PR đổi code chịu cổng (tools/deploy/deploy.test.ts…) mà hồ sơ trong PR chưa arm. Cổng chỉ chấm hồ sơ ở implemented/verified/signed-off, hồ sơ này đang tàng hình. Đặt status: implemented để cổng chấm, hoặc gỡ evidence-report.md / tách hồ sơ khỏi PR nếu bằng chứng thuộc phạm vi đã bỏ.

## Nguyên nhân đã biết (giám sát G-2811-131)

Đường nền trên nhánh chính đỏ đúng một ca của bộ bài kiểm dùng chung (màn Nạp tệp, khổ 360). Đây là lỗi của bộ bài kiểm
đã biết từ tối 28/11 (G-2811-106): `pageReady` ở `tests/e2e/sua-trang.ts:29` đọc `document.documentElement` đúng lúc
trang đang đổi tài liệu, lộ ra khi máy nặng. Không phải lỗi màn và không do hàng này. Bản sửa (d6029955, kèm bốn ca chứng)
nằm trong hàng «Chuẩn hoá hệ design» (PR #136) đang chờ chủ kho ký; trước lượt chấm, hàng này gộp nhánh chính có bản sửa
ấy.
