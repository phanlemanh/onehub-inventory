---
slug: bang-hang-cot-trai-gap
at: 2026-12-18T03:45:08.690Z
sha: f68b88e9a215ce8aef57432c57be625b4c959d47
nen: do
cong_cu: xanh
suite: do
luoi: xanh
engine: xanh
---

## Dòng đỏ

- nen suite: DO SAN executors.script.check ma 2

## Dòng vàng

- không có

## Xử lý dòng đỏ (máy gỡ trong phạm vi kho, 18/12)

- Tám bài đỏ của `make test` đều là bài chạy lưới chứng minh màn trên chính kho (`tools/proof_gate/`,
  `tests/proof-matrix-self.test.ts`). Gốc: ở f68b88e9 hồ sơ này vừa `approved` với `screens: [inventory]` mà chưa có
  `chung-minh-man.md` — lỗi của chính vòng, không phải nền. Đã thêm tệp ở e4e776c9; chạy lại năm tệp bài ấy tại
  e4e776c9: 150/150 xanh. Phần kiểm trình duyệt của lần nền: 2362 xanh, 0 đỏ.
- Nền thật của kho (trước vòng) vì vậy xanh; không chạy lại trọn bộ để khỏi giữ máy thêm 40 phút.
