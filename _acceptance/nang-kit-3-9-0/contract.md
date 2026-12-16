---
schema_version: 1
feature: Nâng kit nghiệm thu từ delivery-loop v3.7.0 lên v3.9.0 trong một vòng, bỏ qua 3.8.0 mà làm đủ phần nhận của cả hai mốc (F, G) — ở chợ của phiên và ở việc gate của CI; không bật khoá nào
slug: nang-kit-3-9-0
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-16
design_doc: docs/superpowers/specs/2026-12-16-nang-kit-3-9-0-design.md
---

# Acceptance Contract: nang-kit-3-9-0

## Context

Mốc G của `phanlemanh/delivery-loop` (thẻ có chú thích `18f734b2`, bóc tới `ed50752f`, ký 16/12) chỉ tính là «được kho nhận»
khi một commit trên nhánh chính của Inventory kéo kit ở thẻ `v3.9.0`. Chủ kho chốt 15/12: Inventory nâng MỘT lần từ `v3.7.0`,
bỏ qua `v3.8.0` (mốc F, `5c653064`, chưa kho nào nhận) nhưng làm đủ phần «Kho tiêu thụ làm gì khi nhận» của cả hai mốc. Kho đang
ghim `v3.7.0` ở `.claude/settings.json` (thuộc `t3_paths`, nên vòng là T3) và ở `KIT_TAG` của việc `gate` trong
`.github/workflows/ci.yml`. Máy không ghi `.github/workflows/`: bản vá một dòng nằm trong hồ sơ, chủ kho áp (Hỏi-1). Vòng chạy
trên MacBook Pro, ngoài mọi đợt Điều phối; đợt `macbook` đang nghỉ giữ khoá chấm của máy (Hỏi-2).

**Đổi hành vi mặc định của 3.9.0, không có khoá tắt:** lượt chấm còn mục trong hợp đồng mức vừa hoặc thấp ra
`PENDING-JUDGMENT` thay vì `PASS`, nên không tự sang `machine-cleared`. Kit đếm 14/12: **13/170** hồ sơ `PASS` của Inventory còn
mục như thế; máy đếm lại 16/12 trên merge-base `83c53424` theo cùng cách đọc: **14/170**. Hồ sơ đã ký không bị đánh giá lại; vòng
sau gộp có mục như thế dừng ở Cổng Bằng chứng.

Source input: lời giao của phiên giám sát mốc G (16/12); hai mục 3.9.0 và 3.8.0 của `CHANGELOG.md` ở thẻ `v3.9.0`; tiền lệ
`_acceptance/nang-kit-3-7-0/`.

## Criteria

- AC-1: Given `.claude/settings.json` ở HEAD và ở `git merge-base HEAD origin/main`, When so hai bản và so với
  `.claude-plugin/marketplace.json` của kit ở thẻ `v3.9.0`, Then hai bản khác nhau đúng một dòng — `"ref": "v3.7.0"` thành
  `"ref": "v3.9.0"` của chợ `delivery-loop` — và các khoá `…@delivery-loop` đang bật đúng bằng tập sáu plugin của chợ ở thẻ ấy.
- AC-2: Given kho `phanlemanh/delivery-loop` trên GitHub, When hỏi thẻ `v3.9.0` (bóc tới commit) và đọc `plugin.json` của sáu
  plugin ở commit ấy, Then thẻ trỏ `ed50752fd6acba3afdadc0122649b15c99055660`, năm plugin mang bản `3.9.0` và
  `diagram-design` giữ `3.0.0`.
- AC-3 (theo Hỏi-1): Given `.github/workflows/ci.yml` ở HEAD và ở merge-base, và `_acceptance/nang-kit-3-9-0/ci-kit-tag.patch`,
  When so hai bản, Then chúng khác nhau đúng một dòng — `KIT_TAG: v3.7.0` thành `KIT_TAG: v3.9.0` trong việc `gate` — và áp bản
  vá lên `ci.yml` của merge-base cho đúng `ci.yml` của HEAD.
- AC-4: Given một bản kéo kit có thẻ `v3.9.0`, When chạy `kiem-ban-cai.mjs --ref v3.9.0 --root <bản kéo>` lấy từ chính thẻ, với
  cấu hình Claude cô lập, Then lệnh thoát 0 và dòng tổng kết là `ĐẠT 8/8 — v3.9.0 (ed50752f) cài đúng tag`.
- AC-5: Given kit ở ba thẻ `v3.7.0`, `v3.8.0`, `v3.9.0`, cây ở HEAD và `_acceptance/config.yaml`, When liệt tệp đổi dưới
  `plugins/` giữa `v3.7.0` và `v3.9.0` và trong cửa sổ của từng mốc, đọc khối `INIT-CI-COPY-LIST` ở ba thẻ, đọc việc `gate` ở
  HEAD và các lệnh executor ghép vào gốc kit, Then tệp đổi đúng 35 tệp của ma trận; bốn tệp ghi chú phát hành dặn chép lại
  (`lib/evidence-core.cjs`, `scripts/hop-thu/hinh-dang.mjs`, `scripts/pre-merge-check.sh`, `scripts/so-khoa.cjs`) mỗi tệp đổi
  trong cửa sổ của mốc nêu nó, đều có ở `v3.7.0`, và là bốn tệp duy nhất của khối chép đổi giữa hai thẻ; khối chép của ba thẻ
  như nhau (41 mục); kho không giữ tệp nào trùng tên đích của khối; việc `gate` kéo `refs/tags/$KIT_TAG` và chạy
  `pre-merge-check.sh` của chính bản kéo; bốn lệnh executor chạy tệp dưới `scripts/` hay `lib/` của lõi, có ở `v3.9.0`.
- AC-6: Given cây ở merge-base (tính lúc chấm) và nhánh ở HEAD, When chạy cổng trước-gộp với `--base <merge-base>
  --recheck-all` trên merge-base bằng kit `v3.7.0` rồi `v3.9.0`, và chạy cổng trên HEAD với `--base origin/main` bằng cả hai kit,
  Then trên merge-base cả hai lượt chạy luật, 0 dòng `VIOLATION`, và thông cùng một tập hồ sơ có số phần tử bằng số hồ sơ có
  `contract.md` ở merge-base (đếm bằng git); trên HEAD hai kit in cùng một tập dòng `OK`/`VIOLATION`.
- AC-7: Given mọi hồ sơ `signed-off` hay `machine-cleared` ở merge-base, When dựng thẻ Cổng Bằng chứng của từng hồ sơ bằng
  `gate-card.js` của kit `v3.7.0` rồi `v3.9.0` trên cùng cây, Then số thẻ dựng bằng số hồ sơ ở hai trạng thái ấy đếm bằng git;
  mọi thẻ ngoài danh sách thẻ được phép khác của ma trận giống nhau từng byte; mỗi thẻ trong danh sách khác đúng ở các khối mới
  ma trận khai cho nó (khối «Điều kiện của PASS», thay dòng «N eval mang kết quả từ lượt trước» của v3.7.0, và khối «Trong hợp
  đồng»), phần còn lại — kể cả phán quyết — giống từng byte; danh sách không ghim thừa hồ sơ nào.
- AC-8: Given kit theo `KIT_TAG` của việc `gate` trong `ci.yml` ở HEAD và nhánh ở HEAD, When chạy `pre-merge-check.sh .
  --base origin/main` như CI chạy, và đọc nhật ký việc `gate` của lượt CI trên đầu nhánh PR, Then kit chạy là `v3.9.0`, đầu ra
  có dòng `pre-merge-check: rules ran=<r>` với r > 0, trước chữ ký có ít nhất một dòng `VIOLATION` và mọi dòng gọi tên hồ sơ
  `nang-kit-3-9-0`; sau chữ ký cùng lệnh 0 dòng `VIOLATION` (đo ở S5 bằng `gate-branch --signed`). (cross-layer)
- AC-9: Given nhánh ở HEAD, When chạy `make check`, Then lệnh thoát 0.
- AC-10: Given mỗi phép đo ở `_acceptance/nang-kit-3-9-0/rang/`, When chạy nó trên vật lành rồi trên một bản sao đã phá đúng
  điều nó canh, Then vật lành cho xanh và bản phá cho đỏ với thông điệp ghim trong `evals.yaml`.
- AC-11: Given `_acceptance/config.yaml`, mọi `_acceptance/*/evals.yaml` và ba gói đợt `docs/plan/*/dieu-phoi.config.json` ở
  HEAD, When chạy `so-khoa.cjs --kiem --root .` của `v3.7.0` và `v3.9.0`, đọc khoá bằng các bên đọc của hai kit, kiểm từng gói đợt
  bằng bộ kiểm cấu hình của dispatch ở hai thẻ, và chạy `vung-phu-kho.cjs --base <merge-base>` của `v3.9.0`, Then cả hai lệnh
  kiểm khoá thoát 0, 0 dòng đỏ, 0 cờ vàng; năm khoá kho bật đọc «bật» và `repin_scope` đọc `diff` ở cả hai; sổ của `v3.9.0`
  bằng sổ của `v3.7.0` cộng đúng bốn khoá cấu hình của 3.8.0 và 3.9.0 (`dev_server.login`, `eval_blank_env`,
  `suite_long_running`, `tep_chu_ho_so`), mỗi khoá «vắng — hành vi cũ», mọi khoá chung đọc như nhau; bốn khoá tuỳ chọn của
  3.6.0 và 3.5.0 vẫn vắng; bên đọc của móc trước khi đẩy, làn ghim lại và `tep_chu_ho_so` đọc như trên; tệp cấu hình không
  đổi; không `evals.yaml` nào khai `carry_inputs` hay `chay_rieng`; ba gói đợt qua bộ kiểm của cả hai thẻ và không khai
  `gop_tha_o_do_san`, `luoi_gop_nhanh`; và `vung-phu-kho.cjs` thoát 0.

## Coverage

Phủ theo tệp chạm và bên đọc của từng phần kit đổi; không quét không gian tiêu chí: dòng sổ `descope` «bỏ coverage-scan».

| Tệp hoặc bên đọc | Tiêu chí, hoặc lý do ngoài phạm vi |
| --- | --- |
| `.claude/settings.json` — chợ `delivery-loop` (bên đọc: Claude Code khi mở phiên) | AC-1 |
| Thẻ `v3.9.0` và sáu `plugin.json` | AC-2 |
| `KIT_TAG` của việc `gate` (bên đọc: CI của mọi PR) | AC-3, AC-8 |
| Bản cài sạch của thẻ — tám mục của `kiem-ban-cai` | AC-4; bản `--may` trên sổ cài thật: Known limit (1) |
| Lớp chép CI của 3.8.0 (hai tệp) và 3.9.0 (ba tệp), khối `INIT-CI-COPY-LIST` 41 mục | AC-5 |
| Lõi `acceptance-gate`: bốn lệnh executor của kho | AC-5 |
| Cổng trước-gộp trên mọi hồ sơ cũ và trên hồ sơ này (3.9.0 đổi `pre-merge-check.sh`, `evidence-core.cjs`) | AC-6 |
| Thẻ Cổng Bằng chứng của hồ sơ đã ký (3.9.0 đổi `gate-card.js`) | AC-7 |
| Việc `gate` của CI trên chính nhánh này | AC-8 |
| Bộ kiểm của kho | AC-9 |
| Phép đo của hồ sơ | AC-10 |
| Sổ khoá: bốn khoá cấu hình của 3.8.0, 3.9.0; khoá tuỳ chọn của 3.5.0, 3.6.0; khoá kho đang bật; trường `carry_inputs`, `chay_rieng` | AC-11 |
| Gói đợt — thứ tự «nâng kit trước, bật khoá gói đợt sau» của 3.8.0 | AC-11 |
| Luật eval phủ cả kho (`vung-phu-kho.cjs`) | AC-11 |
| Đổi mặc định «mục trong hợp đồng chặn PASS» | Không tiêu chí: chỉ hiện ở lượt chấm sau gộp; con số 13/170 (14/170 đếm lại) ở Context; thẻ của hồ sơ máy đã thông ở AC-7 |
| Mục bấm gộp mặc định của NM8 và các đổi hành vi không qua khoá khác của 3.8.0, 3.9.0 | Ngoài tiêu chí — dòng sổ `descope`; Known limit (3) |
| `feature_loop.review_skill` | Hỏi-3 |

## Out of scope

- Cài, gỡ hay cập nhật plugin trên máy nào; sửa `~/.claude/`; đọc `.env*`.
- Bật bất kỳ khoá tuỳ chọn nào của 3.8.0 (`gop_tha_o_do_san`, `luoi_gop_nhanh`, `feature_loop.suite_long_running`) hay 3.9.0
  (`tep_chu_ho_so`, `feature_loop.eval_blank_env`, `dev_server.login`), hay khai `chay_rieng`, `carry_inputs`.
- Vẽ lại thẻ hay ghim lại hồ sơ đã ký; sửa gói đợt, `governance/`, kho delivery-loop.
- Gộp PR khi chưa có chữ ký kèm lời gộp của chủ kho.

## Notes

- Known limits (khai trước): (1) máy này cài sáu gói 3.7.0 và chợ là nguồn thư mục trỏ bản làm việc của kit; hồ sơ đo kit
  theo thẻ trên bản cài cô lập. Cài đúng thẻ `v3.9.0` rồi `kiem-ban-cai.mjs --may --ref v3.9.0` là bước sau gộp. (2) Phần «sau
  chữ ký, 0 VIOLATION» của AC-8 chỉ đo được sau Cổng Bằng chứng. (3) Các đổi hành vi không qua khoá của 3.8.0 (mục bấm gộp NM8,
  hàng chờ khoá chấm cấp máy, hàng sau tự giao, soát máy phụ, số ký → gộp, khuôn luật đợt) và của 3.9.0 (móc trước khi đẩy nhận
  lớp «đã ký, chờ ghim lại», luật cross-layer đọc mọi mã, cảnh báo `paths`, cờ điểm rẽ nhánh đọc lời gọi, cảnh báo `.env`) không
  có tiêu chí riêng; AC-6 và AC-7 đo phần chúng chạm hồ sơ cũ; đợt đầu sau khi máy cài 3.9.0 là phép thử thật.
- Phép đo ở `rang/` tự kéo kit theo thẻ vào thư mục tạm ngoài kho và đối chiếu commit với ma trận.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-17:
  - Ngoài-1: Khi nhiều phép đo của vòng chạy cùng lúc trên bộ nhớ đệm kit đã cũ, một phép đo có thể xoá thư mục phép đo khác đang dùng, nên lượt chấm thỉnh thoảng kẹt vì hạ tầng; chạy lại là qua.
  - Ngoài-2: Cũng khe ấy theo một đường khác: mạng chập chờn một lần có thể khiến một phép đo coi bộ nhớ đệm còn tốt là cũ và xoá nó khi phép đo khác đang dùng; chạy lại là qua.
  - Ngoài-3: Phép kiểm cấu hình chợ (E1) luôn so với bản kho của máy đang chạy, kể cả khi được trỏ sang một bản sao khác; lượt chấm này chạy trên đúng kho nên kết quả đúng.
