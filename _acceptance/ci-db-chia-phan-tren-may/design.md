---
slug: ci-db-chia-phan-tren-may
date: 2026-12-13
risk_tier: T3
---

# Thiết kế: chạy bộ bài Postgres theo cách CI chia, trên máy của kho (hàng 1z)

## Vì sao

`make ci-db` (hàng 1s, `db/scripts/ci-db.sh`) chạy sáu bước nối đuôi: `chuan-bi`, `cach-ly`, `bai-db`, `co-phien`,
`khong-phien`, `dem`. Số đo 11/12 trên máy chấm phụ (12 nhân): 71 phút mỗi lượt, bước `co-phien` 2879 và 2961 giây,
bước `bai-db` 1020 và 991 giây, tải máy quanh 3 trên 12 nhân (`docs/plan/lo-trinh.json`, hàng 1z, `vi_sao`). CI đã chia
bước `co-phien` thành tám phần từ hàng 1w (`.github/workflows/ci.yml`, việc `e2e-db-phan`); trên máy chưa có lệnh nào
chạy theo cách ấy. Chủ kho mở hàng ở Cổng Đáng 13/12 («Cổng Đáng 1z: build · timebox: 21/12»).

## Cách làm

Một lệnh mới `make ci-db-chia-phan` gọi `db/scripts/ci-db-chia-phan.sh`. Lệnh này **không chạy bài nào bằng tay**: mỗi
phần là một lần gọi `db/scripts/ci-db.sh` với đúng biến của phần ấy, như ma trận CI gọi `make ci-db`
(`BUOC`, `CO_PHIEN_KHO`, `CO_PHIEN_NUA`, `CI_DB_OUT`). Phép chọn bài của mỗi phần vẫn là `ci-db.sh --lua-chon`;
`make ci-db` và `ci-db.sh` giữ nguyên từng byte.

```
                    ┌─ Postgres 1 (DB_PORT, như make ci-db) ───────────────────────────┐
  chuan-bi (1 lần) ─┤  bể ≤ 3 phần cùng lúc: co-phien-360-1 … co-phien-1440-2, khong-phien │─┐
                    └───────────────────────────────────────────────────────────────────┘ │
                    ┌─ Postgres 2 (container lệnh tự dựng, tự gỡ) ────┐                    ├─ dem (một lần, cả thư mục)
                    │  chuan-bi → cach-ly → bai-db  (như phần CI      │────────────────────┘
                    │  cach-ly-bai-db)                                 │
                    └──────────────────────────────────────────────────┘
```

- **Phần chạy:** mười phần đúng tên ma trận `e2e-db-phan` của CI; bước của mỗi phần là `BUOC` của phần ấy trong `ci.yml`
  bỏ `chuan-bi` với chín phần trình duyệt, giữ nguyên với `cach-ly-bai-db`. Mười phần: `cach-ly-bai-db`, `khong-phien`,
  `co-phien-<khổ>-<nửa>` cho khổ 360, 414, 1024, 1440 và nửa 1, 2. Danh sách được đọc từ `ci.yml` trong bài thử, không chép
  tay hai nơi mà không ai so.
- **Bể:** chín phần trình duyệt (tám `co-phien` và `khong-phien`) xếp hàng qua một bể, nhiều nhất `CHIA_PHAN_CUNG_LUC`
  phần một lúc (mặc định 3, nhận 1–3). Phần xong thì phần kế vào. Mỗi phần vẫn một thợ Playwright, như quyết định
  `ci-co-postgres#d-20261118T160000Z-24` («bước co-phien giữ 1 worker»).
- **Postgres thứ hai:** `bai-db` tạo và xoá các cơ sở dữ liệu `dang_nhap_*` của riêng nó và `cach-ly-hai-luot` đếm kết nối
  theo tiền tố trên cả cụm (`tests/db/cach-ly-hai-luot.db.test.ts:57`), nên nó không chạy chung cụm với các phần trình
  duyệt. Lệnh tự dựng một container `postgres:16` tên `onehub-inventory-db-<DB_LANE>-bai` trên cổng ngẫu nhiên của
  127.0.0.1, chạy `chuan-bi cach-ly bai-db` trên đó (đúng bước của phần CI `cach-ly-bai-db`), và gỡ container khi lệnh
  thoát — xanh, đỏ, hay bị dừng. Container cùng tên còn sót từ lượt trước bị gỡ trước khi dựng.
- **Một lần `chuan-bi` cho mỗi Postgres:** Postgres 1 chạy `chuan-bi` một lần trước khi bể mở; không phần nào chạy lại nó
  (`chuan-bi` xoá và tạo `ci_db_vai`, hai phần chạy nó cùng lúc sẽ đè nhau). Postgres 2 chạy `chuan-bi` của chính nó, vì
  thiếu vai nối `quy_hang_login` thì `cach-ly` đỏ.
- **Mỗi phần một bộ riêng:** cổng máy dev, cơ sở dữ liệu, thư mục build và hộp thư đã tách theo mã lượt trong
  `playwright.db.config.ts` (`E2E_DB_RUN` mặc định là pid). Lệnh bỏ `E2E_DB_RUN`, `E2E_DB_PORT`, `E2E_PORT`,
  `PLAYWRIGHT_JSON_OUTPUT_NAME` khỏi môi trường của từng phần, để một biến kế thừa không làm hai phần dùng chung.
  `vai-noi.spec.ts` lọc `pg_stat_activity` theo tên cơ sở dữ liệu của lượt (`datname = $1`), nên ba phần chung một cụm
  không thấy kết nối của nhau — khác lượt thử hai thợ ngày 18/11, nơi hai thợ dùng chung một cơ sở dữ liệu.
- **Báo cáo và nhật ký:** mọi báo cáo JSON vào một thư mục (`CI_DB_OUT`, mặc định thư mục tạm, in ra), cùng tên như CI
  (`co-phien-<khổ>-<nửa>.json`, `khong-phien.json`, `bai-db.json`). Đầu ra của mỗi phần vào `<thư mục>/nhat-ky/<phần>.log`;
  màn chỉ in một dòng mỗi phần: `ci-db-chia-phan: <phần> đạt|HỎNG (mã <n>, <s> giây)`. Phần đỏ in 40 dòng cuối nhật ký.
- **Dòng đầu:** lệnh in (và ghi `<thư mục>/nhat-ky/dau.txt`) commit HEAD, cờ cây sạch hay bẩn theo
  `git status --porcelain`, `CHIA_PHAN_CUNG_LUC` đang dùng và thư mục báo cáo — để lượt đo tự mang nguồn gốc của nó, không
  dựa vào tệp người viết tay (gap-probe P0).
- **Postgres 2 hỏng:** `docker` thoát khác 0 lúc dựng, hay container không sẵn sàng trong `CHIA_PHAN_PG2_CHO` giây (mặc định
  60) → phần `cach-ly-bai-db` HỎNG kèm lý do; bể và `dem` vẫn chạy; lệnh thoát 1, không treo.
- **Đếm và dòng kết:** `dem` chạy cuối, một lần, trên cả thư mục — kể cả khi có phần đỏ, như `make ci-db`. Dòng cuối
  đếm bước như `make ci-db`, mười hai bước (`chuan-bi`, mười phần, `dem`): `ci-db-chia-phan: <k>/12 bước đạt (<s> giây)`
  thoát 0, hoặc `… — HỎNG: <bước…>` thoát 1. `chuan-bi` của Postgres 1 đỏ thì dừng ngay, không phần nào chạy.
- **Dừng giữa chừng:** TERM hay INT tới lệnh → dừng cây tiến trình của mọi phần đang chạy (bài học 09/12: `ci-db.sh` và
  thợ vitest không thoát khi chỉ cha nhận TERM), gỡ container Postgres 2, thoát 128 + số tín hiệu.
- **bash 3.2:** máy chấm phụ chạy `/bin/bash` 3.2 khi lệnh tới qua ssh (đo 13/12: `ssh mini 'bash --version'` →
  3.2.57). Bể viết không dùng `wait -n`, mảng kết hợp hay `mapfile`: vòng `kill -0` trên danh sách pid, nhịp 1 giây.

## Lượt đo (S3, trên máy chấm phụ theo luật 34 của đợt)

Trên cùng một commit C, cây sạch: chạy `make ci-db` nối đuôi rồi `make ci-db-chia-phan`, mỗi lượt trên Postgres mới của làn. Hai thư
mục báo cáo và hai nhật ký chép về hồ sơ (`_acceptance/ci-db-chia-phan-tren-may/do/`). `rang/so-tung-bai.mjs` so từng bài
(tệp · dự án · đường tiêu đề): cùng tập bài, cùng kết quả. Bài đỏ ở lượt chia phần mà xanh ở lượt nối đuôi được chạy riêng
bằng `make bai-do RUN=<thư mục lượt chia phần>` trước khi kết luận; kết quả chạy riêng ghi cạnh bài ấy. Ba phần một lúc
đỏ hơn lượt nối đuôi mà chạy riêng xanh (đỏ do chạy chung) → hạ mặc định xuống 2, đo lại lượt chia phần, ghi lý do vào
sổ. So ở mức mặc định cuối: không bài nào được chỉ đỏ ở lượt chia phần, và lượt chia phần phải ít phút hơn lượt nối đuôi. Mức 2
vẫn còn bài chỉ đỏ ở lượt chia phần thì lượt chấm đỏ — chủ kho quyết ở Cổng Bằng chứng. Lượt đo tốn khoảng 71 + 40–45 phút
máy; theo khuyến nghị của Hỏi-1 nó chạy một lần ở S3, lượt chấm S4 đọc kết quả đã lưu và kiểm commit, cờ cây, mức đọc từ
dòng đầu do chính lệnh in.

## Quét không gian tiêu chí

- Chân sản phẩm: `docs/plan/lo-trinh.json` hàng 1z, `db/scripts/ci-db.sh`, `.github/workflows/ci.yml`
  (`e2e-db-phan`), `playwright.db.config.ts` · chân ngành: Playwright test sharding (`--shard`, gộp báo cáo bằng
  `merge-reports`) và ma trận job của GitHub Actions — kho cố ý không dùng `--shard` (chú thích của `ci-db.sh`: nó chia
  cả bài dựng phiên, một nửa chạy thiếu chúng).

| Trục | Giá trị | Thước CE |
|---|---|---|
| Phần | `chuan-bi` Postgres 1 · tám `co-phien-<khổ>-<nửa>` · `khong-phien` · chuỗi Postgres 2 (`chuan-bi cach-ly bai-db`) · `dem` | sáu bước của `ci-db.sh` + ma trận `e2e-db-phan` [SUY-TỪ-REPO: db/scripts/ci-db.sh, .github/workflows/ci.yml] |
| Kết cục | đạt · đỏ · không khởi được (thiếu docker, psql, giá trị sai) · bị dừng | dòng kết và mã thoát của `ci-db.sh`; bài học 09/12 [SUY-TỪ-REPO: db/scripts/ci-db.sh; LUAT.md luật 34] |
| Tài nguyên chung | cụm Postgres · cổng máy dev · thư mục build · hộp thư · biến môi trường kế thừa · thư mục báo cáo | chú thích «One run, its own everything» [SUY-TỪ-REPO: playwright.db.config.ts] |
| Tương đương | tập bài · kết quả từng bài · số phút · bài lệch chạy riêng | `bat_khi` của hàng 1z [SUY-TỪ-REPO: docs/plan/lo-trinh.json] |

Core: mỗi phần × kết cục đạt/đỏ (AC-1, AC-5) · bể ≤ N (AC-2) · Postgres 2 dựng-gỡ (AC-3) · tài nguyên riêng mỗi phần
(AC-4) · bị dừng (AC-6) · tập bài và kết quả (AC-7) · phút và mức song song (AC-8) · không đổi, không nới (AC-9).
Later: chạy hai máy cùng lúc (Studio + máy chấm phụ); nhiều thợ trong một phần. Never: dùng `--shard` của Playwright —
chia cả bài dựng phiên (đã đo ở hàng 1w).

## Ngoài hàng này

- Trỏ lượt chấm, làn ghim lại hay `_acceptance/config.yaml` sang lệnh mới (ghi chú của hàng 1z).
- Đổi CI, `make ci-db`, số thợ trong một phần, `fileParallelism` của `bai-db`.
- Chạy song song trên hai máy.
