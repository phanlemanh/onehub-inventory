# nang-kit-3-10-0 · Sửa sau chữ ký

Chủ kho đã ký Cổng 1 của hồ sơ. Các sửa dưới đây chỉ chạm cách chạy phép đo, không đổi tiêu chí nào và không nới phép đo
nào (luật đợt 44). Mỗi dòng có lời cho phép của giám sát.

## Đã đổi, giám sát cho

| Chỗ | Vì sao | Phép |
| --- | --- | --- |
| E6 (`rang/s4-args-same.mjs`) gọi `s4-args.mjs` của cả v3.9.0 lẫn v3.10.0 với `--no-carry` | Run-log của hồ sơ đã có vòng 1, nên `s4-args.mjs` của cả hai bản kit không chạy khi thiếu cờ chọn carry (chạy thử ở `8ee3785e2`: «round 2 (≥2) phải khai tường minh»). Hai phía nhận cùng một cờ nên phép so vẫn đối xứng. Cờ này chỉ nằm trong phép đo; lượt chấm vòng 2 vẫn sinh args với `--carry-anchor` | K-2012-3 |
