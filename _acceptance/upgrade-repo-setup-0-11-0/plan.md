# Kế hoạch đo: upgrade-repo-setup-0-11-0

Lần nâng đã có trên nhánh `chore/repo-setup-0.11.0` (`32de8561`, nhật ký wiki `5f9cd6ff`), bộ đo đã có ở `4ced88dd`, Cổng
Phạm vi ký ở `426edb7f`. Kế hoạch của vòng là kế hoạch chấm; không task nào viết mã sản phẩm.

| Task                              | Tệp                                                                   | Kiểm từng task                                 | Phục vụ        | independent |
| --------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------- | -------------- | ----------- |
| 1. Lần nâng (đã làm)              | 21 tệp của `32de8561`, `wiki/log/` của `5f9cd6ff`                     | `node rang/apply-again.mjs` xanh               | E2, E3, E4, E5 | false       |
| 2. Bộ đo (đã làm)                 | `rang/matrix.mjs`, `rang/lib.mjs`, sáu phép đo, `rang/two-way.mjs`    | `node --test rang/two-way.mjs`: 17/17          | E2–E7          | false       |
| 3. Bản sao chấm ngoài kho (Hỏi-4) | `~/dev/onehub-inventory-cham-0110`, nhánh `chore/repo-setup-0.11.0`   | `make setup` xanh, HEAD bằng HEAD của worktree | mọi eval       | false       |
| 4. Đường nền và lượt chấm S4      | `.acceptance-runs/upgrade-repo-setup-0-11-0/` của bản sao             | verdict của Workflow `acceptance-verify.js`    | E1–E7          | false       |
| 5. Đưa bằng chứng về nhánh        | `evidence-report.md`, `run-log.jsonl`, `review-findings.md`, contract | `git fetch <bản sao>`, nhánh tiến nhanh, đẩy   | mọi eval       | false       |

Thứ tự: 3 → 4 → 5, nối tiếp nhau. Đợt `dieu-phoi-nen` đang nghỉ và chặn lượt chấm trong mọi worktree của kho, nên lượt
chấm chạy ở bản sao ngoài; khoá s4 không ghi tay. Sau task 5: chờ CI xanh trên đúng commit đã chấm, rồi trình Cổng Bằng
chứng. PR bậc high, chủ kho gộp. Xoá bản sao là việc của chủ kho.
