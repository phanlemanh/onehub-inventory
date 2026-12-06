---
schema_version: 1
feature: Máy bật auto-merge cho PR nó mở mà không dừng chờ hộp xin phép — gỡ luật hỏi trên `gh pr merge *--auto*`, giữ luật hỏi cho kiểu gộp trái nếp và hai lệnh phía phát hành, sửa hai câu của AGENTS.md cho khớp mục Autonomy tiers (PR #195)
slug: auto-merge-without-prompt
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config]
status: implemented
approved_by: Phan Le Manh
approved_at: 2026-12-06
---

# Acceptance Contract: auto-merge-without-prompt

## Context

Sau PR #189 (repo-setup 0.11.1), `AGENTS.md` bảo máy bật auto-merge cho mọi PR nó mở bằng
`gh pr merge <n> --auto --merge` (`merge_method: merge` trong `governance/autonomy.yaml`). Check bắt buộc `autonomy`
tắt auto-merge ở mọi PR không phải `low`, nên bước giữ PR bậc cao nằm ở GitHub. Nhưng `.claude/settings.json` còn luật
hỏi `Bash(gh pr merge *--auto*)`, nên lệnh ấy dừng chờ người ở mỗi PR. `AGENTS.md` còn hai câu trái mục "Autonomy
tiers": câu về PR đổi `.github/workflows/` ("a code owner merges them") và câu cuối tệp ("Do not merge a pull request
yourself ... any other merge is a person's decision").

Thay đổi đã nằm sẵn trên nhánh `chore/auto-merge-without-prompt`, commit `6feb7a5c`, ba tệp: `.claude/settings.json`
bỏ một dòng hỏi, `tests/permissions.test.ts` viết lại (phép thử viết trước, thấy đỏ rồi mới sửa), `AGENTS.md` sửa hai
câu. Hợp đồng này viết SAU khi thay đổi đã có, theo yêu cầu của chủ kho; vòng này chỉ đo, không đổi ba tệp ấy.

Source input: chủ kho yêu cầu sửa trong chat (phiên mẹ), và PR https://github.com/phanlemanh/onehub-inventory/pull/195.

Nếu chủ kho chấp nhận ở Hỏi-1, vòng này thay một phần của hồ sơ `go-hoi-khi-gop`: AC-2 của hồ sơ ấy đòi `--auto` phải
hỏi. Ba cờ còn lại (`--admin`, `--squash`, `--rebase`) vẫn hỏi như cũ.

Hai mốc so sánh: `52dd741a` là commit cuối trước PR #195 (gộp PR #189). `84a2d597` là bản cấu hình trước hồ sơ
`go-hoi-khi-gop`, và là mốc mà tệp phép thử cùng executor `quyen_kho_ban_goc` đã ghim cho `deny` và `allow`.

## Hỏi (chỉ chủ kho trả lời, ở Gate 1)

- Hỏi-1: Chấp nhận gỡ hỏi trên `--auto` không? Hệ quả: `--auto --merge` thôi hỏi (thay phần `--auto` trong AC-2 của
  `go-hoi-khi-gop`), và máy bật lại được auto-merge trên một PR mà check `autonomy` đã giữ mà không qua hộp xin phép —
  chỉ `AGENTS.md` cấm việc ấy, và check `autonomy` tắt nó lần nữa. Máy khuyên: chấp nhận, vì gộp thường đã không hỏi
  từ `go-hoi-khi-gop`, nên hộp hỏi trên `--auto` không giữ thêm gì mà check `autonomy` không giữ.
- Hỏi-2: Câu mới ở dòng 188–189 (PR chỉ thêm job, step hay target của `.github/workflows/` là `low` và "merges itself")
  có trái câu cấm ở dòng 204 ("Never ... merge a change to `.github/workflows/`") không? Đọc theo nghĩa hẹp — máy chỉ
  bật auto-merge, GitHub gộp — thì không trái; đọc theo nghĩa rộng — bật auto-merge là gộp — thì trái, và máy sẽ không
  biết làm theo câu nào. Vòng này không sửa `AGENTS.md`; nếu chủ kho thấy trái, PR #195 phải sửa câu trước khi chấm.
  Máy khuyên: đọc theo nghĩa hẹp và chấm như hiện tại, ghi khoảng mờ vào Known limits; sửa câu (nếu muốn) là một PR
  riêng.
- Hỏi-3: Đo hai chiều chỉ bằng chính tệp phép thử của kho chạy trên bản sao bị phá, hay viết thêm một bộ so khớp riêng
  trong hồ sơ? Máy khuyên: chỉ tệp phép thử. Bộ thứ hai cũng do máy viết theo cùng cách hiểu cú pháp luật, nên không
  thay được lần bật auto-merge thật đầu tiên; giới hạn ghi ở Notes.

## Criteria

- AC-1: Given cấu hình quyền của kho, When áp từng luật hỏi và luật cấm lên 3 lệnh bật auto-merge theo nếp của kho
  (`gh pr merge 6 --auto --merge`, `gh pr merge --auto --merge 6`,
  `gh pr merge 6 --merge --auto --repo phanlemanh/onehub-inventory`), Then không luật nào khớp lệnh nào.
- AC-2: Given cấu hình quyền của kho, When áp luật hỏi lên 14 lệnh viết sẵn — `gh pr merge 6 --auto --squash`,
  `gh pr merge 6 --auto --rebase`, và với mỗi cờ CỜ trong `--admin`, `--squash`, `--rebase` bốn lệnh
  `gh pr merge CỜ 6`, `gh pr merge 6 CỜ --repo x/y`, `gh pr merge 6 --repo x/y CỜ`, `gh pr merge 6 --merge CỜ` — Then
  cả 14 lệnh đều khớp luật hỏi.
- AC-3: Given cấu hình quyền của kho, When áp luật hỏi lên `gh pr review 6 --approve` và `gh release create v1.0.0`,
  Then cả hai vẫn khớp.
- AC-4: Given bản cấu hình ở `52dd741a` (trước PR) và ở `84a2d597`, When so ba danh sách với bản hiện tại, Then `deny`
  và `allow` giống từng dòng, đúng thứ tự, với cả hai mốc; và `ask` đúng bằng `ask` của `52dd741a` bỏ đúng một dòng
  `Bash(gh pr merge *--auto*)`, thứ tự giữ nguyên.
- AC-5: Given `tests/permissions.test.ts`, When chạy bằng lệnh của executor `quyen_kho` trong `_acceptance/config.yaml`,
  Then lệnh thoát 0 và in đúng `Tests  47 passed (47)` — executor ấy không cần sửa.
- AC-6: Given một bản sao của cấu hình hoặc của tệp phép thử, mỗi bản phá đúng một chỗ, When chạy phép đo thật trên
  bản sao, Then bản sao lành xanh, còn mỗi bản phá đều đỏ và gọi tên chỗ hỏng: với tệp phép thử — thêm lại luật hỏi
  trên `--auto`; cấm `--auto`; bỏ luật hỏi trên `--squash`, `--rebase`, `--admin`; bỏ luật hỏi trên `gh pr review`,
  `gh release create`; thêm một dòng `allow`; sửa tại chỗ một dòng `deny`; bỏ qua một ca (đếm khác 47); với phép so
  ba danh sách — bỏ thêm một dòng `ask`, sửa một dòng `deny`, thêm lại dòng hỏi trên `--auto`; với phép đọc
  `AGENTS.md` — bản trước PR, và `merge_method: squash`.
- AC-7: Given `AGENTS.md`, When đọc dòng về PR đổi `.github/workflows/` trong mục quyền hạ tầng và câu cuối tệp, Then
  dòng đầu nói PR chỉ thêm job, step hay target là `low` và tự gộp, còn lại chờ code owner; câu cuối nói không tự gộp,
  gộp không phải `low` chờ lời người như mục "Autonomy tiers"; hai câu cũ không còn; và mục "Autonomy tiers" có đúng các
  câu mà hai câu ấy dựa vào. Trên `AGENTS.md` của commit `52dd741a` phép đo đỏ và gọi tên cả hai câu.
- AC-8 (judgment): Given `AGENTS.md`, When người chấm đọc hai câu mới cùng mục "Autonomy tiers" và danh sách "Never"
  của mục quyền hạ tầng, Then không câu nào nói khác nhau về ai gộp hay bật auto-merge cho PR nào và khi nào; chỗ mờ
  nào cũng được trích nguyên văn.
- AC-9: Given `governance/autonomy.yaml` và `AGENTS.md`, When đọc `merge_method` và lệnh auto-merge mà mục "Autonomy
  tiers" bảo chạy, Then `merge_method` là `merge`, nên lệnh ấy là dạng `--auto --merge` mà AC-1 đo; trên bản sao có
  `merge_method: squash` phép đo đỏ. Phép đo này đọc chữ, không áp luật hỏi; việc áp luật là của AC-1.

## Coverage

Thước đối chiếu: bảng cờ của `gh pr merge --help` (gh 2.89.0, đọc ngày 2026-12-06), ba danh sách trong
`.claude/settings.json`, mục "Autonomy tiers" và danh sách "Never" của `AGENTS.md`.

- Trục có hay không `--auto`: không (AC-2 phần 12 lệnh; gộp thường đã đo ở `go-hoi-khi-gop`) | có (AC-1, AC-2 phần 2
  lệnh).
- Trục cách gộp, cờ dài: `--merge` (nếp của kho) | `--squash` | `--rebase` | `--admin`.
- Trục cách gộp, cờ ngắn `-m`, `-s`, `-r`: không có AC, ghi ở Out of scope và Notes.
- Trục danh sách quyền: hỏi (AC-1, AC-2, AC-3, AC-4) | cấm (AC-1, AC-4) | cho phép (AC-4).
- Trục tài liệu: hai câu đã sửa (AC-7, AC-8) | danh sách "Never" (AC-8) | chỗ `AGENTS.md` nối với cấu hình (AC-9).
- Ô `--auto --admin` không có lệnh riêng: cùng luật mẫu `*--admin*` như `gh pr merge 6 --merge --admin` đã đo ở AC-2.
- Ô `--auto --squash` và `--auto --rebase` chỉ có một chỗ viết: tệp phép thử đo đúng thế, vòng này không đổi tệp ấy.
- Ô `--auto` không kèm cách gộp (`gh pr merge 6 --auto`) không có AC: không bị hỏi, như gộp thường không cờ đã đo ở
  `go-hoi-khi-gop`.

## Out of scope

- Không đổi ba tệp của PR (`.claude/settings.json`, `AGENTS.md`, `tests/permissions.test.ts`); vòng này chỉ đo.
- Không đổi cài đặt GitHub: luật bảo vệ nhánh, check bắt buộc, auto-merge của kho.
- Không bật auto-merge cho PR #195 và không gộp nó; PR ở bậc `high`, chủ kho gộp.
- Không đổi `governance/`, `tools/autonomy.py` hay cách check `autonomy` tắt auto-merge.
- Không đo hành vi thật của Claude Code khi so luật với lệnh: phép thử dùng bộ so khớp tự viết.
- Không đo cờ ngắn `-s`, `-r` (kể cả `--auto -s`, `--auto -r`): máy viết cờ dạng đầy đủ, như hạn chế đã biết của
  `go-hoi-khi-gop`.

## Notes

- Luật quyền so theo mẫu chữ, không phải rào bảo mật. Bước giữ PR bậc cao là check bắt buộc `autonomy` trên GitHub,
  không phải hộp xin phép.
- Bỏ hỏi trên `--auto` không mở thêm kiểu gộp nào: gộp thường `gh pr merge <n> --merge` đã không hỏi từ hồ sơ
  `go-hoi-khi-gop`.
- Cờ ngắn: trước PR, `gh pr merge 6 --auto -s` bị hỏi nhờ luật `*--auto*`; sau PR thì không. Nhưng
  `gh pr merge 6 -s` đã không bị hỏi từ `go-hoi-khi-gop`, nên đây không phải kiểu gộp mới, chỉ là gộp ép ấy nay hẹn
  được qua auto-merge.
- Máy nay bật lại được auto-merge trên một PR mà `autonomy` đã giữ mà không qua hộp xin phép (Hỏi-1). `AGENTS.md` cấm
  việc này, và check `autonomy` sẽ tắt nó lần nữa; không phép đo nào ở đây bắt được việc máy làm trái lời.
- Nếu `merge_method` đổi sang `squash`, lệnh `--auto --squash` sẽ bị hỏi trở lại vì luật hỏi trên `--squash`. AC-9
  canh chỗ nối này.
- `gh pr merge 6 --auto` không kèm cách gộp cũng không bị hỏi. Cách gộp khi ấy do `gh` chọn; vòng này không đo.
- Bộ so khớp trong phép thử do người viết phép thử viết; công cụ thật chỉ được xác nhận ở lần bật auto-merge đầu tiên
  sau khi PR vào `main` (cùng hạn chế Ngoài-4 của `go-hoi-khi-gop`).
- Check `check` trên CI là kết quả của `make check` cho PR này; ở máy, `make check` đỏ vì môi trường thiếu module
  Python `yaml`, không vì PR.
