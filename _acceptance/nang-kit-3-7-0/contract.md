---
schema_version: 1
feature: Nâng kit nghiệm thu từ delivery-loop v3.6.0 lên v3.7.0 — mốc E (máy chấm phụ, ghim lại theo phần đổi và ở đầu hàng gộp, bật theo lựa chọn; vòng này không bật), ở chợ của phiên và ở việc gate của CI
slug: nang-kit-3-7-0
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-09
design_doc: docs/superpowers/specs/2026-12-09-nang-kit-3-7-0-design.md
---

# Acceptance Contract: nang-kit-3-7-0

## Context

Mốc 3.7.0 của `phanlemanh/delivery-loop` (thẻ có chú thích `093d89db`, bóc tới `b80a7fe3`, 09/12) mang tới kho tiêu thụ
khe máy chấm phụ, ghim lại ở đầu hàng gộp và theo phần đổi — đều bật theo lựa chọn; ghi chú phát hành nêu Inventory là kho
nhận và dặn nâng kit TRƯỚC, bật khoá SAU. Kho đang ghim `v3.6.0` ở `.claude/settings.json` và `KIT_TAG` của việc `gate` ở
`.github/workflows/ci.yml`. Mốc chỉ tính là «được kho nhận» khi một commit trên nhánh chính kéo kit ở thẻ `v3.7.0`.
`.claude/settings.json` thuộc `t3_paths` nên vòng là T3. Máy không commit `ci.yml`: bản vá một dòng nằm trong hồ sơ và chủ
kho tự áp; hợp đồng soạn theo lối máy khuyên của Hỏi-1 — chủ kho áp trên nhánh này trước bước chấm. Vòng chạy trên Mac mini,
không thuộc đợt Điều phối nào; mini không đẩy và không đăng nhập GitHub.

Source input: lời giao của phiên Studio 09/12 (chủ kho chọn chạy vòng trên mini); mục 3.7.0 của `CHANGELOG.md` ở thẻ
`v3.7.0` của kit, phần «Kho tiêu thụ làm gì khi nhận»; tiền lệ `_acceptance/nang-kit-3-6-0/`.

## Criteria

- AC-1: Given `.claude/settings.json` ở HEAD và ở `git merge-base HEAD origin/main`, When so hai bản và so với
  `.claude-plugin/marketplace.json` của kit ở thẻ `v3.7.0`, Then hai bản khác nhau đúng một dòng — `"ref": "v3.6.0"` thành
  `"ref": "v3.7.0"` của chợ `delivery-loop` (`github:phanlemanh/delivery-loop`) — và các khoá `…@delivery-loop` đang bật
  đúng bằng tập sáu plugin của chợ ở thẻ ấy.
- AC-2: Given kho `phanlemanh/delivery-loop` trên GitHub, When hỏi thẻ `v3.7.0` (bóc tới commit) và đọc `plugin.json` của
  sáu plugin ở commit ấy, Then thẻ trỏ `b80a7fe3caf7e447ed41e1fcf7c95d8a27031899`, năm plugin (`acceptance-gate`,
  `feature-loop`, `dispatch`, `roadmap`, `knowledge`) mang bản `3.7.0` và `diagram-design` giữ `3.0.0`.
- AC-3 (theo Hỏi-1): Given `.github/workflows/ci.yml` ở HEAD và ở merge-base, và `_acceptance/nang-kit-3-7-0/ci-kit-tag.patch`,
  When so hai bản, Then chúng khác nhau đúng một dòng — `KIT_TAG: v3.6.0` thành `KIT_TAG: v3.7.0` trong việc `gate` — và áp
  bản vá lên `ci.yml` của merge-base cho đúng `ci.yml` của HEAD. Hỏi-1 trả «áp trên PR» → trước khi S3 chạy, máy sửa tiêu chí
  này (đo bản vá trên `ci.yml` của merge-base; `ci.yml` của HEAD bằng merge-base), AC-8 chạy cổng bằng kit bản vá đặt, thêm
  Known limit «ghim lại sau khi áp», và trình lại.
- AC-4: Given một bản kéo kit có thẻ `v3.7.0`, When chạy `kiem-ban-cai.mjs --ref v3.7.0 --root <bản kéo>` lấy từ chính thẻ,
  Then lệnh thoát 0 và dòng tổng kết là `ĐẠT n/n — v3.7.0 (b80a7fe3) cài đúng tag` với n đúng bằng số mục ghim trong ma trận.
- AC-5: Given kit ở hai thẻ `v3.6.0`, `v3.7.0`, cây ở HEAD và `_acceptance/config.yaml`, When liệt tệp đổi dưới `plugins/`
  giữa hai thẻ, đọc khối `INIT-CI-COPY-LIST` của `acceptance-gate/commands/acceptance-init.md` ở cả hai thẻ, đọc việc `gate`
  của `ci.yml` ở HEAD và các lệnh executor của kho ghép vào gốc kit, Then tệp đổi đúng 38 tệp của ma trận; hai tệp ghi chú
  phát hành dặn chép lại (`scripts/so-khoa.cjs`, `scripts/hop-thu/hinh-dang.mjs`) nằm trong số ấy, có ở `v3.6.0` và nằm trong
  khối chép; khối chép của `v3.7.0` bằng khối của `v3.6.0` (41 tệp); `git ls-files` ở HEAD không có tệp nào trùng tên đích
  của khối; việc `gate` kéo `refs/tags/$KIT_TAG` và chạy `pre-merge-check.sh` dưới gốc lõi của chính bản kéo; và mỗi lệnh
  executor (bốn lệnh: `script.product_map`, `design.floor`, `design.khuon`, `design.ui_check`) chạy một tệp dưới `scripts/`
  hay `lib/` của lõi, có ở `v3.7.0`.
- AC-6: Given cây ở `git merge-base HEAD origin/main` (tính lúc chấm) và nhánh ở HEAD, When chạy cổng trước-gộp với
  `--base <merge-base> --recheck-all` trên merge-base bằng kit `v3.6.0` rồi bằng kit `v3.7.0`, và chạy cổng trên HEAD với
  `--base origin/main` bằng cả hai kit, Then trên merge-base cả hai lượt chạy luật, 0 dòng `VIOLATION`, và thông cùng một
  tập hồ sơ có số phần tử đúng bằng số hồ sơ có `contract.md` ở merge-base (đếm bằng git); trên HEAD hai kit in cùng một
  tập dòng `OK`/`VIOLATION`.
- AC-7: Given mọi hồ sơ `signed-off` hay `machine-cleared` ở merge-base của nhánh với `origin/main` tính lúc chấm, When dựng
  thẻ Cổng Bằng chứng của từng hồ sơ bằng `gate-card.js` của kit `v3.6.0` rồi của kit `v3.7.0` trên cùng cây ấy, Then số hồ
  sơ đã dựng bằng số hồ sơ ở trạng thái ấy đếm bằng git trên merge-base ấy, và hai bản thẻ giống nhau từng byte ở mọi hồ sơ.
- AC-8: Given kit theo `KIT_TAG` của việc `gate` trong `ci.yml` ở HEAD và nhánh ở HEAD, When chạy `pre-merge-check.sh .
  --base origin/main` như CI chạy, Then kit chạy là `v3.7.0`, đầu ra có dòng `pre-merge-check: rules ran=<r>` với r > 0, và
  trước chữ ký có ít nhất một dòng `VIOLATION`, mọi dòng đều gọi tên hồ sơ `nang-kit-3-7-0`; sau chữ ký Cổng Bằng chứng cùng
  lệnh 0 dòng `VIOLATION` (đo ở S5 bằng `gate-branch --signed`, trên mini). (cross-layer) Nhật ký việc `gate` của lần chạy
  CI thật trên đầu nhánh PR không đo được ở mini (E11 khai không chạy); CI của PR là chốt.
- AC-9: Given nhánh ở HEAD, When chạy `make check`, Then lệnh thoát 0.
- AC-10: Given mỗi phép đo ở `_acceptance/nang-kit-3-7-0/rang/`, When chạy nó trên vật lành rồi trên một bản sao đã phá đúng
  điều nó canh, Then vật lành cho xanh và bản phá cho đỏ với thông điệp ghim trong `evals.yaml`.
- AC-11: Given `_acceptance/config.yaml`, mọi `_acceptance/*/evals.yaml` và ba gói đợt `docs/plan/*/dieu-phoi.config.json`
  ở HEAD, When chạy lệnh kiểm chỉ đọc `so-khoa.cjs --kiem --root .` của `v3.6.0` và của `v3.7.0`, đọc khoá bằng các bên đọc
  của hai kit, kiểm từng gói đợt bằng bộ kiểm cấu hình của dispatch ở hai thẻ, và chạy `vung-phu-kho.cjs --base <merge-base>`
  của `v3.7.0`, Then cả hai lệnh kiểm khoá thoát 0 với 0 dòng đỏ, 0 cờ vàng; các khoá kho bật đọc «bật» ở cả hai; sổ khoá
  của `v3.7.0` bằng sổ của `v3.6.0` cộng đúng các dòng mới của mốc, mọi dòng mới «vắng — hành vi cũ», và mọi khoá chung đọc
  như nhau; hai khoá bật theo lựa chọn của 3.6.0 và ba của 3.5.0 vẫn vắng; tệp cấu hình không đổi; không `evals.yaml` nào
  khai `carry_inputs`; ba gói đợt qua bộ kiểm của cả hai thẻ và không khai `ghim_lai_chi_dau_hang_gop`, `may_phu`, `lan_db`,
  `suc_khoe.ap_luc_can_so_do`; và `vung-phu-kho.cjs` thoát 0.

## Coverage

Phủ theo tệp chạm và bên đọc của từng phần kit đổi; không quét không gian tiêu chí: dòng sổ `descope` «bỏ coverage-scan».

| Tệp hoặc bên đọc | Tiêu chí, hoặc lý do ngoài phạm vi |
| --- | --- |
| `.claude/settings.json` — chợ `delivery-loop` (bên đọc: Claude Code khi mở phiên) | AC-1; máy cài đúng thẻ là việc sau gộp của chủ kho |
| Thẻ `v3.7.0` và sáu `plugin.json` (bên đọc: Claude Code cài chợ theo `ref`) | AC-2 |
| `KIT_TAG` của việc `gate` (bên đọc: CI của mọi PR; eval `nk30_settings` của `nang-kit-3-0`) | AC-3, AC-8 |
| Bản cài sạch của thẻ — các mục của `kiem-ban-cai` (bước «Cài» của ghi chú phát hành) | AC-4 |
| Lớp chép CI — hai tệp chép lại, khối `INIT-CI-COPY-LIST` 41 tệp | AC-5 |
| Lõi `acceptance-gate` (`scripts/`, `lib/`): bốn lệnh executor của kho | AC-5 |
| Cổng trước-gộp trên mọi hồ sơ cũ và trên hồ sơ này, khi CI đổi sang `v3.7.0` | AC-6 |
| Thẻ Cổng Bằng chứng của hồ sơ đã ký (bên đọc: người ký) | AC-7 |
| Sổ khoá: hai khoá `config.yaml` và các khoá gói đợt mới của 3.7.0; khoá bật theo lựa chọn của 3.5.0, 3.6.0; trường `carry_inputs` | AC-11 |
| Gói đợt của kho (bên đọc: bộ phát lịch dispatch khi mở đợt) | AC-11 |
| Luật eval phủ cả kho (`vung-phu-kho.cjs`, `s4-args.mjs` của 3.7.0 ở kho khai `stale_scope: paths`) | AC-11 |
| Việc `gate` của CI trên chính nhánh này | AC-8 (phần nhật ký CI: Known limit (3)) |
| Bộ kiểm của kho | AC-9 |
| Phép đo của hồ sơ | AC-10 |
| Bốn đổi hành vi không qua khoá (ảnh ui-check, chẩn đoán đợt, lệnh gộp, dừng cả cây) | Ngoài tiêu chí — cắt có dòng sổ `descope`; Known limit (5) |
| Sổ cài plugin của máy (`~/.claude/plugins/`) và bộ tìm gốc kit `tools/kit-root.mjs` | Ngoài phạm vi: mức máy, việc sau gộp của chủ kho; Known limit (1) |

## Out of scope

- Cài, gỡ hay cập nhật plugin trên máy nào; sửa `~/.claude/settings.json`; đọc `.env*`.
- Bật bất kỳ khoá nào của 3.7.0 (`pre_push_premerge`, `repin_scope`, `ghim_lai_chi_dau_hang_gop`, `may_phu`, `lan_db`,
  `suc_khoe.ap_luc_can_so_do`), của 3.6.0 hay 3.5.0, hay khai `carry_inputs` — ba khoá đầu của phiên `bat-may-phu` đi PR riêng
  từ nhánh `claude/may-cham-phu-tu-dong` sau khi PR này gộp; sửa `governance/` hay gói đợt.
- Vẽ lại thẻ hay trang bằng chứng của hồ sơ đã ký; ghim lại hồ sơ đã ký; đổi `paths: ["**"]` của hồ sơ đã ký; sửa kho
  delivery-loop; đụng worktree hay nhánh của phiên khác trên mini.
- Đẩy nhánh, mở hay gộp PR — phiên Studio đẩy và mở PR, chủ kho gộp (PR chạm `.claude/settings.json` và `ci.yml`).

## Notes

- Known limits (khai trước): (1) mini cài sáu gói 3.6.0 — đúng bản kho đang ghim; hồ sơ đo kit theo thẻ, không đo bản cài.
  (2) Phần «sau chữ ký, 0 VIOLATION» của AC-8 chỉ đo được sau Cổng Bằng chứng. (3) Mini không đăng nhập GitHub và không đẩy:
  E11 (nhật ký việc `gate` của CI trên đầu nhánh) khai không chạy; CI của PR là chốt. (4) Không phép đo nào so
  `_acceptance/config.yaml` của HEAD với merge-base ngoài băm quanh lệnh `--kiem` của E12. (5) Bốn đổi hành vi không qua khoá
  của 3.7.0 không có tiêu chí; kit đo chúng trên hồ sơ của kit, đợt đầu sau khi máy cài 3.7.0 là phép thử thật. (6) Mini
  không xem được PR đang mở chạm cùng tệp; phiên Studio xem lúc mở PR.
  (7) Ký ở mini rồi đẩy ở Studio: nếu trước khi gộp phải gộp nhánh chính vào nhánh, commit gộp chạm `paths` phủ cả kho
  của E8, E9 nên hồ sơ hoá cũ; phiên Studio fetch, so nhánh chính với merge-base lúc chấm, và ghim lại trước khi mở PR khi
  phải gộp.
- Phép đo ở `rang/` tự kéo kit theo thẻ vào thư mục tạm ngoài kho và đối chiếu commit với ma trận.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-10:
  - Ngoài-2: Một số ghi chú trong hồ sơ nghiệm thu còn nói bản vá việc `gate` của CI chưa được áp, trong khi chủ kho đã áp; kết quả kiểm tra không đổi.
  - Ngoài-3: Phép kiểm cổng (E6) chỉ so số lượng hồ sơ được duyệt chứ không so từng hồ sơ, nên trong ca hiếm một hồ sơ bị bỏ sót vẫn có thể báo đạt.
  - Ngoài-4: Phép kiểm cấu hình (E1) có thể so sai mốc khi chạy trên một bản sao khác của kho; với cách chạy hiện nay kết quả vẫn đúng.
