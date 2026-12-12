---
slug: chep-cho-khach
at: 2026-12-11T00:09:37.799Z
sha: 340b9d25d178b05bea8732ce692955036da98cca
nen: do
cong_cu: xanh
suite: do
luoi: xanh
engine: xanh
---

## Dòng đỏ

- nen suite: DO SAN executors.script.check ma 2
- nen suite: DO SAN executors.script.build ma 1
- nen suite: DO SAN executors.script.e2e ma 2
- nen suite: CAY BAN SAU SUITE src/modules/sharing/public-unit.ts
- nen suite: CAY BAN SAU SUITE src/modules/sharing/ui/copy-panel.tsx
- nen suite: CAY BAN SAU SUITE src/modules/sharing/ui/copy-text.ts
- nen suite: CAY BAN SAU SUITE tests/chep-cho-khach-anh.test.ts
- nen suite: CAY BAN SAU SUITE tests/chep-cho-khach-luat-an.test.ts

## Dòng vàng

- nen suite: TEP CUA VONG _acceptance/chep-cho-khach/chung-minh-man.md (khong tinh)
- nen suite: TEP CUA VONG _acceptance/chep-cho-khach/contract.md (khong tinh)
- nen suite: TEP CUA VONG _acceptance/chep-cho-khach/decisions.jsonl (khong tinh)
- nen suite: TEP CUA VONG _acceptance/chep-cho-khach/evals.yaml (khong tinh)
- nen suite: TEP CUA VONG _acceptance/chep-cho-khach/gap-probe.md (khong tinh)
- nen suite: TEP CUA VONG _acceptance/chep-cho-khach/rang/chay.sh (khong tinh)
- nen suite: TEP CUA VONG docs/superpowers/specs/2026-12-11-chep-cho-khach-design.md (khong tinh)

## Đo lại (giám sát G-1112-24)

- 2026-12-11 08:5x · kiểm kiểu (`make typecheck`) sau khi chuyển bộ đệm `.next/dev/types` cũ ra ngoài: **xanh** (mã 0), trên
  main 534f1874 cộng phần của hàng. Dòng «DO SAN executors.script.check ma 2» ở trên là đỏ môi trường, không phải đỏ của main.
- Dựng (`npm run build`) trên commit b759dc9f: **xanh** (mã 0). Dòng «DO SAN executors.script.build ma 1» ở trên cũng là đỏ
  môi trường của cùng bộ đệm.
- Hai ca e2e hiệu chuẩn 1440 («vung hieu-chuan › vung chu-dai» và «› pha vung khong-khop: go nut Xoa loc») chạy lại riêng
  trong lượt s4 lúc máy không chồng tải: **xanh** cả hai (cùng 22 ca «vung» khác ở 1440). Đỏ ở đường nền là đỏ do tải (lượt
  chạy chồng lượt chấm của dãy P), không phải đỏ có sẵn trên main.
