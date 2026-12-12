# Upgrade design-assembly 0.142.0 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đưa vòng `upgrade-design-assembly-0-142-0` từ hợp đồng đã duyệt tới `status: implemented`, trên commit nâng
công cụ đã có sẵn.

**Architecture:** Mã của lần nâng đã có từ trước vòng: commit `cac68229` là đầu ra của lệnh `/design-assembly:upgrade`
(một tệp công cụ đổi, `tools/design-assembly/waiting.mjs`), `faa13d2f` thêm dòng nhật ký wiki. S3 không viết mã sản
phẩm nào, chỉ chứng hai commit ấy khớp hồ sơ bằng các phép đo đã viết ở S1
(`_acceptance/upgrade-design-assembly-0-142-0/rang/`), chạy sàn thiết kế cuối S3, rồi đặt hợp đồng sang `implemented`.

**Tech Stack:** Node 24 (các tệp `.mjs` của hồ sơ), công cụ `tools/design-assembly/` 0.142.0, kit acceptance-gate 3.7.0.

**Spec:** `docs/superpowers/specs/2026-12-12-upgrade-design-assembly-0-142-0-design.md`, hợp đồng
`_acceptance/upgrade-design-assembly-0-142-0/contract.md` (duyệt 2026-12-12).

## Global Constraints

- Không sửa tệp nào trong `tools/design-assembly/`: cây phải bằng cây `acc559253bd36d89c8a4ee6e247fa04cdc100b16` của plugin (AC-3).
- Nhánh chỉ đổi tệp của ma trận `BRANCH_MAY_CHANGE` trong `rang/lib.mjs` (AC-7); bản ghi tham khảo «Hồ sơ căn» ở PR riêng xếp chồng lên.
- Không gộp, không bật tự gộp.
- Việc nặng (`make check`, lượt chấm S4) báo «GS Mac Studio» trước (luật máy 40); đường nền và S4 chịu hook `chan-s4` của đợt studio: không lách, chờ lượt hoặc lời chủ kho.

## Review Focus

- Một câu cũ của hàng chờ đổi dấu sau khi nâng: phép đo `waiting` phải đỏ (ca «công cụ đánh dấu mọi khoá mới» của E11).
- Một câu tham khảo có ảnh viết sai một khoá: công cụ phải từ chối đúng lời của luật nó phạm (ba ca làm yếu công cụ của E11).
- Sổ phát hành mất một entry cũ: phép đo `notes` phải đỏ (ca của E7).
- Nhánh chính đi trước trong lúc vòng chạy: phép đo `changes` phải vẫn xanh sau khi gộp `main` vào nhánh (ca «main merged»).

Mỗi dòng trên đã có ca của nó trong `two-way.mjs` (S1); Task 1 chạy chúng.

---

### Task 1: Chứng commit nâng khớp hồ sơ

`independent: false` · phục vụ E2–E15

**Files:**

- Không tạo, không sửa tệp nào. Đọc: `_acceptance/upgrade-design-assembly-0-142-0/rang/{lib,do,two-way}.mjs`.

**Interfaces:**

- Consumes: commit `cac68229`, `faa13d2f` và hồ sơ S1 (`8247cc60`, `17232405`).
- Produces: bảy dòng xanh của `do.mjs` và mọi dòng «held» của `two-way.mjs` tại HEAD — đầu vào của Task 2.

- [ ] **Step 1: Chạy bảy phép đo**

Run: `for m in gate tool notes states waiting audit changes; do node _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs $m || exit 1; done`
Expected: thoát 0, bảy dòng đúng như `expected` của các eval máy tương ứng trong `evals.yaml`.

- [ ] **Step 2: Chạy mọi cặp hai chiều**

Run: `node _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs`
Expected: thoát 0, không dòng `NOT HELD`.

- [ ] **Step 3: Đỏ ở bước nào thì dừng**

Một phép đo đỏ nghĩa là commit nâng hay hồ sơ lệch nhau: ghi một dòng `fix` vào `decisions.jsonl` (khối `DEC-ID-RECIPE`)
và sửa chỗ lệch trước khi sang Task 2. Không sửa `tools/design-assembly/`.

### Task 2: Sàn thiết kế cuối S3 và hợp đồng sang implemented

`independent: false` · chuẩn bị E1 cho S4

**Files:**

- Modify: `_acceptance/upgrade-design-assembly-0-142-0/contract.md` (frontmatter `status`)
- Có thể đổi: tệp mà `design-floor-s3.mjs` tự sửa (lần nâng không đổi trang nào nên dự kiến không đổi gì)

**Interfaces:**

- Consumes: Task 1 xanh.
- Produces: hợp đồng `status: implemented` — điều kiện để lưới trước-khi-đẩy cho đẩy nhánh, và đầu vào của S4.

- [ ] **Step 1: Chạy sàn thiết kế cuối S3**

Run: `AG=$(node "$WORKFLOWS_DIR/../scripts/resolve-plugin.mjs" --plugin acceptance-gate --require scripts/design-floor-s3.mjs) && node "$AG/scripts/design-floor-s3.mjs" --root . --slug 'upgrade-design-assembly-0-142-0'`
Expected: thoát 0; nếu lệnh tự sửa tệp, nó tự commit đúng các tệp ấy.

- [ ] **Step 2: Đặt hợp đồng sang implemented, commit, đẩy, mở PR 1**

Sửa frontmatter `status: approved` → `status: implemented` bằng công cụ sửa tệp (hook kiểm chuyển trạng thái).

```bash
git add _acceptance/upgrade-design-assembly-0-142-0/contract.md
git commit -m "docs(acceptance): mark the design-assembly 0.142.0 upgrade implemented"
git push -u origin chore/design-assembly-upgrade-0-142-0
```

Mở PR 1 (không tự gộp), rồi đẩy nhánh `claude/reference-ho-so-can-61f382` và mở PR 2 với đáy là nhánh PR 1.

Sau Task 2, S4 theo luật đợt: báo «GS Mac Studio», xin lượt `s4`; hook `chan-s4` chặn thì chờ, không lách.
