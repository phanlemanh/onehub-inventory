# Kế hoạch chấm — autonomy-defaults

Năm phép đo và bộ bài hai chiều đã viết và đã thử trước Cổng 1 (`rang/`, 23/23 bài đạt); không còn việc mã nào. Sau khi
chủ kho duyệt Cổng 1 và Hỏi-1:

| Bước | Việc | Tệp | Kiểm |
| --- | --- | --- | --- |
| 1 | Commit hồ sơ và tài liệu thiết kế; đẩy lên PR #157 | `_acceptance/autonomy-defaults/**`, `docs/superpowers/specs/2026-12-01-autonomy-defaults-design.md` | E4 xanh trên HEAD mới |
| 2 | `git clone` nhánh ra `~/dev/onehub-inventory-cham-157`, `make setup` | ngoài kho | `make check` chạy được |
| 3 | Đường nền ở bản chép | `duong-nen.md` | nền xanh |
| 4 | Lượt chấm S4 (E1–E6 + `make check`, `npm run build`, `make e2e`) ở bản chép | `evidence-report.md`, `run-log.jsonl` | verdict |
| 5 | Đưa commit bằng chứng về nhánh, đẩy lên PR, trình Cổng 2 | hồ sơ | `gate` chờ chữ ký |

Thứ tự tuần tự; không bước nào độc lập để chạy song song.
