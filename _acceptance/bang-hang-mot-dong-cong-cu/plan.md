# Kế hoạch: bang-hang-mot-dong-cong-cu (hàng BH-4)

| Người dùng thấy gì khác | Đụng đâu | Phục vụ tiêu chí |
|---|---|---|
| Dòng công cụ một dòng: nút trạng thái bên trái, «Góc nhìn» và «Hiển thị» chung một nhóm bên phải, rồi «Toàn màn hình»; viền trên của lưới | `src/components/candidate/data-region.tsx` (khe `toolbarFilter`), `src/components/candidate/display-menu.tsx`, `src/components/candidate/grid-copy.ts` | AC-1, AC-6, AC-8 |
| Nút trạng thái có danh sách số căn, ghi trạng thái đang lọc, «Nhiều trạng thái» khi tích từ hai | `src/modules/listings/ui/status-menu.tsx`, `src/modules/listings/ui/inventory-grid.tsx`, `src/modules/listings/ui/index.tsx` | AC-2, AC-3, AC-4, AC-5 |
| Dải bảy nút trạng thái không còn; luật lọc trạng thái giữ ở một chỗ | `src/modules/listings/ui/status-strip.tsx` (giữ `litStatus`, `filtersWithStatus`) | AC-1, AC-3 |
| Điện thoại: nút trạng thái đứng chỗ dải cũ, vùng chạm 44 px; tiêu điểm về lại nút sau khi chọn | `status-menu.tsx` (`TouchTarget spill`, `focusStatusMenu`) | AC-9 |
| Sổ hành vi nói đúng ba mục đã đổi | `design/behaviors.md` (Nhóm dòng, Ẩn hiện cột, Lối tắt trạng thái) | AC-6, AC-3 |
| Bài cũ đổi bước bấm, không bớt phép so | bài đơn vị và trình duyệt G khai vùng ngày 19/12 (sổ quét E12 ở ghi chú chung của đợt) | AC-10 |

Task 1 — áp bản bấm được đã cất, dọn thành mã thật: chữ qua `GRID_COPY`, số căn đếm bằng cùng phép lọc của lưới
(`countByStatus`), tiêu điểm về nút sau khi chọn. Verify: `make typecheck`, mở Bảng hàng ở 1440, 1024 (hồ sơ mở), 360.
Phục vụ E1–E5, E9. independent: false.

Task 2 — bài đơn vị mới `tests/status-menu.test.tsx` (AC-2, AC-3, AC-5, kèm chiều đỏ) và
`tests/display-menu.test.tsx` (AC-6, kèm chiều đỏ). Verify: `npx vitest run --coverage.enabled=false tests/status-menu.test.tsx tests/display-menu.test.tsx`.
Phục vụ E2, E5, E6. independent: true.

Task 3 — đổi lời bài đơn vị cũ (thue-phi-cot-an, second-column-views, app-shell-status-shortcuts,
cot-thu-hai-chi-noi-chon), bỏ `StatusStrip` và `focusChip`. Verify: `make test` trọn. Phục vụ E12. independent: false.

Task 4 — sổ hành vi, chứng minh màn (Khối, ứng viên cho DisplayMenu, Ma trận trạng thái). Verify:
`python3 tools/proof_gate/check.py`. Phục vụ E11. independent: true.

Task 5 — bài trình duyệt mới `tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts` (AC-1..AC-6, AC-8, AC-9) và
`tests/e2e-db/bang-hang-mot-dong-cong-cu.spec.ts` (AC-7), đổi lời các bài trình duyệt cũ trong vùng. Verify: chạy
trong lượt máy của dãy H. Phục vụ E1–E9, E12. independent: false.

Task 6 — `rang/chay.sh` cho E1–E9, E12, mỗi eval một lần phá thử ghi vào `rang/do/`. Phục vụ E1–E9, E12.
independent: false.

Task 7 — `make check`, wiki log, commit, đẩy; nhập kho DisplayMenu vào `design/intake.yaml` khi G khai tệp ấy.
independent: false.
