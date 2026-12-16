# du-lieu-thu — kế hoạch

Mã đã viết trước khi mở hồ sơ (f0d0ca43, 4bec11dc); hồ sơ đo nó. Không còn task mã nào: S3 chỉ đánh dấu hồ sơ đã làm,
rồi lượt chấm S4 chạy check, build, e2e và mười một phép máy cùng phép hội đồng.

| Task | Files | Verify | Phục vụ | independent |
|---|---|---|---|---|
| T1 — kế hoạch nạp: tám loại dữ liệu từ bộ mẫu đã có, mã định danh suy tất định, che địa chỉ chủ kho (f0d0ca43) | `tests/db/du-lieu-thu.ts`, `tests/du-lieu-thu.test.ts` | `bash _acceptance/du-lieu-thu/rang/chay.sh ke-hoach`, `… chay.sh ca-nhan` | E4, E5 | false |
| T2 — tách người giữ hàng để bộ mẫu cũ và lệnh mới dùng chung (f0d0ca43) | `tests/db/can-mau.ts` | `… chay.sh mau-cu` | E8 | false |
| T3 — nạp qua `withCompany` dưới từng vai, tìm sàn theo tên, chạy lại không nhân bản, địa chỉ chủ kho thành Quản trị sàn (f0d0ca43, 4bec11dc) | `tests/db/du-lieu-thu.ts`, `tests/db/du-lieu-thu.db.test.ts` | `… chay.sh nap`, `… chay.sh cach-ly`, `… chay.sh moi-vao`, `… chay.sh chu-kho` | E2, E3, E6, E7 | false |
| T4 — lệnh và đích `make`: chạy khô, từ chối khi sai đối số, chốt chỉ bản thử (f0d0ca43, 4bec11dc) | `db/scripts/nap-du-lieu-thu.ts`, `mk/du-lieu-thu.mk`, `.env.example` | `… chay.sh kho`, `… chay.sh cach-dung`, `… chay.sh chi-ban-thu` | E1, E9, E10 | false |
| T5 — trang hướng dẫn mười lăm mục và dòng wiki/log (f0d0ca43, 4bec11dc) | `docs/van-hanh/du-lieu-thu.md`, `docs/van-hanh/README.md`, `wiki/log/2026-12-14-03-*` | `… chay.sh huong-dan`; hội đồng E12 ở lượt chấm | E11, E12 | true |
| T6 — đánh dấu hồ sơ `implemented` | `_acceptance/du-lieu-thu/contract.md` | — | — | true |

Thứ tự: T1 → T2 → T3 → T4 (T3 dùng kế hoạch của T1 và người giữ hàng của T2; T4 gọi T3), T5 và T6 không phụ thuộc.

Đã chạy ở máy dãy trước lượt chấm: mười một phép máy, cả hai chiều (design.md, «Chiều đỏ đã chạy»); `make check` xanh ở
lượt trước 4bec11dc. Lượt chấm S4 chạy trên Studio, xin lượt của G trước (lời giao).
