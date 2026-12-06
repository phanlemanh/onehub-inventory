# Kế hoạch: pyyaml-tuy-chon

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Hợp đồng:
> `_acceptance/pyyaml-tuy-chon/contract.md` (duyệt 2026-12-06, mở lại và duyệt lại 2026-12-07 cho AC-9). Thiết kế:
> `docs/superpowers/specs/2026-12-06-pyyaml-tuy-chon-design.md`.

**Goal:** `make check` xanh trên python3 không có PyYAML, không nới bài kiểm nào.

**Architecture:** Cách 1 — bỏ phụ thuộc ẩn: bài kiểm đọc YAML qua `tools/repo_ontology.load_yaml_file`; bộ đọc dự
phòng `_MiniYaml` đọc khoá không giá trị trong flow map thành null như PyYAML.

**Tech Stack:** Python 3 thư viện chuẩn, Vitest, `python3 -S` để giả máy không PyYAML.

Code của vòng đã viết trước Cổng Phạm vi (hai PR gộp lại theo lời chủ kho «Một vòng chung»), nên Task 1–4 đã xong;
kế hoạch ghi lại chúng để lượt chấm đối chiếu, và Task 5 là phần còn lại.

### Task 1: Bộ đọc dự phòng đọc khoá không giá trị — xong (`7a98643b`)

- Files: `tools/repo_ontology.py` (`_flow_key_end`, nhánh flow map), `tests/design-check.test.ts` (hai ca mới)
- Verify: `python3 -S _acceptance/pyyaml-tuy-chon/rang/kiem.py E1` · `E2` · `python3 -S … E3`
- Phục vụ: E1, E2, E3 (AC-1, AC-2, AC-3)
- independent: true

### Task 2: Bài kiểm nhập Excel đọc YAML qua bộ đọc chung — xong (`c371442c`)

- Files: `tests/nhap-excel-ontology.test.ts` (`yamlOf`), `tests/db/nhap-excel.db.test.ts`
- Verify: `python3 _acceptance/pyyaml-tuy-chon/rang/kiem.py E4` · `E6` · `E8`
- Phục vụ: E4, E6, E8 (AC-4, AC-6, AC-8)
- independent: true

### Task 3: Không nới bài kiểm — xong

- Files: ba tệp bài kiểm ở Task 1–2 (chỉ thêm)
- Verify: `python3 _acceptance/pyyaml-tuy-chon/rang/kiem.py E5`
- Phục vụ: E5 (AC-5)
- independent: false (đọc diff của Task 1–2)

### Task 4: Ghi sổ wiki — xong

- Files: `wiki/log/2026-12-06-02-…`, `wiki/log/2026-12-06-03-…`
- Verify: `make ontology`
- Phục vụ: không eval (luật «After you finish a task» của AGENTS.md)
- independent: true

### Task 5: `make check` trên python3 không PyYAML — lượt chấm S4

- Files: không sửa tệp; chạy `rang/kiem.py E7` (python giả đếm số lần gọi, bọc venv không PyYAML)
- Verify: `python3 _acceptance/pyyaml-tuy-chon/rang/kiem.py E7` — thoát 0 và số lần gọi > 0
- Phục vụ: E7 (AC-7)
- independent: false (cần Task 1–4)

## Lượt 2 — nâng phạm vi ở Cổng Bằng chứng (Ngoài-1, 3, 4)

Lượt chấm 1 tìm thấy khoá trong nháy có `,` · `}` · `:` bị đọc sai khi không có PyYAML (dấu phẩy là thoái lui của Task 1).
Chủ kho chọn «nâng phạm vi sửa ngay»; hợp đồng thêm AC-9 và duyệt lại Cổng 1 ngày 2026-12-07.

### Task 6: Bộ đọc dự phòng đọc khoá trong nháy tới nháy đóng — xong (`f7768097`)

- Files: `tools/repo_ontology.py` (`_quoted_end` mới, dùng chung cho `_flow_key_end` và nhánh giá trị trong nháy),
  `tests/design-check.test.ts` (bảy ca `it.each`, đỏ trên bộ đọc của `7a98643b`, xanh ở bản sửa)
- Verify: `python3 _acceptance/pyyaml-tuy-chon/rang/kiem.py E9` — 225 dạng khoá bằng PyYAML; và E1, E2, E3, E8 vẫn xanh
- Phục vụ: E9 (AC-9); giữ E1, E2, E3, E8
- independent: true

### Task 7: Ghi sổ wiki cho bản sửa khoá trong nháy

- Files: một tệp mới trong `wiki/log/` qua `make log m="…"`
- Verify: `make ontology`
- Phục vụ: không eval (luật «After you finish a task» của AGENTS.md)
- independent: true

### Task 8: Lượt chấm 2 — chạy lại cả E1–E9 và ba bộ kiểm

- Files: không sửa tệp; xin lượt `s4` ở dãy C rồi chạy Workflow chấm
- Verify: verdict của lượt 2 trong `_acceptance/pyyaml-tuy-chon/evidence-report.md`
- Phục vụ: E1–E9
- independent: false (cần Task 6–7)
