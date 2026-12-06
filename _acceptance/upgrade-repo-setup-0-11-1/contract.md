---
schema_version: 1
feature: Nâng bộ setup repo-setup từ 0.11.0 lên 0.11.1 — kho team gọi người ít hơn (mã sản phẩm low và tự gộp khi check bắt buộc xanh, workflow autonomy-gate.yml giữ bậc, high chỉ còn luật chơi); ba tệp xung đột lấy phía 0.11.1 như chủ kho chọn, AGENTS.md bỏ câu trỏ skill đã gỡ
slug: upgrade-repo-setup-0-11-1
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config, ci]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-06
design_doc: docs/superpowers/specs/2026-12-05-upgrade-repo-setup-0-11-1-design.md
---

# Acceptance Contract: upgrade-repo-setup-0-11-1

## Context

Thay đổi đã nằm sẵn trên nhánh `chore/upgrade-repo-setup-0.11.1` của PR #189: một commit `86f55e63`, cắt từ `main` ở
`4aadcd3c` (merge của PR 139). Đó là đầu ra của `apply.py` từ thẻ `repo-setup-v0.11.1` của phanlemanh/repo-standards
(commit `8db52d5c`), với ba tệp bị đánh dấu giải bằng phía 0.11.1 theo lựa chọn của chủ kho ngày 2026-12-05.

**0.11.1 làm gì** (CHANGELOG của repo-standards): kho team gọi người ít hơn. Mã sản phẩm bắt đầu ở `low` và gộp khi các
check bắt buộc xanh. Cổng là workflow riêng `autonomy-gate.yml` (gắn nhãn bậc, tắt auto-merge với PR trên `low`, báo check
`autonomy`). `high` chỉ giữ luật chơi; máy tự bắt thay đổi làm bớt việc của CI hay của bài kiểm. Test bị sửa và skill
không gọi người; PR bị giữ gộp khi có lời người.

Trên nền, `apply.py` của thẻ tạo 3 tệp, cập nhật 9, đánh dấu 3, không gộp tệp nào và không tạo lại 9 tệp kho đã xoá. PR
lấy 12 tệp đúng như thẻ ghi, ghi `.repo-setup.json`, giải `.github/CODEOWNERS`, `governance/autonomy.yaml` và `AGENTS.md`
bằng phía 0.11.1. Trong `AGENTS.md`, câu trỏ tới `.claude/skills/autonomy-change/SKILL.md` bị bỏ vì kho đã gỡ skill ấy.

Vòng này tìm thấy một lỗi của bước giải: khối đánh dấu của `AGENTS.md` ôm cả dòng `## Infrastructure standing permission`
của kho, nên lấy phía 0.11.1 làm mất tiêu đề ấy (Hỏi-1). Nếu chủ kho duyệt, việc làm của vòng là một commit trả lại đúng
dòng tiêu đề, cộng một mục nhật ký wiki.

`tools/**` và `governance/**` thuộc `risk_tiers.t3_paths`, nên hồ sơ là T3. Hồ sơ chấm sau khi làm, như các vòng nâng
trước; lịch sử giữ nguyên: không force-push, không amend.

Source input: brief của phiên khởi đầu (2026-12-05), mô tả PR #189, CHANGELOG, cây và `tests/replay_tiers.py` của thẻ
`repo-setup-v0.11.1`, hồ sơ `upgrade-repo-setup-0-11-0` và `autonomy-change-skill`. Phản biện context sạch ở
`gap-probe.md`.

## Hỏi (chỉ chủ kho trả lời, ở Gate 1)

- **Hỏi-1: trả lại tiêu đề `## Infrastructure standing permission` trong `AGENTS.md`?** Khối bị đánh dấu kết thúc sau dòng
  tiêu đề của kho; lấy phía 0.11.1 cho cả khối nên dòng ấy mất, và đoạn quyền thường trực về hạ tầng giờ đọc như một phần
  của mục «Autonomy tiers». Máy khuyên **trả lại**: một commit thêm đúng dòng tiêu đề và một dòng trống trước nó, không gì
  khác (AC-3, AC-7 đo). Lối khác: để nguyên; nghĩa đoạn không đổi nhưng không còn tiêu đề để trỏ. Khi ấy `HEADING_RESTORED`
  trong `rang/matrix.mjs` thành `false`: AC-3 bỏ vế «cộng dòng tiêu đề», AC-7 đòi `AGENTS.md` không đổi sau `86f55e63`, và
  dòng kỳ vọng của E3, E7 bỏ vế tiêu đề (E3: «AGENTS.md is that side less the sentence on the removed skill, and keeps…»;
  E7: «after it AGENTS.md is unchanged»). Đảo được: một commit.
- **Hỏi-2: giữ `governance/outside.toml` trong PR?** Hồ sơ 0.11.0 (Hỏi-1 ở đó) chọn chưa thêm, vì `AGENTS.md` khi ấy cấm
  máy sửa `governance/`. Lần nâng này đặt tệp và ghi băm vào `.repo-setup.json`. Luật «Do not edit `governance/`» ở mục
  bậc tự chủ là dòng chủ kho đã chọn bỏ, nhưng danh sách «Never» của đoạn quyền thường trực vẫn còn, nguyên văn:
  «- merge a change to `.github/workflows/`, or edit `governance/`;». Câu ấy cấm máy tự ý sửa `governance/`; nó không
  cấm chủ kho đưa tệp vào: tệp đến từ lần nâng chủ kho chọn, và chữ duyệt ở cổng này là lời của người. Chọn «giữ» thì câu
  ấy **không** phải đổi, và AC-3 ghim nó còn nguyên. Máy khuyên **giữ**: tệp chỉ là danh mục lệnh cho `make outside`;
  `tools/outside.py` đọc nó từ nhánh chính nên nó có hiệu lực chỉ sau khi chủ kho gộp; công thức khoá bí mật lấy giá trị
  từ người gõ (`source = "person"` ở `ops/outside.toml`). Lối khác: bỏ tệp và sửa tay `.repo-setup.json` như vòng trước;
  `make outside` không có danh mục; E2 đổi theo.
- **Hỏi-3: câu cũ «Do not merge a pull request yourself» ở cuối `AGENTS.md` (có từ bản 0.9.0, sau khối Next.js).** Câu ấy
  vẫn nói «any other merge is a person's decision» và cấm tác tử tự gộp; luật mới cho tác tử gộp PR bị giữ khi đã có lời
  người. Máy khuyên **để nguyên trong PR này** và ghi Known limits: câu cũ đọc chặt hơn, tác tử chỉ ít gộp đi; chủ kho sửa
  bằng commit riêng nếu muốn. Lối khác: bỏ câu cũ ngay trong PR, AC-7 đổi theo.
- **Hỏi-4: xác nhận lấy phía 0.11.1 cho ba tệp xung đột.** Chủ kho đã chọn ở phiên khởi đầu (2026-12-05). Hợp đồng ghi lại
  để chữ duyệt ở Cổng Phạm vi phủ lên đúng nội dung đã chọn: `governance/autonomy.yaml` (mặc định `low`, `auto_merge:
  true`, `review: none`, CI ra khỏi `high` nhưng thay đổi bớt việc CI lên `high`, luật test xuống `low`, phụ thuộc minor
  `low`, major `medium`), `.github/CODEOWNERS` theo danh sách `high` mới, `AGENTS.md` theo luật mới. Máy khuyên **giữ lựa
  chọn ấy**. Đảo được: một PR do chủ kho gộp.
- **Hỏi-5: thứ tự giữa gộp PR #189 và chạy `python3 tools/github_setup.py --apply`.** Sau khi gộp, `AGENTS.md` mới bảo tác
  tử bật auto-merge cho PR mình mở, nhưng check `autonomy` chỉ bắt buộc sau `--apply`. Trong khoảng ấy, workflow vẫn chạy
  và tắt auto-merge với PR trên `low`, nhưng nếu tác tử bật auto-merge sau lúc workflow chạy xong thì không gì tắt lại. Job
  `gate` không đỡ cho các đường `high` nằm ngoài `t3_paths`: `**/AGENTS.md`, `**/CLAUDE.md`, `**/.mcp.json`,
  `**/.claude/settings*` (ngoài `.claude/settings.json`), `.github/CODEOWNERS`, `.github/workflows/autonomy-gate.yml`,
  `.github/workflows/pr-pipeline.yml`, `.coveragerc`, `.gitleaks*` (ngoài `.gitleaks.toml`). Máy khuyên **gộp rồi chạy
  `--apply` ngay trong cùng lúc ngồi, trước khi mở phiên tác tử nào khác**. Lối khác: chạy `--apply` trước khi gộp. #189 vẫn
  qua (check `autonomy` của nó xanh vì auto-merge tắt), nhưng mọi PR khác đang mở thiếu check ấy cho tới khi gộp `main` vào.
  Cả hai việc là của chủ kho, hỏi từ phiên khởi đầu; hồ sơ không đo chúng.

## Criteria

- AC-1: Given nhánh ở HEAD, When chạy `make check`, Then lệnh thoát 0, không bài nào đỏ, đúng 2 bài bỏ qua, và có dòng
  `make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance`
  (hôm nay trên đường nền: 213 tệp bài, 3309 bài đạt; số đổi nếu nhánh gộp main).
- AC-2: Given cây của repo-setup ở commit `8db52d5c` (thẻ `repo-setup-v0.11.1`, tải theo sha) và nền của PR
  (`git merge-base HEAD origin/main`, hôm nay `4aadcd3c`), When chạy `apply.py --json`, Then:
  - `--dry-run` trên một bản sao sạch của HEAD thoát 0, mọi danh sách hành động rỗng, `removed` đúng là 9 tệp kho đã xoá,
    `edited` bằng `edited` của nền cộng `AGENTS.md` và `governance/autonomy.yaml`;
  - `--dry-run` trên nền: `created` 3, `updated` 9, `merged` 0, `marked` 3, đúng danh sách của ma trận, không gì bị bỏ hay
    xung đột;
  - chạy thật trên bản sao tạm của nền ghi 12 tệp lấy về và `.repo-setup.json` giống từng byte bản ở HEAD, đánh dấu đúng ba
    tệp, và `git status` của bản sao nêu đúng 16 tệp.
- AC-3: Given bản sao của nền đã chạy thẻ thật, When thay mỗi khối đánh dấu bằng phía 0.11.1, Then:
  - `.github/CODEOWNERS` và `governance/autonomy.yaml` giống từng byte bản ở HEAD;
  - `AGENTS.md` ở HEAD bằng phía ấy trừ câu trỏ skill `autonomy-change`, cộng dòng `## Infrastructure standing permission`
    (theo Hỏi-1), giống từng byte; mọi dòng của phía kho còn trong `AGENTS.md` trừ hai dòng luật «Do not edit
    `governance/`…» chủ kho bỏ; không tệp nào còn dòng đánh dấu;
  - `.claude/skills/autonomy-change/` không có trong cây, và không chỉ dẫn hay công cụ nào (`.claude/`, `.github/`,
    `governance/`, `tools/`, `mk/`, `AGENTS.md`, `CLAUDE.md`, `README.md`, `Makefile`) nêu nó;
  - danh sách «Never» của đoạn quyền thường trực vẫn có nguyên dòng «- merge a change to `.github/workflows/`, or edit
    `governance/`;» (Hỏi-2);
  - (không được qua) một dòng phía kho bị mất, CODEOWNERS lệch phía 0.11.1, một skill trỏ skill đã gỡ, hay dòng «Never» ấy
    bị sửa, đều bị báo.
- AC-4: Given `tests/replay_tiers.py` của thẻ và các lần gộp của `origin/main` từ 2026-11-10 00:00 tới trước
  2026-12-04 00:00 (giờ máy), When chạy ba cách — chính sách và công cụ của nền; công cụ của HEAD với chính sách của nền;
  chính sách và công cụ của HEAD — Then mỗi cách đọc đủ 150 lần gộp, không lần nào không xếp được, và số cần người là
  90 (27 `high`, 63 `medium`), 28 (27, 1), 24 (24, 0); (không được qua) chính sách gọi người cho test bị sửa thì cách thứ
  ba ra 25 và bị báo.
- AC-5: Given bản sao của HEAD, When mỗi thay đổi mẫu là một commit và `tools/autonomy.py` của HEAD xếp nó theo chính sách
  của HEAD, Then: chính sách, `AGENTS.md`, `.claude/settings.json`, `autonomy-gate.yml`, `tools/autonomy.py`, CODEOWNERS
  và một job CI bị gỡ là `high`; một job CI thêm, `KIT_TAG` nâng bản, một migration, mã sản phẩm, docs và một skill là
  `low`; `--check-codeowners` qua trên HEAD; (không được qua) một công cụ đọc docs thành `medium` bị báo.
- AC-6: Given PR đã vào, When `pre-merge-check` của kit đúng thẻ `KIT_TAG` của `ci.yml` (đọc lúc chạy: v3.5.0 khi viết vòng, v3.6.0 sau #192; tải theo thẻ như
  job `gate`) chạy trên bản sao của HEAD với một commit đổi một đường, Then: đổi `db/migrations/…`,
  `src/modules/identity/…` hay `src/modules/sharing/…` bị chặn vì thiếu hồ sơ, nêu đúng đường; đổi
  `docs/van-hanh/README.md` không bị chặn vì đường T3; `ci.yml` và `_acceptance/config.yaml` giống nền và
  `governance/autonomy.yaml` vẫn chọn `gate` làm bằng chứng; (không được qua) bỏ `db/**` khỏi `t3_paths` thì migration lọt
  và bị báo.
- AC-7: Given diff của PR so với nền, When đo tập thay đổi, Then:
  - `86f55e63` giữ nguyên: cha là nền, đổi đúng 16 tệp của lần nâng, nằm trong HEAD;
  - ngoài phần `86f55e63` đổi, `AGENTS.md` chỉ thêm dòng tiêu đề và một dòng trống (theo Hỏi-1), không bớt dòng nào —
    so với `AGENTS.md` của nền đã áp phần `86f55e63` đổi ở tệp này, nên điều nhánh chính tự sửa trong tệp sau khi
    nhánh rẽ (như #194 viết lại bất biến 2) là của nhánh chính, không tính cho PR;
  - ngoài 16 tệp ấy, PR chỉ đổi thư mục hồ sơ này, tài liệu thiết kế của nó và **đúng một** mục mới dưới `wiki/log/`, mục
    ấy nêu `#189`; không chạm
    `ci.yml`, `deploy.yml`, `release.yml`, `security.yml`, `.claude/settings.json`, `.claude/hooks/`, `CLAUDE.md`,
    `PRODUCT-INVARIANTS.md`, `.gitattributes`, `.pre-commit-config.yaml`, `tools/commit_msg.py`, `_acceptance/config.yaml`;
  - theo `t3_paths` của nền hồ sơ là T3, và `tools/autonomy.py` của nền (bản CI chạy) xếp PR `high`;
  - HEAD gộp vào `origin/main` không xung đột; mọi commit không phải merge qua `tools/commit_msg.py` của nền.
- AC-8: Given `rang/two-way.mjs`, When chạy `node --test`, Then 21 bài đạt: bảy phép đo xanh trên cây (`apply-again`,
  `resolved`, `replay`, `tiers`, `gate-still`, `change-set`, `live-gate`) và mười bốn bài phá, mỗi bài đỏ đúng lời của điều
  nó canh:
  - `apply-again`: một tệp lấy về lệch bản thẻ ghi;
  - `resolved`: CODEOWNERS lệch phía 0.11.1; `AGENTS.md` mất một dòng phía kho; một skill trỏ skill đã gỡ; dòng «Never …
    edit `governance/`» bị sửa;
  - `replay`: chính sách gọi người cho test bị sửa;
  - `tiers`: công cụ đọc docs thành `medium`;
  - `gate-still`: `db/**` rời `t3_paths`;
  - `change-set`: PR chạm `ci.yml`; `AGENTS.md` đổi ngoài dòng tiêu đề; một commit sai luật; không mục wiki nào nêu `#189`;
  - `live-gate`: kỳ vọng bậc `low` trên PR `high`; một commit GitHub chưa chạy.
- AC-9: Given đầu nhánh đã đẩy và GitHub đã chạy xong workflow `Autonomy gate` cho #189, When đọc lần chạy mới nhất trên
  đúng commit ấy bằng `gh`, Then lần chạy và hai job `tier`, `autonomy` kết thúc `success`; bậc của PR là `high` (theo nhãn
  `risk:high`, hoặc, khi kho chưa có nhãn vì chưa chạy `--apply`, theo lời cảnh báo nêu nhãn ấy); bước giữ PR trên `low`
  đã chạy (không bị bỏ qua); #189 không bật auto-merge. Check `autonomy` xanh là đúng thiết kế: nó chỉ đỏ khi bậc không rõ
  hay auto-merge còn bật trên PR trên `low`. (không được qua) kỳ vọng bậc `low` thì đỏ; một commit chưa chạy thì đỏ.

## Coverage

Phủ theo bốn danh sách `apply.py` báo trên nền, mỗi tệp nối vào cách PR xử lý nó, cộng ba điều lần nâng đổi ở ngoài tệp
(ai được gọi, cổng nghiệm thu còn giữ, số đo). Không quét không gian tiêu chí: nâng là việc tất định (sổ quyết định ghi
lý do bỏ quét).

| Nhóm | Tệp hay nơi | Tiêu chí |
| --- | --- | --- |
| Lấy đúng như thẻ ghi | 12 tệp (`created`, `updated`) | AC-2 |
| Bị đánh dấu, lấy phía 0.11.1 | `CODEOWNERS`, `governance/autonomy.yaml` | AC-3; Hỏi-4 |
| Bị đánh dấu, lấy phía 0.11.1 có sửa | `AGENTS.md` (bỏ câu skill, trả tiêu đề) | AC-3; AC-7; Hỏi-1; Hỏi-3 |
| Tệp của chủ kho mà vòng trước không đặt | `governance/outside.toml` | AC-2; Hỏi-2 |
| Bản ghi của lần nâng | `.repo-setup.json` | AC-2 |
| Tệp kho đã xoá | 8 tệp mẫu, skill `autonomy-change` | AC-2; AC-3 |
| Ai được gọi sau khi gộp | bậc của mười ba thay đổi mẫu, CODEOWNERS | AC-5 |
| Cổng nghiệm thu còn gọi người | `pre-merge-check`, `t3_paths`, `proof.check` | AC-6 |
| Số đo trong mô hình PR | 150 lần gộp, ba cấu hình | AC-4 |
| Cả cây | — | AC-1; AC-7; AC-8 |
| Workflow `autonomy-gate.yml` chạy thật trên GitHub | lần chạy trên #189 | AC-9 (chiều `high`); chiều `low` chỉ đo cục bộ ở AC-5 |
| Thứ tự gộp và `--apply` | đường `high` ngoài `t3_paths` | Hỏi-5; không đo: việc của chủ kho |
| `github_setup.py --apply`, `make outside` | — | Không đo: đổi cài đặt GitHub, việc của chủ kho |
| `e2e`, `e2e-db` | — | Suite của lượt chấm chạy `e2e`; PR không đổi mã sản phẩm hay CSDL |

## Known limits

- Câu cũ «Do not merge a pull request yourself. A `low` one merges itself when the checks pass; any other merge is a
  person's decision.» ở cuối `AGENTS.md` (sau khối Next.js, từ bản 0.9.0) đọc chặt hơn luật mới «merge on a person's
  word». Theo Hỏi-3, PR này để nguyên; tác tử sẽ không tự gộp PR bị giữ kể cả khi đã có lời người. Chủ kho sửa bằng commit
  riêng nếu muốn.
- AC-9 chỉ đo chiều `high` của workflow trên GitHub: mở thêm một PR thật chỉ đổi docs để đo chiều `low` là một việc ra
  ngoài kho mà brief không giao. Chiều `low` của công cụ xếp bậc đo cục bộ ở AC-5.
- Trước khi chủ kho chạy `--apply`, kho chưa có nhãn `risk:*`; AC-9 đọc bậc từ lời cảnh báo của workflow.

## Out of scope

- Gộp PR #189, bật auto-merge, hay chạy `python3 tools/github_setup.py --apply`: quyết định của chủ kho, hỏi từ phiên khởi
  đầu.
- Sửa câu cũ «Do not merge a pull request yourself» ở cuối `AGENTS.md` (Hỏi-3).
- Đổi `_acceptance/config.yaml`, `ci.yml` hay `t3_paths` theo bậc mới: cổng nghiệm thu giữ nguyên.
- Chạy `make outside` hay `make autonomy` trên kho thật.
- Sửa commit `86f55e63`, viết lại lịch sử hay force-push.
- Thêm bài kiểm vào `tests/` cho công cụ của repo-setup: bài kiểm của chúng nằm ở repo-standards; hồ sơ đo hành vi bằng
  phép đo của mình.

## Notes

- Bước kiểm bậc của PR này ở CI dùng `tools/autonomy.py` của nền (CHANGELOG 0.11.1: «The pull request that upgrades is
  still judged by the old reading»). AC-7 đo đúng bản ấy: `high`.
- `autonomy-gate.yml` đã chạy trên chính PR #189 (`86f55e63`): bậc `high`, bước giữ đã chạy, auto-merge tắt, nhãn chưa
  có. Check `autonomy` chưa bắt buộc tới khi chủ kho chạy `github_setup.py --apply` (Hỏi-5).
- Kho bật `feature_loop.gop_theo_loi_ky`. PR này bậc `high`: chủ kho gộp. Máy không gộp.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-06:
  - Ngoài-1: Báo cáo quy trình có thể báo tỉ lệ «đỏ muộn» cao hơn thực tế, vì nó tính mốc từ bước kiểm bậc chạy xong sau vài giây chứ không từ các kiểm tra bắt buộc.
  - Ngoài-2: Hướng dẫn cho tác tử vẫn tự mâu thuẫn về việc ai được gộp thay đổi quy trình CI, nên tác tử có thể bật tự gộp cho thay đổi CI mà chủ kho muốn tự duyệt.
  - Ngoài-6: Phép đo «PR này cần người duyệt» dùng công cụ của nền nhưng đọc chính sách từ cây đang làm, nên kết quả xanh chưa chứng minh trọn điều CI làm; kết quả thật trên GitHub đã đo riêng.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-06:
  - Ngoài-1 (vòng 3): Hook chặn sửa migration đã commit và tệp `.env`, cùng các skill, nay ở bậc thấp, nên một thay đổi làm yếu hàng rào ấy có thể tự gộp không cần người duyệt.
  - Ngoài-2 (vòng 3): Đặt `rules.ci_guard_removals_raise_to` về `low` làm thẻ bậc tự chủ báo cả chính sách không đọc được và mất hết các dòng; chỉ là lỗi hiển thị.
  - Ngoài-3 (vòng 3): Các workflow như `deploy.yml` nay ở bậc thấp và ra khỏi CODEOWNERS, trái với đoạn quyền thường trực nói chủ mã gộp thay đổi workflow; triển khai production vẫn chờ chủ kho phê.
  - Ngoài-4 (vòng 3): Lệnh `gh pr merge --auto` mà AGENTS.md dặn nằm trong danh sách hỏi của cài đặt phiên, nên phiên tự động có thể không bật được tự gộp và PR nhỏ phải chờ người bấm.
  - Ngoài-5 (vòng 3): Bộ canh CI không thấy việc xoá dòng `-include mk/*.mk`, nên một PR làm `make check` bỏ phần lớn bước kiểm vẫn có thể xếp bậc thấp và tự gộp.
  - Ngoài-6 (vòng 3): Thay đổi workflow tự gộp ở bậc thấp trong khi AGENTS.md vẫn nói chủ mã gộp mọi thay đổi dưới `.github/workflows/`.
  - Ngoài-7 (vòng 3): Cổng tự chủ chỉ xét auto-merge một lần, nên auto-merge bật sau lần chạy ấy có thể cho một PR cần người duyệt vào mà không ai xem.
  - Ngoài-8 (vòng 3): Thẻ bậc tự chủ hỏng trọn khi luật bảo vệ CI đặt về `low` (cùng gốc với Ngoài-2 của vòng này).
  - Ngoài-9 (vòng 3): AGENTS.md có hai chỉ dẫn gộp trái nhau; tác tử theo câu chặt hơn nên chỉ gộp ít đi.
  - Ngoài-10 (vòng 3): Phép đo gate-still nói thay đổi tài liệu đi qua nhưng chỉ kiểm thông điệp T3 vắng mặt, nên độ chắc của bài đo thấp hơn; không chạm người dùng.
