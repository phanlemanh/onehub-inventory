---
schema_version: 1
feature: Nâng bộ setup repo-setup từ 0.10.3 lên 0.11.0 theo mốc kit 3.3 — lấy công cụ mới (thẻ tự chủ, việc ngoài kho, tách sổ thuật ngữ và phép kiểm mô hình), giữ bản của kho cho quyền phiên, luật, governance/ và bảng quyền 0016; wiki_lint.py gộp hai phía
slug: upgrade-repo-setup-0-11-0
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config, ci]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-01
design_doc: docs/superpowers/specs/2026-12-01-upgrade-repo-setup-0-11-0-design.md
---

# Acceptance Contract: upgrade-repo-setup-0-11-0

## Context

Thay đổi đã nằm sẵn trên nhánh `chore/repo-setup-0.11.0` của PR #153. Hai commit, cắt từ `main` ở `d6f095ec` (merge của
PR 149):

- `32de8561` — đầu ra của `apply.py` từ thẻ `repo-setup-v0.11.0` của phanlemanh/repo-standards (commit `9bb5896f`), sau
  khi phiên giám sát gỡ năm tệp bị đánh dấu;
- `5f9cd6ff` — một mục nhật ký wiki.

Kho đang ở 0.10.3, nên vòng này mang ba bản: 0.10.4, 0.10.5 và 0.11.0. Đây là vòng nâng theo mốc của quyết định 0046:
kit 3.3 vừa về kho (PR 148).

**0.11.0 và hai bản trước nó làm gì** (CHANGELOG của repo-standards):

- 0.10.4: đọc cách gộp của kho có sẵn thay vì ghi `squash`; chú thích về đường ống tác tử trong tệp chính sách chỉ nói
  khi kho có đường ống ấy.
- 0.10.5: thẻ tự chủ (`make autonomy`); công cụ việc ngoài kho (`tools/outside.py`, `make outside`, `ops/outside.toml`,
  `governance/outside.toml`); skill `autonomy-change`; bản mẫu `.claude/settings.json` cấp team bỏ hai lệnh cấm sửa
  `.github/workflows/` và `governance/`.
- 0.11.0: tách phần thuật ngữ của sổ cái sang `tools/ledgers_glossary.py`; tách phép kiểm mô hình sang
  `tools/ontology_checks.py`; mô hình hiểu `scope` (own/all), `status: planned` và khối `states`; bộ sinh mã và bộ kiểm
  wiki báo lỗi bằng câu thay cho traceback; `wiki_lint.py` có `not_drawn`.

Trên nền, `apply.py` của thẻ tạo 11 tệp, cập nhật 10, gộp 3 và đánh dấu 5. PR lấy 19 tệp đúng như thẻ ghi, gộp tay
`tools/wiki_lint.py`, ghi `.repo-setup.json`, và **giữ bản của kho** cho chín tệp:

| Tệp | Vì sao giữ |
| --- | --- |
| `.claude/settings.json` | Phía 0.11.0 bỏ hai lệnh cấm `Edit(./.github/workflows/**)` và `Edit(./governance/**)`: lấy vào là nới quyền của phiên, mà AGENTS.md cấm tự nới quyền. |
| `AGENTS.md` | Luật của chủ kho. Phía 0.11.0 đổi luật «không sửa `.github/workflows/` hay `governance/`» thành «máy soạn PR riêng, code owner quyết», và thêm hai mục mới (thẻ tự chủ, việc ngoài kho). Giữ hay lấy một phần là Hỏi-3. |
| `governance/autonomy.yaml` | `governance/` là của chủ kho. |
| `governance/outside.toml` | Như trên. Không commit; mục của nó đã bỏ khỏi `files` của `.repo-setup.json`, nên lần nâng sau vẫn đặt được tệp. |
| `tools/ontology_actions.py` | 0.11.0 hiểu `scope` (own/all) và `states` khác bảng quyền của quyết định 0016 (company/own, cửa api/db). |
| `.claude/rules/ontology.md`, `ontology/README.md`, `ontology/entities/_template.yaml`, `.claude/skills/ontology-add/SKILL.md` | Bốn tài liệu mô tả mô hình 0.11.0. Lấy tài liệu mới mà giữ bộ kiểm cũ thì hai bên nói ngược nhau. |

`tools/wiki_lint.py` gộp cả hai phía của khối bị đánh dấu: giữ `check_decision_numbers` của kho và thêm `not_drawn` của
0.11.0. `tools/ontology_checks.py` có trong PR nhưng chưa được gọi.

`tools/**` và `mk/**` thuộc `risk_tiers.t3_paths`, nên hồ sơ là T3. Hồ sơ chấm sau khi làm, như các vòng nâng trước;
lịch sử giữ nguyên: không force-push, không amend.

Source input: brief của phiên giám sát (2026-12-01), mô tả PR #153, CHANGELOG và cây của thẻ `repo-setup-v0.11.0`,
quyết định 0046 và hồ sơ `upgrade-repo-setup-0-10-3`. Phản biện context sạch ở `gap-probe.md`.

## Hỏi (chỉ chủ kho trả lời, ở Gate 1)

- **Hỏi-1: anh có muốn tự thêm `governance/outside.toml` không?** Tệp chứa danh mục lệnh mà `make outside` được chạy
  (GitHub, biến, khoá). Thiếu nó thì `make outside` không có lệnh nào để chạy; mọi thứ khác của kho không đổi. Máy khuyên
  **chưa thêm trong PR này**: kho đang làm việc ngoài kho theo runbook `docs/van-hanh/README.md` và quyền thường trực trong
  AGENTS.md, chưa có hàng nào trong `ops/outside.toml` dùng tới. Khi muốn dùng, anh thêm tệp từ gói bằng một commit riêng
  (thư mục của anh), hoặc bảo máy mở PR riêng cho anh gộp. Đảo được: thêm hay bỏ tệp đều là một commit.
- **Hỏi-2: có chuyển bảng quyền của quyết định 0016 sang mô hình `scope`/`states` của 0.11.0 không?** Đây là việc riêng,
  ngoài PR này. Máy khuyên **chưa chuyển bây giờ**: 0016 đang chạy và mọi phép kiểm xanh; 0.11.0 tự ghi rằng
  design-assembly mới đọc `scope` một phần và chưa đọc `states`. Chuyển là đổi mô hình, mã sinh và bốn tài liệu cùng lúc,
  cần một hồ sơ T3 của nó. Nếu anh muốn chuyển, máy mở một hàng lộ trình riêng.
- **Hỏi-3: giữ nguyên `AGENTS.md`, hay lấy hai mục trung tính của 0.10.5?** Phía 0.11.0 của tệp có ba phần:
  - đổi luật «không sửa `.github/workflows/` hay `governance/`» thành «máy soạn thay đổi trong PR riêng, code owner
    quyết» — đây là nới luật, máy không lấy;
  - thêm mục «The autonomy card»: khi giao việc cho người, nêu hàng của thẻ tự chủ (`make autonomy`) gây ra lần gọi ấy;
  - thêm mục «Work outside the repository»: việc ngoài kho đi qua `tools/outside.py`, danh mục lệnh ở
    `governance/outside.toml` (tệp chưa có, Hỏi-1).

  Máy khuyên **giữ nguyên trong PR này**: mục việc ngoài kho trỏ tới một tệp chưa có, và kho đã có quyền thường trực
  riêng cho việc ngoài kho; mục thẻ tự chủ thêm được bất cứ lúc nào bằng một commit của anh. Nếu anh muốn lấy mục thẻ tự
  chủ ngay, máy thêm đúng mục ấy, E3 đổi theo, và hồ sơ chấm lại.
- **Hỏi-4: anh cho chấm hồ sơ này từ một bản chép ngoài kho không?** Đợt `dieu-phoi-nen` đang nghỉ, nên móc của đợt chặn
  lượt chấm ở mọi thư mục của kho. Như PR #102–#104, #114 và #120: máy `git clone` nhánh ra
  `~/dev/onehub-inventory-cham-0110`, chạy `make setup` và lượt chấm ở đó, rồi đưa commit bằng chứng về nhánh. Máy khuyên
  **cho**: đợt không dãy nào giữ khoá chấm, và chờ đợt chạy lại thì PR nằm chờ. Xoá bản chép sau đó là việc của anh
  (máy bị chặn `rm -rf`).

## Criteria

- AC-1: Given nhánh ở HEAD, When chạy `make check`, Then lệnh thoát 0, không bài nào đỏ, đúng 2 bài bỏ qua, và có các
  dòng sau (hôm nay trên `d6f095ec` + lần nâng: 188 tệp bài, 2957 bài đạt; số đổi nếu main đi tiếp và nhánh gộp main):
  - `Test Files  <n> passed (<n>)`;
  - `Tests  <m> passed | 2 skipped (<m + 2>)`;
  - `make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance`.
- AC-2: Given cây của repo-setup ở commit `9bb5896f` (bóc từ thẻ `repo-setup-v0.11.0`, tải theo sha) và nền của PR
  (`git merge-base HEAD origin/main`, hôm nay `d6f095ec`),
  When chạy `apply.py --json`, không tuỳ chọn khác, Then:
  - `--dry-run` trên một bản sao sạch của HEAD thoát 0, không tệp nào bị đánh dấu, mọi danh sách hành động rỗng trừ
    `created`, mà đúng là `governance/outside.toml`; `removed` đúng là 8 tệp mẫu đã xoá; `edited` bằng `edited` của nền
    cộng 11 tệp (chín tệp giữ bản của kho trừ `governance/outside.toml`, `README.md`, `tools/ontology_codegen.py`,
    `tools/wiki_lint.py`);
  - `--dry-run` trên nền có `created` 11 tệp, `updated` 10, `merged` 3, `marked` 5, đúng danh sách của ma trận, không gì
    bị bỏ hay xung đột;
  - chạy thật trên một bản sao tạm của nền thì đánh dấu đúng năm tệp ấy, ghi 19 tệp giống từng byte các tệp ở HEAD, và ghi
    `.repo-setup.json` giống bản ở HEAD trừ mã băm của `governance/outside.toml`. `git status` của bản sao nêu đúng 30
    tệp của bốn danh sách cộng manifest.
- AC-3: Given HEAD và nền, When so các tệp giữ bản của kho, Then:
  - tám tệp giữ bản của kho đã commit giống từng byte bản ở nền; HEAD không có `governance/outside.toml`, và
    `.repo-setup.json` không ghi mã băm cho nó;
  - trên bản sao của nền, phía 0.11.0 của khối bị đánh dấu trong `.claude/settings.json` không có hai dòng
    `"Edit(./.github/workflows/**)"` và `"Edit(./governance/**)"`, còn HEAD có cả hai;
  - `tools/ontology_checks.py` có trong cây và không tệp nào gọi nó: không `import`, không lệnh trong mã, cấu hình hay chỉ
    dẫn cho tác tử (skill, README, mẫu PR — quét cả `*.md`); nạp
    `tools/ontology_actions.py` không nạp nó;
  - `.gitattributes` và `.github/workflows/security.yml` giống bản ở nền (quyết định 0046 giữ dòng của kho ở đó);
  - (không được qua) `AGENTS.md` bị sửa, `.claude/settings.json` mất một dòng cấm, `governance/outside.toml` được commit,
    một tệp mã gọi `ontology_checks`, hay một skill bảo tác tử chạy nó, đều bị báo.
- AC-4: Given tệp `tools/wiki_lint.py` mà thẻ đánh dấu trên bản sao của nền, When so với bản ở HEAD và chạy bộ kiểm wiki
  trên bản sao của HEAD, Then:
  - bản ở HEAD bằng đúng tệp bị đánh dấu, với khối bị đánh dấu thay bằng phía của kho rồi tới phía 0.11.0, không gì khác
    đổi; cả `check_decision_numbers` và `not_drawn` đều được gọi;
  - trên HEAD, `python3 tools/wiki_lint.py` thoát 0, không lỗi;
  - thêm một trang quyết định thứ hai số 0046 thì có lỗi nêu tên cả hai trang (phép kiểm của kho);
  - liên kết tới một tệp thiếu mà git bỏ qua (`PRODUCT-MAP.md`) là cảnh báo «is not drawn yet», còn liên kết tới một tệp
    thiếu mà git không bỏ qua vẫn là lỗi «broken link» (phép kiểm của 0.11.0).
- AC-5: Given diff của PR so với nền, When đo tập thay đổi, Then:
  - `32de8561` giữ nguyên: cha của nó là nền, nó đổi đúng 21 tệp của lần nâng, và nó nằm trong HEAD; `5f9cd6ff` theo sau
    nó và chỉ thêm một tệp dưới `wiki/log/`;
  - ngoài 21 tệp ấy, PR chỉ đổi thư mục hồ sơ này, tài liệu thiết kế của nó và mục mới dưới `wiki/log/`;
  - PR không chạm `.github/workflows/`, `governance/`, `.claude/settings.json`, `AGENTS.md`, `CLAUDE.md`,
    `PRODUCT-INVARIANTS.md`, `.gitattributes`, `.pre-commit-config.yaml`, `tools/commit_msg.py`, `_acceptance/config.yaml`;
  - theo `t3_paths` của nền, hồ sơ là T3, và `tools/autonomy.py --base <nền> --head HEAD` xếp PR ở hạng `high`;
  - HEAD gộp vào `origin/main` hôm nay mà không xung đột (`git merge-tree`);
  - mọi commit không phải merge của PR qua `tools/commit_msg.py` của nền.
- AC-6: Given `rang/two-way.mjs`, When chạy `node --test`, Then 17 bài đạt:
  - năm phép đo xanh trên cây: `apply-again`, `kept`, `wiki-lint`, `change-set`, `tier-same`;
  - mười hai bài phá, mỗi bài đỏ đúng lời của điều nó canh:
    - `apply-again`: một tệp lấy từ thẻ lệch bản thẻ ghi;
    - `kept`: `AGENTS.md` bị sửa; `.claude/settings.json` mất dòng cấm `governance/`; `governance/outside.toml` được
      commit; một tệp mã gọi `ontology_checks`; một skill bảo tác tử chạy nó;
    - `tier-same`: bộ xếp hạng mới đọc một đường `low` thành `medium`;
    - `wiki-lint`: bỏ lời gọi `check_decision_numbers`; bỏ nhánh `not_drawn`;
    - `change-set`: PR chạm `.github/workflows/ci.yml`; PR đặt `governance/outside.toml`; một commit sai luật.
- AC-7: Given luật hạng mà kho giữ (`governance/autonomy.yaml`, bản ở nền), When `tools/autonomy.py` của nền và của HEAD,
  mỗi bản nạp riêng, cùng đọc luật ấy, Then chúng cho cùng một câu trả lời cho:
  - hạng và lý do của mọi tệp git theo dõi ở HEAD;
  - hạng chung của sáu tập đường: CI, `governance/`, `db/migrations/`, mã sản phẩm, `docs/`, `wiki/log/` — trong đó CI,
    `governance/` và migration là `high`;
  - hạng của một tệp bài kiểm bị xoá và của một lần bot nâng phụ thuộc;
  - lỗi của chính sách và khối CODEOWNERS;
  - (không được qua) một bộ xếp hạng mới đọc một đường `low` thành `medium` thì bị báo, nêu tập đường và hai hạng.

## Coverage

Phủ theo bốn danh sách mà `apply.py` báo trên nền, mỗi tệp nối vào cách PR xử lý nó, cộng bốn điều brief đòi nói rõ.
Không quét không gian tiêu chí: nâng là việc tất định (sổ quyết định ghi lý do bỏ quét).

| Nhóm | Tệp hay nơi | Tiêu chí |
| --- | --- | --- |
| Lấy đúng như thẻ ghi | 19 tệp (`created`, `updated`, `merged` trừ các tệp giữ) | AC-2 (giống từng byte) |
| Giữ bản của kho | 8 tệp đã commit + `governance/outside.toml` | AC-2 (HEAD chỉ còn đặt `outside.toml`); AC-3 (giống nền, vì sao giữ); Hỏi-1; Hỏi-2; Hỏi-3 |
| Gộp tay | `tools/wiki_lint.py` | AC-4 (hai phía, chạy được cả hai phép kiểm) |
| Công cụ mới trên luật cũ | `tools/autonomy.py` mới, `governance/autonomy.yaml` giữ | AC-7 (cùng hạng mọi tệp) |
| Có trong PR, chưa được gọi | `tools/ontology_checks.py` | AC-3 |
| Bản ghi của lần nâng | `.repo-setup.json` | AC-2 (giống thẻ ghi trừ một mã băm); AC-3 |
| Dòng của kho mà 0046 giữ | `.gitattributes`, `security.yml` | AC-3; AC-5 |
| Cả cây | — | AC-1; AC-5; AC-6 |
| Nơi chấm | bản chép ngoài kho | Hỏi-4 |
| `make autonomy`, `make outside` trên kho thật | — | Không đo: không chạy trong `make check`, `outside` cần `governance/outside.toml` (Hỏi-1) |
| `github_setup.py --apply` | — | Không đo: đổi cài đặt GitHub, việc của chủ kho (Notes) |
| `e2e`, `e2e-db` | — | Không đo ở đây: PR không đổi mã sản phẩm, giao diện hay CSDL; CI chạy chúng |

## Out of scope

- Thêm `governance/outside.toml` hay sửa `governance/autonomy.yaml` theo lời chú thích mới của 0.10.5: thư mục của chủ kho
  (Hỏi-1).
- Chuyển bảng quyền 0016 sang mô hình `scope`/`states`, hay nối `tools/ontology_checks.py` vào bộ kiểm (Hỏi-2).
- Lấy `.claude/settings.json` của 0.10.5 (bỏ hai lệnh cấm): nới quyền chỉ qua PR do chủ kho gộp, khi chủ kho hỏi.
- Chạy `github_setup.py --apply`, `make outside apply` hay `secrets`: đổi thứ bên ngoài kho.
- Sửa commit `32de8561`, viết lại lịch sử hay force-push.
- Thêm bài kiểm vào `tests/` cho công cụ của repo-setup: bài kiểm của chúng nằm ở repo-standards; hồ sơ đo hành vi bằng
  phép đo của mình.

## Notes

- 0.10.5 đổi `github_setup.py`: với kho một chủ (`owners.high` một tài khoản), lần `--apply` kế sẽ ghi ruleset không đòi
  code owner duyệt. Ruleset «main» của kho hôm nay đã không đòi (hồ sơ 0.10.3, AC-7). PR này không chạy `--apply`.
- `.repo-setup.json` ghi `governance/outside.toml` ở `file_versions` (0.11.0) nhưng không ở `files`. Vì thế
  `apply.py --dry-run` trên HEAD báo sẽ tạo đúng tệp ấy (AC-2). Đó là chủ ý: lần nâng sau vẫn đặt tệp.
- CHANGELOG 0.11.0 ghi: bộ kiểm mô hình dùng chung cho 127 lỗi trên mô hình của kho này (chín lỗi là thuộc tính kiểu
  `json`). Bộ kiểm ấy nằm ở `tools/ontology_checks.py`, không được gọi ở đây; `make check` dùng bộ kiểm của kho.
- Kho bật `feature_loop.gop_theo_loi_ky`. PR này bậc `high`: chủ kho gộp. Máy không gộp.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-01:
  - Ngoài-1: Hướng dẫn mới `autonomy-change` chỉ trợ lý tự sửa luật phân hạng ở `governance/`, trái luật của kho; mọi sửa vẫn qua PR chủ kho gộp.
  - Ngoài-2: Tệp quan hệ của mô hình nghiệp vụ bị hỏng thì bộ kiểm wiki vẫn báo xanh, vì bộ kiểm mô hình mới không được gọi.
  - Ngoài-3: Công cụ việc ngoài kho có lệnh tự tạo khoá bí mật nếu chủ kho thêm danh mục lệnh; hôm nay chưa có danh mục nên chưa chạy được.
  - Ngoài-4: Lần áp dụng cài đặt GitHub kế tiếp bỏ yêu cầu người sở hữu mã duyệt; cài đặt hôm nay đã không đòi.
  - Ngoài-5: Mẫu mô tả PR và luật của kho nói hơi khác nhau về việc thay đổi hạng thấp có tự gộp hay không.
  - Ngoài-8: Như Ngoài-3, ghi ở lượt chấm 1: lệnh `apply` của công cụ việc ngoài kho tự tạo khoá.
  - Ngoài-9: Như Ngoài-4, ghi ở lượt chấm 1: cài đặt GitHub kế tiếp không đòi người có quyền duyệt thay đổi nhạy cảm.
  - Ngoài-10: Như Ngoài-2, ghi ở lượt chấm 1: tệp quan hệ hỏng không làm bộ kiểm wiki báo lỗi.
  - Ngoài-13: Phép đo «không gì gọi bộ kiểm mô hình mới» chỉ dò vài cách gọi nên có thể bỏ sót.
  - Ngoài-14: Vài phép đo đọc tệp đang để trên máy thay vì bản đã commit; đúng khi cây sạch.
  - Ngoài-15: Bài thử giả lập của phép đo tập thay đổi không bắt được việc sửa một mục nhật ký wiki có sẵn.
- Clone này không cài hook git, nên tiêu đề commit của hồ sơ được kiểm bằng `tools/commit_msg.py` của nền (AC-5).
