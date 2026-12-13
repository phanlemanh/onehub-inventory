---
schema_version: 1
feature: Nâng kit nghiệm thu từ delivery-loop v3.7.0 lên v3.8.0 — mốc F (đợt vá nhiều máy của gói Điều phối; ba khoá bật theo lựa chọn, vòng này không bật), ở chợ của phiên và ở việc gate của CI
slug: nang-kit-3-8-0
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config]
status: implemented
approved_by: Manh Phan
approved_at: 2026-12-13
design_doc: docs/superpowers/specs/2026-12-13-nang-kit-3-8-0-design.md
---

# Acceptance Contract: nang-kit-3-8-0

## Context

Mốc 3.8.0 của `phanlemanh/delivery-loop` (ghi chú phát hành 12/12) mang tới kho tiêu thụ tám hàng của đợt vá nhiều máy
của gói Điều phối và ba khoá bật theo lựa chọn; ghi chú nêu Inventory là kho nhận và dặn nâng kit TRƯỚC, bật khoá SAU. Kho
đang ghim `v3.7.0` ở `.claude/settings.json` và `KIT_TAG` của việc `gate` ở `.github/workflows/ci.yml`. Mốc chỉ tính là
«được kho nhận» khi một commit trên nhánh chính kéo kit ở thẻ `v3.8.0`. `.claude/settings.json` thuộc `t3_paths` nên vòng
là T3. Máy không sửa `ci.yml`: bản vá một dòng nằm trong hồ sơ và chủ kho tự áp trên nhánh trước bước chấm, theo lối chủ kho
đã chọn ở Hỏi-1 của `nang-kit-3-7-0`. Vòng chạy trên MacBook Pro, không thuộc đợt Điều phối nào, và dùng chung khoá chấm
cấp máy với đợt `dieu-phoi-macbook` đang chạy.

Source input: lời giao của phiên giám sát 13/12 (chủ kho: «Kiểm tra và nâng cấp mốc kit cho onehub inventory»); mục 3.8.0
của `CHANGELOG.md` của kit, phần «Kho tiêu thụ làm gì khi nhận»; tiền lệ `_acceptance/nang-kit-3-7-0/`.

## Criteria

- AC-1: Given `.claude/settings.json` ở HEAD và ở `git merge-base HEAD origin/main`, When so hai bản và so với
  `.claude-plugin/marketplace.json` của kit ở thẻ `v3.8.0`, Then hai bản khác nhau đúng một dòng — `"ref": "v3.7.0"` thành
  `"ref": "v3.8.0"` của chợ `delivery-loop` (`github:phanlemanh/delivery-loop`) — và các khoá `…@delivery-loop` đang bật
  đúng bằng tập sáu plugin của chợ ở thẻ ấy.
- AC-2: Given kho `phanlemanh/delivery-loop` trên GitHub, When hỏi thẻ `v3.8.0` (bóc tới commit) và đọc `plugin.json` của
  sáu plugin ở commit ấy, Then thẻ trỏ `5c653064c0b02051ab89f3ba820b9fbab4951f77` (thẻ có chú thích `60ff3d64`), năm plugin (`acceptance-gate`, `feature-loop`, `dispatch`, `roadmap`,
  `knowledge`) mang bản `3.8.0` và `diagram-design` giữ `3.0.0`; thẻ vắng hay trỏ commit khác thì phép đo đỏ và
  không chấm tiếp.
- AC-3: Given `.github/workflows/ci.yml` ở HEAD và ở merge-base, và `_acceptance/nang-kit-3-8-0/ci-kit-tag.patch`, When so
  hai bản, Then chúng khác nhau đúng một dòng — `KIT_TAG: v3.7.0` thành `KIT_TAG: v3.8.0` trong việc `gate` — và áp bản vá
  lên `ci.yml` của merge-base cho đúng `ci.yml` của HEAD.
- AC-4: Given một bản kéo kit có thẻ `v3.8.0`, When chạy `kiem-ban-cai.mjs --ref v3.8.0 --root <bản kéo>` lấy từ chính thẻ,
  Then lệnh thoát 0 và dòng tổng kết là `ĐẠT n/n — v3.8.0 (<sha8>) cài đúng tag` với n đúng bằng số mục ghim trong ma trận.
- AC-5: Given kit ở hai thẻ `v3.7.0`, `v3.8.0`, cây ở HEAD và `_acceptance/config.yaml`, When liệt tệp đổi dưới `plugins/`
  giữa hai thẻ, đọc khối `INIT-CI-COPY-LIST` của `acceptance-gate/commands/acceptance-init.md` ở cả hai thẻ, đọc việc `gate`
  của `ci.yml` ở HEAD và các lệnh executor của kho ghép vào gốc kit, Then tệp đổi đúng 24 tệp của ma trận; hai tệp ghi chú
  phát hành dặn chép lại (`scripts/so-khoa.cjs`, `scripts/hop-thu/hinh-dang.mjs`) nằm trong số ấy, có ở `v3.7.0` và nằm trong
  khối chép; khối chép của `v3.8.0` bằng khối của `v3.7.0` (41 tệp); `git ls-files` ở HEAD không có tệp nào trùng tên đích
  của khối; việc `gate` kéo `refs/tags/$KIT_TAG` và chạy `pre-merge-check.sh` dưới gốc lõi của chính bản kéo; và mỗi lệnh
  executor (bốn lệnh: `script.product_map`, `design.floor`, `design.khuon`, `design.ui_check`) chạy một tệp dưới `scripts/`
  hay `lib/` của lõi, có ở `v3.8.0`.
- AC-6: Given cây ở `git merge-base HEAD origin/main` (tính lúc chấm) và nhánh ở HEAD, When chạy cổng trước-gộp với
  `--base <merge-base> --recheck-all` trên merge-base bằng kit `v3.7.0` rồi bằng kit `v3.8.0`, và chạy cổng trên HEAD với
  `--base origin/main` bằng cả hai kit, Then trên merge-base cả hai lượt chạy luật, 0 dòng `VIOLATION`, và thông cùng một
  tập hồ sơ có số phần tử đúng bằng số hồ sơ có `contract.md` ở merge-base (đếm bằng git); trên HEAD hai kit in cùng một
  tập dòng `OK`/`VIOLATION`.
- AC-7: Given mọi hồ sơ `signed-off` hay `machine-cleared` ở merge-base của nhánh với `origin/main` tính lúc chấm, When dựng
  thẻ Cổng Bằng chứng của từng hồ sơ bằng `gate-card.js` của kit `v3.7.0` rồi của kit `v3.8.0` trên cùng cây ấy, Then số hồ
  sơ đã dựng bằng số hồ sơ ở trạng thái ấy đếm bằng git trên merge-base ấy, và hai bản thẻ giống nhau từng byte ở mọi hồ sơ.
- AC-8: Given kit theo `KIT_TAG` của việc `gate` trong `ci.yml` ở HEAD và nhánh ở HEAD, When chạy `pre-merge-check.sh .
  --base origin/main` như CI chạy, Then kit chạy là `v3.8.0`, đầu ra có dòng `pre-merge-check: rules ran=<r>` với r > 0, và
  trước chữ ký có ít nhất một dòng `VIOLATION`, mọi dòng đều gọi tên hồ sơ `nang-kit-3-8-0`; sau chữ ký Cổng Bằng chứng cùng
  lệnh 0 dòng `VIOLATION` (đo ở S5 bằng `gate-branch --signed`). (cross-layer) Nhật ký việc `gate` của lần chạy CI thật trên
  đầu nhánh PR chạy với `KIT_TAG v3.8.0` và in `rules ran=<r>` với r > 0 — đo ở S5 sau khi đẩy bằng E11 (`ci-run.mjs`, khai
  không chạy ở S4 vì lần chạy ấy chỉ có sau khi đẩy); E11 thoát khác 0 thì PR không xin lời gộp.
- AC-9: Given nhánh ở HEAD, When chạy `make check`, Then lệnh thoát 0.
- AC-10: Given mỗi phép đo ở `_acceptance/nang-kit-3-8-0/rang/`, When chạy nó trên vật lành rồi trên một bản sao đã phá đúng
  điều nó canh, Then vật lành cho xanh và bản phá cho đỏ với thông điệp ghim trong `evals.yaml`.
- AC-11: Given `_acceptance/config.yaml`, mọi `_acceptance/*/evals.yaml` và ba gói đợt `docs/plan/*/dieu-phoi.config.json`
  ở HEAD, When chạy lệnh kiểm chỉ đọc `so-khoa.cjs --kiem --root .` của `v3.7.0` và của `v3.8.0`, đọc khoá bằng các bên đọc
  của hai kit, kiểm từng gói đợt bằng bộ kiểm cấu hình của dispatch ở hai thẻ, và chạy `vung-phu-kho.cjs --base <merge-base>`
  của `v3.8.0`, Then cả hai lệnh kiểm khoá thoát 0 với 0 dòng đỏ, 0 cờ vàng; năm khoá kho bật đọc «bật» và `repin_retry: 1`,
  `repin_scope: diff` đọc đúng giá trị ở cả hai kit; sổ khoá của `v3.8.0` bằng sổ của `v3.7.0` cộng đúng
  `feature_loop.suite_long_running`, «vắng — hành vi cũ», và mọi khoá chung đọc như nhau; bốn khoá bật theo lựa chọn của
  3.6.0 và 3.5.0 kho để vắng vẫn vắng; tệp cấu hình không đổi; không `evals.yaml` nào khai `carry_inputs`; ba gói đợt qua
  bộ kiểm của cả hai thẻ và không khai `gop_tha_o_do_san`, `luoi_gop_nhanh`; và `vung-phu-kho.cjs` thoát 0.

## Coverage

Phủ theo tệp chạm và bên đọc của từng phần kit đổi; không quét không gian tiêu chí: dòng sổ `descope` «bỏ coverage-scan».

| Tệp hoặc bên đọc | Tiêu chí, hoặc lý do ngoài phạm vi |
| --- | --- |
| `.claude/settings.json` — chợ `delivery-loop` (bên đọc: Claude Code khi mở phiên) | AC-1; máy cài đúng thẻ là việc sau gộp |
| Thẻ `v3.8.0` và sáu `plugin.json` (bên đọc: Claude Code cài chợ theo `ref`) | AC-2 |
| `KIT_TAG` của việc `gate` (bên đọc: CI của mọi PR; eval `nk30_settings` của `nang-kit-3-0`) | AC-3, AC-8 |
| Bản cài sạch của thẻ — các mục của `kiem-ban-cai` (bước «Cài» của ghi chú phát hành) | AC-4 |
| Lớp chép CI — hai tệp chép lại, khối `INIT-CI-COPY-LIST` 41 tệp | AC-5 |
| Lõi `acceptance-gate` (`scripts/`, `lib/`): bốn lệnh executor của kho | AC-5 |
| Cổng trước-gộp trên mọi hồ sơ cũ và trên hồ sơ này, khi CI đổi sang `v3.8.0` | AC-6 |
| Thẻ Cổng Bằng chứng của hồ sơ đã ký (bên đọc: người ký) | AC-7 |
| Sổ khoá: khoá `config.yaml` mới của 3.8.0, năm khoá đã bật và hai khoá có giá trị của kho; khoá bật theo lựa chọn của 3.5.0, 3.6.0; trường `carry_inputs` | AC-11 |
| Gói đợt của kho và hai khoá gói đợt mới (bên đọc: bộ phát lịch dispatch khi mở đợt) | AC-11 |
| Luật eval phủ cả kho (`vung-phu-kho.cjs`, `s4-args.mjs` ở kho khai `stale_scope: paths`) | AC-11 |
| Việc `gate` của CI trên chính nhánh này | AC-8 (phần nhật ký CI: Known limit (3)) |
| Bộ kiểm của kho | AC-9 |
| Phép đo của hồ sơ | AC-10 |
| Sáu đổi hành vi không qua khoá (mục bấm gộp, hàng chờ khoá chấm cấp máy, hàng «sau» ra ngoài đợt, soát máy phụ, số ký → gộp, khuôn luật đợt) | Ngoài tiêu chí — cắt có dòng sổ `descope`; Known limit (5) |
| Sổ cài plugin của máy (`~/.claude/plugins/`) và lệnh `kiem-ban-cai --may` | Ngoài phạm vi: mức máy, việc sau gộp; Known limit (1) |

## Out of scope

- Cài, gỡ hay cập nhật plugin trên máy nào; sửa `~/.claude/settings.json`; đọc `.env*`.
- Bật bất kỳ khoá nào của 3.8.0 (`gop_tha_o_do_san`, `luoi_gop_nhanh`, `feature_loop.suite_long_running`), hay khoá bật
  theo lựa chọn nào khác kho đang để vắng; khai `carry_inputs`; sửa `governance/` hay gói đợt.
- Chạm thư mục `.acceptance-runs/dieu-phoi-*` của đợt đang chạy, nhắn lệnh cho dãy của đợt, nâng lõi đợt hay mở lại phiên
  dãy — ba bước sau gộp là việc của giám sát đợt.
- Vẽ lại thẻ hay trang bằng chứng của hồ sơ đã ký; ghim lại hồ sơ đã ký; sửa kho delivery-loop.
- Gộp PR — PR hạng high, chủ kho gộp; không bật tự gộp.

## Notes

- Known limits (khai trước): (1) máy cài sáu gói 3.7.0 — đúng bản kho đang ghim; hồ sơ đo kit theo thẻ, không đo bản cài;
  `kiem-ban-cai --may --ref v3.8.0` chỉ đạt sau khi máy cài 3.8.0, tức sau gộp. (2) Phần «sau chữ ký, 0 VIOLATION» của AC-8
  chỉ đo được sau Cổng Bằng chứng. (3) E11 (nhật ký việc `gate` của CI trên đầu nhánh) khai không chạy ở S4: lần chạy ấy chỉ
  có sau khi đẩy; nó chạy ở S5 sau chữ ký, nên bằng chứng của nó không nằm trong báo cáo đã ký mà ở mô tả PR. (4) Không phép đo nào so `_acceptance/config.yaml` của HEAD với merge-base ngoài băm quanh
  lệnh `--kiem` của E12. (5) Sáu đổi hành vi không qua khoá của 3.8.0 không có tiêu chí; kit đo chúng trên hồ sơ của kit,
  đợt đầu chạy bằng 3.8.0 là phép thử thật. Mục bấm gộp của NM8 không có khoá tắt: chi phí của nó (thêm lời gọi `gh`, hãm
  60 giây mỗi PR đã ký chạm vùng cấm — tối đa 60 lời gọi một giờ cho mỗi PR như vậy, trên hạn mức GitHub chung của hai máy)
  đi kèm lệnh nâng chủ kho đã giao; lối duy nhất tránh nó là không nâng. (6) Nếu trước khi gộp phải gộp nhánh chính vào nhánh, commit gộp chạm `paths`
  phủ cả kho của E8, E9 nên hồ sơ hoá cũ và phải ghim lại.
- Sáu đổi hành vi không qua khoá (ghi chú phát hành): (1) mục bấm gộp của NM8 — mặc định, không có khoá tắt: đợt cho tự
  gộp có PR đã ký chạm vùng cấm nhận một mục chờ người trên hộp quyết định, và bộ phát lịch thêm lời gọi `gh` mỗi PR như vậy
  (hãm 60 giây mỗi PR); (2) máy chạy từ hai đợt: hàng chờ khoá chấm cấp máy theo giờ xin (NM3) — mọi đợt trên máy nên cùng
  bản; (3) hàng khai «sau» ra ngoài đợt tự được giao khi hàng kia đã gộp (NM1); (4) đợt khai `may_phu`: thêm cờ vàng soát
  máy phụ, mỗi lần thức `--nhe` một lệnh SSH (NM12); (5) lệnh đếm đợt: hàng có commit sau chữ ký có số ký → gộp (NM10); (6)
  đợt mở bằng bản này nhận khuôn luật đợt mới (NM9).
- Phép đo ở `rang/` tự kéo kit theo thẻ vào thư mục tạm ngoài kho và đối chiếu commit với ma trận.
