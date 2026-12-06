# Kế hoạch: upgrade-repo-setup-0-11-1

Lần nâng đã có trên nhánh `chore/upgrade-repo-setup-0.11.1` (`86f55e63`). Bộ đo và hồ sơ ở `984385ef`. Cổng Phạm vi ký ở
`d68675fe`: chủ kho lấy khuyến nghị của máy cho Hỏi-1 tới Hỏi-5. Việc mã của vòng chỉ có một dòng tiêu đề trong
`AGENTS.md` cộng một mục nhật ký wiki. Phần còn lại là chấm.

| Task                                  | Tệp                                                                  | Kiểm từng task                                                                              | Phục vụ      | independent |
| ------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------ | ----------- |
| 1. Lần nâng (đã làm)                  | 16 tệp của `86f55e63`                                                | `node rang/apply-again.mjs` xanh                                                            | E2           | false       |
| 2. Bộ đo (đã làm)                     | `rang/matrix.mjs`, `rang/lib.mjs`, bảy phép đo, `rang/two-way.mjs`   | mỗi phép đo mới đã đỏ đúng lời trên bản phá trước khi xanh                                  | E2–E9        | false       |
| 3. Trả lại tiêu đề (Hỏi-1)            | `AGENTS.md`: một dòng trống và `## Infrastructure standing permission` | `node rang/resolved.mjs` xanh; `git diff 86f55e63..HEAD -- AGENTS.md` chỉ thêm hai dòng      | E3, E7       | false       |
| 4. Nhật ký wiki                       | một tệp mới dưới `wiki/log/` nêu `#189`, qua `make log m="…"`        | `node rang/change-set.mjs` xanh                                                             | E7           | false       |
| 5. `make check`, đẩy, chờ CI          | nhánh trên GitHub                                                    | `make check` xanh; `node rang/live-gate.mjs` xanh trên đầu nhánh mới                        | E1, E9       | false       |
| 6. Lượt chấm S4                       | `.acceptance-runs/upgrade-repo-setup-0-11-1/`, hồ sơ                 | verdict của Workflow `acceptance-verify.js`                                                 | E1–E9        | false       |
| 7. Bằng chứng về nhánh, Cổng Bằng chứng | `evidence-report.md`, `run-log.jsonl`, `review-findings.md`, contract | `pr-san-sang.mjs` xanh, CI xanh trên đúng commit đã chấm                                    | mọi eval     | false       |

Thứ tự: 3 → 4 → 5 → 6 → 7, nối tiếp nhau. Task 3 và 4 là hai commit riêng. Task 3 chỉ chạm hai dòng của `AGENTS.md`,
không đụng `governance/`. E9 cần đầu nhánh đã đẩy và đã được workflow `Autonomy gate` chạy, nên task 5 phải đứng trước lượt
chấm. Không đợt điều phối nào đang chạy (`trong-dot.mjs` không in gì), nên lượt chấm chạy ngay trong worktree này.

Sau task 7: chủ kho ký Cổng Bằng chứng. PR bậc `high`, chủ kho gộp; máy không gộp, không bật auto-merge, không chạy
`github_setup.py --apply`.
