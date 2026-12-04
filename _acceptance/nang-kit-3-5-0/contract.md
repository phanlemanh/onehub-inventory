---
schema_version: 1
feature: Nâng kit nghiệm thu từ delivery-loop v3.4.0 lên v3.5.0 — mốc C (bộ test im trước hồ sơ của vòng, đường nền một lần cho một commit, lượt chấm không chạy lại điều đã biết), ở chợ của phiên và ở việc gate của CI
slug: nang-kit-3-5-0
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-04
design_doc: docs/superpowers/specs/2026-12-04-nang-kit-3-5-0-design.md
---

# Acceptance Contract: nang-kit-3-5-0

## Context

Mốc 3.5.0 của `phanlemanh/delivery-loop` (thẻ có chú thích `29bd68d6`, bóc tới commit gộp `1d35cf2b`, 03/12) mang ba hàng
của đợt `moc-c-0212` tới kho tiêu thụ; ghi chú phát hành nêu Inventory là một trong hai kho nhận. Kho đang ghim `v3.4.0` ở
`.claude/settings.json` dòng 105 và `KIT_TAG` của việc `gate` ở `.github/workflows/ci.yml` dòng 223. Mốc chỉ tính là «được
kho nhận» khi một commit trên nhánh chính kéo kit ở thẻ `v3.5.0`. `.claude/settings.json` thuộc `t3_paths` nên vòng là T3.
Máy không sửa `ci.yml` bằng tay: máy giữ bản vá một dòng trong hồ sơ và chỉ áp khi chủ kho cho (Hỏi-1). Kho không chép lớp
CI, nên bước «chép lại `scripts/so-khoa.cjs`» đạt bằng chính việc đổi `KIT_TAG` (AC-5). Ba bề mặt mới của 3.5.0 bật theo lựa
chọn (`feature_loop.duong_nen_doc_lai`, `feature_loop.suite_paths` / `feature_loop.suites_after_evals`, trường eval
`carry_inputs`); vòng này không bật cái nào, và AC-11 chứng kho không khai chúng — nên lỗ đã biết mức nặng của mốc (Ngoài-1
của TC7: eval mang sang theo băm mất lời khai giới hạn) không chạm kho. Không có đợt Điều phối nào đang chạy (`trong-dot.mjs`
không in gì, 04/12).

Source input: lời giao của phiên giám sát 04/12 («Nâng kit nghiệm thu của kho này từ delivery-loop `v3.4.0` lên `v3.5.0`,
theo đúng tiền lệ vòng `nang-kit-3-4-0`»; chủ kho đã đồng ý «làm tiếp»); mục 3.5.0 của `CHANGELOG.md` ở thẻ `v3.5.0` của kit,
phần «Kho tiêu thụ làm gì khi nhận»; tiền lệ `_acceptance/nang-kit-3-4-0/`.

## Criteria

- AC-1: Given `.claude/settings.json` ở HEAD và ở `git merge-base HEAD origin/main`, When so hai bản và so với
  `.claude-plugin/marketplace.json` của kit ở thẻ `v3.5.0`, Then hai bản khác nhau đúng một dòng — `"ref": "v3.4.0"` thành
  `"ref": "v3.5.0"` của chợ `delivery-loop` (`github:phanlemanh/delivery-loop`) — và các khoá `…@delivery-loop` đang bật
  đúng bằng tập sáu plugin của chợ ở thẻ ấy.
- AC-2: Given kho `phanlemanh/delivery-loop` trên GitHub, When hỏi thẻ `v3.5.0` (bóc tới commit) và đọc `plugin.json` của
  sáu plugin ở commit ấy, Then thẻ trỏ `1d35cf2b0d55a280e3dd0d30f6decc4107bcd0e6`, năm plugin (`acceptance-gate`,
  `feature-loop`, `dispatch`, `roadmap`, `knowledge`) mang bản `3.5.0` và `diagram-design` giữ `3.0.0`.
- AC-3 (chờ Hỏi-1): Given `.github/workflows/ci.yml` ở HEAD và ở merge-base, và `_acceptance/nang-kit-3-5-0/ci-kit-tag.patch`,
  When so hai bản, Then chúng khác nhau đúng một dòng — `KIT_TAG: v3.4.0` thành `KIT_TAG: v3.5.0` trong việc `gate` — và áp
  bản vá lên `ci.yml` của merge-base cho đúng `ci.yml` của HEAD. Hỏi-1 trả «không» → trước khi S3 chạy, AC-3 thu về Known
  limits (anh tự đổi sau gộp), E3 khai `status: not-run`, AC-8 và E11 chạy kit theo `KIT_TAG: v3.4.0`; máy sửa hợp đồng và
  trình lại.
- AC-4: Given một bản kéo kit có thẻ `v3.5.0`, When chạy `kiem-ban-cai.mjs --ref v3.5.0 --root <bản kéo>` lấy từ chính thẻ,
  Then lệnh thoát 0 và dòng cuối là `TỔNG KẾT: ĐẠT 8/8 — v3.5.0 (1d35cf2b) cài đúng tag` (đo 04/12 trên bản kéo thẻ thật).
- AC-5: Given kit ở hai thẻ `v3.4.0`, `v3.5.0`, cây ở HEAD và `_acceptance/config.yaml`, When liệt tệp đổi dưới `plugins/`
  giữa hai thẻ, đọc khối `INIT-CI-COPY-LIST` của `acceptance-gate/commands/acceptance-init.md` ở cả hai thẻ, đọc việc `gate`
  của `ci.yml` ở HEAD và các lệnh executor của kho ghép vào gốc kit, Then tệp đổi đúng 14 tệp của ma trận; tệp duy nhất ghi
  chú phát hành dặn chép lại (`scripts/so-khoa.cjs`) nằm trong số ấy, đã có ở `v3.4.0`, và nằm trong khối chép; khối chép
  giống nhau ở hai thẻ (40 tệp); `git ls-files` ở HEAD không có tệp nào trùng tên đích của khối (kho không chép lớp CI);
  việc `gate` kéo `refs/tags/$KIT_TAG` và chạy `pre-merge-check.sh` dưới gốc lõi của chính bản kéo; và mỗi lệnh executor
  (bốn lệnh: `script.product_map`, `design.floor`, `design.khuon`, `design.ui_check`) chạy một tệp dưới `scripts/` hay
  `lib/` của lõi, có ở `v3.5.0`.
- AC-6: Given cây ở `git merge-base HEAD origin/main` (tính lúc chấm) và nhánh ở HEAD, When chạy cổng trước-gộp với
  `--base <merge-base> --recheck-all` trên merge-base bằng kit `v3.4.0` rồi bằng kit `v3.5.0`, và chạy cổng trên HEAD với
  `--base origin/main` bằng cả hai kit, Then trên merge-base cả hai lượt chạy luật, 0 dòng `VIOLATION`, và thông cùng một
  tập hồ sơ có số phần tử đúng bằng số hồ sơ có `contract.md` ở merge-base (đếm bằng git); trên HEAD hai kit in cùng một
  tập dòng `OK`/`VIOLATION`.
- AC-7 (theo dòng mặc-ký nhận thẻ đã ký): Given mọi hồ sơ `signed-off` hay `machine-cleared` ở cây cố định `890d1c3f` (`origin/main` lúc soạn),
  When dựng thẻ Cổng Bằng chứng của từng hồ sơ bằng `gate-card.js` của kit `v3.4.0` rồi của kit `v3.5.0` trên cùng cây, Then
  số hồ sơ đã dựng bằng số hồ sơ ở trạng thái ấy đếm bằng git (lúc soạn: 112); hai bản thẻ giống nhau từng byte ở mọi hồ sơ
  trừ đúng các hồ sơ kê trong ma trận (lúc soạn: 2 — `do-hydrate-khong-theo-tran`, `roadmap-merge-driver`), và tập ấy bằng
  tập hồ sơ tính lại từ cây theo luật của kit (trạng thái `verified` hay `machine-cleared` và `duong-nen.md` mang `nen: do`
  hay `nen: dang-do` — không đọc thẻ); và ở mỗi hồ sơ được kê, phần chữ của thẻ mới đúng bằng thẻ cũ cộng một khối «Nền hạ
  tầng» chèn liền một chỗ — không dòng nào của thẻ cũ đổi hay mất, nên phán quyết không đổi.
- AC-8: Given kit theo `KIT_TAG` của việc `gate` trong `ci.yml` ở HEAD và nhánh ở HEAD, When chạy `pre-merge-check.sh .
  --base origin/main` như CI chạy, Then kit chạy là `v3.5.0`, đầu ra có dòng `pre-merge-check: rules ran=<r>` với r > 0, và
  trước chữ ký có ít nhất một dòng `VIOLATION`, mọi dòng đều gọi tên hồ sơ `nang-kit-3-5-0`; sau chữ ký Cổng Bằng chứng cùng
  lệnh 0 dòng `VIOLATION` (đo ở S5 bằng `gate-branch --signed`; CI của PR là chốt). (cross-layer) Và nhật ký việc `gate` của
  lần chạy CI thật trên đầu nhánh PR (đọc bằng `gh run view --log`) mang `KIT_TAG: v3.5.0` và dòng
  `pre-merge-check: rules ran=<r>` với r > 0.
- AC-9: Given nhánh ở HEAD, When chạy `make check`, Then lệnh thoát 0.
- AC-10: Given mỗi phép đo ở `_acceptance/nang-kit-3-5-0/rang/`, When chạy nó trên vật lành rồi trên một bản sao đã phá đúng
  điều nó canh, Then vật lành cho xanh và bản phá cho đỏ với thông điệp ghim trong `evals.yaml`.
- AC-11: Given `_acceptance/config.yaml` và mọi `_acceptance/*/evals.yaml` ở HEAD, When chạy lệnh kiểm chỉ đọc
  `so-khoa.cjs --kiem --root .` của `v3.4.0` và của `v3.5.0`, và đọc khoá bằng các bên đọc của hai kit, Then cả hai lệnh kiểm
  thoát 0 với 0 dòng đỏ, 0 cờ vàng; ba khoá kho bật (`route_out_of_contract`, `merge_on_signoff`, `red_on_base`) đọc «bật» ở
  cả hai và `resolveConfigKey` của hai kit cho `true`; sổ khoá của `v3.5.0` bằng sổ của `v3.4.0` cộng đúng ba khoá
  `suites_after_evals`, `duong_nen_doc_lai`, `suite_paths`, cả ba «vắng — hành vi cũ», và mọi khoá chung đọc như nhau; bộ đọc
  `red_on_base` của cổng (`docKhoaDoSan`) bật ở cả hai kit; `so-khoa.cjs --chuan-hoa` thoát 0; tệp cấu hình không đổi; và
  không `evals.yaml` nào khai trường `carry_inputs`.

## Coverage

Phủ theo tệp chạm và bên đọc của từng phần kit đổi; không quét không gian tiêu chí: dòng sổ `descope` «bỏ coverage-scan».

| Tệp hoặc bên đọc | Tiêu chí, hoặc lý do ngoài phạm vi |
| --- | --- |
| `.claude/settings.json` — chợ `delivery-loop` (bên đọc: Claude Code khi mở phiên) | AC-1; máy cài đúng thẻ là việc sau gộp của chủ kho |
| Thẻ `v3.5.0` và sáu `plugin.json` (bên đọc: Claude Code cài chợ theo `ref`) | AC-2 |
| `KIT_TAG` của việc `gate` (bên đọc: CI của mọi PR) | AC-3, AC-8 |
| Bản cài sạch của thẻ — các mục của `kiem-ban-cai` (bước «Cài» của ghi chú phát hành) | AC-4 |
| Lớp chép CI — `so-khoa.cjs`, khối `INIT-CI-COPY-LIST` 40 tệp (bước «Lớp chép CI») | AC-5 |
| Lõi `acceptance-gate` (`scripts/`, `lib/`): bốn lệnh executor của kho | AC-5 |
| Cổng trước-gộp trên mọi hồ sơ cũ và trên hồ sơ này, khi CI đổi sang `v3.5.0` | AC-6 |
| Thẻ Cổng Bằng chứng của hồ sơ đã ký (bên đọc: người ký; `gate-card.js` thêm khối «Nền hạ tầng» — NV2) | AC-7 |
| Thẻ Cổng Phạm vi «Nền: đang đo» và phiên trình thẻ không chờ nền (NV2, đổi hành vi không qua khoá) | Ngoài tiêu chí: hành vi của bước thiết kế từ vòng sau; nêu ở design doc. Thẻ của vòng này dựng từ bộ đệm cài `acceptance-gate/3.5.0` (nội dung khớp `git archive v3.5.0`, đo 04/12) — không eval nào ghi lại điều ấy: Known limit (6) |
| Sổ khoá và ba khoá bật theo lựa chọn của 3.5.0; trường eval `carry_inputs` và lỗ Ngoài-1 của TC7 | AC-11 |
| Lượt chấm S4 (`s4-args.mjs`, `carry-plan.mjs`, `acceptance-verify.js` đổi) khi kho không khai gì | Ngoài tiêu chí riêng: kit chứng «giống bản trước từng byte» (AC-7 của TC7); lượt chấm của vòng này chạy Workflow từ bộ đệm cài `feature-loop/3.5.0` — không eval nào ghi lại điều ấy: Known limit (6) |
| Việc `gate` của CI trên chính nhánh này | AC-8 |
| Bộ kiểm của kho | AC-9 |
| Phép đo của hồ sơ | AC-10 |
| Bộ tìm gốc kit `tools/kit-root.mjs` (bên đọc: bốn lệnh executor của kho khi `CLAUDE_PLUGIN_ROOT` vắng) — ở worktree này trỏ bản cài 3.3.0 | Ngoài phạm vi: sổ cài của máy; Known limit (1) |
| Sổ cài plugin của máy (`~/.claude/plugins/`) | Ngoài phạm vi: mức máy, việc sau gộp của chủ kho |

## Out of scope

- Cài, gỡ hay cập nhật plugin trên máy; sửa `~/.claude/settings.json`; đọc `~/.zshrc` hay `.env*`.
- Bật `feature_loop.duong_nen_doc_lai`, `feature_loop.suite_paths`, `feature_loop.suites_after_evals` hay khai `carry_inputs`
  — hạt giống ở design doc; khai `feature_loop.review_skill` hay `known_limits.*`; sửa `governance/` hay gói đợt.
- Vẽ lại thẻ hay trang bằng chứng của hồ sơ đã ký; ghim lại hồ sơ đã ký bằng kit 3.5.0 — chỉ ghim lại hồ sơ mà chính PR này
  bị chặn vì nó; sửa kho delivery-loop; đụng PR đang mở của kho (#169, #150, #146, #141, #139, #121, #112).
- Gộp PR — chủ kho gộp (PR chạm `.claude/settings.json` và `ci.yml`).

## Notes

- Known limits (khai trước): (1) máy này đã cài sáu gói 3.5.0 cho thư mục kho chính và ở mức người dùng, nhưng sổ cài ghi
  commit `78f52224` (nhánh chính kit, sau thẻ hai commit chỉ đổi tài liệu, nội dung gói khớp thẻ — đo 04/12), và sổ cài còn
  dòng 3.3.0 cho đúng thư mục worktree của vòng này, nên `tools/kit-root.mjs` ở worktree này trỏ bản 3.3.0; hồ sơ đo kit theo
  thẻ, không đo bản cài. (2) Phần «sau chữ ký, 0 VIOLATION» của AC-8 chỉ đo được sau Cổng Bằng chứng. (3) AC-7 đo trên
  `890d1c3f`; hồ sơ ký sau commit ấy không được AC-7 phủ. (4) E11 cần nhánh đã đẩy và CI đã chạy việc `gate` trên đầu nhánh
  — máy đẩy nhánh (PR nháp) trước S4. (5) AC-11 chứng kho không khai `carry_inputs` ở HEAD; vòng sau khai trường ấy cho eval có
  `expected_exit` khác 0 thì gặp lỗ Ngoài-1 của TC7 tới khi kit vá — đường lui là `--no-carry` của `s4-args.mjs`. (6) Thẻ Cổng Phạm vi và lượt chấm của vòng này chạy từ bộ đệm cài 3.5.0 của máy, không từ
  bản kéo theo thẻ; nội dung bộ đệm khớp `git archive v3.5.0` (đo 04/12) nhưng không eval nào ghi lại bản kit đã dựng thẻ
  và đã chấm — hành vi NV2 trên thẻ Cổng Phạm vi và TC7 của lượt chấm không có tiêu chí trong vòng này.
- Phép đo ở `rang/` tự kéo kit theo thẻ vào thư mục tạm ngoài kho và đối chiếu commit với ma trận.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-04:
  - Ngoài-1: Sổ quyết định không có dòng riêng ghi lời «có» của chủ kho cho bản vá CI (Hỏi-1) và cho thẻ đã ký đổi (Hỏi-4); lời ấy nằm trong câu duyệt Cổng Phạm vi.
  - Ngoài-2: Phép so cổng trước-gộp có thể báo xanh khi cả hai bản kit không chạy luật nào; kiểm tra khác của vòng vẫn bắt ca ấy.
  - Ngoài-4: Bài đỏ E5 (b) cấy tệp vào đường dò phụ, nên có thể bỏ sót ca kho chép nhầm một tệp kit vào đúng tên đích.
  - Ngoài-5: Đối chứng dương của E6 so kit v3.5.0 với chính nó, chưa chứng bài bắt được khác biệt thật giữa hai bản kit.
  - Ngoài-6: Phép đo cài đặt đọc bản nền từ gốc cố định, có thể so sai thư mục nếu dùng cho bản sao khác.
