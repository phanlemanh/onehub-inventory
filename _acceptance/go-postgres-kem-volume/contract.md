---
schema_version: 1
feature: Gỡ container Postgres dùng một lần thì gỡ luôn ổ dữ liệu ẩn danh của nó, để đĩa máy không đầy dần
slug: go-postgres-kem-volume
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [cli, ci]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-24
design_doc: _acceptance/go-postgres-kem-volume/design.md
---

# Acceptance Contract: go-postgres-kem-volume

## Context

Mỗi lần thử cơ sở dữ liệu, kho dựng một Postgres dùng một lần trong Docker rồi gỡ nó bằng `docker rm -f`. Lệnh ấy bỏ lại ổ dữ liệu
(volume) không tên của container. Ngày 24/12/2026 Mac Studio có 247 ổ như vậy, 26 GB, gần hết sinh trong hai ngày 22 và 23/12.
Thử trên hai container cho thấy `docker rm -f` để lại ổ, `docker rm -f -v` gỡ luôn ổ.

Hồ sơ thêm `-v` ở mọi chỗ kho gỡ Postgres dùng một lần. Hạng T3 chỉ vì tệp nằm trong `mk/`, `db/` và `tools/`; không migration, không mã
sản phẩm nào đổi.

**Hai điều chủ kho cần biết trước khi duyệt.**

1. **Sau `make db-down`, dữ liệu của Postgres dùng một lần mất hẳn.** Hôm nay ổ còn nằm lại, trên lý thuyết vẫn mò lại được. Các
   Postgres này không bao giờ giữ dữ liệu thật (`mk/db.mk`, dòng 1).
2. **Hồ sơ không xoá 247 ổ đang có.** Việc ấy làm ở phiên dọn ổ cứng, chờ lời chủ kho.

PR mở và gộp sau các hàng của mốc 25/12, và sau DT-11 (#403) vì hàng ấy cũng sửa `mk/db.mk`.

Source input: prompt

## Criteria

- **AC-1** — mọi chỗ kho gỡ Postgres dùng một lần đều gỡ luôn ổ ẩn danh của container ấy
  - Given: sáu chỗ gỡ: `mk/db.mk` (`db-down`), `db/scripts/ci-db-chia-phan.sh` (hai chỗ), `db/scripts/ci-thu.sh`,
    `tests/db/rieng-cum.ts`, `tools/deploy/thu-ban-dung.sh`; và với mỗi chỗ một container `postgres:16` thật có một ổ ẩn danh.
  - When: chạy đúng lệnh gỡ đọc từ mã của chỗ ấy lên container của nó.
  - Then: cả sáu container và cả sáu ổ đều không còn. Lệnh đọc từ main 6173efabe để lại đủ sáu ổ.
- **AC-2** — `make db-up` rồi `make db-down` không để lại ổ nào của chính nó
  - Given: một `DB_LANE` và `DB_PORT` riêng, chưa ai dùng.
  - When: chạy `make db-up`, ghi tên ổ mà container ấy đang gắn, rồi chạy `make db-down`.
  - Then: container và ổ ấy không còn. Cùng hai lệnh với một bản `mk/db.mk` chỉ bị bỏ `-v` để lại ổ ấy.
- **AC-3** — ổ có tên không bị xoá
  - Given: container của một dãy riêng gắn hai ổ: ổ ẩn danh của Postgres và một ổ có tên chứa một tệp.
  - When: chạy `make db-down`.
  - Then: ổ ẩn danh không còn; ổ có tên còn nguyên và tệp trong nó đọc được như cũ.
- **AC-4** — thêm một chỗ gỡ quên `-v` thì `make check` đỏ
  - Given: mọi tệp mã git đang theo dõi, trừ `_acceptance/` và tài liệu.
  - When: một tệp có lệnh gỡ container bằng `docker rm` mà thiếu `-v`, viết kiểu shell hoặc kiểu danh sách đối số của Node.
  - Then: bài kiểm đỏ và nêu đúng tệp, dòng. Trên cây đã sửa bài xanh và tìm thấy đủ sáu chỗ của AC-1.
    Chỗ gỡ mới viết đúng `-v` không làm bài đỏ. Không tệp nào được miễn quét, kể cả chính bài kiểm.
- **AC-5** — bài kiểm sẵn có đi theo lệnh mới mà không yếu đi, và diff không làm gì thêm
  - Given: `tests/ci-db-chia-phan.test.ts` đòi đúng nguyên văn lệnh gỡ ở bốn chỗ.
  - When: chạy nó trên mã mới, rồi trên một bản sao mà script dùng lại lệnh cũ; và soi mọi commit của nhánh.
  - Then: mã mới xanh, lệnh cũ đỏ. Số ca và số `expect` không giảm. Ở năm tệp mã, dòng đổi chỉ khác nhau đúng phần `-v`; không tệp nào
    thêm `docker volume rm` hay `docker volume prune`.

## Coverage

Bỏ quét hình thái: dòng sổ `bỏ coverage-scan`. Không gian là danh sách chỗ gỡ, tìm bằng cách quét mọi tệp git theo dõi.

| Chỗ gỡ | Container | Trong hồ sơ | AC |
|---|---|---|---|
| `mk/db.mk` `db-down` | Postgres của một dãy | có | AC-1, AC-2, AC-3, AC-4 |
| `db/scripts/ci-db-chia-phan.sh`, hai chỗ | Postgres thứ hai | có | AC-1, AC-4, AC-5 |
| `db/scripts/ci-thu.sh` | Postgres của lượt dựng lại máy CI | có | AC-1, AC-4 |
| `tests/db/rieng-cum.ts` | cụm riêng của một bài | có | AC-1, AC-4 |
| `tools/deploy/thu-ban-dung.sh` | Postgres nó tự dựng | có | AC-1, AC-4 |
| `_acceptance/cach-ly-don-nhan-dai/rang/chay.sh` | Postgres của phép đo cũ | không | — |
| `_acceptance/migration-vai-chu-khong-sieu-cap/rang/kiem.mjs` | Postgres của phép đo cũ | không | — |
| ba tệp `_acceptance/*/rang/linux.sh` | trình duyệt, không phải Postgres | không | — |

## Out of scope

- Xoá các ổ đang có trên máy: phiên dọn ổ cứng, chờ lời chủ kho.
- Hai phép đo cũ ở bảng trên: sửa thì phải ghim lại hai hồ sơ đã ký. Giám sát đồng ý để nguyên (24/12).
- Dọn định kỳ, báo khi đĩa sắp đầy, và các container không phải Postgres.
- Tự khởi động, dừng hay đổi cách dựng Postgres: lệnh `docker run` giữ nguyên.

## Notes

### Known limits

- Chạy lại hai phép đo cũ nêu trên vẫn để lại ổ ẩn danh, một ổ cho mỗi container chúng dựng.
- Container bị gỡ bằng tay với `docker rm -f` không có `-v` vẫn để lại ổ; bài kiểm chỉ đọc mã trong kho.
- `thu-ban-dung.sh` và `ci-thu.sh` không được chạy trọn trong lượt chấm vì mỗi lượt dựng cả bản sản phẩm; AC-1 chạy đúng lệnh gỡ của
  chúng trên container thật.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-24:
  - Ngoài-1: Sau này nếu bộ đọc lệnh gỡ được sửa, vài phép đo có thể vẫn báo đạt bằng kết quả cũ mà không chạy lại.
  - Ngoài-2: Nếu một trong hai lệnh gỡ ở cùng một kịch bản kiểm tự động bị mất, chưa có ca thử nào bảo đảm việc đó sẽ được báo.
  - Ngoài-3: Một lệnh gỡ mới viết theo kiểu khác thường mà quên gỡ ổ dữ liệu có thể không bị bài kiểm phát hiện; hiện chưa có chỗ nào viết như vậy.
