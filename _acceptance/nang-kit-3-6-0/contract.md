---
schema_version: 1
feature: Nâng kit nghiệm thu từ delivery-loop v3.5.0 lên v3.6.0 — mốc D (bộ test đọc từ CI, bật theo lựa chọn và vòng này không bật), ở chợ của phiên và ở việc gate của CI
slug: nang-kit-3-6-0
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-06
design_doc: docs/superpowers/specs/2026-12-06-nang-kit-3-6-0-design.md
---

# Acceptance Contract: nang-kit-3-6-0

## Context

Mốc 3.6.0 của `phanlemanh/delivery-loop` (thẻ có chú thích `81ec4f68`, bóc tới commit gộp `d3c1dc91`, 06/12) mang hàng TC10
«bộ test đọc từ CI» tới kho tiêu thụ; ghi chú phát hành nêu Inventory là kho nhận. Kho đang ghim `v3.5.0` ở
`.claude/settings.json` dòng 105 và `KIT_TAG` của việc `gate` ở `.github/workflows/ci.yml` dòng 223. Mốc chỉ tính là «được
kho nhận» khi một commit trên nhánh chính kéo kit ở thẻ `v3.6.0`. `.claude/settings.json` thuộc `t3_paths` nên vòng là T3.
Máy không sửa `ci.yml` bằng tay: máy giữ bản vá một dòng trong hồ sơ và chỉ áp khi chủ kho cho (Hỏi-1). Kho không chép lớp
CI, nên bước «chép lại ba tệp cùng lượt» đạt bằng chính việc đổi `KIT_TAG` (AC-5). Bề mặt mới của 3.6.0 bật theo lựa chọn
(`feature_loop.suites_from_ci`, `feature_loop.suites_from_ci_workflow`); hợp đồng soạn theo lối máy khuyên của Hỏi-2 — vòng
này không bật — và AC-11 chứng kho không khai chúng. Phiên không thuộc đợt Điều phối nào (`trong-dot.mjs` không in gì,
06/12).

Source input: lời giao của phiên giám sát kit 06/12 (chủ kho: «Nâng Inventory lên v3.6.0»); mục 3.6.0 của `CHANGELOG.md` ở
thẻ `v3.6.0` của kit, phần «Kho tiêu thụ làm gì khi nhận»; tiền lệ `_acceptance/nang-kit-3-5-0/`.

## Criteria

- AC-1: Given `.claude/settings.json` ở HEAD và ở `git merge-base HEAD origin/main`, When so hai bản và so với
  `.claude-plugin/marketplace.json` của kit ở thẻ `v3.6.0`, Then hai bản khác nhau đúng một dòng — `"ref": "v3.5.0"` thành
  `"ref": "v3.6.0"` của chợ `delivery-loop` (`github:phanlemanh/delivery-loop`) — và các khoá `…@delivery-loop` đang bật
  đúng bằng tập sáu plugin của chợ ở thẻ ấy.
- AC-2: Given kho `phanlemanh/delivery-loop` trên GitHub, When hỏi thẻ `v3.6.0` (bóc tới commit) và đọc `plugin.json` của
  sáu plugin ở commit ấy, Then thẻ trỏ `d3c1dc912752d9b785448bf2210dac8996e68967`, năm plugin (`acceptance-gate`,
  `feature-loop`, `dispatch`, `roadmap`, `knowledge`) mang bản `3.6.0` và `diagram-design` giữ `3.0.0`.
- AC-3 (chờ Hỏi-1): Given `.github/workflows/ci.yml` ở HEAD và ở merge-base, và `_acceptance/nang-kit-3-6-0/ci-kit-tag.patch`,
  When so hai bản, Then chúng khác nhau đúng một dòng — `KIT_TAG: v3.5.0` thành `KIT_TAG: v3.6.0` trong việc `gate` — và áp
  bản vá lên `ci.yml` của merge-base cho đúng `ci.yml` của HEAD. Hỏi-1 trả «không» → trước khi S3 chạy, AC-3 thu về Known
  limits (anh tự đổi sau gộp), E3 khai `status: not-run`, AC-8 và E11 chạy kit theo `KIT_TAG: v3.5.0`; máy sửa hợp đồng và
  trình lại.
- AC-4: Given một bản kéo kit có thẻ `v3.6.0`, When chạy `kiem-ban-cai.mjs --ref v3.6.0 --root <bản kéo>` lấy từ chính thẻ,
  Then lệnh thoát 0 và dòng cuối là `TỔNG KẾT: ĐẠT 8/8 — v3.6.0 (d3c1dc91) cài đúng tag`.
- AC-5: Given kit ở hai thẻ `v3.5.0`, `v3.6.0`, cây ở HEAD và `_acceptance/config.yaml`, When liệt tệp đổi dưới `plugins/`
  giữa hai thẻ, đọc khối `INIT-CI-COPY-LIST` của `acceptance-gate/commands/acceptance-init.md` ở cả hai thẻ, đọc việc `gate`
  của `ci.yml` ở HEAD và các lệnh executor của kho ghép vào gốc kit, Then tệp đổi đúng 15 tệp của ma trận; ba tệp ghi chú
  phát hành dặn chép lại cùng lượt (`scripts/doc-ci-trang-thai.cjs`, `scripts/khong-can-nguoi.mjs`, `scripts/so-khoa.cjs`)
  nằm trong số ấy và cùng có mặt ở `v3.6.0`; hai tệp sau đã có ở `v3.5.0`, tệp đầu thì chưa; khối chép của `v3.6.0` (41 tệp)
  bằng khối của `v3.5.0` (40 tệp) cộng đúng `scripts/doc-ci-trang-thai.cjs`; `git ls-files` ở HEAD không có tệp nào trùng
  tên đích của khối (kho không chép lớp CI); việc `gate` kéo `refs/tags/$KIT_TAG` và chạy `pre-merge-check.sh` dưới gốc lõi
  của chính bản kéo; và mỗi lệnh executor (bốn lệnh: `script.product_map`, `design.floor`, `design.khuon`,
  `design.ui_check`) chạy một tệp dưới `scripts/` hay `lib/` của lõi, có ở `v3.6.0`.
- AC-6: Given cây ở `git merge-base HEAD origin/main` (tính lúc chấm) và nhánh ở HEAD, When chạy cổng trước-gộp với
  `--base <merge-base> --recheck-all` trên merge-base bằng kit `v3.5.0` rồi bằng kit `v3.6.0`, và chạy cổng trên HEAD với
  `--base origin/main` bằng cả hai kit, Then trên merge-base cả hai lượt chạy luật, 0 dòng `VIOLATION`, và thông cùng một
  tập hồ sơ có số phần tử đúng bằng số hồ sơ có `contract.md` ở merge-base (đếm bằng git); trên HEAD hai kit in cùng một
  tập dòng `OK`/`VIOLATION`.
- AC-7: Given mọi hồ sơ `signed-off` hay `machine-cleared` ở merge-base của nhánh với `origin/main` tính lúc chấm (lúc
  soạn: `9142054e`), When dựng thẻ Cổng Bằng chứng của từng hồ sơ bằng `gate-card.js` của kit `v3.5.0` rồi của kit `v3.6.0`
  trên cùng cây ấy, Then số hồ sơ đã dựng bằng số hồ sơ ở trạng thái ấy đếm bằng git trên merge-base ấy (lúc soạn: 123), và
  hai bản thẻ giống nhau từng byte ở mọi hồ sơ.
- AC-8: Given kit theo `KIT_TAG` của việc `gate` trong `ci.yml` ở HEAD và nhánh ở HEAD, When chạy `pre-merge-check.sh .
  --base origin/main` như CI chạy, Then kit chạy là `v3.6.0`, đầu ra có dòng `pre-merge-check: rules ran=<r>` với r > 0, và
  trước chữ ký có ít nhất một dòng `VIOLATION`, mọi dòng đều gọi tên hồ sơ `nang-kit-3-6-0`; sau chữ ký Cổng Bằng chứng cùng
  lệnh 0 dòng `VIOLATION` (đo ở S5 bằng `gate-branch --signed`; CI của PR là chốt). (cross-layer) Và nhật ký việc `gate` của
  lần chạy CI thật trên đầu nhánh PR (đọc bằng `gh run view --log`) mang `KIT_TAG: v3.6.0` và dòng
  `pre-merge-check: rules ran=<r>` với r > 0.
- AC-9: Given nhánh ở HEAD, When chạy `make check`, Then lệnh thoát 0.
- AC-10: Given mỗi phép đo ở `_acceptance/nang-kit-3-6-0/rang/`, When chạy nó trên vật lành rồi trên một bản sao đã phá đúng
  điều nó canh, Then vật lành cho xanh và bản phá cho đỏ với thông điệp ghim trong `evals.yaml`.
- AC-11 (theo lối máy khuyên của Hỏi-2): Given `_acceptance/config.yaml` và mọi `_acceptance/*/evals.yaml` ở HEAD, When
  chạy lệnh kiểm chỉ đọc `so-khoa.cjs --kiem --root .` của `v3.5.0` và của `v3.6.0`, và đọc khoá bằng các bên đọc của hai
  kit, Then cả hai lệnh kiểm thoát 0 với 0 dòng đỏ, 0 cờ vàng; ba khoá kho bật (`route_out_of_contract`,
  `merge_on_signoff`, `red_on_base`) đọc «bật» ở cả hai và `resolveConfigKey` của hai kit cho `true`; sổ khoá của `v3.6.0`
  bằng sổ của `v3.5.0` cộng đúng hai khoá `suites_from_ci`, `suites_from_ci_workflow`, cả hai «vắng — hành vi cũ», và mọi
  khoá chung đọc như nhau; ba khoá bật theo lựa chọn của 3.5.0 (`suites_after_evals`, `duong_nen_doc_lai`, `suite_paths`)
  vẫn vắng; bộ đọc `red_on_base` của cổng (`docKhoaDoSan`) bật ở cả hai kit; `so-khoa.cjs --chuan-hoa` thoát 0; tệp cấu
  hình không đổi; và không `evals.yaml` nào khai trường `carry_inputs`. Hỏi-2 trả «bật» → trước khi S3 chạy, máy sửa
  tiêu chí này (hai khoá mới đọc «bật» với đúng các dòng đã chọn), thêm tiêu chí cho lượt chấm đọc CI, và trình lại.

## Coverage

Phủ theo tệp chạm và bên đọc của từng phần kit đổi; không quét không gian tiêu chí: dòng sổ `descope` «bỏ coverage-scan».

| Tệp hoặc bên đọc | Tiêu chí, hoặc lý do ngoài phạm vi |
| --- | --- |
| `.claude/settings.json` — chợ `delivery-loop` (bên đọc: Claude Code khi mở phiên) | AC-1; máy cài đúng thẻ là việc sau gộp của chủ kho |
| Thẻ `v3.6.0` và sáu `plugin.json` (bên đọc: Claude Code cài chợ theo `ref`) | AC-2 |
| `KIT_TAG` của việc `gate` (bên đọc: CI của mọi PR) | AC-3, AC-8 |
| Bản cài sạch của thẻ — các mục của `kiem-ban-cai` (bước «Cài» của ghi chú phát hành) | AC-4 |
| Lớp chép CI — ba tệp chép lại cùng lượt, khối `INIT-CI-COPY-LIST` 41 tệp (bước «Lớp chép CI») | AC-5 |
| Lõi `acceptance-gate` (`scripts/`, `lib/`): bốn lệnh executor của kho | AC-5 |
| Cổng trước-gộp trên mọi hồ sơ cũ và trên hồ sơ này, khi CI đổi sang `v3.6.0` | AC-6 |
| Thẻ Cổng Bằng chứng của hồ sơ đã ký (bên đọc: người ký; `gate-card.js` đổi ở 3.6.0) | AC-7 |
| Sổ khoá và hai khoá bật theo lựa chọn của 3.6.0; ba khoá của 3.5.0; trường eval `carry_inputs` | AC-11 |
| Bước máy đã thông (`khong-can-nguoi.mjs` mới nạp `doc-ci-trang-thai.cjs` không điều kiện) | Ngoài tiêu chí — cắt có dòng sổ `descope` chờ chủ kho ở Cổng Phạm vi; AC-5 chỉ chứng hai tệp cùng có ở thẻ, không chứng phán quyết của bước. Known limit (6) |
| Lượt chấm S4 (`s4-args.mjs`, `acceptance-verify.js`, `pr-san-sang.mjs` đổi) khi kho không khai khoá | Ngoài tiêu chí — cắt có dòng sổ `descope` chờ chủ kho ở Cổng Phạm vi; bằng chứng duy nhất là AC-1 của TC10 mà kit tự đo trên bộ thử của kit, kho chưa đo trên cấu hình của mình. Known limit (6) |
| Việc `gate` của CI trên chính nhánh này | AC-8 |
| Bộ kiểm của kho | AC-9 |
| Phép đo của hồ sơ | AC-10 |
| Sổ cài plugin của máy (`~/.claude/plugins/`) và bộ tìm gốc kit `tools/kit-root.mjs` | Ngoài phạm vi: mức máy, việc sau gộp của chủ kho; Known limit (1) |

## Out of scope

- Cài, gỡ hay cập nhật plugin trên máy; sửa `~/.claude/settings.json`; đọc `~/.zshrc` hay `.env*`.
- Bật `feature_loop.suites_from_ci`, `feature_loop.suites_from_ci_workflow` (trừ khi Hỏi-2 trả «bật»), ba khoá của 3.5.0
  hay khai `carry_inputs` — hạt giống ở design doc; đổi việc `e2e` của CI sang chạy trên PR; sửa `governance/` hay gói đợt.
- Vẽ lại thẻ hay trang bằng chứng của hồ sơ đã ký; ghim lại hồ sơ đã ký bằng kit 3.6.0 — chỉ ghim lại hồ sơ mà chính PR này
  bị chặn vì nó; sửa kho delivery-loop; đụng nhánh, worktree hay khoá của PR đang mở (#191, #190, #189, #188, #187, #150,
  #146, #141, #121, #112), kể cả bản chép `de-xuat/ci.yml` của #190.
- Gộp PR — chủ kho gộp (PR chạm `.claude/settings.json` và `ci.yml`).

## Notes

- Known limits (khai trước): (1) sổ cài của máy ghi sáu gói 3.4.0 cho thư mục kho này trong khi kho ghim `v3.5.0`; hồ sơ đo
  kit theo thẻ, không đo bản cài, và `tools/kit-root.mjs` ở worktree này trỏ bản cài của máy. (2) Phần «sau chữ ký, 0
  VIOLATION» của AC-8 chỉ đo được sau Cổng Bằng chứng. (3) Không phép đo nào so `_acceptance/config.yaml` của HEAD với
  merge-base: E12 chỉ băm tệp quanh lệnh `--kiem`; lệnh `so-khoa.cjs --chuan-hoa` của E13 đọc tệp rồi in ra stdout, không
  ghi tệp. (4) E11 cần nhánh đã đẩy và CI đã chạy việc `gate` trên đầu nhánh — máy đẩy nhánh (PR nháp) trước S4. (5) Sau khi
  PR này và #190 cùng gộp, bản chép `_acceptance/bo-thu-dang-nhap-duoi-tran/de-xuat/ci.yml` lệch `ci.yml` thật đúng dòng
  `KIT_TAG`; không phép đo nào đọc bản chép ấy. (6) Vòng chạy trên ba bản kit: phiên nạp chữ skill 3.4.0, kịch bản
  chạy từ bộ đệm cài 3.5.0 của máy (thẻ Cổng Phạm vi, lượt chấm), CI và phép đo dùng thẻ `v3.6.0`. Hành vi của lượt chấm và
  bước máy đã thông dưới kit 3.6.0 không có tiêu chí trong vòng này; ở S4 máy sinh tệp args của chính vòng này bằng cả hai
  kit và ghi kết quả so vào báo cáo như một quan sát, không phải tiêu chí.
- Phép đo ở `rang/` tự kéo kit theo thẻ vào thư mục tạm ngoài kho và đối chiếu commit với ma trận.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-06:
  - Ngoài-1: Nhãn câu hỏi ghi lệch giữa bản phản biện, sổ quyết định và thẻ Cổng Phạm vi; nội dung từng câu vẫn ghi rõ ở dòng chốt.
  - Ngoài-2: Một lượt chấm bị ngắt giữa chừng có thể làm các phép đo kéo kit báo đỏ liên tục cho tới khi xoá thư mục tạm.
  - Ngoài-3: Phép đo tệp cấu hình phiên vẫn báo «chỉ đổi một dòng» khi có thêm thay đổi khoảng trắng.
  - Ngoài-4: Phép đo việc kiểm của CI chỉ tìm chữ thẻ trong tệp, nên có thể không báo đỏ nếu CI bị sửa để chạy bản kit khác thẻ đã ghim.
  - Ngoài-5: Hai bài thử chiều đỏ của phép kiểm khoá cấu hình dùng kết quả sửa tay, nên có thể không nhận ra khi kit đổi cách in.
  - Ngoài-6: Hai trong ba bài thử của phép đo bản cài dùng dòng kết quả tự gõ, không phải dòng công cụ thật in ra.
  - Ngoài-7: Một số bài thử chiều đỏ gán tay đầu vào của bộ phán, nên có thể không nhận ra khi công cụ thật đổi cách in.
