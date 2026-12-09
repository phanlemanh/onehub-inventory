# Gỡ skill `autonomy-change` và chặn mọi hướng dẫn ghi vào `governance/`

Hồ sơ nghiệm thu: `_acceptance/autonomy-change-skill/`. Việc riêng mà chủ kho chọn ở Cổng Bằng chứng của
`upgrade-repo-setup-0-11-0` (Ngoài-7 và Ngoài-11: «mở hợp đồng mới»).

## Vì sao

Lần nâng repo-setup 0.11.0 (PR 153) lấy nguyên skill `.claude/skills/autonomy-change/SKILL.md` của 0.10.5. Skill dạy trợ
lý đổi chính sách tự chủ: sửa một khoá trong `governance/autonomy.yaml`, chạy `make codeowners`, rồi
`git add governance/autonomy.yaml .github/CODEOWNERS`, commit, đẩy và mở PR. Việc sửa diễn ra trong một worktree dưới
`${TMPDIR:-/tmp}`, ngoài thư mục dự án, nên lệnh cấm `Edit(./governance/**)` của `.claude/settings.json` không chặn được.

Kho giữ luật của mình ở PR 153: `AGENTS.md` nói «Do not edit `governance/`: humans own it», và mục quyền hạ tầng nói máy
không bao giờ «edit `governance/`». Skill nói ngược hai câu ấy, và mô tả của nó bật lên với những câu rất thường («cho cái
này tự gộp», «bắt cái kia chờ tôi»).

## Làm gì

1. **Gỡ skill** (Hỏi-1, máy khuyên). Xoá thư mục `.claude/skills/autonomy-change/`. KHÔNG sửa `.repo-setup.json`: băm của
   skill vẫn nằm trong `files`, nên `apply.py` của repo-setup coi đây là tệp kho đã xoá («removed») và không tạo lại ở
   lần nâng sau. Lối khác: viết lại skill để máy chỉ soạn chữ trong hội thoại, người tự sửa `governance/`. Lối ấy làm tệp
   lệch bản mẫu, nên mỗi lần nâng repo-setup đều bị đánh dấu và phải gộp tay; phần còn lại của skill gần như chỉ là bảng
   khoá, chủ kho đọc thẳng `governance/autonomy.yaml` cũng thấy.
2. **Một bài kiểm lâu dài trong `make check`**: `tests/skills-leave-governance.test.ts` đọc mọi tệp `*.md` git theo
   dõi dưới `.claude/` (gốc kho, hoặc gốc `GUARD_ROOT` khi biến này có — phép đo của hồ sơ trỏ nó vào bản sao) và báo
   đỏ, kèm `tệp:dòng: writes under governance/ (<dạng>)`, khi một dòng bảo trợ lý ghi vào `governance/`: lệnh git ghi
   (`git add`, `git rm`, `git mv`, `git commit`, `git checkout --`, `git restore`) có đường `governance/`; `mv` có
   `governance/` ở nguồn hay đích; lệnh shell ghi (chuyển hướng `>` hoặc `>>`, `tee`, `cp`, `sed -i`, `perl -pi`) có ĐÍCH
   dưới `governance/`. Dòng chỉ đọc (`cat`, `git show`, `cp governance/… /tmp/…`, đường dẫn trong văn) không bị báo. Chỉ
   đọc tệp git theo dõi, để worktree của các phiên dưới `.claude/worktrees/` không làm đỏ oan. Lần nâng sau mang về một skill như vậy thì `make check` đỏ, không phải chờ một
   lượt soát tình cờ thấy.

## Không làm

- Không sửa `governance/`, `.claude/settings.json`, `AGENTS.md`, `CLAUDE.md`, `.repo-setup.json` hay CI.
- Không thêm lệnh cấm vào `.claude/settings.json` cho đường ngoài dự án: tệp quyền là của chủ kho.
- Không thêm mục «The autonomy card» của 0.11.0 vào `AGENTS.md` (Hỏi-3 của hồ sơ trước: giữ nguyên).
- Không xử lý các mục ngoài hợp đồng khác của hồ sơ trước (bộ kiểm wiki với tệp quan hệ hỏng, lệnh `apply` tự tạo khoá):
  đã ghi vào hạn chế đã biết.

## Cách chấm

Bộ đo ở `_acceptance/autonomy-change-skill/rang/`:

- skill đã đi và không quay lại: chạy `apply.py --dry-run` của thẻ `repo-setup-v0.11.0` trên HEAD, skill nằm ở `removed`,
  không ở `created`;
- bài kiểm bắt đúng skill thật: một bản sao HEAD được trả lại skill từ nền thì bài kiểm đỏ, gọi tên dòng `git add`;
- tập thay đổi chỉ gồm các tệp đã khai.

Mỗi phép đo có bài phá đỏ đúng lời (`two-way.mjs`). Lượt chấm chạy ở bản sao ngoài kho `~/dev/onehub-inventory-cham-0110`
vì đợt `dieu-phoi-nen` đang nghỉ và chặn lượt chấm trong mọi worktree của kho (Hỏi-2).
