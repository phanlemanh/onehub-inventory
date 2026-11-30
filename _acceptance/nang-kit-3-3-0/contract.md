---
schema_version: 1
feature: Nâng kit nghiệm thu từ delivery-loop v3.1.1 lên v3.3.0 — mốc gom vòng vá đợt nen và vòng gốc xanh phải được chứng, ở chợ của phiên và ở việc gate của CI
slug: nang-kit-3-3-0
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-11-30
design_doc: docs/superpowers/specs/2026-11-29-nang-kit-3-3-0-design.md
---

# Acceptance Contract: nang-kit-3-3-0

## Context

Mốc 3.3.0 của `phanlemanh/delivery-loop` gom vòng vá `va-loi-dot-nen` (#56) và vòng gốc `xanh-phai-duoc-chung` (#59) để kho
này nâng kit một lần; kho đang ghim `v3.1.1` ở `.claude/settings.json` dòng 103 và `KIT_TAG` của việc `gate` ở
`.github/workflows/ci.yml` dòng 172, chưa từng nhận `v3.2.0`. Mốc chỉ tính là «được kho nhận» khi một commit trên nhánh
chính kéo kit ở thẻ `v3.3.0`. `.claude/settings.json` thuộc `t3_paths` nên vòng là T3. `ci.yml` máy không được sửa: máy chỉ
áp bản vá một dòng giữ trong hồ sơ khi chủ kho cho (Hỏi-1). Kho không chép lớp CI (việc `gate` kéo kit theo thẻ), nên bước
«chép lại ba tệp lớp CI» của ghi chú phát hành đạt bằng chính việc đổi `KIT_TAG` (AC-5). Thẻ `v3.3.0` chưa có lúc soạn và
gắn ngay sau đó (29/11 ~22:34, bóc `c3db0a5c`); mọi bước đổi ghim vẫn chạy sau Cổng Phạm vi, theo thẻ.

Source input: đề bài `migration/de-bai-inventory-3-3-0.md` (nhánh `chuyen-nha` của kho kit, 29/11) do phiên giữ đợt viết
theo lời chủ kho «Mở phiên mới cài đặt 3.3.0 nâng cấp cho repo inventory»; ghi chú phát hành mục 3.3.0 và 3.2.0 của
`CHANGELOG.md` trên `main` kit (`c3db0a5c`), phần «Kho tiêu thụ làm gì khi nhận» của cả hai; tiền lệ
`_acceptance/nang-kit-3-1-1/`.

## Criteria

- AC-1: Given `.claude/settings.json` ở HEAD và ở `git merge-base HEAD origin/main`, When so hai bản và so với
  `.claude-plugin/marketplace.json` của kit ở thẻ `v3.3.0`, Then hai bản khác nhau đúng một dòng — `"ref": "v3.1.1"` thành
  `"ref": "v3.3.0"` của chợ `delivery-loop` (`github:phanlemanh/delivery-loop`) — và các khoá `…@delivery-loop` đang bật
  đúng bằng tập sáu plugin của chợ ở thẻ ấy.
- AC-2: Given kho `phanlemanh/delivery-loop` trên GitHub, When hỏi thẻ `v3.3.0` (bóc tới commit) và đọc `plugin.json` của
  sáu plugin ở commit ấy, Then thẻ trỏ `c3db0a5c48cdd3f610dc72f0a33269c3d0f66e39`, năm plugin (`acceptance-gate`,
  `feature-loop`, `dispatch`, `roadmap`, `knowledge`) mang bản `3.3.0` và `diagram-design` giữ `3.0.0`.
- AC-3 (chờ Hỏi-1): Given `.github/workflows/ci.yml` ở HEAD và ở merge-base, và `_acceptance/nang-kit-3-3-0/ci-kit-tag.patch`,
  When so hai bản, Then chúng khác nhau đúng một dòng — `KIT_TAG: v3.1.1` thành `KIT_TAG: v3.3.0` trong việc `gate` — và áp
  bản vá lên `ci.yml` của merge-base cho đúng `ci.yml` của HEAD. Hỏi-1 trả «không» → trước khi S3 chạy, AC-3 thu về Known
  limits (anh tự đổi sau gộp), E3 khai `status: not-run`, AC-8 chạy kit theo `KIT_TAG: v3.1.1`; máy sửa hợp đồng và trình lại.
- AC-4: Given một bản kéo kit có thẻ `v3.3.0`, When chạy `kiem-ban-cai.mjs --ref v3.3.0 --root <bản kéo>` lấy từ chính thẻ,
  Then lệnh thoát 0 và dòng cuối là `TỔNG KẾT: ĐẠT 8/8 — v3.3.0 (c3db0a5c) cài đúng tag` (thẻ cố định nên số mục cố định;
  đo 29/11 trên bản kéo ở `c3db0a5c`).
- AC-5: Given kit ở ba thẻ `v3.1.1`, `v3.2.0`, `v3.3.0`, cây ở HEAD và `_acceptance/config.yaml`, When liệt tệp đổi dưới
  `plugins/` giữa `v3.1.1` và `v3.3.0`, đọc khối `INIT-CI-COPY-LIST` của `acceptance-gate/commands/acceptance-init.md` ở
  `v3.3.0`, đọc việc `gate` của `ci.yml` ở HEAD và các lệnh executor của kho ghép vào gốc kit, Then tệp đổi đúng 41 tệp của
  ma trận; ba tệp `lib/evidence-core.cjs`, `lib/out-of-contract.cjs`, `lib/workspace-record.cjs` nằm trong số đổi giữa
  `v3.2.0` và `v3.3.0`; `git ls-files` ở HEAD không có tệp nào trùng tên đích của 39 tệp trong khối (kho không chép lớp CI);
  việc `gate` kéo `refs/tags/$KIT_TAG` và chạy `pre-merge-check.sh` dưới gốc lõi của chính bản kéo; và mỗi lệnh executor
  (bốn lệnh lúc thiết kế: `script.product_map`, `design.floor`, `design.khuon`, `design.ui_check`) chạy một tệp dưới
  `scripts/` hay `lib/` của lõi, có ở `v3.3.0`.
- AC-6: Given cây ở `git merge-base HEAD origin/main` (tính lúc chấm) và nhánh ở HEAD, When chạy cổng trước-gộp với
  `--base <merge-base> --recheck-all` trên merge-base bằng kit `v3.1.1` rồi bằng kit `v3.3.0`, và chạy cổng trên HEAD với `--base origin/main`
  bằng cả hai kit, Then trên merge-base cả hai lượt chạy luật, 0 dòng `VIOLATION`, và thông cùng một tập hồ sơ có số phần tử
  đúng bằng số hồ sơ có `contract.md` ở merge-base (đếm bằng git); trên HEAD hai kit in cùng một tập dòng `OK`/`VIOLATION`.
- AC-7 (theo Hỏi-9): Given mọi hồ sơ `signed-off` hay `machine-cleared` ở cây cố định `7e620f0b` (`origin/main` lúc
  soạn), When dựng thẻ Cổng Bằng chứng của từng hồ sơ bằng
  `gate-card.js` của kit `v3.1.1` rồi của kit `v3.3.0` trên cùng cây, Then số hồ sơ đã dựng bằng số hồ sơ ở trạng thái ấy
  đếm bằng git; hai bản thẻ giống nhau từng byte ở mọi hồ sơ trừ đúng các hồ sơ kê trong ma trận (lúc soạn: một hồ sơ,
  `english-query-words`); và ở mỗi hồ sơ được kê, phần chữ của thẻ chỉ khác ở dòng đếm phép kiểm máy (từ «<a>/<n> … CHƯA
  đạt» thành «<n>/<n> … đều đạt») và một dòng «<m> eval mang kết quả từ lượt trước» thêm vào — không dòng nào khác đổi.
- AC-8: Given kit theo `KIT_TAG` của việc `gate` trong `ci.yml` ở HEAD và nhánh ở HEAD, When chạy `pre-merge-check.sh .
  --base origin/main` như CI chạy, Then kit chạy là `v3.3.0`, đầu ra có dòng `pre-merge-check: rules ran=<r>` với r > 0, và
  trước chữ ký có ít nhất một dòng `VIOLATION`, mọi dòng đều gọi tên hồ sơ `nang-kit-3-3-0`; sau chữ ký Cổng Bằng chứng cùng
  lệnh 0 dòng `VIOLATION` (đo ở S5 bằng `gate-branch --signed`; CI của PR là chốt). (cross-layer) Và nhật ký việc `gate` của
  lần chạy CI thật trên đầu nhánh PR (đọc bằng `gh run view --log`) mang `KIT_TAG: v3.3.0` và dòng
  `pre-merge-check: rules ran=<r>` với r > 0.
- AC-9: Given nhánh ở HEAD, When chạy `make check`, Then lệnh thoát 0.
- AC-10: Given mỗi phép đo ở `_acceptance/nang-kit-3-3-0/rang/`, When chạy nó trên vật lành rồi trên một bản sao đã phá đúng
  điều nó canh, Then vật lành cho xanh và bản phá cho đỏ với thông điệp ghim trong `evals.yaml`.

## Coverage

Phủ theo tệp chạm và bên đọc của từng phần kit đổi; không quét không gian tiêu chí: dòng sổ `descope` «bỏ coverage-scan».

| Tệp hoặc bên đọc | Tiêu chí, hoặc lý do ngoài phạm vi |
| --- | --- |
| `.claude/settings.json` — chợ `delivery-loop` (bên đọc: Claude Code khi mở phiên) | AC-1; máy cài đúng thẻ là Known limit (Hỏi-2) |
| Thẻ `v3.3.0` và sáu `plugin.json` (bên đọc: Claude Code cài chợ theo `ref`) | AC-2 |
| `KIT_TAG` của việc `gate` (bên đọc: CI của mọi PR) | AC-3, AC-8 |
| Bản cài sạch của thẻ — các mục của `kiem-ban-cai` (bước «Cài» của ghi chú phát hành) | AC-4 |
| Lớp chép CI — ba tệp `lib/` đổi ở 3.3.0, khối `INIT-CI-COPY-LIST` (bước «Lớp chép CI») | AC-5 |
| Lõi `acceptance-gate` (`scripts/`, `lib/`): bốn lệnh executor của kho | AC-5 |
| Cổng trước-gộp trên mọi hồ sơ cũ và trên hồ sơ này, khi CI đổi sang `v3.3.0` (luật C8, luật «dòng bị thay») | AC-6 |
| Thẻ Cổng Bằng chứng của hồ sơ đã ký (bên đọc: người ký, `gate-card.js` đổi 130 dòng) | AC-7 |
| Thẻ của hồ sơ đang giữa vòng (#147, #139) | Ngoài tiêu chí: số đo trước/sau ở design doc, trình ở Cổng Phạm vi (Hỏi-3); hai hồ sơ thuộc PR khác, vòng này không sửa |
| `dispatch` — nối lại đợt quá ngưỡng (đổi hành vi 1), `pr-san-sang` bỏ qua T1 (đổi hành vi 2) | Ngoài tiêu chí: không đợt nào chạy ở máy này; nêu ở Cổng Phạm vi, đo ở design doc |
| Máy tự định tuyến thôi ghi mục mức nặng (đổi hành vi 4, `dinh-tuyen-may.cjs`) | Ngoài tiêu chí: số đo lịch sử ở design doc; hồ sơ này T3 nên máy không định tuyến |
| Bảng khoá năm dòng chưa bật | Ngoài tiêu chí: câu trả lời của chủ kho vào sổ quyết định; không khoá nào bật trong PR này |
| Việc `gate` của CI trên chính nhánh này | AC-8 |
| Bộ kiểm của kho | AC-9 |
| Phép đo của hồ sơ | AC-10 |
| Sổ cài plugin của máy (`~/.claude/plugins/`) | Ngoài phạm vi: mức máy, của chủ kho (Hỏi-2) |

## Out of scope

- Cài, gỡ hay cập nhật plugin trên máy; sửa `~/.claude/settings.json`; đọc `~/.zshrc` hay `.env*`.
- Bật khoá nào của bảng khoá, viết `governance/delegation.yaml`, sửa `governance/` hay gói đợt `docs/plan/dot-nen`.
- Ghim lại hồ sơ đã ký bằng kit 3.3.0 — chỉ ghim lại hồ sơ mà chính PR này bị chặn vì nó; sửa kho delivery-loop; đụng PR
  đang mở của kho (#147, #139, #141 và các PR khác).
- Ghim kit vào commit hay nhánh khi thẻ `v3.3.0` chưa có.
- Gộp PR — chỉ khi chủ kho bảo ở phiên này.

## Notes

- Known limits (khai trước): (1) máy này cài kit 3.1.1; phiên làm vòng này và mọi phiên trên máy tới khi chủ kho cài lại theo
  thẻ chạy 3.1.1 — hồ sơ đo kit theo thẻ, không đo bản cài (Hỏi-2). (2) Phần «sau chữ ký, 0 VIOLATION» của AC-8 chỉ đo được
  sau Cổng Bằng chứng. (3) Số đo «bản mới» ở design doc chạy bằng mã ở `c3db0a5c` trước khi có thẻ; AC-2 chốt thẻ bóc đúng
  commit ấy. (4) AC-7 đo trên `7e620f0b`; hồ sơ ký sau commit ấy (như #147 nếu gộp trước) không được AC-7 phủ. (5) E11 cần
  nhánh đã đẩy và CI đã chạy việc `gate` trên đầu nhánh — máy đẩy nhánh (PR nháp) trước S4.
- Phép đo ở `rang/` tự kéo kit theo thẻ vào thư mục tạm ngoài kho và đối chiếu commit với ma trận.
- Known limits — chọn ở Cổng Bằng chứng 2026-11-30:
  - Ngoài-1: Khi CI huỷ một lần chạy cũ vì lần mới bắt đầu, phép đo E11 có thể đọc lần bị huỷ và báo hỏng thay vì «chưa xong»; chạy lại sau khi CI xong thì ra đúng.
  - Ngoài-2: Cùng lỗi với Ngoài-1, ghi từ một lượt soi khác — lần chạy bị huỷ vì lần mới cùng commit vẫn có thể bị đọc như đã xong.
  - Ngoài-3: Bộ hai chiều của phép đo thẻ đã ký chỉ phá vài dạng sai lệch số, chưa phủ mọi dạng; một lần sửa sau có thể làm yếu phép so mà không bài nào đỏ.
  - Ngoài-4: Nhật ký wiki của kho chưa có dòng ghi việc nâng kit lên 3.3.0.
  - Ngoài-5: Phép đo gate-control nhận một lần chạy in `rules ran=0` như đã chạy luật; chỉ xảy ra khi kit hỏng bất thường.
  - Ngoài-7: Lời mô tả chiều đỏ của E8 trong `evals.yaml` nói khác với bài kiểm thực sự chạy.
  - Ngoài-8: Bài E4 (b)/(c) kiểm dòng tổng kết bằng dòng giả mà kiem-ban-cai không bao giờ in; dòng đỏ thật vẫn bị chặn bằng mã thoát.
