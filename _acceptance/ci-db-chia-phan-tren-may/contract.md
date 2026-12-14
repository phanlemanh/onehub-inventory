---
schema_version: 1
feature: Trên máy của kho, một lệnh chạy trọn bộ kiểm trên cơ sở dữ liệu theo cách CI chia — co-phien tám phần, ba phần một lúc, bai-db song song — và cho cùng kết quả từng bài với lượt nối đuôi, để một dãy thôi chờ 71 phút mỗi lượt
slug: ci-db-chia-phan-tren-may
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [cli]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-13
design_doc: _acceptance/ci-db-chia-phan-tren-may/design.md
---

# Acceptance Contract: ci-db-chia-phan-tren-may

## Context

Hàng 1z của lộ trình. Cổng Đáng: build, Manh Phan, 13/12, timebox 21/12. Số đo nền (hàng 1z, `vi_sao`): `make ci-db` trọn
71 phút trên máy chấm phụ 12 nhân, bước `co-phien` 2879–2961 giây, bước `bai-db` 991–1020 giây. Hạng: máy suy T3
(`db/**` thuộc `t3_paths`), lộ trình ghi T2 — T3 thắng, vòng có thêm cổng duyệt kế hoạch.

Thay đổi: `mk/db.mk` (thêm đích `ci-db-chia-phan`), `db/scripts/ci-db-chia-phan.sh` (mới), bài thử
`tests/ci-db-chia-phan.test.ts` (mới — lộ trình để Cổng Phạm vi chốt chỗ đặt bài; máy đã ký thay theo khuyến nghị, chủ kho lật được ở thẻ), `_acceptance/ci-db-chia-phan-tren-may/**`.
`db/scripts/ci-db.sh` và đích `ci-db` không đổi. Luật sản phẩm: không chạm luật nào — lệnh mới không mở kết nối nào của
sản phẩm, không đổi cách ly (SP-1); nó gọi lại đúng bộ kiểm cách ly hiện có.

## Criteria

- AC-1: Given `db/scripts/ci-db-chia-phan.sh` và `.github/workflows/ci.yml` ở HEAD, When in kế hoạch của lệnh
  (`ci-db-chia-phan.sh --in`), Then nó liệt đúng mười phần cùng tên và cùng bước với ma trận `e2e-db-phan` của CI —
  `cach-ly-bai-db` (`chuan-bi cach-ly bai-db`), `khong-phien`, và `co-phien-<khổ>-<nửa>` cho khổ 360, 414, 1024, 1440 và
  nửa 1/2, 2/2 — và mỗi phần `co-phien` gọi `db/scripts/ci-db.sh` với `CO_PHIEN_KHO`, `CO_PHIEN_NUA` của nó, không tự liệt
  tệp bài. Luật quy đổi bước: bước của một phần trên máy là `BUOC` của phần ấy trong `ci.yml` bỏ `chuan-bi` với chín phần
  trình duyệt (Postgres 1 chạy `chuan-bi` một lần cho cả bể), giữ nguyên với `cach-ly-bai-db`. Bản sao `ci.yml` bỏ phần
  `co-phien-1024-2` đỏ với `1Z-1 HONG: parts differ from ci.yml`; bản sao chỉ đổi `BUOC` của một phần (giữ tên) đỏ với
  `1Z-1 HONG: steps differ`.
- AC-2: Given một `ci-db.sh` giả ghi lúc bắt đầu và lúc xong của từng phần, When chạy lệnh bằng `/bin/bash` của máy
  (3.2 trên macOS, như khi lệnh tới máy chấm phụ qua ssh) với mặc định, với
  `CHIA_PHAN_CUNG_LUC=3`, và với giá trị 0, 4, `x`, Then mặc định có lúc đúng 2 phần trình duyệt chạy cùng lúc và không lúc
  nào hơn 2 (mặc định hạ từ 3 theo AC-8), giá trị 3 thì có lúc đúng 3 và không lúc nào hơn 3, đủ chín phần trình duyệt đều chạy đúng một lần; giá trị ngoài 1–3 thoát 2
  với `ci-db-chia-phan: CHIA_PHAN_CUNG_LUC` trước khi chạy phần nào. Bể không giới hạn đỏ với `1Z-2 HONG: more than`.
- AC-3: Given `docker` giả ghi lệnh, When chạy lệnh (xanh, có phần đỏ, và khi còn sót container cùng tên), Then lệnh dựng
  đúng một container `postgres:16` tên `onehub-inventory-db-<DB_LANE>-bai` trên 127.0.0.1, chạy `chuan-bi cach-ly bai-db`
  trên cổng của nó trong lúc bể còn chạy (phần `cach-ly-bai-db` bắt đầu trước khi phần trình duyệt cuối xong), và gỡ
  container ấy khi thoát ở cả ba ca; container sót cùng tên bị gỡ trước khi dựng; không lệnh docker nào chạm container
  khác tên. Khi `docker` thoát khác 0 lúc dựng, hay container không sẵn sàng trong `CHIA_PHAN_PG2_CHO` giây (mặc định 60),
  lệnh in `ci-db-chia-phan: cach-ly-bai-db HỎNG` kèm lý do, bể và `dem` vẫn chạy, lệnh thoát 1 và không treo. Bỏ bước gỡ đỏ
  với `1Z-3 HONG: container left`.
- AC-4: Given môi trường có sẵn `E2E_DB_RUN`, `E2E_DB_PORT`, `E2E_PORT`, `PLAYWRIGHT_JSON_OUTPUT_NAME`, When chạy lệnh với
  `ci-db.sh` giả ghi môi trường của từng lần gọi, Then không phần nào nhận bốn biến ấy; `chuan-bi` của Postgres 1 chạy đúng
  một lần trước mọi phần và không phần nào của bể mang `chuan-bi` trong `BUOC`; mọi phần ghi báo cáo vào cùng một thư mục
  (`CI_DB_OUT`) và đầu ra của mỗi phần nằm ở `<thư mục>/nhat-ky/<phần>.log`. Dòng đầu của lệnh (cũng ghi vào
  `<thư mục>/nhat-ky/dau.txt`) in commit HEAD, cờ cây sạch hay bẩn theo `git status --porcelain`, `CHIA_PHAN_CUNG_LUC` đang
  dùng và thư mục báo cáo. Phần nhận `E2E_DB_RUN` đỏ với `1Z-4 HONG: inherited`; dòng đầu thiếu một trong bốn giá trị đỏ với
  `1Z-4 HONG: header`.
- AC-5: Given `ci-db.sh` giả đỏ theo yêu cầu ở từng phần, When chạy lệnh, Then mỗi phần in một dòng
  `ci-db-chia-phan: <phần> đạt|HỎNG (mã <n>, <s> giây)`, phần đỏ in thêm 40 dòng cuối nhật ký của nó, `dem` chạy một lần ở
  cuối trên cả thư mục kể cả khi có phần đỏ, dòng cuối đếm bước đạt như `make ci-db` — mười hai bước: `chuan-bi`, mười
  phần, `dem` — `ci-db-chia-phan: 12/12 bước đạt (<s> giây)` và thoát 0 khi mọi bước xanh,
  `ci-db-chia-phan: <k>/12 bước đạt (<s> giây) — HỎNG: <bước…>` và thoát 1 khi có bước đỏ; `chuan-bi` của Postgres 1 đỏ
  thì thoát 1, không phần nào chạy. Ma trận đỏ viết trước mã: mỗi bước một ca.
- AC-6: Given các phần giả ngủ dài và sinh tiến trình con, When gửi TERM (và lần khác INT) tới lệnh lúc ba phần đang chạy,
  Then trong 20 giây không còn tiến trình nào của các phần, container Postgres 2 đã gỡ, và lệnh thoát 143 (INT: 130). Chỉ
  dừng tiến trình cha của phần đỏ với `1Z-6 HONG: left running`.
- AC-7: Given lượt đo của hồ sơ — `make ci-db` nối đuôi và `make ci-db-chia-phan` trên cùng một commit C, báo cáo của hai
  lượt lưu ở `do/` — When chạy `rang/so-tung-bai.mjs`, Then: C khớp HEAD trên mọi tệp lượt đo đọc (bài thử, cấu hình
  Playwright, Vitest, `ci-db.sh`, `ci-db-chia-phan.sh`), với commit đọc từ dòng đầu do chính lệnh in (AC-4) và cờ cây sạch ở
  cả hai lượt; hai lượt có cùng tập bài theo (tệp, dự án, đường tiêu đề), không bài nào thiếu hay thừa; so ở lượt chia phần
  chạy đúng mức mặc định cuối của lệnh, cùng kết quả từng bài: bài đỏ chỉ ở lượt nối đuôi được chạy riêng và ghi kết quả cạnh
  nó, còn bài đỏ chỉ ở lượt chia phần mà chạy riêng xanh là đỏ; lệnh in `1Z-7 ok: <n> bài, 0 thiếu, 0 thừa, <k> lệch đã chạy
  riêng`. Bản sao báo cáo bỏ một bài đỏ với `1Z-7 HONG: missing:`; bản sao có một bài chỉ đỏ ở lượt chia phần đỏ với
  `1Z-7 HONG: chia-phan-only:`; dòng đầu báo cây bẩn đỏ với `1Z-7 HONG: dirty tree`.
- AC-8: Given lượt đo của AC-7, When đọc nhật ký hai lượt, Then hồ sơ ghi số phút của từng lượt (từ dòng đầu tới dòng kết)
  và từng phần, cùng mức `CHIA_PHAN_CUNG_LUC` đọc từ dòng đầu do lệnh in; lượt chia phần ở mức mặc định cuối mất ít phút
  hơn lượt nối đuôi trên cùng commit; mặc định trong `ci-db-chia-phan.sh` bằng đúng mức ấy; nếu lượt ba phần một lúc có bài
  đỏ mà lượt nối đuôi xanh và chạy riêng cũng xanh, thì mặc định đã hạ xuống 2, có lượt đo lại ở mức 2, và sổ quyết định có
  dòng nêu lý do. Mặc định lệch mức đã đo đỏ với `1Z-8 HONG: default`; lượt mức 3 có bài như vậy mà mặc định vẫn 3 đỏ với
  `1Z-8 HONG: not lowered`; số phút chia phần không nhỏ hơn đỏ với `1Z-8 HONG: slower`.
- AC-9: Given cây ở HEAD và ở nền (`origin/main` lúc mở nhánh), When so, Then không đổi và không nới gì: `.github/**`,
  `db/scripts/ci-db.sh`, đích `ci-db` trong `mk/db.mk`, `playwright.db.config.ts`, `playwright.config.ts`,
  `vitest.db.config.ts`, `tests/e2e-db/**`, `tests/db/**`, `tests/ci-db.test.ts` giữ nguyên từng byte; tệp mới không mang
  `test.skip`, `--grep-invert`, `--last-failed`, `--shard`, `retries` hay `workers`. Thêm một dòng `--grep-invert` vào bản
  sao của lệnh mới đỏ với `1Z-9 HONG: weaker:`.

## Đường đo

- Một lượt trọn nhanh hơn lượt nối đuôi (nền 71 phút) · số phút của hai lượt trên cùng commit, đọc từ dòng đầu và dòng kết
  của nhật ký (`rang/so-tung-bai.mjs --phut`), so lớn nhỏ · AC-8
- Cùng kết quả từng bài với lượt nối đuôi, không bài nào mất · so từng bài trên hai thư mục báo cáo · AC-7
- Ba phần một lúc, hạ xuống hai nếu đỏ hơn · mức đã đo so với mặc định của lệnh · AC-2, AC-8
- `make ci-db` và CI không đổi, không bài nào bị bỏ hay nới · so cây với nền · AC-9

## Coverage

Quét bằng `morphological-scan` (bảng đủ ở design doc, mục «Quét không gian tiêu chí»):

| Trục | Giá trị | AC |
|---|---|---|
| Phần | `chuan-bi` Postgres 1 · tám `co-phien-<khổ>-<nửa>` · `khong-phien` · chuỗi Postgres 2 · `dem` | AC-1, AC-3, AC-4, AC-5 |
| Kết cục | đạt · đỏ · không khởi được (giá trị sai, container sót, docker hỏng, Postgres 2 không sẵn sàng) · bị dừng | AC-2, AC-3, AC-5, AC-6 |
| Tài nguyên chung | cụm Postgres · cổng · thư mục build · hộp thư · biến kế thừa · thư mục báo cáo | AC-3, AC-4 |
| Tương đương | tập bài · kết quả từng bài · số phút · bài lệch chạy riêng · không nới | AC-7, AC-8, AC-9 |

Cổng máy dev, thư mục build và hộp thư riêng của mỗi phần đến từ `playwright.db.config.ts` (tách theo `E2E_DB_RUN`); AC-4
giữ điều kiện để tách ấy còn đúng (không biến kế thừa), AC-7 giữ kết quả.

## Out of scope

- Trỏ lượt chấm, làn ghim lại hay `_acceptance/config.yaml` sang lệnh mới — việc riêng sau hàng này (ghi chú của hàng 1z).
- Đổi CI, `make ci-db`, số thợ Playwright trong một phần, hay `fileParallelism` của `bai-db`.
- Chạy các phần trên hai máy cùng lúc (Mac Studio và máy chấm phụ).
- Dùng `--shard` của Playwright thay phép chọn `--lua-chon` của `ci-db.sh`.

## Notes

- Lượt đo của AC-7, AC-8 chạy một lần ở S3, trên máy chấm phụ theo luật 34 của đợt (khoảng 71 + 40–45 phút máy); lượt chấm
  S4 đọc kết quả đã lưu, không chạy lại hai lượt — viết theo khuyến nghị của Hỏi-1; chủ kho chọn để lượt chấm tự chạy lượt
  chia phần thì E7, E8 đổi theo trước khi viết mã.
- Giới hạn đã biết (13/12, giám sát quyết U-1312-22): lượt đo lại sau khi gộp nhánh chính (`do/noi-duoi`, `do/chia-phan`
  ở mức 2) chạy trên Mac Studio, không phải máy chấm phụ — lưới trước khi đẩy chặn mọi lệnh đẩy, kể cả sang máy chấm phụ,
  khi bằng chứng vòng 1 đã cũ so với nhánh chính, và giám sát không cho đi đường lưới không thấy. Lượt mức 3
  (`do/chia-phan-3`) là lượt đo ở 340dc53b đã dẫn tới hạ mặc định, giữ làm căn cứ của AC-8; lượt cũ ở mức 2 và lượt nối
  đuôi cũ cất ở `do/luot-340dc53b/`. Lượt đo đầu trên Studio (6541c119, `do/luot-6541c119/`) phơi ra một lỗi thật của
  lệnh (bốn bài sao lưu đỏ chỉ ở lượt chia phần vì pg_dump của máy khác bản máy chủ); sửa ở bb4fd7df, rồi hai lượt đo
  lại ở bb4fd7df (`do/noi-duoi` 73,7 phút, `do/chia-phan` 40,9 phút) cùng 3625 bài, không bài nào lệch.
- Giới hạn đã biết (14/12, giám sát quyết U-1412-11): E7 chỉ cho commit đo khác HEAD trong `_acceptance/`, và khai
  `vung_toan_kho`. Sau khi gộp, đổi bất cứ đâu trên nhánh chính thì E7 đỏ; tới lượt ghim lại, E7 phải đo lại hai lượt
  (khoảng 2 giờ) hoặc khai không chạy kèm lý do — chủ kho quyết lúc ấy.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-14:
  - Ngoài-2: ở vòng 3, phép so commit của 1Z-7 không xét danh mục màn hình; đã đóng ở vòng 4, khi mọi tệp ngoài
    `_acceptance/` đều làm số đo thành cũ.
  - Ngoài-3: ở vòng 3, danh sách tệp mà lượt đo đọc do người chọn tay và chỉ có một lượt phá; vòng 4 bỏ danh sách ấy,
    có thêm hai lượt phá (đổi lockfile, dời một tệp bài).
  - Ngoài-4: ở vòng 2, E8 vẫn xanh khi bỏ dòng sổ đã hạ mặc định; vòng 3 thêm lượt phá chỉ bỏ đúng dòng ấy.
  - Ngoài-5: ở vòng 2, phép so commit của 1Z-7 bỏ ngoài `src/`, `next.config.ts` và `db/migrations`; đã đóng ở vòng 4.
  - Ngoài-6: ở vòng 2, một dòng sổ chỉ mô tả thước đo cũng thoả điều kiện «đã hạ mặc định»; vòng 3 thu điều kiện về câu
    mở đầu của dòng quyết định.
  - Ngoài-7: E8 so số phút của hai lượt đã lưu nhưng tự nó không kiểm hai lượt chạy trên cùng commit; việc đó do E7 giữ.
  - Ngoài-9: công cụ so từng bài bỏ qua một tệp báo cáo không đọc hay giải nén được, thay vì dừng với mã 2.
  - Ngoài-10: phép kiểm 1Z-1 so bản kế hoạch `--in` với `ci.yml`, không so các lần gọi thật của lệnh.
  - Ngoài-11: dòng đầu (`dau.txt`) của lượt nối đuôi do giàn đo tự viết, nên dòng «cây sạch» không do lệnh nối đuôi
    chứng.
