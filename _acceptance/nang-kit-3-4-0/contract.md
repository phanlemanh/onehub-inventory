---
schema_version: 1
feature: Nâng kit nghiệm thu từ delivery-loop v3.3.0 lên v3.4.0 — mốc B (sổ khoá một nguồn, ảnh ui-check trên thẻ ký, sổ giới hạn có ngưỡng, vá điều phối), ở chợ của phiên và ở việc gate của CI
slug: nang-kit-3-4-0
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-02
design_doc: docs/superpowers/specs/2026-12-02-nang-kit-3-4-0-design.md
---

# Acceptance Contract: nang-kit-3-4-0

## Context

Mốc 3.4.0 của `phanlemanh/delivery-loop` (PR 76, commit gộp `a31a44a7`, 02/12) mang bốn hàng của đợt `moc-b-2911` tới kho
tiêu thụ; ghi chú phát hành nêu Inventory là một trong hai kho nhận. Kho đang ghim `v3.3.0` ở `.claude/settings.json` dòng
103 và `KIT_TAG` của việc `gate` ở `.github/workflows/ci.yml` dòng 175. Mốc chỉ tính là «được kho nhận» khi một commit trên
nhánh chính kéo kit ở thẻ `v3.4.0`. `.claude/settings.json` thuộc `t3_paths` nên vòng là T3. `ci.yml` máy không được sửa:
máy chỉ áp bản vá một dòng giữ trong hồ sơ khi chủ kho cho (Hỏi-3). Kho không chép lớp CI (việc `gate` kéo kit theo thẻ),
nên bước «chép lại năm tệp» của ghi chú phát hành đạt bằng chính việc đổi `KIT_TAG` (AC-5). Kho viết ba khoá tên cũ
(`ngoai_n_tu_dinh_tuyen`, `gop_theo_loi_ky`, `do_san_tren_nen`); 3.4.0 đọc tên cũ kèm cờ vàng (AC-11). Thẻ `v3.4.0` chưa có lúc soạn; gắn 02/12 04:20Z, bóc tới `a31a44a7` (đã kiểm). Đợt «nen» đóng 02/12 10:45, trước khi đổi ghim — ghi chú phát hành dặn «nâng khi kho không có đợt Điều phối nào đang chạy». Mọi bước đổi ghim chạy sau Cổng Phạm vi, theo thẻ.

Source input: lời chủ kho 02/12 «Hiện nay delivery-loop (Kit) đã có version mới nhất, tôi muốn cập nhật để chuẩn bị cho đợt
chạy tới.» và lựa chọn «Đóng đợt rồi nâng», chuyển qua phiên điều phối; ghi chú phát hành mục 3.4.0 của `CHANGELOG.md` trên
`main` kit (`a31a44a7`), phần «Kho tiêu thụ làm gì khi nhận»; tiền lệ `_acceptance/nang-kit-3-3-0/`.

## Criteria

- AC-1: Given `.claude/settings.json` ở HEAD và ở `git merge-base HEAD origin/main`, When so hai bản và so với
  `.claude-plugin/marketplace.json` của kit ở thẻ `v3.4.0`, Then hai bản khác nhau đúng một dòng — `"ref": "v3.3.0"` thành
  `"ref": "v3.4.0"` của chợ `delivery-loop` (`github:phanlemanh/delivery-loop`) — và các khoá `…@delivery-loop` đang bật
  đúng bằng tập sáu plugin của chợ ở thẻ ấy.
- AC-2: Given kho `phanlemanh/delivery-loop` trên GitHub, When hỏi thẻ `v3.4.0` (bóc tới commit) và đọc `plugin.json` của
  sáu plugin ở commit ấy, Then thẻ trỏ `a31a44a73bf2add1f880300d23cf5e99d6d4d93f`, năm plugin (`acceptance-gate`,
  `feature-loop`, `dispatch`, `roadmap`, `knowledge`) mang bản `3.4.0` và `diagram-design` giữ `3.0.0`.
- AC-3 (chờ Hỏi-3): Given `.github/workflows/ci.yml` ở HEAD và ở merge-base, và `_acceptance/nang-kit-3-4-0/ci-kit-tag.patch`,
  When so hai bản, Then chúng khác nhau đúng một dòng — `KIT_TAG: v3.3.0` thành `KIT_TAG: v3.4.0` trong việc `gate` — và áp
  bản vá lên `ci.yml` của merge-base cho đúng `ci.yml` của HEAD. Hỏi-3 trả «không» → trước khi S3 chạy, AC-3 thu về Known
  limits (anh tự đổi sau gộp), E3 khai `status: not-run`, AC-8 và E11 chạy kit theo `KIT_TAG: v3.3.0`; máy sửa hợp đồng và
  trình lại.
- AC-4: Given một bản kéo kit có thẻ `v3.4.0`, When chạy `kiem-ban-cai.mjs --ref v3.4.0 --root <bản kéo>` lấy từ chính thẻ,
  Then lệnh thoát 0 và dòng cuối là `TỔNG KẾT: ĐẠT 8/8 — v3.4.0 (a31a44a7) cài đúng tag` (đo 02/12 trên bản kéo thẻ thật, thẻ có
  chú thích `f002497f` bóc tới `a31a44a7`).
- AC-5: Given kit ở hai thẻ `v3.3.0`, `v3.4.0`, cây ở HEAD và `_acceptance/config.yaml`, When liệt tệp đổi dưới `plugins/`
  giữa hai thẻ, đọc khối `INIT-CI-COPY-LIST` của `acceptance-gate/commands/acceptance-init.md` ở `v3.4.0`, đọc việc `gate`
  của `ci.yml` ở HEAD và các lệnh executor của kho ghép vào gốc kit, Then tệp đổi đúng 40 tệp của ma trận; năm tệp ghi chú
  phát hành dặn chép lại (`lib/do-san-tren-nen.cjs`, `lib/evidence-core.cjs`, `scripts/hop-thu/hinh-dang.mjs`,
  `scripts/pre-merge-check.sh`, `scripts/so-khoa.cjs`) nằm trong số ấy, `so-khoa.cjs` không có ở `v3.3.0`, và cả năm nằm
  trong khối 40 tệp; `git ls-files` ở HEAD không có tệp nào trùng tên đích của khối (kho không chép lớp CI); việc `gate` kéo
  `refs/tags/$KIT_TAG` và chạy `pre-merge-check.sh` dưới gốc lõi của chính bản kéo; và mỗi lệnh executor (bốn lệnh:
  `script.product_map`, `design.floor`, `design.khuon`, `design.ui_check`) chạy một tệp dưới `scripts/` hay `lib/` của lõi,
  có ở `v3.4.0`.
- AC-6: Given cây ở `git merge-base HEAD origin/main` (tính lúc chấm) và nhánh ở HEAD, When chạy cổng trước-gộp với
  `--base <merge-base> --recheck-all` trên merge-base bằng kit `v3.3.0` rồi bằng kit `v3.4.0`, và chạy cổng trên HEAD với
  `--base origin/main` bằng cả hai kit, Then trên merge-base cả hai lượt chạy luật, 0 dòng `VIOLATION`, và thông cùng một
  tập hồ sơ có số phần tử đúng bằng số hồ sơ có `contract.md` ở merge-base (đếm bằng git); trên HEAD hai kit in cùng một
  tập dòng `OK`/`VIOLATION`.
- AC-7 (theo Hỏi-4, mặc-ký): Given mọi hồ sơ `signed-off` hay `machine-cleared` ở cây cố định `47a61c12` (`origin/main` lúc soạn),
  When dựng thẻ Cổng Bằng chứng của từng hồ sơ bằng `gate-card.js` của kit `v3.3.0` rồi của kit `v3.4.0` trên cùng cây, Then
  số hồ sơ đã dựng bằng số hồ sơ ở trạng thái ấy đếm bằng git; hai bản thẻ giống nhau từng byte ở mọi hồ sơ trừ đúng các hồ
  sơ có khung ảnh ui-check kê trong ma trận (lúc soạn: 35 trên 104), và tập ấy bằng tập hồ sơ có khung tính lại từ cây theo luật khung của kit (không đọc thẻ); và ở mỗi hồ sơ được kê, phần chữ của thẻ mới đúng bằng
  thẻ cũ cộng một dòng «Khung ảnh ui-check — …» — không dòng nào của thẻ cũ đổi hay mất, nên phán quyết không đổi.
- AC-8: Given kit theo `KIT_TAG` của việc `gate` trong `ci.yml` ở HEAD và nhánh ở HEAD, When chạy `pre-merge-check.sh .
  --base origin/main` như CI chạy, Then kit chạy là `v3.4.0`, đầu ra có dòng `pre-merge-check: rules ran=<r>` với r > 0, và
  trước chữ ký có ít nhất một dòng `VIOLATION`, mọi dòng đều gọi tên hồ sơ `nang-kit-3-4-0`; sau chữ ký Cổng Bằng chứng cùng
  lệnh 0 dòng `VIOLATION` (đo ở S5 bằng `gate-branch --signed`; CI của PR là chốt). (cross-layer) Và nhật ký việc `gate` của
  lần chạy CI thật trên đầu nhánh PR (đọc bằng `gh run view --log`) mang `KIT_TAG: v3.4.0` và dòng
  `pre-merge-check: rules ran=<r>` với r > 0.
- AC-9: Given nhánh ở HEAD, When chạy `make check`, Then lệnh thoát 0.
- AC-10: Given mỗi phép đo ở `_acceptance/nang-kit-3-4-0/rang/`, When chạy nó trên vật lành rồi trên một bản sao đã phá đúng
  điều nó canh, Then vật lành cho xanh và bản phá cho đỏ với thông điệp ghim trong `evals.yaml`.
- AC-11: Given `_acceptance/config.yaml` ở HEAD viết ba khoá tên cũ `feature_loop.ngoai_n_tu_dinh_tuyen`,
  `feature_loop.gop_theo_loi_ky`, `feature_loop.do_san_tren_nen` (đều `true`), When chạy lệnh kiểm chỉ đọc
  `so-khoa.cjs --kiem --root .` của `v3.4.0` và đọc từng khoá bằng các bên đọc của hai kit, Then lệnh kiểm thoát 0, đọc ba
  khoá thành `route_out_of_contract`, `merge_on_signoff`, `red_on_base` đều «bật», in đúng một cờ vàng mỗi tên cũ, 0 dòng đỏ,
  và tệp cấu hình không đổi; `resolveConfigKey` của `v3.3.0` (tên cũ) và của `v3.4.0` (tên mới và tên cũ) cho cùng `true` ở
  cả ba khoá; bộ đọc `red_on_base` của cổng (`docKhoaDoSan`) bật ở cả hai kit; `so-khoa.cjs --chuan-hoa` trên cấu hình thoát
  0; và cùng bộ đọc của `v3.4.0` khi thiếu `so-khoa.cjs` cạnh `lib/` (bản chép CI thiếu tệp) đọc khoá thành tắt — đúng điều
  ghi chú phát hành cảnh báo, mà kho tránh được vì CI kéo trọn kit (AC-5).

## Coverage

Phủ theo tệp chạm và bên đọc của từng phần kit đổi; không quét không gian tiêu chí: dòng sổ `descope` «bỏ coverage-scan».

| Tệp hoặc bên đọc | Tiêu chí, hoặc lý do ngoài phạm vi |
| --- | --- |
| `.claude/settings.json` — chợ `delivery-loop` (bên đọc: Claude Code khi mở phiên) | AC-1; máy cài đúng thẻ là việc sau gộp của chủ kho |
| Thẻ `v3.4.0` và sáu `plugin.json` (bên đọc: Claude Code cài chợ theo `ref`) | AC-2 |
| `KIT_TAG` của việc `gate` (bên đọc: CI của mọi PR) | AC-3, AC-8 |
| Bản cài sạch của thẻ — các mục của `kiem-ban-cai` (bước «Cài» của ghi chú phát hành) | AC-4 |
| Lớp chép CI — năm tệp, gồm `so-khoa.cjs` mới, khối `INIT-CI-COPY-LIST` 40 tệp (bước «Lớp chép CI») | AC-5 |
| Lõi `acceptance-gate` (`scripts/`, `lib/`): bốn lệnh executor của kho | AC-5 |
| Cổng trước-gộp trên mọi hồ sơ cũ và trên hồ sơ này, khi CI đổi sang `v3.4.0` (luật hai-tên, luật quy trình soát kho) | AC-6 |
| Thẻ Cổng Bằng chứng của hồ sơ đã ký (bên đọc: người ký; `gate-card.js` thêm dòng khung ảnh — AN1) | AC-7 |
| Trang bằng chứng `evidence-page.html` của hồ sơ đã ký (AN1 nhúng ảnh khi vẽ lại) | Ngoài tiêu chí: trang chỉ đổi khi được vẽ lại; vòng không vẽ lại trang nào; nêu ở design doc |
| Ba khoá tên cũ — lệnh kiểm `so-khoa --kiem`, `resolveConfigKey`, bộ đọc `red_on_base` của cổng, bộ đọc bash (V2a) | AC-11 |
| Khoá mới `feature_loop.review_skill`, `known_limits.*` (V2a, DL5) | Ngoài tiêu chí: kho không khai (Hỏi-2); khoá vắng là hành vi cũ — AC-7 đo thẻ ra từng byte ở hồ sơ không khung |
| Gói `dispatch` — từ chối dãy mã `G`, `rut`, `gop --ngoai-hang`, tin «→ G» (DP9) | Ngoài tiêu chí: không đợt nào chạy lúc nâng (đổi ghim chờ đợt «nen» đóng); gói đợt kế chưa có — tránh mã dãy `G` nằm ở việc sau gộp của design doc |
| Việc `gate` của CI trên chính nhánh này | AC-8 |
| Bộ kiểm của kho | AC-9 |
| Phép đo của hồ sơ | AC-10 |
| Sổ cài plugin của máy (`~/.claude/plugins/`) | Ngoài phạm vi: mức máy, việc sau gộp của chủ kho |

## Out of scope

- Cài, gỡ hay cập nhật plugin trên máy; sửa `~/.claude/settings.json`; đọc `~/.zshrc` hay `.env*`.
- Đổi ba khoá sang tên tiếng Anh; khai `feature_loop.review_skill` hay `known_limits.*`; sửa `governance/` hay gói đợt.
- Vẽ lại thẻ hay trang bằng chứng của hồ sơ đã ký; ghim lại hồ sơ đã ký bằng kit 3.4.0 — chỉ ghim lại hồ sơ mà chính PR này
  bị chặn vì nó; sửa kho delivery-loop; đụng PR đang mở của kho (#163, #141, #139 và các PR khác).
- Ghim kit vào commit hay nhánh khi thẻ `v3.4.0` chưa có; đổi ghim khi đợt «nen» chưa đóng.
- Gộp PR — chủ kho gộp (PR chạm `.claude/settings.json` và `ci.yml`).

## Notes

- Known limits (khai trước): (1) máy này cài kit 3.3.0; phiên làm vòng này và mọi phiên trên máy tới khi chủ kho cài lại theo
  thẻ chạy 3.3.0 — hồ sơ đo kit theo thẻ, không đo bản cài. (2) Phần «sau chữ ký, 0 VIOLATION» của AC-8 chỉ đo được sau Cổng
  Bằng chứng. (3) Số đo «bản mới» ở design doc chạy bằng mã ở `a31a44a7` mang thẻ cục bộ, trước khi có thẻ thật (cờ
  `NK340_PRETAG=1` của `rang/kit.mjs`; lượt chấm không đặt cờ này); AC-2 chốt thẻ bóc đúng commit ấy. (4) AC-7 đo trên
  `47a61c12`; hồ sơ ký sau commit ấy không được AC-7 phủ. (5) E11 cần nhánh đã đẩy và CI đã chạy việc `gate` trên đầu nhánh —
  máy đẩy nhánh (PR nháp) trước S4. (6) Ba khoá tên cũ giữ nguyên (Hỏi-1): lệnh kiểm `so-khoa --kiem` in ba cờ vàng tới khi
  kho đổi tên trong một vòng riêng.
- Phép đo ở `rang/` tự kéo kit theo thẻ vào thư mục tạm ngoài kho và đối chiếu commit với ma trận.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-02:
  - Ngoài-1: Nếu một lần chạy kiểm tra bị ngắt giữa chừng, các lần kiểm tra sau sẽ báo lỗi khó hiểu cho đến khi ai đó xoá thư mục tạm bằng tay. Kết quả kiểm tra lúc chạy bình thường không bị ảnh hưởng.
  - Ngoài-2: Sau một lần kiểm tra bị ngắt giữa chừng, nhiều phép đo của đợt nâng cấp sẽ báo lỗi cho đến khi xoá thư mục tạm bằng tay. Lần chạy sạch vẫn cho kết quả đúng.
  - Ngoài-3: Phép kiểm tra chỉ soi một trong ba chỗ dùng lại bản kéo kit. Nếu hai chỗ còn lại bị đổi về cách cũ thì phép kiểm tra vẫn báo xanh, nên có thể lọt một bản kéo giả mà không ai thấy.
  - Ngoài-4: Nhật ký ghi lại việc chủ kho duyệt có vài mốc giờ sai lệch khoảng nửa tiếng so với lúc thực tế ghi. Ai đọc lại lịch sử để đối chiếu sẽ thấy giờ không khớp.
  - Ngoài-7: Việc nâng kit chưa được ghi vào nhật ký thay đổi của kho, nên người sau tra lịch sử sẽ không thấy mục này. Chức năng không bị ảnh hưởng.
  - Ngoài-8: Phép kiểm việc kéo kit của CI có thể bỏ sót một lỗi hiếm khi kéo đúng bản kit nhưng chạy nhầm thư mục khác. Hiện CI vẫn chạy đúng.
  - Ngoài-9: Một nhánh kiểm về cách cổng đọc cấu hình chưa có ca thử cố ý làm hỏng, nên nếu nhánh đó hỏng thật thì phép kiểm có thể không báo. Hiện nó đang đọc đúng.
  - Ngoài-10: Ca thử xác nhận phép so sánh hai bản kit lại so kết quả với chính nó nên luôn xanh, chưa chứng minh phép so sánh đúng trên dữ liệu hai bản thật. Phép đo chính vẫn chạy trên hai bản thật.
  - Ngoài-11: Một phép so sánh cổng giữa hai bản kit có thể coi là đạt khi cổng không chạy luật nào. Phép đo chính về số luật đã chạy vẫn đòi lớn hơn không.
