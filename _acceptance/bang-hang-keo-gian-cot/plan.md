# Kế hoạch: bang-hang-keo-gian-cot (hàng BH-5)

| Người dùng thấy gì khác | Đụng đâu | Phục vụ tiêu chí |
|---|---|---|
| Kéo mép cột bằng chuột, ngón tay, bàn phím; có vạch dẫn; bấm đúp hay Enter trả một cột | `src/components/candidate/column-resize-handle.tsx` (mới) | AC-1, AC-2, AC-3 |
| Bề rộng từng cột khi đã kéo: mức dừng, phần dư, chỗ nhớ theo tên bảng | `src/components/candidate/column-sizes.ts` (mới) | AC-1, AC-5, AC-6, AC-10 |
| Khung bảng nhận `resizeName`; chưa kéo thì đi đúng đường cũ | `src/components/candidate/data-region.tsx` | AC-6, AC-7, AC-8, AC-10 |
| «Trả bề rộng cột về mặc định» trong «Hiển thị» | `src/components/candidate/display-menu.tsx`, `grid-copy.ts` | AC-4 |
| Bảng hàng bật kéo cột | `src/modules/listings/ui/inventory-grid.tsx` (một dòng) | AC-1 |
| Sổ hành vi, sổ màn, sổ nhập kho | `design/behaviors.md`, `design/screens.yaml`, `design/intake/keo-gian-cot.yaml` | AC-9 |

Luật chia bề rộng khi đã có cột kéo: đi từ trái sang phải, mỗi cột chỉ phụ thuộc các cột bên trái nó. Cột đã kéo lấy số đã
kéo, chặn ở mức; cột chưa kéo lấy phần còn lại của bảng chia theo bề rộng tự tính, không hẹp hơn bề rộng tự tính. Nhờ vậy
kéo một mép không bao giờ làm dời cột bên trái nó. Cột cuối đã kéo hẹp thì phần dư để trống sau nó.

Task 1 — `column-sizes.ts` cùng bài đơn vị `tests/column-resize.test.ts`: chia bề rộng, mức dừng, chỗ nhớ hỏng hay bị chặn.
Verify: `npx vitest run --coverage.enabled=false tests/column-resize.test.ts`. Phục vụ E1, E5, E6. independent: true.

Task 2 — mép kéo, khung bảng, «Hiển thị», Bảng hàng. Verify: `make typecheck`, mở Bảng hàng ở 1440, 1024, 768, 360. Phục vụ
E1–E8. independent: false.

Task 3 — bài hai bảng thử `tests/column-resize-shared.test.tsx`, ca mới ở `tests/display-menu.test.tsx`, bài góc nhìn không
mang bề rộng. Verify: chạy từng tệp. Phục vụ E4, E5, E12. independent: false.

Task 4 — sổ hành vi, sổ màn, sổ nhập kho, chứng minh màn. Verify: `make design-assembly`, `python3 tools/proof_gate/check.py`.
Phục vụ E9. independent: true.

Task 5 — bài trình duyệt `tests/e2e/bang-hang-keo-gian-cot.spec.ts`; sửa vòng đi Tab của `sheet.spec.ts` đúng ngoại lệ ở
AC-9. Verify: chạy trong lượt máy của dãy Q. Phục vụ E1–E8. independent: false.

Task 6 — `rang/chay.sh` cho E1–E9, E12; đo bề rộng trên bản main cố định; phá thử ghi vào `rang/do/`. Phục vụ E1–E9, E12.
independent: false.

Task 7 — `make check`, nhật ký wiki, commit, đẩy. independent: false.
