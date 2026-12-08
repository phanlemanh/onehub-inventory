# Mac mini: máy chấm thứ ba

Sổ tay cho Mac mini M6, máy chấm của đợt Mac Studio ([quyết định 0073](../../wiki/decisions/0073-mac-mini-grading-machine.md)).
Mini nhận lượt ghim lại và đường nền của đợt Studio, tự động qua bộ phát lịch; Mac Studio giữ GitHub, lượt chấm S4,
dãy đang viết mã và mọi eval `ui-check`. Sổ tay không ghi
mật khẩu, khoá, tên tài khoản hay địa chỉ mạng của máy nào.

Hai vai:

- **Chủ kho**: người ngồi trước máy, giữ mật khẩu và mọi lần đăng nhập.
- **Máy**: phiên Claude chạy trên Mac Studio, hay phiên Claude qua SSH trên mini.

## Máy

| Mục        | Giá trị                                                                                                 |
| ---------- | ------------------------------------------------------------------------------------------------------- |
| Phần cứng  | Mac mini M6, 16 GB, bật suốt ngày đêm, tự bật lại sau mất điện, không ngủ                               |
| Đường nối  | Mạng nội bộ, và cáp Thunderbolt thẳng tới Mac Studio                                                    |
| Kho        | `~/dev/onehub-inventory`, có symlink `/Users/Shared/onehub-inventory` trỏ vào (đường của `may_phu.kho`) |
| Worktree   | `~/dev/worktrees.noindex`, có symlink `~/dev/worktrees` trỏ vào                                         |
| Công cụ    | Node 24, git, Docker Desktop, Python 3.15 của Homebrew, PyYAML 6.0.4, Chromium của Playwright           |
| Không có   | `gh`, và mọi khoá GitHub                                                                                |
| Mã hoá đĩa | FileVault bật                                                                                           |

## Kết nối

1. **Phiên Claude.** App Claude trên Mac Studio có kết nối SSH tên `Mini M6`. Máy mở phiên trên mini bằng kết nối ấy, thư
   mục `~/dev/onehub-inventory`. App tự cài CLI của nó dưới `~/.claude/remote/` trên mini.
   - **Đạt khi:** phiên mới chạy được `make --version` và `git status` trong kho của mini.
   - **Đỏ thì:** thử `ssh mini true` từ Terminal của Mac Studio. Lệnh ấy cũng đỏ thì xem mục «Đỏ thì làm gì».
2. **Lệnh tay.** Trên Mac Studio, `ssh mini` vào mini qua cáp Thunderbolt. Tên `mini` là bí danh trong `~/.ssh/config` của
   Mac Studio; khoá SSH do chủ kho tạo và giữ, sổ tay không ghi.
3. **Phiên SSH không có ô trình duyệt.** Eval `ui-check` và mọi việc cần trình duyệt của app chạy trên Mac Studio.

## Đợt Studio tự gửi việc sang mini

Gói đợt `docs/plan/dot-studio/dieu-phoi.config.json` khai khoá `may_phu` của kit (`dispatch`, từ delivery-loop có PR
#108): tên `Mini M6`, bí danh SSH `mini`, kho qua symlink `/Users/Shared/onehub-inventory` (đường tuyệt đối không mang tên
tài khoản), worktree dưới `~/dev/worktrees.noindex`, lệnh chuẩn bị `make setup` và 15 phút đánh dấu chết. Bộ phát lịch
có thêm khe `phu`:

- Đơn `ghim-lai` và `duong-nen` vào khe phụ trước. Thợ bọc lệnh qua `may-phu.mjs` của kit (dòng lệnh có trong `LUAT.md`
  của đợt): lệnh đẩy đúng commit sang mini, chạy làn ở worktree `may-phu-onehub-inventory`, rồi kéo hồ sơ chấm về.
  Không ai phải đẩy hay kéo tay.
- Đơn `s4` và `merge` ở lại Mac Studio.
- Mini không tới, đẩy hỏng, thiếu kit hay `make setup` hỏng: mini bị đánh dấu chết 15 phút (`may-phu.json` của đợt, sự
  kiện `may-phu-hong`), lượt về khe chính của Mac Studio. Đợt không bị chặn.
- Sổ đo `do-lan.jsonl` ghi `may` và `khe` của mỗi lượt nặng, để so thời lượng hai máy.

Cùng gói đợt bật `ghim_lai_chi_dau_hang_gop` (PR #105): hàng đã ký chỉ ghim lại một lần, khi đứng đầu hàng gộp, rồi gộp
ngay. Và cấu hình nghiệm thu của kho khai `feature_loop.repin_scope: diff` (PR #106): lượt ghim lại chỉ chạy lại eval máy có
`paths` giao phần đổi từ pin cũ; bộ test chung luôn chạy, `--tron-bo` chạy trọn.

**Hạn chế đã ký của khoá ghim đầu hàng** (kit v3.7.0, Ngoài-12 và Ngoài-16 của hồ sơ DP10 `lenh-gop-di-tron-duong`):
dãy vừa gộp xong một hồ sơ mà muốn ghim lại chính hồ sơ ấy thì `xin ghim-lai` thoát 1 và bảo xin `merge` trước. Bộ phát
lịch thì vẫn cho đơn ghim của hồ sơ đã gộp qua. Giám sát lách bằng tay, trong worktree của dãy:

1. `xin merge`: chỉ để lệnh `xin ghim-lai` nhận đơn, không gộp gì.
2. `xin ghim-lai --slug <hồ sơ đã gộp>`: bộ phát lịch thấy hồ sơ đã gộp nên cấp ngay, không đợi đầu hàng gộp.
3. `rut merge` ngay sau đó; khoá `merge` đã kịp về dãy thì `nha merge`. Quên bước này thì dãy đứng trong hàng gộp mà
   không có gì để gộp, giữ chân hàng sau.

Không tắt khoá giữa đợt để lách: tắt là mọi hàng đã ký lại ghim mỗi lần nhánh chính dời.

Ba khoá cần kit có ba PR ấy. Kit cũ hơn từ chối hai khoá của gói đợt là «khoá lạ» và bộ phát lịch không khởi động; nên
nâng kit trước, rồi cài cùng bản kit trên mini (mục «Kit delivery-loop ở phạm vi người dùng»).

- **Kiểm:** bảng đợt có khe `phu`; sau một lượt ghim lại, `do-lan.jsonl` có dòng mang `"may": "Mini M6"`.

## Đẩy việc sang, lấy kết quả về bằng tay

Dùng khi chấm một lượt ngoài đợt, hay khi khe phụ tắt. Trong đợt, bộ phát lịch làm việc này.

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

### Đường kho trung tính

Kit đòi `may_phu.kho` là đường tuyệt đối, còn kho này công khai và sổ tay không ghi tên tài khoản. Nên gói đợt trỏ vào
symlink `/Users/Shared/onehub-inventory`, trỏ về `~/dev/onehub-inventory` của người dùng trên mini.

- **Kiểm** (Mac Studio): `git ls-remote mini:/Users/Shared/onehub-inventory HEAD` in một dòng sha.
- **Làm lại** (trên mini): `ln -s "$HOME/dev/onehub-inventory" /Users/Shared/onehub-inventory`.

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
| Bảng đợt báo `may-phu-hong`                          | Đọc lý do trong sự kiện; lượt đã về Mac Studio. Sửa theo các mục kiểm ở trên.          |
| `xin ghim-lai` thoát 1 cho hồ sơ vừa gộp             | Hạn chế đã ký của kit: lách ba bước ở mục «Đợt Studio tự gửi việc sang mini».          |
