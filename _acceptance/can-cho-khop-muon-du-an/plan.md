# Kế hoạch — can-cho-khop-muon-du-an

Hạng T2, một nhánh của một hàm. Hai việc, làm theo thứ tự kiểm-đỏ-trước.

| Việc | Tệp | Phục vụ | Xong khi |
|---|---|---|---|
| 1. Bài kiểm cơ sở dữ liệu bốn ca | `tests/db/can-cho-khop-muon-du-an.db.test.ts` | AC-1 (mượn dự án), AC-2 (chưa khớp thì trống), AC-3 (giữ mã, toà) | Trên `f95ee7c0`: `muon-du-an` và `toa-trong-lay-danh-muc` đỏ đúng lý do; `chua-khop-de-trong`, `giu-ma-va-toa` xanh |
| 2. Nhánh căn chờ mượn dự án, phân khu, toà khi trống | `src/modules/listings/inventory-read.ts` | AC-1, AC-3 | Bốn ca xanh; bộ kiểm module listings (E4) xanh |

Chạy trên máy mini (Postgres làn c, cổng 5571), theo G-1012-8. Không chạm tệp nào khác.
