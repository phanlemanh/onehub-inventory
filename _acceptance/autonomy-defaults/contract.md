---
schema_version: 1
feature: Luật tự chủ theo cột «Mặc định đề xuất» của bảng repo standard — bậc medium không người duyệt, tầng high chỉ giữ luật của cuộc chơi; hồ sơ chỉ đo, không đổi luật
slug: autonomy-defaults
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-01
design_doc: docs/superpowers/specs/2026-12-01-autonomy-defaults-design.md
---

# Acceptance Contract: autonomy-defaults

## Context

PR #157 (nhánh `chore/autonomy-defaults`, cắt từ `main` ở `3a25c30c`, merge của PR #154) có một commit, `009a46c5`, đổi
ba tệp:

- `governance/autonomy.yaml`: `owners.medium` từ `["@phanlemanh"]` thành `[]`; danh sách `high` từ 29 mẫu còn ba —
  `governance/**`, `.claude/settings*`, `.github/workflows/**`. `default: low`, `proof.check: "gate"`,
  `required_checks: []` đã có trên `main` từ PR #154.
- `.github/CODEOWNERS`: sinh lại bằng `make codeowners` — còn đúng ba dòng có chủ, cả ba là `@phanlemanh`.
- Một mục mới dưới `wiki/log/`.

Chủ kho chốt ngày 01/12: «cứ mặc định và đưa về low». `governance/**` thuộc `risk_tiers.t3_paths`, nên hồ sơ là T3. Hồ sơ
chỉ đo: không sửa `governance/`, `.github/`, `_acceptance/config.yaml` hay thứ gì ngoài thư mục hồ sơ và tài liệu thiết kế.

Ý nghĩa bằng tiếng sản phẩm: một thay đổi chỉ phải chờ người duyệt PR khi nó đổi luật chơi — tệp luật tự chủ, cài đặt quyền
của Claude, hay các quy trình CI. Mọi thứ khác (mã sản phẩm, ontology, migration, công cụ, `Makefile`, `AGENTS.md`…) xếp
`low`: bước `gate` thay chỗ người. Hai luật nâng vẫn giữ: xoá hay tắt bài kiểm nâng lên `medium`, nới quyền tác tử trong
ontology nâng lên `high`; cập nhật phụ thuộc vẫn theo mức (vá `low`, nhỏ `medium`, lớn `high`).

`low` ở bậc tự chủ không có nghĩa là không ai ký: bước `gate` vẫn đòi chữ ký Cổng 2 cho mọi đường T3 của
`_acceptance/config.yaml` (ontology, migration, `tools/**`, `Makefile`, mã đăng nhập…), vì cấu hình nghiệm thu không đổi.
AC-1 nói ra từng đường thuộc hạng nào.

**Giới hạn đã biết, có từ trước PR:** GitHub không bắt chủ mã duyệt (`require_code_owner_review: false`, 0 người duyệt)
— kho một chủ thì chủ không tự duyệt PR của mình được. Bậc `high` (và `medium` sinh từ luật nâng) chỉ được giữ bằng luật
máy tự giữ: AGENTS.md «Do not merge a pull request yourself. A `low` one merges itself when the checks pass; any other
merge is a person's decision». AC-5 nói ra điều này ở mỗi lượt chấm.

Source input: brief của phiên điều phối (2026-12-01), PR #157, `governance/autonomy.yaml`, `tools/autonomy.py`,
`_acceptance/config.yaml`, AGENTS.md và hồ sơ mẫu `autonomy-proof-gate` (PR #154). Phản biện context sạch ở `gap-probe.md`.

## Hỏi (chỉ chủ kho trả lời, ở Gate 1)

- **Hỏi-1: anh cho chấm hồ sơ này từ một bản chép ngoài kho không?** Như PR #154: máy `git clone` nhánh ra
  `~/dev/onehub-inventory-cham-157`, chạy `make setup`, đường nền và lượt chấm ở đó, rồi đưa commit bằng chứng về nhánh.
  Máy khuyên **cho**: móc của đợt xét thư mục phiên, chấm ở bản chép tránh đụng khoá chấm của đợt. Xoá bản chép sau đó là
  việc của anh (máy bị chặn `rm -rf`).

## Criteria

- AC-1: Given luật ở HEAD, When `tools/autonomy.py` xếp từng đường, Then:
  - mỗi đường ra đúng bậc tự chủ và đúng hạng của bước `gate` trong bảng dưới (hạng đọc từ `_acceptance/config.yaml`
    bằng luật glob của `tools/autonomy.py`; bảng đối chiếu một-một với `rang/matrix.mjs`). T3: vẫn đòi chữ ký Cổng 2 · T2: cần
    hồ sơ, máy thông được hồ sơ xanh-sạch · T1: không hồ sơ, không người.

    | Đường | Trên `main` | Bậc ở HEAD | Bước `gate` |
    | --- | --- | --- | --- |
    | `governance/autonomy.yaml` | high | high | T3 |
    | `.claude/settings.json` | high | high | T3 |
    | `.claude/settings.local.json` | high | high | T2 |
    | `.github/workflows/ci.yml` | high | high | T1 |
    | `.github/workflows/deploy.yml` | high | high | T3 |
    | `ontology/entities/listing.yaml` | high | low | T3 |
    | `tools/autonomy.py` | high | low | T3 |
    | `Makefile` | high | low | T3 |
    | `mk/governance.mk` | high | low | T3 |
    | `db/migrations/0099_x.sql` | high | low | T3 |
    | `.claude/hooks/x.sh` | high | low | T3 |
    | `.pre-commit-config.yaml` | high | low | T3 |
    | `.gitleaks.toml` | high | low | T3 |
    | `AGENTS.md` | high | low | T1 |
    | `CLAUDE.md` | high | low | T1 |
    | `.mcp.json` | high | low | T2 |
    | `eslint.config.mjs` | high | low | T2 |
    | `tsconfig.json` | high | low | T2 |
    | `.github/CODEOWNERS` | high | low | T2 |
    | `.github/dependabot.yml` | high | low | T2 |
    | `_acceptance/config.yaml` (tệp quyết hạng T3) | low | low | T2 |
    | `PRODUCT-INVARIANTS.md` | low | low | T3 |
    | `src/modules/identity/with-company.ts` | low | low | T3 |
    | `src/app/page.tsx` | low | low | T2 |
    | `package.json` (PR tay) | low | low | T2 |
    | `wiki/log/x.md` | low | low | T1 |
    | `docs/plan/x.md` | low | low | T1 |
    | `tests/e2e/x.spec.ts` | low | low | T2 |

    Tổng: 5 `high`, 23 `low` — trong 23 đường `low`, 10 T3, 9 T2, 4 T1; dòng kết quả nói ra rằng tệp quyết hạng T3
    (`_acceptance/config.yaml`) tự nó là `low` và T2;
  - mọi lần xếp nêu `proof: "gate"`;
  - trên bản sao của HEAD: xoá `src/modules/listings/edit-rules.test.ts` ra `medium`, đổi một `it(` thành `it.skip(` ra
    `medium`, thêm một bài ra `low` (đối chứng);
  - trên bản sao: một hành động ontology mang `agent: forbidden` bị nới ra `high`; sửa tệp ấy mà không nới ra `low`
    (đối chứng);
  - cập nhật của dependabot: bản vá `low`, bản nhỏ `medium`, bản lớn `high`;
  - (không được qua) `ontology/**` quay lại `high`, `.github/workflows/**` rời `high`, xoá bài kiểm thôi bị nâng, nới quyền
    tác tử thôi bị nâng, hay `tools/**` rời T3 của bước `gate`, đều bị báo.
- AC-2: Given luật ở HEAD, When `tools/autonomy.py` đọc nó, Then `policy_problems` và `merge_method_problems` rỗng, bậc
  mặc định là `low` (luật bị từ chối thì rơi về `medium`), bằng chứng là `gate`, kho không có
  `.github/workflows/pr-pipeline.yml` nên `gate` không phải bước kiểm riêng của bộ dựng, `required_checks` rỗng;
  (không được qua) `proof.check` rỗng, hay có `pr-pipeline.yml`, đều làm luật bị từ chối và bị báo.
- AC-3: Given `.github/CODEOWNERS` ở HEAD, When chạy `make governance` và so với `make codeowners` trên bản sao, Then
  `make governance` thoát 0; tệp giống từng byte bản máy sinh; đúng ba dòng có chủ — `/governance/**`, `/.claude/settings*`,
  `/.github/workflows/**` — mỗi dòng chỉ `@phanlemanh`; không dòng nào giao mọi đường (dòng bậc `medium`) cho ai;
  (không được qua) dòng `*  @phanlemanh` quay lại, hay một mẫu thứ tư có chủ, đều bị báo.
- AC-4: Given diff của PR so với nơi HEAD rời `origin/main`, When đo tập thay đổi, Then:
  - `governance/autonomy.yaml` chỉ đổi `owners.medium` (`["@phanlemanh"]` → `[]`) và danh sách `high` (nay đúng ba mẫu);
    mọi khoá khác bằng nhau sau khi đọc YAML, và mọi dòng ngoài hai chỗ ấy giống từng byte;
  - `.github/CODEOWNERS` không đổi gì ngoài khối máy sinh;
  - ngoài hai tệp ấy chỉ có thư mục hồ sơ này, tài liệu thiết kế của nó và mục mới dưới `wiki/log/`;
  - `tools/autonomy.py` và luật của nền xếp PR `high`; HEAD gộp vào `origin/main` không xung đột; mọi commit không phải
    merge qua `tools/commit_msg.py` của nền;
  - (không được qua) PR chạm `tools/autonomy.py`, luật đổi khoá khác, luật đổi một dòng ngoài hai chỗ, `owners.medium` vẫn
    giữ chủ kho, CODEOWNERS đổi ngoài khối, hay một commit sai luật, đều bị báo.
- AC-5: Given GitHub (chỉ đọc qua `gh api`) và AGENTS.md ở HEAD, When đọc, Then luật nhánh «repo-setup: protect default
  branch» đang bật trên nhánh mặc định và đòi `gate`; dòng kết quả nói ra luật nhánh đòi bao nhiêu người duyệt và có đòi chủ
  mã duyệt không, xét MỌI luật đang có hiệu lực trên nhánh mặc định (mọi ruleset qua luật hiệu lực của nhánh, cộng bảo
  vệ nhánh kiểu cũ nếu có; hôm nay: 2 ruleset, 0 người, không); khi không đòi thì nói bậc `high` chỉ được giữ bằng AGENTS.md,
  và nói ra AGENTS.md tự nó là `low` và T1 — PR bỏ câu ấy gộp được không người; AGENTS.md vẫn có câu «Do not merge a pull
  request yourself. A `low` one merges itself when the checks pass; any other merge is a person's decision»; (không được
  qua) luật nhánh thôi đòi `gate`, hay AGENTS.md mất câu ấy, đều bị báo; ruleset thứ hai bật đòi chủ mã duyệt (bản đọc thật
  của GitHub, sửa một khoá) thì dòng kết quả nói GitHub giữ bậc `high` (không đỏ).
- AC-6: Given `rang/two-way.mjs`, When chạy `node --test`, Then 24 bài đạt: năm phép đo xanh trên cây, mười bảy bài phá đỏ
  đúng lời — `tiers` (5), `policy` (2), `codeowners` (2), `change-set` (6), `limits` (2) — và hai bài ghim lời của `limits`:
  câu «AGENTS.md itself is low and T1» trên cây, và lời «GitHub keeps the high tier» khi ruleset thứ hai đòi chủ mã duyệt.

## Coverage

Phủ theo năm điều brief đòi đo, cộng độ tin của chính phép đo. Không quét không gian tiêu chí: đây là đo một thay đổi luật
đã làm, không dựng tính năng (sổ quyết định ghi lý do bỏ quét).

| Điều cần đo | Nơi | Tiêu chí |
| --- | --- | --- |
| Ba mẫu `high` ra `high`, phần còn lại ra `low` | `tools/autonomy.py` + luật ở HEAD | AC-1 |
| Ai còn giữ cửa khi bậc là `low` | `_acceptance/config.yaml` (T1/T2/T3), kể cả chính tệp ấy | AC-1 |
| Luật nâng vẫn chạy: bài kiểm, quyền tác tử, phụ thuộc | bản sao có commit, `--author dependabot[bot]` | AC-1 |
| Luật được chấp nhận, `low` không rơi về `medium` | `policy_problems`, `pr-pipeline.yml` vắng | AC-2 |
| `make governance` xanh, CODEOWNERS ba dòng | `.github/CODEOWNERS` | AC-3 |
| Ngoài hai chỗ, tệp luật như `main` | diff, YAML, commit, gộp thử | AC-4 |
| Giới hạn đã biết: GitHub không bắt chủ mã duyệt | mọi luật nhánh hiệu lực + AGENTS.md | AC-5 nói ra; giữ bằng lời — không chốt máy, như trước PR; câu giữ nằm trong tệp `low`, T1 |
| Phép đo đỏ được | bản phá | AC-6 |
| Cả cây | `make check`, `npm run build`, `make e2e` | lượt chấm chạy ba lệnh chung của kho |

## Out of scope

- Sửa `governance/autonomy.yaml`, `.github/` hay `_acceptance/config.yaml`: tệp của chủ kho; ontology giữ T3 ở bước `gate`.
- Bật đòi chủ mã duyệt trên GitHub: kho một chủ không tự duyệt PR của mình được.
- Đưa `AGENTS.md`, `CLAUDE.md` hay `_acceptance/config.yaml` lên lại `high` hay T3: việc riêng nếu chủ kho muốn, xem Notes.

## Notes

- Hệ quả anh nên thấy trước khi ký (AC-1 và AC-5 đo, không đổi):
  - `AGENTS.md` và `CLAUDE.md` — lời dặn cho tác tử — nay `low` ở bậc tự chủ và T1 ở bước `gate`: PR chỉ đổi hai tệp ấy gộp
    được khi xanh mà không hồ sơ, không người. Câu duy nhất giữ bậc `high` («Do not merge a pull request yourself…») nằm
    chính trong `AGENTS.md`, nên một PR bỏ câu ấy cũng tự gộp được; sau đó không còn gì giữ bậc `high`.
  - Mã sản phẩm, PR tay đổi `package.json` (kể cả nâng phiên bản lớn), `.mcp.json`, `.github/CODEOWNERS`,
    `.github/dependabot.yml`, `eslint.config.*`, `tsconfig*.json` nay `low` và T2: cần hồ sơ, máy thông được hồ sơ T2
    xanh-sạch mà không chữ ký. Chỉ bản nâng do dependabot mở mới ra `medium`/`high` theo mức.
  - Ontology, migration, `tools/**`, `Makefile`, `.claude/hooks/**`, quét bí mật, `PRODUCT-INVARIANTS.md`, mã đăng nhập vẫn
    T3 — chữ ký Cổng 2 của anh vẫn cần — chừng nào `_acceptance/config.yaml` còn giữ chúng trong `t3_paths`. Tệp ấy nay `low`
    và T2: một PR bỏ một mẫu khỏi `t3_paths` đi được đường T2 xanh-sạch, không chữ ký.
- `tools/autonomy.py` nay `low`, nhưng CI xếp bậc bằng bản của nhánh nền, nên một sửa đổi bộ xếp chỉ có hiệu lực sau khi
  gộp.
- `.claude/settings*` khớp cả `settings.local.json` (máy riêng, thường không commit).
- Kho bật `feature_loop.gop_theo_loi_ky`. PR này bậc `high` theo luật của nền: chủ kho gộp. Máy không gộp.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-01:
  - Ngoài-1: Một thay đổi chỉ sửa AGENTS.md hay CLAUDE.md, kể cả bỏ câu cấm tác tử tự gộp, gộp được khi xanh mà không ai duyệt; khi đó không còn gì giữ tầng thay đổi cần anh quyết.
  - Ngoài-3: Thay đổi hạ mức duyệt mang dấu đồng tác giả của tác tử, nên ngoại lệ của AGENTS.md chỉ đúng khi chính anh bấm gộp PR này.
  - Ngoài-4: Thêm công cụ ngoài cho tác tử (`.mcp.json`) hay đổi quy tắc, kỹ năng của tác tử nay gộp được không người duyệt, chỉ còn bước kiểm hồ sơ máy thông được.
  - Ngoài-6: Không quy trình CI nào chạy bộ xếp bậc, nên câu «CI xếp bậc bằng bản của nhánh nền» ở trên không đúng; bậc chỉ được đọc khi tác tử tự chạy nó.
