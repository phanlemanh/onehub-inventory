# Kế hoạch — cot-trai-mot-kieu

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (native, main loop) to implement this plan
> task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bảng hàng, Liên hệ và Cài đặt có cùng một kiểu cột trái — tên nhóm in hoa, mỗi mục cấp một có biểu tượng hay
chấm màu, thẳng một lề, không số — dựng đúng như bản thử chủ kho chốt 16/12 (nhánh `claude/ban-thu-bo-cuc-bang-hang`,
commit `8caf16d1`), trên nền BH-1 đã gộp (`9b0ef1a9`).

**Architecture:** Một khối `ColumnGroup` trong `second-column.tsx` vẽ mọi nhóm của cột (tên nhóm in hoa bằng kiểu chữ,
trong `SidebarGroupLabel`); mục cấp một vẽ bằng `SidebarMenuItem`/`SidebarMenuButton` với `link.icon`, mục lồng giữ
`SidebarMenuSub`. `NavLink` thêm `icon?: ReactNode`. `nav.ts` gắn biểu tượng cho mục Bảng hàng, Liên hệ và mọi chỗ của
Cài đặt, bốn chấm `bg-chart-*` cho bốn loại liên hệ, tên nhóm thứ hai của Liên hệ là `label("ContactTypes")`. Không lấy
phần `TRIAL` (`layout.tsx`, `settings/appearance/page.tsx`, `next.config.ts`). Không đổi dữ liệu, không migration.

**Tech Stack:** React 19, sidebar shadcn của kho, Vitest jsdom, Playwright bốn khổ trên Postgres của dãy V
(`DB_LANE=v DB_PORT=5593`).

**Spec:** `_acceptance/cot-trai-mot-kieu/design.md` · hợp đồng `_acceptance/cot-trai-mot-kieu/contract.md` (chủ kho ký
2026-12-18) · phép đo `evals.yaml` và `rang/chay.sh`.

## Global Constraints

- Vùng của hàng: `second-column.tsx`, `nav-items.ts`, `src/app/(app)/nav.ts`, `contacts-copy.ts`, ba trang luật thiết
  kế, tệp bài mới `tests/cot-trai-mot-kieu*`, `tests/e2e-db/cot-trai-mot-kieu.spec.ts`, và đổi bộ chọn ở bài cũ.
- `design/decisions.yaml`: chỉ thêm mục mới ở cuối tệp; sửa mục `second-column-only-places` chờ lời G (tin HỎI gửi
  19/12).
- Không sửa `src/components/ui`, `src/components/reui`; không tắt hay nới `shadcn/no-restyle`.
- Mỗi eval có chiều đỏ ghim thông điệp; kết quả phá-thử lưu ở `rang/do/`.
- Trọn `make test` trước mỗi commit đổi `src` hay `tests`.

## Tasks

### Task 1 — Kiểu cột chung (phục vụ E1, E2, E6) · independent: false

Files: `src/components/templates/nav-items.ts`, `src/components/templates/app-shell/second-column.tsx`.

- [ ] `NavLink.icon?: ReactNode`.
- [ ] `ColumnGroup` vẽ nhóm, tên nhóm `<span className="uppercase">` trong `SidebarGroupLabel`.
- [ ] `FoldedPlaces` và `SecondColumnNav` dùng `ColumnGroup`; mục cấp một `SidebarMenuItem`/`SidebarMenuButton` có
      `link.icon`; mục lồng giữ `SidebarMenuSub`, không biểu tượng.
- Verify: `npx vitest run tests/cot-thu-hai-chi-noi-chon.test.tsx tests/app-shell.test.tsx`.

### Task 2 — Biểu tượng và chấm (phục vụ E2, E3, E4) · independent: false

Files: `src/app/(app)/nav.ts`, `src/modules/contacts/ui/contacts-copy.ts`.

- [ ] Biểu tượng cho «Tất cả hàng», «Tất cả liên hệ», ba chỗ Cá nhân, mọi chỗ Sàn, Nạp tệp — theo bản thử.
- [ ] Bốn chấm `bg-chart-1..4` theo bản thử; nhóm thứ hai `label("ContactTypes")`; bỏ `CONTACTS_COPY.byType`.
- Verify: `npx vitest run tests/vai-man-so-man.test.ts tests/app-shell.test.tsx`.

### Task 3 — Luật thiết kế (phục vụ E7) · independent: true

Files: `design/ia.md`, `design/language.md`, `design/decisions.yaml` (thêm ở cuối).

- Verify: `make design-assembly`.

### Task 4 — Bài đo (phục vụ E1–E7) · independent: false

Files: `tests/cot-trai-mot-kieu.test.tsx`, `tests/cot-trai-mot-kieu-luat.test.ts`, `tests/cot-trai-mot-kieu-vai.json`
(bảng ghim AC-4 sinh trên merge-base), `tests/e2e-db/cot-trai-mot-kieu.spec.ts`, `_acceptance/cot-trai-mot-kieu/rang/`.

- [ ] Đổi bộ chọn của bài cũ đọc mục cấp một (soát cả kho, ghi ở Notes của hợp đồng).
- [ ] Mỗi eval phá thử một lần, lưu `rang/do/`.
- Verify: `bash _acceptance/cot-trai-mot-kieu/rang/chay.sh E<n>` từng eval.
