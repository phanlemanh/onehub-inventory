# e2e chỉ chạy trên main — kế hoạch (01/12/2026)

Hồ sơ: `_acceptance/e2e-main-only/`. Thiết kế: `docs/superpowers/specs/2026-12-01-e2e-main-only-design.md`.

Chủ kho chọn chấm sau khi làm (Hỏi-3, «Duyệt cả ba»): hai task dưới đã có trên PR phanlemanh/onehub-inventory#156 trước
Cổng Phạm vi, nên vòng này không viết lại mã — chỉ chấm trên đúng hai commit ấy, từ bản chép ngoài kho (Hỏi-1).

| Task | Files                        | Commit     | Verify per-task                                                            | Phục vụ        | independent |
| ---- | ---------------------------- | ---------- | -------------------------------------------------------------------------- | -------------- | ----------- |
| T1   | `.github/workflows/ci.yml`   | `bf73cc3a` | `python3 _acceptance/e2e-main-only/rang/sim.py e1` và `e2`, `rang/same.py` | E1, E2, E3, E7 | true        |
| T2   | `tests/ci-yml-patch.test.ts` | `f2c108f2` | `npx vitest run tests/ci-yml-patch.test.ts --coverage.enabled=false`       | E6             | true        |

Phép đo hai chiều của mọi eval: `rang/two_way.py` (E8). Luật nhánh và bộ nền ở máy (E4, E5) không đổi tệp nào của kho.
