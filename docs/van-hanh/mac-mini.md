# Mac mini: máy mở rộng của Mac Studio

Sổ tay cho Mac mini M6, máy mở rộng của Mac Studio trong đợt
([quyết định 0073](../../wiki/decisions/0073-mac-mini-grading-machine.md),
[quyết định 0081](../../wiki/decisions/0081-mac-mini-extension-machine.md)). Mini chỉ tính toán: `make check`, trọn bộ
`make e2e`, lượt ghim lại, đường nền, phép đo. Mac Studio giữ GitHub, phiên giám sát, dãy đang viết mã, lượt chấm S4 có
tác tử và mọi eval `ui-check`. Sổ tay không ghi mật khẩu, khoá, tên tài khoản hay địa chỉ mạng của máy nào.

Khi một việc chạm giới hạn trên mini, đó là cách làm chưa tối ưu: làm quá tải, đo, tối ưu, rồi ghi số đo vào mục «Tải»
dưới đây. Không ghi «16 GB» làm kết luận.

Hai vai:

- **Chủ kho**: người ngồi trước máy, giữ mật khẩu và mọi lần đăng nhập.
- **Máy**: phiên Claude chạy trên Mac Studio, hay phiên Claude qua SSH trên mini.

## Máy

| Mục        | Giá trị                                                                                      |
| ---------- | -------------------------------------------------------------------------------------------- |
| Phần cứng  | Mac mini M6, 16 GB, bật suốt ngày đêm, tự bật lại sau mất điện, không ngủ                    |
| Đường nối  | Cáp Thunderbolt thẳng tới Mac Studio, địa chỉ đặt tay ở hai đầu; mạng nội bộ làm dự phòng    |
| Kho        | `~/dev/onehub-inventory`                                                                     |
| Worktree   | `~/dev/worktrees.noindex`, có symlink `~/dev/worktrees` trỏ vào                              |
| Công cụ    | Node 24, git, Docker Desktop, Python 3.15 và bash 5 của Homebrew, PyYAML 6.0.4, Chromium     |
| Không có   | phiên `gh` đăng nhập, và mọi khoá GitHub; mini chỉ đọc kho công khai bằng `git fetch origin` |
| Mã hoá đĩa | FileVault tắt, người dùng giao diện tự đăng nhập sau khi khởi động lại                       |
| Chủ máy    | Máy cá nhân của chủ kho, như Mac Studio; không có quản lý thiết bị của công ty               |

## Kết nối

1. **Phiên Claude.** App Claude trên Mac Studio có kết nối SSH tên `Mini M6`. Máy mở phiên trên mini bằng kết nối ấy, thư
   mục `~/dev/onehub-inventory`. App tự cài CLI của nó dưới `~/.claude/remote/` trên mini.
   - **Đạt khi:** phiên mới chạy được `make --version` và `git status` trong kho của mini.
   - **Đỏ thì:** thử `ssh mini true` từ Terminal của Mac Studio. Lệnh ấy cũng đỏ thì xem mục «Đỏ thì làm gì».
2. **Lệnh tay.** Trên Mac Studio, `ssh mini` vào mini qua cáp Thunderbolt. Tên `mini` là bí danh trong `~/.ssh/config` của
   Mac Studio, trỏ vào địa chỉ đặt tay của cầu Thunderbolt («Thunderbolt Bridge») ở mini; khoá máy của mini giữ theo tên
   cũ, nên kit không bị hỏi lại. Bí danh `mini-lan` đi qua mạng nội bộ bằng tên của mini, làm dự phòng khi cáp hỏng.
   Khoá SSH do chủ kho tạo và giữ; sổ tay không ghi khoá hay địa chỉ.
   - **Đạt khi:** `ssh mini 'echo $SSH_CONNECTION'` in hai địa chỉ của cầu Thunderbolt, không phải địa chỉ mạng nội bộ.
3. **Phiên SSH không có ô trình duyệt.** Eval `ui-check` và mọi việc cần trình duyệt của app chạy trên Mac Studio.

## Chia việc và khe máy phụ

| Việc                                                                | Chạy ở đâu | Ai khởi                                       |
| ------------------------------------------------------------------- | ---------- | --------------------------------------------- |
| Lượt ghim lại, đường nền                                            | Mini       | Bộ phát lịch của đợt, qua khe máy phụ của kit |
| Trọn bộ `make e2e` trước lượt chấm, `make check`, chạy thử eval máy | Mini       | Dãy, sau khi giám sát báo mini rảnh           |
| Lượt chấm S4 có tác tử, eval `ui-check`, viết mã                    | Mac Studio | Dãy, dưới khoá chấm của máy                   |

- **Khe máy phụ.** Đợt khai mini ở khoá `may_phu` của `docs/plan/dot-studio/dieu-phoi.config.json`. Dãy xin lượt ghim lại
  hay đường nền như thường; kit đẩy đúng commit sang mini, chạy qua SSH, kéo kết quả về worktree của dãy. Dãy không tự
  `ssh` chạy hai loại việc ấy bằng tay.
- **Khe phụ hỏng** (sự kiện `may-phu-hong`, hay mini không tới được trong 15 phút) thì lượt ấy về Mac Studio và chờ khoá
  chấm như trước.
- **Một việc nặng một lúc.** Giám sát không báo «mini rảnh» khi khe phụ đang có lượt.
- **Trước mỗi lượt tự chạy trên mini:** kịch bản mở đầu bằng `git fetch origin` ngay trên mini, và `origin/main` phải bằng
  đỉnh `main` thật; dòng lệnh có `DATABASE_URL=` rỗng; lượt cần Postgres thì container của làn đã bật.

## Đẩy việc sang, lấy kết quả về (lượt tự chạy)

Mini không đẩy lên GitHub và không mở PR, nên mọi việc ghi lên GitHub đi qua Mac Studio. Remote `mini` dưới đây là đường
dẫn SSH `mini:dev/onehub-inventory`.

1. **Đẩy commit cần chấm sang mini** (Mac Studio, trong worktree của dãy):

   ```bash
   git push mini:dev/onehub-inventory <sha>:refs/heads/<name>
   ```

   Đạt khi lệnh in `* [new branch]` hay `<cũ>..<mới>`.

2. **Chạy trên mini** (phiên Claude qua `Mini M6`, hay `ssh mini`): tạo worktree từ nhánh `<name>` dưới
   `~/dev/worktrees`, chạy lệnh như trên Mac Studio, rồi commit nhật ký và hồ sơ tại chỗ. Không đẩy đi đâu.
3. **Lấy kết quả về** (Mac Studio):

   ```bash
   git fetch mini:dev/onehub-inventory refs/heads/<name>
   ```

   rồi xem `FETCH_HEAD`, nhập vào nhánh của dãy và đẩy lên GitHub như mọi commit khác.

Commit của nhánh chưa gộp thì đẩy sang trước; mini chỉ tự lấy `main` từ GitHub.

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

### Bash 5

Kịch bản của kit cần bash 4 trở lên; bash của hệ thống là 3.2 và làm một lượt ghim đỏ ngày 11/12. Mini dùng bash 5 của
Homebrew.

- **Kiểm:** `bash --version` trong phiên SSH in bản 5.
- **Đỏ thì:** `/opt/homebrew/bin` chưa đứng trước `/bin` trong `PATH` của phiên SSH.

### Playwright

Giữ mặc định 6 worker. Chạy 3 worker thì bớt áp lực bộ nhớ nhưng `make e2e` chậm hơn hẳn (1429 s so với 1082,6 s).

## Tải: số đo ngày 14/12

Một commit, mini rảnh, khe máy phụ trống trong lúc đo.

| Mức                                 | Tải trung bình (12 nhân) | Áp lực bộ nhớ | Kết quả                                         |
| ----------------------------------- | ------------------------ | ------------- | ----------------------------------------------- |
| Một bộ `make e2e`                   | 8,7                      | thường        | 26,4 phút, xanh                                 |
| Hai bộ chạy chồng                   | 21,9                     | cảnh báo      |                                                 |
| Bốn bộ chạy chồng, rồi `make check` | 36,0                     | nguy cấp      | 95 phút, không bộ nào xong, 23–37 bài đỏ mỗi bộ |
| Cùng khối việc ấy chạy nối đuôi     |                          |               | khoảng 105 phút, xanh                           |

- Chạy chồng không thêm sản lượng: một bộ e2e đã dùng 8–11 trên 12 nhân.
- Máy không gãy: swap lên gần 10 GB, không việc nào bị hệ điều hành giết, máy tự hồi sau khi dừng.
- Trong một bộ e2e, từ phút 17 máy gần như rảnh và chờ một tệp bài chạy nối đuôi (`tools/e2e_templates/suite.ts` ở cỡ màn
  1440, 577 giây). Đó là chỗ tốn lớn nhất đã thấy; chưa sửa.
- `make check` từng chân: vitest 132 s, lint 21 s, typecheck 3 s, còn lại 9 s.

## Phiên giao diện và khởi động lại

- **Người dùng giao diện của mini phải luôn đăng nhập.** Qua SSH, keychain của mini bị khoá, và Docker Desktop chỉ chạy
  trong phiên giao diện. Đăng xuất thì lượt chấm có Postgres đỏ.
- **Khởi động lại tự lên.** FileVault tắt và người dùng giao diện tự đăng nhập, nên sau khi mất điện hay khởi động lại
  mini tự về phiên giao diện, Docker Desktop tự mở. Đổi lại: ai cầm được mini là đọc được đĩa, nên mini ở chỗ chỉ chủ
  kho tới được. Nếu sau này bật lại FileVault, mini sẽ dừng ở màn hình mở khoá đĩa sau mỗi lần khởi động lại, và chủ kho
  gõ mật khẩu qua GLKVM.
- Sau khi mở lại: kiểm `ssh mini true`, `docker info`, rồi mở một phiên mới qua `Mini M6`.

## Ai làm gì

| Việc                                                                     | Ai      |
| ------------------------------------------------------------------------ | ------- |
| Đăng nhập người dùng giao diện khi tự đăng nhập hỏng, đăng nhập Claude   | Chủ kho |
| Tạo hay đổi khoá SSH, đổi cài đặt hệ thống (FileVault, năng lượng, mạng) | Chủ kho |
| Mở Docker Desktop khi nó không tự mở                                     | Chủ kho |
| Mở phiên Claude qua `Mini M6`, chạy lệnh qua `ssh mini`                  | Máy     |
| Đẩy commit sang mini, chấm, lấy kết quả về, đẩy lên GitHub               | Máy     |
| Đăng xuất `gh` trên mini nếu còn phiên đăng nhập                         | Chủ kho |
| Cài lại kit, Python, PyYAML theo các mục kiểm ở trên                     | Máy     |
| Dọn worktree đã gộp trên mini                                            | Máy     |

## Đỏ thì làm gì

| Thấy gì                                              | Làm gì                                                                                                                                          |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `ssh mini` treo hay từ chối                          | Thử `ssh mini-lan true`. Thông thì cáp hay địa chỉ cầu Thunderbolt hỏng: báo chủ kho. Cũng đỏ thì mini tắt hay treo: báo chủ kho xem qua GLKVM. |
| `docker` không nối được                              | Phiên giao diện chưa đăng nhập hay Docker Desktop chưa mở: báo chủ kho.                                                                         |
| `make check` đỏ ở `tools/` với lỗi cú pháp hay `zip` | `python3` không phải 3.15: xem mục Python.                                                                                                      |
| Phiên qua `Mini M6` không có lệnh của kit            | Kit chưa cài ở phạm vi người dùng: xem mục Kit.                                                                                                 |
| Lượt chấm cần `ui-check`                             | Chạy eval ấy trên Mac Studio, không chạy trên mini.                                                                                             |
| Bộ nhớ đầy, swap lớn khi `make e2e`                  | Chỉ chạy một việc nặng một lúc trên mini; không mở dãy viết mã trên mini.                                                                       |
| Sự kiện `may-phu-hong` trong sổ của đợt              | Lượt đã về Mac Studio. Đọc lý do trong sự kiện; lỗi của kit thì ghi cho kho kit.                                                                |
