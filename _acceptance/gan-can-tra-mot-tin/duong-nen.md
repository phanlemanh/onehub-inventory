---
slug: gan-can-tra-mot-tin
at: 2026-12-17T22:27:35.528Z
sha: 12b8e645f4e843e10d2151d430e5e0aa8e93b2da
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
- VIOLATION [gan-can-tra-mot-tin]: status=implemented but no evidence-report.md

## Ca chập chờn (đo sau đường nền)

- `tests/e2e/settle.spec.ts:32` [1024] «cho ngan › ngan mo @cho» là ca chập chờn, không phải lỗi của vòng này: chạy riêng
  5 lần trên Mac mini ở `12b8e645f`, máy rảnh, `--retries=0` → 4 xanh, 1 đỏ (lần 2), cùng lỗi
  `expect(running).toBe(0)` nhận 3 ở dòng 38. Lượt `make e2e` trọn của NT-C ở `09c5e061b` và hai lượt chấm của hồ sơ này
  thì ca xanh cả bốn khổ. Sửa ca thuộc dãy C (CM-5, `siet-bai-kiem-hai-phan-tu`), không thuộc vòng này.
