---
schema_version: 1
feature: Bộ thử có đăng nhập trên CI chạy xong dưới trần thời gian với dư địa rõ, cả khi máy GitHub chậm và khi các hàng 3c, 15, 19b thêm bài; chỉ chạy lại phần đỏ trên CI và đúng các bài đỏ ở máy
slug: bo-thu-dang-nhap-duoi-tran
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ci]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-06
design_doc: docs/superpowers/specs/2026-12-05-bo-thu-dang-nhap-duoi-tran-design.md
---

# Acceptance Contract: bo-thu-dang-nhap-duoi-tran

## Context

Hàng 1w của lộ trình, mở rộng theo lời chủ kho 05/12 («chỉ chạy lại hạng mục đỏ trên cả máy và ci»). Cổng Đáng: build,
Manh Phan, ngưỡng: việc nặng trên main ≤ 30 phút, bài đỏ hiện ra ≤ 20 phút sau khi đẩy, chạy lại chỉ phần đỏ, một lệnh ở
máy chạy lại bài đỏ của một lượt CI, không bớt bài nào. Số đo nền: run 47522724112 (65′, bước có đăng nhập 41,7′), main
52–73′ (opportunity.md).

Hợp đồng viết theo lối (b) máy khuyên (Hỏi-1), mỗi khổ chia hai nửa để bài đỏ bất kỳ hiện ra trong ngưỡng 20 phút. Chủ kho chọn (a) hay (c) thì soạn lại hợp đồng trước khi viết mã.
Phần CI mang sang kết quả (Hỏi-3) và việc «đổi và đỏ trước» (Hỏi-2) không có trong hợp đồng; chủ kho chọn làm thì thêm
tiêu chí và duyệt lại.

Thay đổi: `.github/workflows/ci.yml` (việc e2e-db), `db/scripts/ci-db.sh`, `db/scripts/bai-do.sh` (mới), `mk/db.mk`,
`tests/e2e-db/dem-giao-nhan.ts`, `tools/rerun_red/**` (mới), `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs`,
bài: `tests/ci-yml-patch.test.ts`, `tests/ci-db.test.ts`, `tests/dem-giao-nhan.test.ts`, `tests/doc-ci.test.ts`,
`tests/rerun-red.test.ts` (mới), `_acceptance/bo-thu-dang-nhap-duoi-tran/rang/**`. Luật sản phẩm: không chạm luật nào. PR đổi `.github/workflows/` nên chủ kho gộp.

## Criteria

- AC-1: Given `ci.yml` ở HEAD, When đọc việc `e2e-db-phan`, Then nó là ma trận đúng mười phần — `cach-ly-bai-db`,
  `khong-phien`, và `co-phien-<khổ>-<nửa>` cho khổ 360, 414, 1024, 1440 và nửa 1, 2 — mỗi phần một dịch vụ `postgres:16`
  riêng, `fail-fast: false`, `timeout-minutes: 90`, `needs: e2e-db-khoa`, chạy `make ci-db` với bước của phần, và tải báo
  cáo lên thành tạo phẩm ghi đè được. Bản sao bỏ phần `co-phien-1024-2` đỏ với `1W-1 HONG: parts are not the ten agreed`.
- AC-2: Given `playwright.db.config.ts` ở HEAD, When liệt kê bài (`--list`) của tám phần có đăng nhập bằng đúng lựa chọn
  dự án và nửa mà `ci-db.sh` dựng cho `CO_PHIEN_KHO`, `CO_PHIEN_NUA`, và liệt kê cả cấu hình không lựa chọn, Then hợp tám
  danh sách bằng danh sách trọn từng bài một, không bài nào (trừ hai bài dựng phiên `phien`, `vai`) ở hai phần, và mỗi
  phần có hai bài dựng phiên nó cần. Bản sao bỏ `vai-360` khỏi khổ 360 đỏ với `1W-2 HONG: missing from the parts:` kèm bài.
- AC-3: Given việc tổng `e2e-db` ở HEAD, When đọc nó và chạy đoạn lệnh xét kết quả phần rút từ nó trên năm ca viết trước,
  Then nó giữ tên `e2e-db`, chạy `if: always()` sau `e2e-db-khoa` và `e2e-db-phan`; khoá báo không chạy thì in lại đúng
  dòng tóm tắt của khoá và xanh; có chạy thì đỏ khi bất kỳ phần nào khác `success` (đỏ, huỷ, bỏ qua), gộp tạo phẩm, chạy
  bước `dem`, và chỉ ghi, lưu `.heavy-ok` sau khi `dem` xanh. Bản sao coi phần `cancelled` là xanh đỏ với
  `1W-3 HONG: a cancelled part passes`.
- AC-4: Given việc `e2e-db-khoa` ở HEAD, When chạy mọi khối của bài ghim cũ sau khi dời theo `rang/doi-cho.txt`, Then ba
  lối tắt đã ký (khoá bằng `E2E_DB_NOT_INPUTS`, dùng lại lượt xanh chỉ trên PR, cùng đầu vào với main chỉ trên PR, PR đổi
  `ci.yml` thì chạy) cho đúng kết quả cũ trên sáu ca của đoạn lệnh so main, push lên main luôn chạy. Bản sao cho push dùng
  lại lượt xanh đỏ với `AC-4 HONG: e2e-db looks for a green run on push`.
- AC-5: Given báo cáo đã lưu của một lượt trọn (`tests/fixtures`), When bộ đếm giao nhận đọc nó tách thành tám tệp
  `co-phien-<khổ>-<nửa>.json` bằng chính lệnh tách của `ci-db.sh` và khi đọc bản một tệp, Then hai lần in cùng
  `giao · nhan · roi · do nham` và cùng số bài đạt theo tệp. Bỏ hai tệp của khổ 414 làm bộ đếm đỏ với `roi: 414` kèm bài;
  hai tệp cùng tên phần đỏ với `bao cao trung phan:`.
- AC-6: Given PR của hàng này, When đọc lượt CI xanh cuối trên đúng commit được chấm bằng `gh` (chỉ đọc), Then: (a) từ lúc
  `e2e-db-khoa` bắt đầu tới lúc `e2e-db` xong ≤ 30 phút; (b) lệnh in số phút từ lúc lượt bắt đầu (bước nhẹ bắt đầu) tới lúc
  phần xong muộn nhất — mốc bài đỏ bất kỳ hiện ra — kèm tên phần ấy, không chấm theo ngưỡng (Known limits); (c) tám phần có đăng nhập cộng lại có số bài đạt + bỏ qua bằng số bài `--list`
  của cấu hình ở commit ấy (hai bài dựng phiên đếm theo phần), 0 chập chờn; (d) nhật ký việc tổng có `ci-db: dem đạt`. Lệnh
  in bảng phút theo việc cạnh số nền 65′. Dưới ngưỡng không xảy ra: cờ `--nen 47522724112` đọc lượt nền (65′) và đỏ với `1W-6 HONG: heavy work` kèm số phút.
- AC-7: Given một lượt CI có đúng một phần có đăng nhập đỏ ở lần chạy đầu (commit tạm làm đỏ một bài ở một khổ chỉ khi
  `GITHUB_RUN_ATTEMPT` là 1), When bấm chạy lại việc đỏ rồi đọc các việc của lần chạy 2 bằng API, Then lần 2 chỉ chạy phần
  đỏ và việc tổng, việc tổng xanh và bộ đếm đọc đủ tám phần (tạo phẩm của phần xanh lấy từ lần 1), và lần 2 từ việc đầu
  bắt đầu tới việc tổng xong ≤ 20 phút (in số phút). Lần 2 có thêm phần khác đỏ với `1W-7 HONG: attempt 2 ran` kèm tên
  việc; ngưỡng 1 phút đỏ với `1W-7 HONG: rerun took`. Commit tạm được hoàn lại trước Cổng Bằng chứng.
- AC-8: Given `db/scripts/ci-db.sh` ở HEAD, When chạy bước `co-phien` của một phần (`CO_PHIEN_KHO=414 CO_PHIEN_NUA=1/2`)
  với một playwright giả phát một cảnh báo hydration qua đúng máy gác của kho, và lần nữa không cảnh báo, Then lần một in
  `ci-db: co-phien HỎNG` và thoát 1, lần hai in `ci-db: co-phien đạt`; lệnh playwright của phần mang `--reporter` có
  `./tests/e2e/gac-hydration.ts`. Bản sao bỏ máy gác khỏi lệnh của phần đỏ với `1W-8 HONG: part runs without the guard`.
- AC-9: Given một lượt CI có bài đỏ mà chưa ai bấm chạy lại (lượt thử đỏ 47549447565: commit tạm làm đỏ bài
  `dang-nhap-bao-thieu-ma.spec.ts:125` ở khổ 414 rồi được hoàn lại), When chạy `make bai-do RUN=<số lượt> IN=1` (tải tạo phẩm
  thật bằng `gh`), Then nó in đúng một lệnh `npx playwright test -c playwright.db.config.ts --project=414
  tests/e2e-db/dang-nhap-bao-thieu-ma.spec.ts:125` — đúng khổ và đúng tệp:dòng của bài bị làm đỏ; trên báo cáo tải từ lượt
  ấy cộng hai báo cáo vitest và không đăng nhập có bài đỏ (sinh bằng chính lệnh của kho trên bài phá tạm), nó in đúng ba
  lệnh theo ba loại; báo cáo không đỏ in `bai-do: khong co bai do` và không chạy gì; lượt không có tạo phẩm thoát 2 với
  `bai-do: luot khong co bao cao tai duoc`. Lệnh đổi khổ đỏ với `1W-9b HONG: the command is not the trial's red test`.
- AC-10: Given cây ở HEAD và ở nền, When so, Then không nới điều gì: `workers: 1`, `retries` của
  `playwright.db.config.ts`, mọi `timeout-minutes` của việc nặng giữ 90, không thêm `test.skip`, `--grep-invert` hay
  `--last-failed` vào đường trọn; không câu `it` nào của `tests/ci-yml-patch.test.ts` bị bớt, mỗi câu đổi việc nằm đúng
  dòng của `rang/doi-cho.txt` (băm tệp ghim ở Cổng Phạm vi) và số `expect(` của mỗi khối cũ không giảm.
  `tools/rerun_red/**` không chứa chữ nào của Inventory (`co-phien`, `khong-phien`, `ci-db`, `postgres`, `hydration`,
  `e2e-db`, khổ màn). Thêm một dòng `test.skip` vào bản sao đỏ với `1W-10 HONG: weaker:` kèm dòng.

## Đường đo

- Việc nặng trên main ≤ 30 phút · số từ dấu giờ các việc của lượt CI qua `gh` (`rang/do-luot.mjs`), PR trước gộp và main sau gộp đọc cùng lệnh · AC-6 (a)
- Bài đỏ hiện ra sau bao nhiêu phút · số từ dấu giờ lượt bắt đầu tới phần xong muộn nhất, chỉ in, không chấm ngưỡng (Known limits) · AC-6 (b)
- Chạy lại chỉ phần đỏ, ≤ 20 phút · số từ tập việc và dấu giờ của lần chạy 2 qua API · AC-7
- Một lệnh ở máy in đúng lệnh chạy lại bài đỏ của một lượt CI · lệnh chạy trên lượt thật có bài đỏ chưa chạy lại · AC-9
- Không bớt bài nào, cùng bộ đếm, cùng máy gác · số bài `--list` so tổng các phần, bộ đếm trên báo cáo gộp, máy gác ở từng phần · AC-2, AC-5, AC-6 (c), AC-8, AC-10

## Coverage

Bỏ quét bằng skill (sổ: «bỏ coverage-scan»); không gian kê thẳng, ba trục:

| Trục | Giá trị | AC |
|---|---|---|
| Phần chạy | mười phần (tám nửa-khổ) · việc khoá · việc tổng | AC-1, AC-2, AC-3, AC-4 |
| Sự kiện CI | PR sẵn sàng (trúng lượt xanh · trùng main · chạy) · PR nháp · push main · một phần đỏ · chạy lại việc đỏ · phần bị huỷ | AC-3, AC-4, AC-7 |
| Người đọc kết quả | bộ đếm giao nhận · máy gác hydration · bộ đọc CI của hồ sơ đã ký · lệnh ở máy dãy · số phút | AC-3, AC-5, AC-6, AC-8, AC-9 |
| Không nới | thợ · lần chạy lại · trần · bài bỏ qua · bài ghim cũ · tách chung/riêng | AC-10 |

Người đọc «bộ đọc CI của hồ sơ đã ký» được giữ bằng phép đo của chính hồ sơ ấy (tests/doc-ci.test.ts và ghim lại), xem
Notes; máy gác hydration giữ bằng chính lệnh của từng phần (AC-1) và luật việc tổng (AC-3).

## Known limits

Thu phạm vi ngày 06/12 tại Cổng Bằng chứng (chủ kho chọn lối 1 sau hai lượt chấm trả lại cùng lớp lỗi thước):

- Mốc «bài đỏ hiện ra ≤ 20 phút sau khi đẩy» không chấm. Ba lượt đo: 18,9 · 20,3 · 21,4 phút. Mọi phần chờ bước kiểm nhanh
  (5,4–7,8 phút) rồi mới bắt đầu; hai phần chậm nhất là cách ly + bài cơ sở dữ liệu (10,7–13,3 phút, riêng bài cơ sở dữ liệu
  411–735 giây) và khổ 1440 nửa đầu (12,3–13,3 phút). Hai cách làm cho đạt thật, chưa làm: các phần nặng bắt đầu cùng
  bước kiểm nhanh (bớt 6–8 phút; build hỏng vẫn chạy mười phần) hoặc tách cả hai phần chậm (ước còn 16–17 phút).
- Lệnh ở máy chưa được chứng chạy lại thật trên Postgres của dãy; chỉ chứng lệnh in ra đúng bài, đúng khổ.
- Một lượt CI đã bấm chạy lại phần đỏ: báo cáo xanh của lần 2 ghi đè báo cáo đỏ, nên lệnh ở máy không còn lấy được bài đỏ
  của lượt ấy. Lệnh chỉ dùng được trên lượt đỏ chưa ai bấm chạy lại.

## Out of scope

- CI chạy chỉ bài đỏ và bài đổi rồi mang sang phần còn lại (Hỏi-3; khuyến nghị: không làm ở hàng này).
- Rút ngắn việc `e2e` của main (42–61′) và bước kiểm nhanh 6′; bỏ `needs: quick` của việc nặng.
- Việc «đổi và đỏ trước» chạy bài PR đổi và bài đỏ lượt trước (Hỏi-2; khuyến nghị: không làm ở hàng này).
- Hai thợ trong một phần.
- Nhấc phần chung sang khuôn CI của `repo-standards` hay luật sang bộ `delivery-loop` (việc của phiên khác, ngoài kho này).

## Notes

- `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs` học hình mới (tám phần có đăng nhập, nửa-khổ như AC-1) và giữ cách đọc lượt một việc;
  `tests/doc-ci.test.ts` thêm ca hai chiều cho hình mới. Hồ sơ đã ký có vùng bị chạm được ghim lại trong cùng PR.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-06:
  - Ngoài-1: Chưa có bài phá nào giữ luật «bỏ qua lượt mà các phần không chạy» của phép đo thời gian; gỡ luật ấy sau này thì phép đo có thể đọc nhầm lượt mà không ai thấy.
  - Ngoài-2: Khi lượt mới nhất trên cùng mã đỏ sớm, phép đo thời gian đọc một lượt xanh cũ hơn và không nhắc lượt đỏ; lượt đỏ vẫn hiện trên CI.
  - Ngoài-5: Khi bước kiểm nhanh đỏ hay lượt bị huỷ, việc tổng của bộ thử có cơ sở dữ liệu cũng đỏ theo — thêm một dấu đỏ trùng ý, không có lỗi mới.
  - Ngoài-6: Một số tên tệp, đích make và dòng nhật ký mới của công cụ chạy lại bài đỏ đặt bằng tiếng Việt không dấu; chỉ người làm kho thấy.
  - Ngoài-9: Bài thử của công cụ chạy lại dùng báo cáo Vitest viết tay có số dòng mà Vitest thật không ghi; lệnh chạy lại bài vitest có thể thiếu số dòng.
  - Ngoài-10: Phép đo «không nới» giữ bản chép riêng danh sách chữ cấm; thêm chữ vào danh sách gốc thì phép đo vẫn quét theo bản cũ.
  - Mù-1: Lượt chấm cuối không đọc được bộ thử trình duyệt trọn vẹn (chạy quá 10 phút, bộ chấm không chờ xong); lượt 2 trên cùng mã sản phẩm xanh.
