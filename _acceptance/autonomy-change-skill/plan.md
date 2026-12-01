# Kế hoạch: autonomy-change-skill

Cổng Phạm vi ký ở `1b2e5e31` (Hỏi-1: gỡ; Hỏi-2: làm và chấm trong bản sao `~/dev/onehub-inventory-cham-0110`).

| Task                    | Tệp                                                         | Kiểm từng task                                         | Phục vụ    | independent |
| ----------------------- | ----------------------------------------------------------- | ------------------------------------------------------ | ---------- | ----------- |
| 1. Bài kiểm lâu dài     | `tests/skills-leave-governance.test.ts`                     | `npx vitest run` tệp ấy: đỏ trên main, gọi tên dòng 90 | E3, E4     | false       |
| 2. Gỡ skill             | xoá `.claude/skills/autonomy-change/SKILL.md`               | bài kiểm task 1 xanh; `rang/skill-gone.mjs` xanh       | E2, E5     | false       |
| 3. Nhật ký wiki         | `wiki/log/` (qua `make log`)                                | `make check` xanh                                      | E1, E5     | false       |
| 4. Phép đo của hồ sơ    | `rang/*.mjs`                                                | `node --test rang/two-way.mjs`: 7/7                    | E2–E6      | false       |

Thứ tự 1 → 2 → 3 → 4: bài kiểm đỏ trên cây còn skill trước khi gỡ (đối chứng trên chính vật thật), rồi gỡ cho nó xanh.
