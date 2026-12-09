# Lưới cao hết màn dưới 1024 — kế hoạch thi công

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.
> Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dưới 1024 px lưới theo chiều cao màn: đỉnh lưới đo được, trừ phần dưới nó (thanh tab đáy ở điện thoại), không
thấp hơn 16rem. Từ 1024 trở lên giữ nguyên.

**Architecture:** Một chỗ duy nhất, `src/components/candidate/data-region.tsx`: hai biến chiều cao mới
(`--region-phone-height`, `--region-tablet-height`) đứng đầu bảng chiều cao, và một phép đo `--grid-top` (đo trước lần
vẽ đầu, đo lại khi vùng hay cửa sổ đổi cỡ, giữ hàng của ô đang chọn trong tầm nhìn khi khung thu lại).

**Tech Stack:** Next.js 16, React 19, Tailwind 4, Playwright.

**Spec:** `_acceptance/luoi-cao-het-man-dien-thoai/design.md`, hợp đồng `_acceptance/luoi-cao-het-man-dien-thoai/contract.md`
(duyệt 09/12, sàn 16rem theo Hỏi-1), phép chấm `_acceptance/luoi-cao-het-man-dien-thoai/evals.yaml`.

## Global Constraints

- Chỉ thêm dòng; hai dòng chiều cao sẵn có và `tests/e2e/gui-link.spec.ts` không đổi (thoả thuận với Mac Studio, #243).
- Không sửa `scrollRowIntoView` hay chỗ gọi nó (#249 đang sửa).
- `.claude/launch.json` không vào commit.

## Tasks

- [x] **T1 — chiều cao dưới 1024.** Files: `src/components/candidate/data-region.tsx`. Verify: `make typecheck`,
      `make test`. Phục vụ E1, E2, E5, E6, E7. `independent: false`.
- [x] **T2 — giữ hàng khi khung thu lại.** Files: `src/components/candidate/data-region.tsx`. Verify: E8 xanh, E3
      xanh. Phục vụ E8, E3. `independent: false` (cùng tệp với T1).
- [x] **T3 — bài chấm.** Files: `tests/e2e/luoi-cao-het-man.spec.ts`, `_acceptance/luoi-cao-het-man-dien-thoai/rang/chay.sh`.
      Verify: 22/22 ca xanh. Phục vụ E1–E8. `independent: false`.
- [x] **T4 — gộp thử với #249.** Dời hai dòng mới lên đầu bảng; `git merge-file` 0 xung đột. `independent: false`.
