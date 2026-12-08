# Mac mini: máy chấm thứ ba

Sổ tay cho Mac mini M6, máy chấm của đợt Mac Studio ([quyết định 0073](../../wiki/decisions/0073-mac-mini-grading-machine.md)).
Mini nhận lượt chấm S4 và lượt ghim lại; Mac Studio giữ GitHub, dãy đang viết mã và mọi eval `ui-check`. Sổ tay không ghi
mật khẩu, khoá, tên tài khoản hay địa chỉ mạng của máy nào.

Hai vai:

- **Chủ kho**: người ngồi trước máy, giữ mật khẩu và mọi lần đăng nhập.
- **Máy**: phiên Claude chạy trên Mac Studio, hay phiên Claude qua SSH trên mini.

## Máy

| Mục        | Giá trị                                                                                       |
| ---------- | --------------------------------------------------------------------------------------------- |
| Phần cứng  | Mac mini M6, 16 GB, bật suốt ngày đêm, tự bật lại sau mất điện, không ngủ                     |
| Đường nối  | Mạng nội bộ, và cáp Thunderbolt thẳng tới Mac Studio                                          |
| Kho        | `~/dev/onehub-inventory`                                                                      |
| Worktree   | `~/dev/worktrees.noindex`, có symlink `~/dev/worktrees` trỏ vào                               |
| Công cụ    | Node 24, git, Docker Desktop, Python 3.15 của Homebrew, PyYAML 6.0.4, Chromium của Playwright |
| Không có   | `gh`, và mọi khoá GitHub                                                                      |
| Mã hoá đĩa | FileVault bật                                                                                 |

## Kết nối

1. **Phiên Claude.** App Claude trên Mac Studio có kết nối SSH tên `Mini M6`. Máy mở phiên trên mini bằng kết nối ấy, thư
   mục `~/dev/onehub-inventory`. App tự cài CLI của nó dưới `~/.claude/remote/` trên mini.
   - **Đạt khi:** phiên mới chạy được `make --version` và `git status` trong kho của mini.
   - **Đỏ thì:** thử `ssh mini true` từ Terminal của Mac Studio. Lệnh ấy cũng đỏ thì xem mục «Đỏ thì làm gì».
2. **Lệnh tay.** Trên Mac Studio, `ssh mini` vào mini qua cáp Thunderbolt. Tên `mini` là bí danh trong `~/.ssh/config` của
   Mac Studio; khoá SSH do chủ kho tạo và giữ, sổ tay không ghi.
3. **Phiên SSH không có ô trình duyệt.** Eval `ui-check` và mọi việc cần trình duyệt của app chạy trên Mac Studio.

## Đẩy việc sang, lấy kết quả về

Mini không có `gh`, nên mọi việc với GitHub đi qua Mac Studio. Remote `mini` dưới đây là đường dẫn SSH
`mini:dev/onehub-inventory`.

1. **Đẩy commit cần chấm sang mini** (Mac Studio, trong worktree của dãy):

   ```bash
   git push mini:dev/onehub-inventory <sha>:refs/heads/<name>
   ```

   Đạt khi lệnh in `* [new branch]` hay `<cũ>..<mới>`.

2. **Chấm trên mini** (phiên Claude qua `Mini M6`): tạo worktree từ nhánh `<name>` dưới `~/dev/worktrees`, chạy làn chấm
   như trên Mac Studio, rồi commit hồ sơ chấm tại chỗ. Không đẩy đi đâu.
3. **Lấy kết quả về** (Mac Studio):

   ```bash
   git fetch mini:dev/onehub-inventory refs/heads/<name>
   ```

   rồi xem `FETCH_HEAD`, nhập vào nhánh của dãy và đẩy lên GitHub như mọi commit khác.

Commit chưa có ở mini thì đẩy sang trước; mini không tự lấy từ GitHub.

## Cài và giữ máy

Mỗi mục ghi cách kiểm; chỉ làm lại khi kiểm đỏ.

### Kit delivery-loop ở phạm vi người dùng

Phiên SSH chỉ đồng bộ plugin ở phạm vi người dùng (`user`), không đọc plugin phạm vi dự án trong `.claude/settings.json`
của kho. Nên trên mini, kit được cài với `--scope user`, bằng CLI mà app cài dưới `~/.claude/remote/`.

- **Kiểm:** `claude plugin list` trên mini liệt kê các plugin `@delivery-loop` và `design-assembly@design-assembly` cùng
  phiên bản với `extraKnownMarketplaces` trong `.claude/settings.json` của kho, ở `Scope: user`.
- **Cài lại** (khi kho nâng kit, hay khi kiểm đỏ):

  ```bash
  claude plugin marketplace update delivery-loop
  claude plugin install acceptance-gate@delivery-loop --scope user
  ```

  Lặp dòng thứ hai cho `feature-loop`, `dispatch`, `diagram-design`, `roadmap`, `knowledge` và
  `design-assembly@design-assembly`. Mở phiên mới sau khi cài để phiên nạp lại plugin.

### Python 3.15 và PyYAML

`make check` gọi `zip(..., strict=True)` trong `tools/`, cần Python 3.10 trở lên; Python của hệ thống mini là 3.9 nên
`make check` đỏ. Mini dùng Python 3.15 của Homebrew, và PyYAML 6.0.4 cài bằng `pip install --user` cho giống Mac Studio.

- **Kiểm:** `python3 -c 'import sys, yaml; print(sys.version.split()[0], yaml.__version__)'` in `3.15.x 6.0.4`, cả trong
  phiên SSH.
- **Đỏ thì:** `python3` còn trỏ về Python hệ thống thì `/opt/homebrew/bin` chưa đứng trước `/usr/bin` trong `PATH` của
  phiên SSH. Thiếu `yaml` thì cài lại PyYAML 6.0.4 bằng `pip install --user` của chính Python 3.15 ấy.

### Docker Desktop

Docker Desktop đặt bộ nhớ 4 GB cho máy ảo và tự mở khi đăng nhập (AutoStart). 4 GB đủ cho Postgres của một làn mà còn
chỗ cho build và Playwright trong 16 GB.

- **Kiểm:** `docker info --format '{{.MemTotal}}'` in khoảng 4 GB; `make db-up` rồi `make db-down` chạy xong.
- **Đỏ thì:** `docker` báo không nối được thì Docker Desktop chưa chạy: phiên giao diện của mini chưa đăng nhập (xem mục
  dưới), hay chủ kho mở Docker Desktop trên màn hình của mini.

### Worktree ngoài Spotlight

Worktree nằm ở `~/dev/worktrees.noindex`; Spotlight bỏ qua thư mục có đuôi `.noindex`, nên không đánh chỉ mục
`node_modules` và `.next` lúc đang chấm. `~/dev/worktrees` là symlink trỏ vào đó, nên lệnh và kit dùng đường dẫn cũ.

- **Kiểm:** `ls -ld ~/dev/worktrees` cho thấy `~/dev/worktrees -> …/worktrees.noindex`.

### Playwright

Giữ mặc định 6 worker. Chạy 3 worker thì bớt áp lực bộ nhớ nhưng `make e2e` chậm hơn hẳn (1429 s so với 1082,6 s).

## Phiên giao diện và khởi động lại

- **Người dùng giao diện của mini phải luôn đăng nhập.** Qua SSH, keychain của mini bị khoá, và Docker Desktop chỉ chạy
  trong phiên giao diện. Đăng xuất thì lượt chấm có Postgres đỏ.
- **Khởi động lại cần chủ kho.** FileVault bật, nên sau khi khởi động lại mini dừng ở màn hình mở khoá đĩa. Chủ kho gõ
  mật khẩu trên màn hình của mini qua GLKVM, rồi đăng nhập người dùng giao diện. Không ghi mật khẩu ấy vào kho, ghi chú
  hay lệnh nào.
- Sau khi mở lại: kiểm `ssh mini true`, `docker info`, rồi mở một phiên mới qua `Mini M6`.

## Ai làm gì

| Việc                                                                    | Ai      |
| ----------------------------------------------------------------------- | ------- |
| Gõ mật khẩu FileVault, đăng nhập người dùng giao diện, đăng nhập Claude | Chủ kho |
| Tạo hay đổi khoá SSH, đổi cài đặt hệ thống (FileVault, năng lượng)      | Chủ kho |
| Mở Docker Desktop khi nó không tự mở                                    | Chủ kho |
| Mở phiên Claude qua `Mini M6`, chạy lệnh qua `ssh mini`                 | Máy     |
| Đẩy commit sang mini, chấm, lấy kết quả về, đẩy lên GitHub              | Máy     |
| Cài lại kit, Python, PyYAML theo các mục kiểm ở trên                    | Máy     |
| Dọn worktree đã gộp trên mini                                           | Máy     |

## Đỏ thì làm gì

| Thấy gì                                              | Làm gì                                                                                 |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `ssh mini` treo hay từ chối                          | Mini đang ở màn hình mở khoá FileVault hay đã tắt: báo chủ kho xem màn hình qua GLKVM. |
| `docker` không nối được                              | Phiên giao diện chưa đăng nhập hay Docker Desktop chưa mở: báo chủ kho.                |
| `make check` đỏ ở `tools/` với lỗi cú pháp hay `zip` | `python3` không phải 3.15: xem mục Python.                                             |
| Phiên qua `Mini M6` không có lệnh của kit            | Kit chưa cài ở phạm vi người dùng: xem mục Kit.                                        |
| Lượt chấm cần `ui-check`                             | Chạy eval ấy trên Mac Studio, không chạy trên mini.                                    |
| Bộ nhớ đầy, swap lớn khi `make e2e`                  | Chỉ chấm một làn một lúc trên mini; không mở dãy viết mã trên mini.                    |
