# Kế hoạch chấm — autonomy-proof-gate

Bảy phép đo đã viết và đã thử hai chiều trước Cổng 1 (`rang/`); không còn việc mã nào. Sau khi chủ kho duyệt Cổng 1 và
Hỏi-1:

| Bước | Việc | Tệp | Kiểm |
| --- | --- | --- | --- |
| 1 | Commit hồ sơ, tài liệu thiết kế, mục nhật ký wiki; đẩy lên PR #154 | `_acceptance/autonomy-proof-gate/**`, `docs/superpowers/specs/2026-12-01-autonomy-proof-gate-design.md`, `wiki/log/` | E6 xanh trên HEAD mới |
| 2 | `git clone` nhánh ra `~/dev/onehub-inventory-cham-154`, `make setup` | ngoài kho | `make check` chạy được |
| 3 | Đường nền ở bản chép | `duong-nen.md` | nền xanh |
| 4 | Lượt chấm S4 (E1–E7 + `make check`, `npm run build`, `make e2e`) ở bản chép | `evidence-report.md`, `run-log.jsonl` | verdict |
| 5 | Đưa commit bằng chứng về nhánh, đẩy lên PR, trình Cổng 2 | hồ sơ | `gate` chờ chữ ký |

Thứ tự tuần tự; không bước nào độc lập để chạy song song.
