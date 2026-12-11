# Upgrade design-assembly 0.140.2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đưa vòng `upgrade-design-assembly-0-140-2` từ hợp đồng đã duyệt tới `status: implemented`, trên commit nâng
công cụ đã có sẵn.

**Architecture:** Mã của lần nâng đã có từ trước vòng: commit `b36c73d7` là đầu ra của lệnh `/design-assembly:upgrade`.
S3 không viết mã sản phẩm nào, chỉ chứng commit ấy khớp hồ sơ bằng các phép đo đã viết ở S1
(`_acceptance/upgrade-design-assembly-0-140-2/rang/`), chạy sàn thiết kế cuối S3, rồi đặt hợp đồng sang `implemented`.

**Tech Stack:** Node 24 (các tệp `.mjs` của hồ sơ), công cụ `tools/design-assembly/` 0.140.2, kit acceptance-gate 3.6.0.

**Spec:** `docs/superpowers/specs/2026-12-11-upgrade-design-assembly-0-140-2-design.md`, hợp đồng
`_acceptance/upgrade-design-assembly-0-140-2/contract.md` (duyệt 2026-12-11).

## Global Constraints

- Không sửa tệp nào trong `tools/design-assembly/`: cây phải bằng cây `9e5c82443e947b4c35c2157a88489859a3d7613a` của plugin (AC-3).
- Không sửa, không dismiss hai cảnh báo CodeQL (`owner-calls.mjs:366`, `waiting.mjs:794`): mục cho người ở Cổng Bằng chứng.
- Nhánh chỉ đổi tệp của ma trận `BRANCH_MAY_CHANGE` trong `rang/lib.mjs` (AC-6).
- Đẩy bằng `git push origin HEAD:chore/design-assembly-upgrade-0-140-2`; không mở PR mới, không bật tự gộp.
- Việc nặng (`make check`, `make e2e`, lượt chấm S4) chỉ chạy khi giữ khoá của dãy C trong đợt studio (luật 40–42).

## Review Focus

- Nhánh chính đi trước trong lúc vòng chạy: phép đo `changes` phải vẫn xanh sau khi gộp `main` vào nhánh (ca «main merged» của E11).
- CI lấy một commit, không đọc được nhánh chính: phép soát `release-notes` phải đỏ có lý do (ca nông của E7).
- Một gói phụ thuộc mới vẽ hàng mang `data-slot="table-row"`: E14 phải đỏ và gọi tên tệp của gói (ca của E15).
- Bản sao tạm không có trong sổ plugin: sàn thiết kế phải nhận kit qua `CLAUDE_PLUGIN_ROOT` chứ không thoát 0 vì không quét gì (E17).
- Một ca hai chiều trước đây xanh vì fixture hỏng: mọi `two-way.mjs --only <m>` phải in «held» cho cả ca xanh lẫn ca đỏ.

Mỗi dòng trên đã có ca của nó trong `two-way.mjs` (S1); Task 1 chạy chúng.

---

### Task 1: Chứng commit nâng khớp hồ sơ

`independent: false` · phục vụ E2–E15, E17

**Files:**

- Không tạo, không sửa tệp nào. Đọc: `_acceptance/upgrade-design-assembly-0-140-2/rang/{lib,do,two-way}.mjs`.

**Interfaces:**

- Consumes: commit `b36c73d7` và hồ sơ S1 (`ee286834`, `bbff3136`).
- Produces: bảy dòng xanh của `do.mjs` và mọi dòng «held» của `two-way.mjs` tại HEAD — đầu vào của Task 2.

- [ ] **Step 1: Chạy bảy phép đo**

Run: `for m in gate tool notes states audit changes lengths; do node _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs $m || exit 1; done`
Expected: thoát 0, bảy dòng đúng như `expected` của E2, E4, E6, E8, E10, E12, E14.

- [ ] **Step 2: Chạy mọi cặp hai chiều**

Run: `node _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs`
Expected: thoát 0, không dòng `NOT HELD`; có các dòng của E3, E5, E7, E9, E11, E13, E15, E17.

- [ ] **Step 3: Đỏ ở bước nào thì dừng**

Một phép đo đỏ nghĩa là commit nâng hay hồ sơ lệch nhau: ghi một dòng `fix` vào `decisions.jsonl` (khối `DEC-ID-RECIPE`)
và sửa chỗ lệch trước khi sang Task 2. Không sửa `tools/design-assembly/`.

### Task 2: Sàn thiết kế cuối S3 và hợp đồng sang implemented

`independent: false` · phục vụ E16 (và chuẩn bị E1 cho S4)

**Files:**

- Modify: `_acceptance/upgrade-design-assembly-0-140-2/contract.md` (frontmatter `status`)
- Có thể đổi: tệp mà `design-floor-s3.mjs` tự sửa (kho M2; lần nâng không đổi trang HTML nào nên dự kiến không đổi gì)

**Interfaces:**

- Consumes: Task 1 xanh.
- Produces: hợp đồng `status: implemented` trên đầu nhánh của PR #290 — đầu vào của S4.

- [ ] **Step 1: Chạy sàn thiết kế cuối S3**

Run: `AG=$(node "$WORKFLOWS_DIR/../scripts/resolve-plugin.mjs" --plugin acceptance-gate --require scripts/design-floor-s3.mjs) && node "$AG/scripts/design-floor-s3.mjs" --root . --slug 'upgrade-design-assembly-0-140-2'`
Expected: thoát 0; nếu lệnh tự sửa tệp, nó tự commit đúng các tệp ấy.

- [ ] **Step 2: Chạy sàn thiết kế của S4 một lần**

Run: `R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-s4.mjs" --root .`
Expected: thoát 0, không dòng `hex thô` (E16).

- [ ] **Step 3: Đặt hợp đồng sang implemented, commit, đẩy**

Sửa frontmatter `status: approved` → `status: implemented` bằng công cụ sửa tệp (hook kiểm chuyển trạng thái).

```bash
git add _acceptance/upgrade-design-assembly-0-140-2/contract.md
git commit -m "docs(acceptance): mark the design-assembly 0.140.2 upgrade implemented"
git push origin HEAD:chore/design-assembly-upgrade-0-140-2
```

Sau Task 2, S4 theo luật đợt: chạy thử mọi eval máy với `DATABASE_URL=` rỗng (luật 42) và `DATABASE_URL= make e2e`
riêng (luật 35), báo giám sát một dòng, `xin s4`, rồi Workflow S4.
