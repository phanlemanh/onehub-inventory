---
schema_version: 1
feature: Bước kiểm gate làm bằng chứng máy và bậc low làm mặc định trong luật tự chủ — chủ kho tự sửa hai dòng governance/autonomy.yaml, CODEOWNERS sinh lại bỏ dòng sở hữu chung; hồ sơ chỉ đo, không đổi luật
slug: autonomy-proof-gate
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config, ci]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-01
design_doc: docs/superpowers/specs/2026-12-01-autonomy-proof-gate-design.md
---

# Acceptance Contract: autonomy-proof-gate

## Context

PR #154 (nhánh `chore/autonomy-proof-gate`, cắt từ `main` ở `5884faa1`, merge của PR #153) có một commit,
`cc4c9a11`, đổi hai tệp:

- `governance/autonomy.yaml`: hai dòng chủ kho tự sửa — `default: medium` thành `default: low`, và `proof.check: ""`
  thành `proof.check: "gate"`. Bước `gate` là pre-merge-check của kit nghiệm thu 3.3.0 trong `ci.yml`.
- `.github/CODEOWNERS`: sinh lại bằng `make codeowners`, bỏ dòng `*  @phanlemanh`. Tệp không còn ghi chủ kho là chủ của
  mọi đường; các glob `high` vẫn ghi `@phanlemanh`.

Ngoài kho, phiên giám sát đã: tắt gộp kiểu rebase; thêm vào luật nhánh «repo-setup: protect default branch» năm bước kiểm
bắt buộc (`check`, `secret-scan`, `conventional-title`, `conventional-commits`, `gate`). Phiên ấy KHÔNG chạy trọn gói
`github_setup.py --apply`, vì lệnh ấy gỡ luật nhánh của môi trường `production`.

`governance/**` và `tools/**` thuộc `risk_tiers.t3_paths`, nên hồ sơ là T3. Hồ sơ chỉ đo: không sửa `governance/`,
`.github/` hay thứ gì khác ngoài thư mục hồ sơ, tài liệu thiết kế và một mục nhật ký wiki.

Ý nghĩa của luật mới, bằng tiếng sản phẩm: một thay đổi không chạm luật chơi (mã sản phẩm, tài liệu, bài kiểm thêm) xếp
bậc `low` — máy được gộp khi đủ bước kiểm, bước `gate` thay chỗ người. Thay đổi chạm luật chơi xếp `high`; xoá hay tắt bài
kiểm, bản phụ thuộc nhỏ xếp `medium`. Hồ sơ T3 (ví dụ mã đăng nhập) vẫn đòi chữ ký Cổng 2, vì bước `gate` đòi chữ ký ấy độc
lập với bậc.

**GitHub không chặn bậc `medium` và `high`** — và đã không chặn từ trước PR này: cả hai luật nhánh («main» và
«repo-setup: protect default branch») đòi 0 người duyệt và không đòi chủ sở hữu mã duyệt, vì kho một chủ thì chủ không tự
duyệt PR của mình được. Hai bậc ấy được giữ bằng lời: AGENTS.md «Do not merge a pull request yourself. A `low` one merges
itself when the checks pass; any other merge is a person's decision». E5 nói ra hai con số ấy ở mỗi lượt chấm; PR không đổi
chúng.

Source input: brief của phiên giám sát (2026-12-01), mô tả PR #154, `governance/autonomy.yaml`, `tools/autonomy.py`,
`.github/workflows/ci.yml`, kit nghiệm thu 3.3.0 và hồ sơ mẫu `upgrade-repo-setup-0-11-0`. Phản biện context sạch ở
`gap-probe.md`.

## Hỏi (chỉ chủ kho trả lời, ở Gate 1)

- **Hỏi-1: anh cho chấm hồ sơ này từ một bản chép ngoài kho không?** Đợt `dieu-phoi-nen` đang nghỉ, móc của đợt chặn
  đường nền và lượt chấm ở mọi thư mục của kho (đã thử: bị chặn). Như PR #153: máy `git clone` nhánh ra
  `~/dev/onehub-inventory-cham-154`, chạy `make setup`, đường nền và lượt chấm ở đó, rồi đưa commit bằng chứng về nhánh.
  Máy khuyên **cho**: không dãy nào giữ khoá chấm, chờ đợt chạy lại thì PR nằm chờ. Xoá bản chép sau đó là việc của anh
  (máy bị chặn `rm -rf`).

## Criteria

- AC-1: Given luật ở HEAD, When `tools/autonomy.py` xếp từng đường, Then:
  - sáu đường ra `low`: `src/app/page.tsx`, `src/modules/listings/edit-rules.ts`, `src/modules/identity/with-company.ts`,
    `docs/plan/x.md`, `wiki/log/x.md`, `package.json`;
  - chín đường ra `high`: `tools/autonomy.py`, `tools/x.py`, `governance/autonomy.yaml`, `.github/workflows/ci.yml`,
    `.github/CODEOWNERS`, `ontology/entities/listing.yaml`, `db/migrations/0099_x.sql`, `.claude/settings.json`,
    `AGENTS.md`;
  - mọi lần xếp nêu `proof: "gate"`;
  - trên bản sao của HEAD: xoá `src/modules/listings/edit-rules.test.ts` ra `medium`, đổi một `it(` thành `it.skip(` ra
    `medium`, thêm một bài vào cuối tệp ra `low` (đối chứng);
  - cập nhật của dependabot: bản vá `low`, bản nhỏ `medium`, bản lớn `high`;
  - (không được qua) bỏ `tools/**` khỏi `high`, hay cho xoá bài kiểm không bị nâng, đều bị báo.
- AC-2: Given `.github/CODEOWNERS` ở HEAD, When so với luật, Then `--check-codeowners` thoát 0; tệp giống từng byte bản
  `--write-codeowners` viết trên bản sao; không dòng nào giao mọi đường cho một chủ; `@phanlemanh` sở hữu cả 29 glob
  `high` và không glob `low` nào; (không được qua) dòng `*  @phanlemanh` quay lại thì bị báo.
- AC-3: Given `ci.yml` ở HEAD và GitHub (chỉ đọc), When xét bước `gate`, Then:
  - quy trình chạy trên `pull_request` khi `opened`, `synchronize`, `reopened`, không lọc theo đường hay nhánh; việc `gate`
    không có `if:` riêng, không `needs:`, chạy `pre-merge-check.sh`, và không dòng nào của việc ấy nhắc `autonomy` hay
    `governance/` (bậc không chen vào bước `gate` qua `ci.yml`);
  - đầu nhánh của PR dependabot #150 và #112, và của PR #154, mỗi cái có một lượt `gate` đã xong với kết luận `success`
    hoặc `failure` — không `skipped`;
  - (không được qua) việc `gate` mang `if:` né dependabot, việc `gate` có một bước đọc luật bậc, hay một PR dependabot có
    `gate` bị `skipped`, đều bị báo.
- AC-4: Given luật mới, When một hồ sơ T3 tới bước `gate`, Then vẫn đòi chữ ký Cổng 2:
  - `ci.yml` ghim kit `v3.3.0`, kit trên máy là 3.3.0; `pre-merge-check.sh`, các script nó gọi và toàn bộ `lib/` của kit
    không nhắc `autonomy` hay `governance/` — bậc không chạm được bước `gate`;
  - `_acceptance/config.yaml` ở HEAD vẫn đòi chữ ký cho T3 và vẫn xếp `src/modules/identity/**` vào T3, trong khi luật mới
    xếp mã ấy `low`;
  - trên bản sao merge của PR #143 (hồ sơ T3 đã ký `vai-dang-nhap-khong-dat-lai`): `gate` sạch; xoá chữ ký thì `gate` chặn
    với lời `human_signoff is empty (Gate 2 pending)`;
  - (không được qua) kit đọc tệp luật thì bị báo.
- AC-5: Given GitHub (chỉ đọc qua `gh api`), When đọc cài đặt, Then luật nhánh «repo-setup: protect default branch» đang
  bật trên nhánh mặc định và đòi `check`, `secret-scan`, `conventional-title`, `conventional-commits`, `gate`; kho tắt gộp
  rebase và cho gộp bằng merge commit; môi trường `production` vẫn đòi `@phanlemanh` duyệt và vẫn có luật nhánh; dòng kết
  quả nói ra luật nhánh đòi bao nhiêu người duyệt và có đòi chủ sở hữu mã duyệt không (hôm nay: 0, không — giữ bằng lời);
  (không được qua) luật nhánh thôi đòi `gate`, `production` mất người duyệt, hay `production` mất luật nhánh, đều bị báo.
- AC-6: Given diff của PR so với nơi HEAD rời `origin/main`, When đo tập thay đổi, Then:
  - `governance/autonomy.yaml` đổi đúng hai dòng của chủ kho; `.github/CODEOWNERS` chỉ bỏ dòng `*  @phanlemanh`;
  - ngoài hai tệp ấy chỉ có thư mục hồ sơ này, tài liệu thiết kế của nó và mục mới dưới `wiki/log/`;
  - `tools/autonomy.py` và luật của nền xếp PR `high`; HEAD gộp vào `origin/main` không xung đột; mọi commit không phải
    merge qua `tools/commit_msg.py` của nền;
  - (không được qua) PR chạm `ci.yml`, luật đổi dòng thứ ba, hay một commit sai luật, đều bị báo.
- AC-7: Given `rang/two-way.mjs`, When chạy `node --test`, Then 19 bài đạt: sáu phép đo xanh trên cây, và mười ba bài phá
  đỏ đúng lời — `tiers` (2), `codeowners` (1), `gate-every-pr` (3), `signoff-still` (1), `ruleset` (3), `change-set` (3).

## Coverage

Phủ theo năm điều brief đòi đo, cộng tập thay đổi và độ tin của chính phép đo. Không quét không gian tiêu chí: đây là đo
một thay đổi luật đã làm, không dựng tính năng (sổ quyết định ghi lý do bỏ quét).

| Điều cần đo | Nơi | Tiêu chí |
| --- | --- | --- |
| Bậc của từng loại đường | `tools/autonomy.py` + luật ở HEAD | AC-1 |
| Xoá hay tắt bài kiểm bị nâng | bản sao có commit phá | AC-1 |
| Cập nhật phụ thuộc theo mức | `--author dependabot[bot]` | AC-1 |
| CODEOWNERS khớp luật | `.github/CODEOWNERS` | AC-2 |
| `gate` báo trên mọi PR, kể cả dependabot | `ci.yml` + GitHub | AC-3 |
| T3 vẫn đòi chữ ký | kit 3.3.0, `config.yaml`, PR #143 | AC-4 |
| Luật nhánh đòi `gate` | GitHub ruleset, cài đặt gộp, `production` | AC-5 |
| Đổi luật chơi và bậc `medium` vẫn cần người | luật nhánh: số người duyệt, chủ sở hữu mã | AC-5 nói ra hiện trạng (0, không); giữ bằng lời — không chốt máy, như trước PR |
| PR chỉ đổi điều đã nói | diff, commit, gộp thử | AC-6 |
| Phép đo đỏ được | bản phá | AC-7 |
| Cả cây | `make check`, `npm run build`, `make e2e` | lượt chấm chạy ba lệnh chung của kho |
| Tự gộp khi xanh | — | Không đo: kho không bật đường ống tác tử tự gộp; bậc `low` chỉ bỏ yêu cầu người duyệt |

## Out of scope

- Sửa `governance/autonomy.yaml`, `.github/` hay `_acceptance/config.yaml`: thư mục và luật của chủ kho; hồ sơ chỉ đo.
- Chạy `github_setup.py --apply`: gỡ luật nhánh của `production`.
- Cho PR dependabot qua bước `gate` (đưa `package.json`, `package-lock.json` vào `t1_skip_globs` hay đường khác): việc
  riêng, xem Notes.
- Bật đường ống tác tử tự gộp PR bậc `low`.

## Notes

- Bước `gate` đỏ trên PR dependabot #150 vì PR chạm tệp ngoài `t1_skip_globs` mà không mang hồ sơ nghiệm thu («non-T1
  files changed … but the PR carries NO _acceptance/<slug>/ artifacts»). Bước vẫn BÁO (AC-3), nhưng với luật mới một bản vá
  phụ thuộc xếp `low` vẫn không gộp được cho tới khi có hồ sơ hoặc tệp phụ thuộc được khai T1. #112 xanh.
- Mã đăng nhập (`src/modules/identity/**`) nay xếp `low`: PR chỉ chạm nó không còn cần người duyệt PR, nhưng hồ sơ T3 của
  nó vẫn cần chữ ký Cổng 2 của anh (AC-4).
- `owners.medium` vẫn là `@phanlemanh` nhưng không glob nào là `medium`: bậc `medium` chỉ còn sinh ra từ luật nâng (xoá bài
  kiểm, bản phụ thuộc nhỏ).
- Luật nhánh «main» (luật cũ, cạnh luật của repo-setup) còn đòi thêm bước `e2e`.
- Kho bật `feature_loop.gop_theo_loi_ky`. PR này bậc `high`: chủ kho gộp. Máy không gộp.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-01:
  - Ngoài-1: Bài phá «dòng luật thứ ba» kiểm rằng PR được xếp bậc bằng luật của nền, nhưng chưa có bài nào cho thấy lời báo xếp bậc sai thật sự hiện ra; đổi lời báo thì kiểm này vẫn xanh.
  - Ngoài-2: Wiki chưa có trang quyết định giải thích vì sao luật gộp đổi; người đọc sau hỏi «vì sao» chỉ thấy trang quyết định cũ.
  - Ngoài-3: Phép đo chữ ký Cổng 2 tính bậc của mã đăng nhập mà không tự báo đỏ khi bậc ấy sai; phép đo bậc (AC-1) vẫn bắt lỗi này.
  - Ngoài-4: Việc chứng «hồ sơ T3 vẫn cần chữ ký» chạy bước kiểm thật dưới luật cũ, còn phần nối với luật mới chỉ dựa vào tìm chữ trong mã của kit.
  - Ngoài-5: Việc chứng «bước gate không đọc luật bậc» chỉ tìm vài từ khoá trong cấu hình CI; một cách đọc gián tiếp có thể lọt qua.
  - Ngoài-6: Bài phá «gate bị bỏ qua» dùng dữ liệu GitHub viết tay, không lấy từ GitHub.
