# Kế hoạch: upgrade-design-assembly-0-109-0

Kế hoạch đo, không viết mã sản phẩm. Gate 1.5 gộp vào Cổng Phạm vi (chủ kho duyệt 2026-12-01). Mọi phép đo ở
`_acceptance/upgrade-design-assembly-0-109-0/rang/`, đọc ma trận ở `rang/matrix.mjs`, suy gốc kho từ vị trí tệp.

| Task                                      | Files                      | Verify                                                            | Phục vụ                            | independent |
| ----------------------------------------- | -------------------------- | ----------------------------------------------------------------- | ---------------------------------- | ----------- |
| 1. Ma trận viết trước                     | `rang/matrix.mjs`          | so `ADOPT_CHANGES` với `git diff --name-only f5ddd56d~1 f5ddd56d` | mọi eval                           | false       |
| 2. Cổng và độ tất định                    | `rang/gate-lines.mjs`      | `node rang/gate-lines.mjs`                                        | E2, E3                             | true        |
| 3. Cây công cụ                            | `rang/tool-tree.mjs`       | `node rang/tool-tree.mjs`                                         | E4, E5                             | true        |
| 4. Trạng thái quyết định trên hai bản sao | `rang/decision-states.mjs` | `node rang/decision-states.mjs`                                   | E6, E7                             | true        |
| 5. Kiểm tra của plugin                    | `rang/audit.mjs`           | `node rang/audit.mjs`                                             | E8, E9                             | true        |
| 6. Dòng sổ structure-first                | `rang/structure-row.mjs`   | `node rang/structure-row.mjs`                                     | E10, E11                           | true        |
| 7. Bộ biểu tượng                          | `rang/icon-set.mjs`        | `node rang/icon-set.mjs`                                          | E12, E13                           | true        |
| 8. Bản sao nông                           | `rang/shallow.mjs`         | `node rang/shallow.mjs`                                           | E14, E15                           | true        |
| 9. Danh sách tệp                          | `rang/change-list.mjs`     | `node rang/change-list.mjs`                                       | E16, E17                           | true        |
| 10. Cặp hai chiều                         | `rang/two-way.mjs`         | `node rang/two-way.mjs` (mọi ca `held`)                           | E3, E5, E7, E9, E11, E13, E15, E17 | false       |

Các task 2–9 độc lập nhưng nhỏ, làm tuần tự trong vòng chính. `make check` (E1) chạy ở lượt chấm.
