# Bộ thử có đăng nhập dưới trần — chỉ chạy lại phần đỏ (hàng 1w)

Hồ sơ: `_acceptance/bo-thu-dang-nhap-duoi-tran/`. Cổng Đáng: build, Manh Phan, 05/12. Hạng T3 (chạm `db/scripts/`).

## Vấn đề, bằng số

Việc `e2e-db` của CI chạy `make ci-db` trong một máy: chuẩn bị máy 1,4′ → cách ly 0,7′ → bài cơ sở dữ liệu 6,9′ → bộ có
đăng nhập 41,7′ (1.230 bài, một thợ) → bộ không đăng nhập 7,8′ → đếm giao nhận (run 47522724112, PR #185). Cộng 6′ chờ
bước nhẹ, một lần đẩy là 65 phút; năm lượt xanh của main 04–05/12 mất 52–73 phút. Một bài đỏ chỉ lộ ra sau khoảng một giờ,
và sửa xong lại chạy trọn. Trên main, `concurrency` huỷ lượt đang chạy khi có lượt mới, nên lượt dài còn hay bị huỷ.

Bộ có đăng nhập theo khổ: 360 → 9,5′ · 414 → 8,0′ · 1024 → 7,8′ · 1440 → 13,6′ (tổng thời gian bài 39′). Bài chạy độc lập
theo khổ: không tệp bài nào đọc kết quả của khổ khác (soát `tests/e2e-db/*.ts`: dữ liệu tạo và dọn trong chính tệp,
`afterAll` theo tệp; các ca «chỉ ở 1440» tự bỏ qua ở khổ khác).

## Ba lối của hàng (Hỏi-1)

| Lối                                           | Một lần đẩy (ước)                                            | Chạy lại khi một khổ đỏ | Đổi gì đã ký                                                                                 |
| --------------------------------------------- | ------------------------------------------------------------ | ----------------------- | -------------------------------------------------------------------------------------------- |
| (a) nâng trần                                 | 65′ (không đổi)                                              | 65′                     | không cần — trần đã 90                                                                       |
| **(b) chia song song, mỗi phần một Postgres** | **≈ 16′** (6′ bước nhẹ + 1,5′ chuẩn bị + ≤ 8′ phần dài nhất) | **≈ 10′** (chỉ phần ấy) | «một việc e2e-db» của 1s, bài ghim hình việc                                                 |
| (c) hai thợ trong một việc                    | ≈ 49′ (bước có đăng nhập ≈ 26′)                              | 49′                     | «giữ một thợ» của 1s; phải gỡ trạng thái chung (vai-noi đọc `pg_stat_activity` của cả cơ sở) |

Khuyến nghị (b). Các số (b) là ước từ số đo theo khổ, chưa đo; lượt CI đầu của hàng là phép đo.

Chia theo khổ thôi (bốn phần) thì phần 1440 dài 13,6′, một bài đỏ ở đó lộ ra khoảng 21–23′ sau khi đẩy — quá ngưỡng
«bài đỏ hiện ra ≤ 20 phút» đã ký. Nên mỗi khổ chia hai nửa theo tệp (`--shard=1/2`, `2/2` trên đúng các dự án của khổ):
tám phần có đăng nhập, nửa dài nhất ≈ 6,8′ (1440). Phần dài nhất của cả lượt khi ấy là bộ không đăng nhập (7,8′).

## Hình mới của e2e-db (lối b)

```
quick ──► e2e-db-khoa ──┬──► e2e-db-phan × 10        (mỗi phần một máy, một Postgres)
                        │      cach-ly-bai-db · khong-phien · co-phien-<khổ>-<1|2> cho 360, 414, 1024, 1440
                        └──────────────► e2e-db      (việc tổng: chờ mọi phần, đếm giao nhận, ghi lượt xanh)
```

- **e2e-db-khoa** giữ nguyên ba lối tắt đã ký (khoá đầu vào, dùng lại lượt xanh cùng khoá, cùng đầu vào với main) và
  trả ra `chay` = có chạy hay không, cộng dòng tóm tắt («not run again: …» / «not run: no input changed from main …»).
- **e2e-db-phan** là một ma trận; mỗi phần gọi `make ci-db` với bước của mình (`BUOC="chuan-bi co-phien"
CO_PHIEN_KHO=360 CO_PHIEN_NUA=1/2` …) nên mỗi nhật ký vẫn có dòng «ci-db: <bước> đạt|HỎNG», và lệnh của bộ có đăng nhập
  vẫn tự gọi máy gác hydration: phần nào có cảnh báo thì phần ấy đỏ (bài hai chiều trong `tests/ci-db.test.ts`). Mỗi
  phần tải báo cáo JSON của mình (`co-phien-<khổ>-<nửa>.json`) lên thành tạo phẩm `e2e-db-<phần>` (ghi đè khi chạy lại).
  `fail-fast: false`: một phần đỏ không huỷ phần khác.
- **e2e-db** (việc tổng, giữ đúng tên để mọi người đọc cũ vẫn tìm được nó): `if: always()`. Khoá báo không chạy → in lại
  dòng tóm tắt, xanh. Có chạy → đỏ nếu bất kỳ phần nào không `success`; tải mọi tạo phẩm, chạy bước `dem` trên báo cáo gộp
  (bộ đếm đọc mọi tệp `co-phien-*.json`), rồi mới ghi lượt xanh (`.heavy-ok`). Bấm «Re-run failed jobs» của GitHub chạy lại
  đúng phần đỏ và việc tổng; việc tổng đọc tạo phẩm của các phần xanh từ lần trước.
- Mỗi việc nặng giữ `timeout-minutes: 90`, một thợ, một lần chạy lại chỉ trên CI. Không bài nào bị bỏ hay nới.

## Phần chủ kho quyết (Hỏi-2): việc «đổi và đỏ trước»

Đề xuất của giám sát có thêm một việc nhỏ chạy trước các tệp bài PR đổi và bài đỏ ở lượt trước. Sau khi chia hai nửa,
mọi bài đỏ đã hiện ra trong ≈ 16′; việc ấy chỉ đưa bài vừa đổi xuống ≈ 10′, đổi lại thêm một việc CI đọc tạo phẩm của
lượt trước (quyền đọc Actions) và chạy hai lần các bài đổi. Khuyến nghị: không làm ở hàng này. Chủ kho chọn làm → thêm một
tiêu chí và công cụ `tools/rerun_red/first.mjs`.

## Ở máy dãy

`make bai-do RUN=<số lượt>`: tải tạo phẩm báo cáo của lượt ấy về thư mục tạm, liệt bài đỏ theo phần (đọc cả tạo phẩm tải về theo thư mục con mỗi tạo phẩm), rồi chạy lại đúng
những bài đó trên Postgres của dãy (`DB_LANE`, `DB_PORT`): bài có đăng nhập bằng `playwright -c playwright.db.config.ts
--project <khổ> <tệp>:<dòng>`, bài không đăng nhập bằng cấu hình chính, bài cơ sở dữ liệu bằng `vitest -c
vitest.db.config.ts <tệp> -t <tên>`. `IN=1` chỉ in lệnh. Không bài đỏ → nói thế và không chạy gì. Lượt cũ (trước phép
chia, không có tạo phẩm) → nói «lượt không có báo cáo tải được» và thoát 2.

## Tách phần chung và phần riêng

- `tools/rerun_red/` (chung, không mang tên nào của Inventory): `red_list.mjs` — đọc báo cáo JSON của Playwright và Vitest,
  in bài đỏ (báo cáo · dự án · tệp:dòng · tên); `fetch_run.mjs` — tải tạo phẩm khớp một mẫu tên của một lượt bằng `gh`.
  Mỗi tệp có ca hai chiều trong `tests/rerun-red.test.ts`.
- Riêng của Inventory: `db/scripts/ci-db.sh` (khổ, Postgres, máy gác hydration, tên báo cáo theo phần), `db/scripts/bai-do.sh`
  (ánh xạ báo cáo → lệnh chạy lại), `.github/workflows/ci.yml`, `tests/e2e-db/dem-giao-nhan.ts` (gộp tám báo cáo nửa-khổ).
- `ci.yml` và `tools/ci_inputs.py` là tệp khuôn `repo-setup` theo dõi: `ci_inputs.py` không đổi; `ci.yml` đổi đúng việc
  e2e-db, PR nói rõ.

## Người đọc kết quả CI đã ký

`_acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs` (E14 của `bo-kiem-chung-khi-dang-nhap`, E15 của
`khung-luoi-va-ngan-chi-tiet`) đọc nhật ký việc `e2e-db`: cần «ci-db: co-phien đạt», 0 chập chờn, đếm ✓ theo tệp. Nó học
thêm hình mới: lượt có các việc `e2e-db-phan (co-phien-<khổ>-<nửa>)` thì cả tám phải xanh, mỗi nhật ký có «ci-db: co-phien đạt»,
tổng chập chờn 0, đếm ✓ cộng trên tám; lượt không có phần thì đọc như cũ. Hồ sơ đã ký có vùng bị chạm được ghim lại bằng
làn máy trong cùng PR, sau khi CI của PR xanh.

## Phần chủ kho quyết (Hỏi-3): CI chỉ chạy lại bài đỏ

Khuyến nghị: không làm ở hàng này. Phép chia cộng nút chạy lại việc đỏ đã đưa lần chạy lại xuống ≈ 15′ mà bằng chứng gộp
vẫn là một lượt trọn trên đúng commit. Phần mang sang (bản sửa chỉ đổi tệp bài → CI chạy bài đỏ và bài đổi, báo phần còn
lại «mang sang từ lượt <số>») bớt thêm ≈ 10′ mỗi lần sửa, nhưng cho PR gộp trên kết quả của commit trước. Rủi ro còn lại:
một bài vừa sửa để lại dữ liệu làm đỏ một bài khác không được chạy lại; chỉ lộ ở lượt trọn trên main sau khi gộp.
Chủ kho chọn làm → hợp đồng thêm AC-11 (luật mang sang và luật «nghi thì chạy trọn») trước khi viết mã.

## Rủi ro và cách đo

- Bài ngầm dựa vào khổ khác → lượt CI đầu đỏ ở phần ấy; đo bằng lượt thật, không đoán.
- Bài ghim của tệp CI: không assert nào bị bớt; assert nói về việc e2e-db cũ dời sang việc giữ bước ấy (khoá, phần hay
  tổng), kê từng dời ở `_acceptance/bo-thu-dang-nhap-duoi-tran/rang/doi-cho.txt` trước khi viết mã.
- Tạo phẩm khi chạy lại một phần → đo bằng một lượt thật: một commit tạm làm đỏ đúng một bài ở một khổ chỉ ở lần chạy
  đầu (`GITHUB_RUN_ATTEMPT == 1`), bấm chạy lại việc đỏ, đọc lại các việc và lần chạy của chúng qua API; commit tạm được
  hoàn lại trước khi trình Cổng Bằng chứng.
- Chuẩn bị máy nhân sáu: mỗi phần tốn ≈ 1,5′ npm ci và cài trình duyệt; máy GitHub của kho công khai không tính tiền.
