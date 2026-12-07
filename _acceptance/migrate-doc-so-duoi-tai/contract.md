---
schema_version: 1
feature: Một migration không còn bị áp lại trong lượt chấm — hai lượt kiểm cách ly trên một dãy không còn xoá cơ sở nháp của nhau (nhãn riêng mỗi lượt, fresh_db từ chối cơ sở đang có phiên khác), và migrate.sh không quyết «chưa áp» từ một lần đọc sổ thiếu
slug: migrate-doc-so-duoi-tai
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [tooling, tests]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-07
design_doc: docs/superpowers/specs/2026-12-07-migrate-doc-so-duoi-tai-design.md
---

# Acceptance Contract: migrate-doc-so-duoi-tai

## Context

Ca `ap-hai-lan` của bộ kiểm cách ly đỏ ở lượt chấm 5 của hàng 19b: lần áp thứ hai áp lại tệp thứ 18 và Postgres báo
trùng khoá ở `schema_migrations`. PR #216 sửa phép đọc sổ bằng ống ở `migrate.sh`; tự kiểm cho thấy ống chỉ trượt khi sổ
dài hơn 64KB (0/3000 lần ở sổ 25 dòng, tải 23), còn hai lượt dùng chung cơ sở nháp `cach_ly_lanh` thì dựng lại đúng lỗi
3/3 lần, kể cả khi đã có bản sửa ống (design doc, bảng «Tự kiểm chẩn đoán»). Giám sát duyệt đổi hướng ở yêu cầu C-1
(2026-12-07T05:07Z): sửa gốc ở `db/scripts/cach-ly.sh` và bỏ phần sửa ống khỏi PR. Lượt 6 của 19b (cơ sở
`bang_quyen_lsmtp_vai_<pid>`, tên mang pid) áp lại `001` vì lần đọc sổ không thấy nó dù bảng đã có — một lần đọc sổ thiếu,
không phải chung tên. Giám sát quyết (~05:30Z) đưa chỗ ấy vào chính hàng này làm tiêu chí thứ hai (AC-7), không tách hàng.

Gốc so: `git merge-base HEAD origin/main` tính lúc chấm (lúc mở vòng là `3a487be4`); chiều đỏ chép trọn `db/` của commit
ấy. Postgres của dãy C (`DB_LANE=c`, `DB_PORT=5581`).

Source input: phiên giám sát «Điều phối Mac Studio» giao hàng `migrate-doc-so-duoi-tai` cho dãy C; quyết định C-1.

## Criteria

- AC-1: Given Postgres của một dãy và một lượt `cach-ly.sh` không gắn nhãn đang chạy (cơ sở nháp của nó đã có), When một
  lượt thứ hai không gắn nhãn bắt đầu trên cùng dãy, Then cả hai lượt thoát 0 với dòng cuối `cach-ly: … ca đạt …` và mỗi
  lượt in `ok ap-hai-lan` đúng một lần; cùng phép thử trên `db/` của gốc so thì lượt thứ nhất đỏ với dấu cơ sở bị cắt
  (`terminating connection`, `does not exist` hoặc `duplicate key`), trong khi bản gốc ấy chạy một mình thì thoát 0.
- AC-2: Given ba cách đặt nhãn — `CACH_LY_NHAN` trống, `CACH_LY_NHAN=<nhãn hợp lệ>`, `CACH_LY_NHAN` dài làm tên cơ sở
  nháp quá 63 ký tự —, When chạy `cach-ly.sh`, Then lượt nhãn trống tạo `cach_ly_p<pid của lượt>_lanh`, lượt có nhãn tạo
  đúng `cach_ly_<nhãn>_lanh` như trước, và lượt nhãn dài thoát 2 với lời từ chối nêu tên quá dài, không tạo cơ sở nào;
  với `cach-ly.sh` của gốc so thì lượt nhãn trống tạo `cach_ly_lanh`.
- AC-3: Given một lượt `cach-ly.sh` không gắn nhãn đang chạy và `pg_stat_activity` có phiên trên cơ sở nháp mang nhãn
  của nó, When pid của lượt nhận SIGTERM và lượt thoát, Then không còn cơ sở nào tên bắt đầu `cach_ly_p<pid của lượt>_`
  và không còn phiên nào trên đó, ba lần liền; một bản sao `cach-ly.sh` bỏ dòng `trap cleanup EXIT` thì để sót cơ sở ấy
  và bị bắt.
- AC-4: Given một cơ sở nháp `cach_ly_<nhãn>_lanh` đang có một phiên khác nối, When chạy `cach-ly.sh` với
  `CACH_LY_NHAN=<nhãn>`, Then lượt thoát 2 trong vòng 20 giây với lời từ chối nêu tên cơ sở và số phiên đang nối, phiên kia
  vẫn chạy được câu lệnh, và cơ sở vẫn còn sau khi lượt thoát; với `cach-ly.sh` của gốc so thì phiên kia bị cắt.
- AC-5: Given nhánh của PR #216, When so với gốc so, Then nhánh không đổi `db/scripts/khoi-phuc-thu.sh`, không có
  `tests/migrate-so-da-ap.test.ts`, `migrate.sh` không còn đọc sổ bằng here-string của bản cũ (`<<<"$done_list"`), và mọi
  dòng `cach-ly.sh` đổi nằm ngoài phần đầu tệp (trước `set -uo pipefail`) và ngoài các khối `CA_SQL`, `CA_LENH`,
  `pha_thu_tep`; một nhánh thử sửa một dòng trong `CA_SQL` thì bị bắt.
- AC-6: Given cây của nhánh, When chạy `make check` và bài kiểm DB sẵn có của bộ chạy cách ly
  (`tests/db/cach-ly.db.test.ts`) trên Postgres dãy C, Then cả hai thoát 0.
- AC-7: Given một cơ sở nháp đã áp mọi migration và biến `PSQL` trỏ tới một lệnh bọc chuyển tiếp mọi câu tới Postgres
  dãy C nhưng trả câu trả lời của câu đọc sổ `schema_migrations` theo bốn kiểu viết trước — nguyên vẹn; rỗng mọi lần;
  chỉ ba dòng đầu mọi lần; rỗng lần đầu rồi nguyên vẹn —, When chạy `migrate.sh` trên cơ sở ấy, Then kiểu nguyên vẹn và
  kiểu thiếu một lần in `xong — 0 migration mới`, còn hai kiểu thiếu mọi lần thoát khác 0 với lời
  `không đọc trọn sổ migration` sau ba lần đọc và không áp tệp nào (số dòng sổ không đổi, không có dòng `đã áp`); cùng
  bốn kiểu với `migrate.sh` của gốc so thì ba kiểu thiếu áp lại tệp đầu tiên của sổ thật không có trong câu trả lời
  (`lỗi khi áp <tệp ấy>` — `001_…` với kiểu rỗng, tệp thứ tư với kiểu ba dòng đầu).

## Coverage

Bỏ quét bằng skill (sổ: «bỏ coverage-scan»); không gian kê thẳng, bốn trục:

| Trục | Giá trị | AC |
|---|---|---|
| Nhãn của lượt | trống · đặt hợp lệ · đặt làm tên quá 63 ký tự · ký tự lạ (đã có kiểm ở `tests/db/cach-ly.db.test.ts`) | AC-2 · AC-2, AC-6 · AC-2 · AC-6 |
| Lượt khác trên cùng dãy | không có · lượt không nhãn chạy cùng lúc · phiên khác nối vào đúng cơ sở nháp cùng tên | AC-6 · AC-1 · AC-4 |
| Lượt kết thúc | xanh trọn · bị từ chối ở `fresh_db` · bị SIGTERM giữa chừng | AC-1 · AC-4 · AC-3 |
| Phạm vi PR | ba tệp sửa ống bị bỏ · vùng của #204/#207/#208 không chạm | AC-5 |
| Câu trả lời khi đọc sổ migration | nguyên vẹn · rỗng mọi lần · thiếu đuôi mọi lần · thiếu một lần rồi nguyên vẹn | AC-7 |

[GIẢ ĐỊNH] Bash chạy `trap … EXIT` khi bị SIGTERM/SIGINT (không phải SIGKILL); AC-3 đo SIGTERM — SIGKILL không dọn được
bằng cách nào trong vỏ, lượt sau gặp cơ sở sót thì xoá (không có phiên nối).

## Out of scope

- `db/scripts/cach-ly.sh` phần đầu tệp, `CA_SQL`, `CA_LENH`, `pha_thu_tep`: PR #204, #207, #208 đang sửa; vòng này không chạm.
- Phần here-string của PR #216 ở `migrate.sh`, `khoi-phuc-thu.sh`, `cach-ly.sh` và bài `tests/migrate-so-da-ap.test.ts`:
  bỏ — ống chỉ trượt khi sổ dài hơn 64KB, không phải gốc của lần đỏ (quyết định C-1 của giám sát).
- Tìm nguyên nhân vì sao lần đọc sổ ở lượt 5 và lượt 6 của 19b về thiếu (luồng ra của `docker exec`, tải máy): vòng này
  chỉ chặn hậu quả (AC-7), không dựng lại gốc — 300 lần đọc thử không thiếu lần nào.
- Các chỗ khác trong `db/scripts/**` quyết từ luồng ra của psql (`cach-ly-dich.sh`, `sao-luu.sh`, `khoi-phuc-thu.sh`, phần
  đọc ca của `cach-ly.sh`): rà ở design doc mục «Rà soát», đã đóng-khi-lỗi hoặc không thuộc họ áp migration; không sửa.
- Gắn nhãn ở `db/scripts/ci-db.sh` hay lệnh E8 của 19b: không cần — nhãn mặc định theo lượt đã tách các lượt. Hệ quả:
  `ci-db.sh` chạy không nhãn (khác tiền đề «CACH_LY_NHAN đã đặt (CI, ci-db.sh)» của C-1), nên ở CI tên cơ sở nháp đổi từ
  `cach_ly_lanh` sang `cach_ly_p<pid>_lanh`; Postgres của CI là thùng mới mỗi lần, không ai đọc tên cũ.

## Notes

- Đường nền chạy trên `3a487be4` lúc mở vòng (`duong-nen.md`).
- Lời giám sát (C-1, nguyên văn điều 7): «Hàng vẫn qua Cổng Phạm vi của chủ kho; quyết định này đứng đầu thẻ cổng ấy.»
- Gộp chỉ khi giám sát nói «gộp»: không chen giữa chữ ký và lượt gộp của #204, #207, #208 (cùng tệp).
- Known limits — chọn ở Cổng Bằng chứng 2026-12-08:
  - Ngoài-1: Một lượt kiểm không nhãn bị tắt cưỡng bức giữa chừng để lại cơ sở dữ liệu nháp trên máy chủ kiểm thử, và không lượt sau nào dọn.
  - Ngoài-2: Chạy tay bài kiểm so-thieu mà không đặt cổng thì hai ca trong tệp có thể nói chuyện với hai máy chủ dữ liệu khác nhau; CI và bộ chạy chuẩn luôn đặt cổng.
  - Ngoài-3: Lượt kiểm dừng đột ngột hoặc dọn không thành công để lại cơ sở dữ liệu nháp mà không báo lỗi.
