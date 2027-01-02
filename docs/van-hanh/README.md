# Sổ tay vận hành

> **Đã xoay mật khẩu vai đăng nhập?** Mục «Lùi bản sau khi xoay mật khẩu vai đăng nhập» của [xoay-khoa.md](xoay-khoa.md)
> thắng mọi câu của sổ này về lùi bản và về việc bản đang chạy có yên không. Đọc nó trước khi lùi bản, và khi một lượt
> đưa bản lên đỏ lúc vừa xoay.

Sổ tay cho người đưa Inventory lên mạng và giữ nó chạy: bản thử (staging) và bản thật (production) ở
`https://inventory.onehub.center`. Mỗi môi trường là một dự án Vercel riêng và một cơ sở dữ liệu Supabase riêng, cùng ở
Singapore. Mọi việc trong kho đi qua một lệnh `make`; việc ngoài kho (tài khoản, khoá, tên miền) do chủ kho làm theo danh
sách dưới đây. Sổ tay không bao giờ ghi giá trị của khoá, mật khẩu hay địa chỉ cơ sở dữ liệu — chỉ ghi tên biến.

Hai vai sổ tay gọi tên:

- **Chủ kho** — người có quyền quản trị ở GitHub, Vercel, Supabase và Resend, làm việc ngoài kho và duyệt bản thật.
- **Người giữ kho mã** — người viết và sửa mã của kho này. Báo người giữ kho mã nghĩa là mở một issue trên trang kho ở
  GitHub, dán nguyên dòng đỏ (dòng đỏ không bao giờ chứa giá trị khoá), và nhắn họ đường dẫn issue.

## Các quy trình

| Quy trình         | Khi nào                                                                                                                                                          | Tệp                                          |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| Đưa bản lên       | Có bản phát hành mới, hoặc vừa đổi biến trên Vercel                                                                                                              | [dua-ban-len.md](dua-ban-len.md)             |
| Lùi bản           | Bản đang chạy hỏng sau khi lên; vừa xoay mật khẩu vai đăng nhập thì đọc trước mục «Lùi bản sau khi xoay mật khẩu vai đăng nhập» của [xoay-khoa.md](xoay-khoa.md) | [lui-ban.md](lui-ban.md)                     |
| Xoay khoá bí mật  | Khoá lộ, người giữ khoá rời đi, hay tới hạn đổi                                                                                                                  | [xoay-khoa.md](xoay-khoa.md)                 |
| Khôi phục dữ liệu | Thử khôi phục lúc ra mắt rồi mỗi quý; mất hay hỏng dữ liệu thật                                                                                                  | [khoi-phuc.md](khoi-phuc.md)                 |
| Nhật ký khôi phục | Ghi mỗi lần thử khôi phục                                                                                                                                        | [nhat-ky-khoi-phuc.md](nhat-ky-khoi-phuc.md) |
| Mac mini chấm bài | Giao lượt chấm cho Mac mini, cài lại hay mở lại mini sau khi khởi động lại                                                                                       | [mac-mini.md](mac-mini.md)                   |
| Dữ liệu thử       | Chủ kho muốn tự bấm qua mọi tính năng trên bản thử                                                                                                               | [du-lieu-thu.md](du-lieu-thu.md)             |
| Dịch vụ nối Zalo  | Cài dịch vụ giữ Zalo của sàn, xem nó còn chạy không, đổi khoá hay chuyển máy                                                                                     | [zalo.md](zalo.md)                           |

Mỗi bước trong bốn quy trình ghi bốn điều: làm ở đâu, gõ hay bấm gì, thấy gì là đạt, đỏ thì làm gì. Mỗi việc ngoài kho
(mục cuối) cũng ghi «Đạt khi» và «Đỏ thì».

## Lệnh của kho

| Lệnh                           | Làm gì                                                                                                                                                                                                                                                                                                          |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `make dat-khoa`                | Hỏi ẩn các khoá do dịch vụ cấp, tự sinh hai khoá, đặt tất cả vào hai môi trường GitHub                                                                                                                                                                                                                          |
| `make deploy ENV=staging`      | Đưa commit đang đứng lên bản thử: kiểm cấu hình, áp migration, đặt mật khẩu vai đăng nhập, kiểm cách ly, đẩy biến sang Vercel, dựng, kiểm, gắn tên miền                                                                                                                                                         |
| `make deploy ENV=production`   | Như trên cho bản thật; trước hết đòi bản thử đã chạy đúng commit này                                                                                                                                                                                                                                            |
| `make du-lieu-thu`             | Dựng sàn mẫu «[MAU] Sàn trải nghiệm» để thử mọi tính năng; chạy lại không thêm gì; `KHO=1` chạy khô                                                                                                                                                                                                             |
| `make smoke ENV=staging`       | Kiểm nhanh chỉ đọc địa chỉ `APP_URL` của môi trường                                                                                                                                                                                                                                                             |
| `make rollback ENV=production` | Trỏ tên miền về bản trước, rồi kiểm nhanh; vừa xoay mật khẩu vai đăng nhập thì đọc trước mục «Lùi bản sau khi xoay mật khẩu vai đăng nhập» của [xoay-khoa.md](xoay-khoa.md)                                                                                                                                     |
| `make cach-ly-dich`            | Bộ kiểm cách ly chỉ đọc trên một cơ sở dữ liệu đích                                                                                                                                                                                                                                                             |
| `make sao-luu TEP=<tệp>`       | Sao lưu cơ sở dữ liệu đích ra một tệp ngoài kho, kèm tệp đếm dòng                                                                                                                                                                                                                                               |
| `make khoi-phuc-thu TEP=<tệp>` | Thử khôi phục tệp sao lưu vào một cơ sở nháp, đếm dòng, kiểm cách ly, in dòng cho nhật ký                                                                                                                                                                                                                       |
| `make don-anh ENV=staging`     | Xoá hẳn byte của ảnh đã xoá quá 30 ngày ở mọi sàn của môi trường, từng sàn qua một người của sàn ấy được quản lý ảnh toàn sàn; cần `MIGRATE_DATABASE_URL`, `DATABASE_URL` (vai đăng nhập), `SUPABASE_URL`, `PHOTO_STORE_KEY`. Sàn có ảnh đến hạn mà không có ai như vậy thì lệnh gọi tên sàn, để nguyên, báo đỏ |
| `make don-chu-goc ENV=staging` | Đếm lần nạp tệp quá 30 ngày chưa bỏ chữ gốc, từng sàn; chỉ đếm, không đổi gì; cần `MIGRATE_DATABASE_URL`. Thêm `SAN="<tên sàn>" XOA=1` và `DATABASE_URL` (vai đăng nhập) thì xoá hẳn chữ ấy ở đúng sàn đó, không lấy lại được. Chỉ chủ kho gõ lối xoá. Sàn còn nạp tệp thì tự dọn, không cần lệnh này           |

`ENV` nhận `staging` hoặc `production`. Lệnh chỉ kiểm biến có mặt, không bao giờ in giá trị.

Đường kiểm sức khoẻ của mỗi bản đang chạy: `<APP_URL>/api/v1/health`, trả đúng bốn khoá `ok`, `commit`, `env`, `vai`. Bản
khoẻ trả `ok: true`, `vai: "dat"` (vai nối cơ sở dữ liệu đạt luật cách ly).

## Việc ngoài kho

Làm đúng thứ tự này một lần, trước lần đưa bản đầu: mỗi việc chỉ cần những việc đứng trước nó. Mỗi việc ghi ai làm, làm ở
đâu, máy cần nhận lại gì, rồi hai dòng **Đạt khi:** (thấy gì là xong) và **Đỏ thì:** (làm gì khi không thấy). Sổ tay chỉ
ghi tên biến. Giá trị khoá chủ kho tạo ở trang của dịch vụ và chỉ dán vào lệnh `make dat-khoa` (việc 8) hay vào trang của
GitHub (việc 9), không dán vào kho, vào chat hay vào PR.

| Ai      | Việc                          | Vì sao                                                                                                                                                   |
| ------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Máy     | 1–3, 9 (phần hai), 10, 11, 13 | Mọi việc không cần giá trị khoá, không cần đăng nhập, không cần duyệt bản thật, theo quyền đứng trong `AGENTS.md` («Infrastructure standing permission») |
| Chủ kho | 4–8, 9 (phần một), 12         | Chỉ ba loại việc: tạo và dán khoá, đăng nhập, duyệt bản thật; thêm gộp PR đổi tệp CI do máy mở và gõ trong chat tên sàn và hộp thư Quản trị sàn đầu      |

Máy báo lại sau mỗi việc của máy. Chủ kho làm xong một việc của mình thì nhắn máy, máy kiểm (chỉ đọc) rồi đi tiếp.

1. **Máy — Vercel: cài đặt hai dự án.** Hai dự án `onehub-inventory-thu` (bản thử) và `onehub-inventory` (bản thật):
   kiểu Next.js, Node 24, vùng Singapore (`sin1`), tắt tự triển khai theo nhánh; dự án bản thật gắn tên miền
   `inventory.onehub.center`; bản thử dùng địa chỉ sẵn của dự án (Hỏi-1 ở Cổng Phạm vi). Máy nhận lại: `VERCEL_ORG_ID` và
   `VERCEL_PROJECT_ID` của mỗi dự án, đặt ở việc 3.
   - **Đạt khi:** trang dự án trên Vercel ghi Next.js, Node 24.x, `sin1`; Settings › Domains của dự án bản thật ghi
     `inventory.onehub.center` ở trạng thái Valid Configuration.
   - **Đỏ thì:** tên miền báo Invalid Configuration — bản ghi DNS của `onehub.center` trên Vercel chưa trỏ đúng; máy báo
     chủ kho dòng Vercel đưa ra và không tự sửa DNS của tên miền chung.
2. **Máy — Supabase: tắt Data API ở hai dự án.** Project Settings › Data API, tắt «Enable Data API». Máy nhận lại: không
   biến nào.
   - **Đạt khi:** công tắc ở trạng thái tắt sau khi tải lại trang, ở cả hai dự án.
   - **Đỏ thì:** không thấy công tắc — để đó, đi tiếp: migration thu quyền của kho đóng các vai khoá công khai, và bước
     `cach-ly` của lần đưa bản đầu gọi tên bảng nào còn mở.
3. **Máy — GitHub: hai môi trường.** Settings › Environments, tạo `staging` và `production`. Môi trường `production`:
   Required reviewers là chủ kho, đặt một lần và máy không bao giờ đổi; Deployment branches and tags: nhánh `main` và thẻ
   khuôn `*v*`. Đặt biến không bí mật (Environment variables): ở cả hai — `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (dự án của
   môi trường ấy), `APP_URL`, `MAIL_FROM` (Hỏi-1), `SUPABASE_URL` (địa chỉ `https://<mã dự án>.supabase.co` của dự án
   Supabase của môi trường ấy, cho kho ảnh); ở `production` thêm `STAGING_APP_URL`. Ba biến tuỳ chọn của máy đoán cột
   (`CLAUDE_MODEL`, `IMPORT_AI_CALLS_PER_DAY`, `IMPORT_AI_MAX_COLUMNS`) để trống thì ứng dụng dùng giá trị mặc định. Máy
   nhận lại: không biến mới.
   - **Đạt khi:** Settings › Environments liệt hai môi trường; `production` ghi đúng một người duyệt là chủ kho; mỗi môi
     trường liệt đúng các tên biến trên.
   - **Đỏ thì:** không tạo được môi trường — tài khoản của máy thiếu quyền quản trị kho; máy báo chủ kho, không tìm lối
     khác.
4. **Chủ kho — Supabase: chuỗi nối của vai chủ và khoá kho ảnh.** Ở mỗi dự án: nút Connect › Session pooler, chép chuỗi
   (còn chữ `[YOUR-PASSWORD]` cũng được). Cần mật khẩu vai chủ: lấy trong trình giữ mật khẩu, hay Project Settings ›
   Database › Reset database password rồi cất mật khẩu mới. Rồi, cũng ở mỗi dự án: Project Settings › API Keys, phần
   «Secret keys», tạo một khoá mới tên `photo-store` và chép nó — đó là khoá máy chủ dùng để cất và đọc ảnh của căn trong
   kho tệp riêng của dự án ([quyết định 0064](../../wiki/decisions/0064-noi-giu-anh-cua-can.md)). Máy nhận lại: chưa —
   chuỗi và khoá dán ở việc 8.
   - **Đạt khi:** có hai chuỗi bắt đầu bằng `postgresql://postgres.`, cổng `5432`, mỗi dự án một chuỗi, cùng mật khẩu vai
     chủ của dự án ấy; và hai khoá bắt đầu bằng `sb_secret_`, mỗi dự án một khoá, trang API Keys của mỗi dự án liệt khoá
     `photo-store`.
   - **Đỏ thì:** chuỗi có cổng `6543` — đó là Transaction pooler, chọn lại Session pooler; không thấy nút Connect — dự án
     còn đang khởi tạo, chờ vài phút rồi tải lại trang; khoá chép được bắt đầu bằng `sb_publishable_` — đó là khoá công
     khai, tạo lại ở phần «Secret keys»; trang chỉ có hai khoá kiểu cũ `anon` và `service_role` — dự án chưa có khoá kiểu
     mới: tạo chúng ngay trên trang ấy, không dùng khoá `service_role`.
5. **Chủ kho — Vercel: khoá cho máy đưa bản lên.** Account Settings › Tokens › Create, phạm vi là nhóm có hai dự án, hạn 1
   năm. Ghi ngày hết hạn vào lịch để xoay khoá ([xoay-khoa.md](xoay-khoa.md)). Máy nhận lại: chưa — khoá dán ở việc 8
   thành `VERCEL_TOKEN`.
   - **Đạt khi:** danh sách Tokens có khoá mới, phạm vi là nhóm ấy, hết hạn sau một năm.
   - **Đỏ thì:** đóng hộp thoại trước khi chép — Vercel không cho xem lại: xoá khoá ấy và tạo khoá mới; phạm vi chỉ có tài
     khoản cá nhân — chủ kho chưa là thành viên nhóm, nhờ người quản trị nhóm mời.
6. **Chủ kho — Vercel: bảo vệ bản mới (chỉ khi bật).** Ở mỗi dự án: Settings › Deployment Protection. «Vercel
   Authentication» đang bật thì tạo «Protection Bypass for Automation» để lệnh kiểm nhanh đọc được địa chỉ riêng của bản
   mới. Tắt thì bỏ qua việc này. Máy nhận lại: chưa — chuỗi dán ở việc 8 thành `VERCEL_AUTOMATION_BYPASS_SECRET`.
   - **Đạt khi:** hoặc «Vercel Authentication» tắt, hoặc trang ghi một chuỗi «Protection Bypass for Automation».
   - **Đỏ thì:** không thấy mục Protection Bypass — gói chưa có tính năng ấy: tắt «Vercel Authentication» cho dự án ấy.
7. **Chủ kho — Resend: hai khoá gửi thư.** Ở resend.com: API Keys › Create, quyền Sending access, mỗi môi trường một
   khoá. Tên miền `onehub.center` đã xác minh ở Resend (Quỹ hàng đang dùng). Máy nhận lại: chưa — khoá dán ở việc 8 thành
   `RESEND_API_KEY`.
   - **Đạt khi:** danh sách API Keys có hai khoá mới bắt đầu bằng `re_`; Domains ghi `onehub.center` ở trạng thái Verified.
   - **Đỏ thì:** tên miền không còn Verified — Domains › `onehub.center` › Verify, so từng bản ghi DNS trên Vercel với trang
     của Resend.
8. **Chủ kho — dán khoá: `make dat-khoa`.** Ở máy của chủ kho, trong bản sao của kho, đã đăng nhập `gh`
   (`gh auth status` báo Logged in). Gõ `make dat-khoa` rồi dán từng thứ khi lệnh hỏi, chữ không hiện khi dán:
   khoá Vercel (việc 5, hỏi một lần cho cả hai môi trường), rồi cho mỗi môi trường chuỗi Session pooler (việc 4; chuỗi
   còn `[YOUR-PASSWORD]` thì lệnh hỏi tiếp mật khẩu vai chủ), khoá Resend (việc 7), khoá kho ảnh `photo-store` của dự án
   Supabase của môi trường ấy (việc 4, lệnh hỏi `PHOTO_STORE_KEY`), chuỗi bỏ bảo vệ (việc 6, Enter để bỏ qua), khoá AI
   đoán cột khi nạp tệp (tạo ở Claude Console › API Keys, bắt đầu bằng `sk-ant-`; Enter để bỏ qua, khi ấy nạp tệp chạy
   không có máy đoán), khoá chung với dịch vụ nối Zalo (lệnh hỏi `MESSAGING_SERVICE_KEY`; **bấm Enter để bỏ qua cho tới
   khi môi trường đang hỏi đủ điều kiện** ở mục «Cần có trước» của [zalo.md](zalo.md), bản thử và bản thật khác nhau).
   Câu cuối hỏi một lần cho mọi môi trường: khoá đọc danh sách dự án của VNRE (Enter để bỏ qua, khi ấy danh mục dự án giữ như cũ). Lệnh tự sinh khoá đăng nhập của ứng dụng
   và mật khẩu vai đăng nhập. Máy nhận lại: khoá bí mật `VERCEL_TOKEN`, `MIGRATE_DATABASE_URL`, `RESEND_API_KEY`, `PHOTO_STORE_KEY`, `AUTH_SECRET`, `LOGIN_DB_PASSWORD` (và
   `VERCEL_AUTOMATION_BYPASS_SECRET`, `ANTHROPIC_API_KEY`, `VNRE_API_KEY`, `MESSAGING_SERVICE_KEY` nếu có) ở cả hai môi trường.
   - **Đạt khi:** lệnh in `dat-khoa staging: xong` và `dat-khoa production: xong`; Settings › Environments của GitHub liệt
     đủ các tên ấy ở mỗi môi trường (GitHub chỉ hiện tên).
   - **Đỏ thì:** lệnh in `dat-khoa: <lý do>` và chưa đặt khoá nào — sửa đúng chỗ dòng ấy gọi tên rồi chạy lại; dòng `lỗi
khi đặt <tên>; đã đặt: …` — chạy lại, Enter để giữ các khoá đã đặt; `môi trường … chưa có trên GitHub` — việc 3 chưa
     xong, nhắn máy.
9. **Chủ kho, rồi máy — GitHub: khoá phát hành và tệp tự động triển khai.** Hai phần, theo thứ tự. Máy nhận lại: khoá kho
   `RELEASE_PLEASE_TOKEN`; tệp `deploy.yml` mới trên `main`.

   **Phần một — khoá phát hành `RELEASE_PLEASE_TOKEN`.** Việc «Release» (mở PR phát hành sau mỗi lần gộp) cần khoá này
   để mở PR và để PR ấy chạy kiểm như PR thường. Ở GitHub: ảnh đại diện › Settings › Developer settings › Personal access
   tokens › Fine-grained tokens › Generate new token. Đặt Token name dễ nhận; Expiration 1 năm (ghi ngày hết hạn vào
   lịch); Repository access: Only select repositories, chọn đúng kho này; Repository permissions: Contents — Read and
   write, Pull requests — Read and write, Issues — Read and write. Bấm Generate token. Rồi ở trang kho: Settings › Secrets
   and variables › Actions › tab Secrets › New repository secret, Name `RELEASE_PLEASE_TOKEN`, dán giá trị, Add secret.

   **Phần hai — tệp `deploy.yml`.** Máy mở PR thay tệp bằng nguyên khối dưới; chủ kho chỉ gộp khi các bước kiểm xanh.
   Làm tay thì: ở trang kho: Code › thư mục `.github/workflows` › tệp `deploy.yml` › nút bút chì (Edit
   this file). Xoá hết nội dung cũ, dán nguyên khối dưới. Bấm Commit changes…, chọn «Create a new branch for this commit
   and start a pull request», tên commit `ci: deploy to Vercel staging and production`, bấm Propose changes rồi Create pull
   request. Gộp khi các bước kiểm xanh.

   ```yaml
   name: Deploy

   # Staging goes up on its own after a release; production waits for the owner's approval on the
   # "production" environment (Settings > Environments > production > Required reviewers).
   # Runbook and variable table: docs/van-hanh/README.md. Secrets are set by `make dat-khoa`;
   # make deploy pushes the app's variables to the Vercel project of each environment.
   on:
     workflow_call:
     workflow_dispatch:

   permissions:
     contents: read

   concurrency:
     group: deploy
     cancel-in-progress: false

   jobs:
     staging:
       if: vars.DEPLOY_ENABLED == 'true'
       runs-on: ubuntu-latest
       environment: staging
       timeout-minutes: 30
       steps:
         - uses: actions/checkout@v7
         - uses: ./.github/actions/setup-project
         - run: sudo apt-get update && sudo apt-get install -y postgresql-client
         - run: npm install --global vercel@65.9.0
         - run: make deploy ENV=staging
           env:
             VERCEL_TOKEN: ${{ secrets.VERCEL_TOKEN }}
             VERCEL_ORG_ID: ${{ vars.VERCEL_ORG_ID }}
             VERCEL_PROJECT_ID: ${{ vars.VERCEL_PROJECT_ID }}
             MIGRATE_DATABASE_URL: ${{ secrets.MIGRATE_DATABASE_URL }}
             LOGIN_DB_PASSWORD: ${{ secrets.LOGIN_DB_PASSWORD }}
             AUTH_SECRET: ${{ secrets.AUTH_SECRET }}
             RESEND_API_KEY: ${{ secrets.RESEND_API_KEY }}
             MAIL_FROM: ${{ vars.MAIL_FROM }}
             APP_URL: ${{ vars.APP_URL }}
             SUPABASE_URL: ${{ vars.SUPABASE_URL }}
             PHOTO_STORE_KEY: ${{ secrets.PHOTO_STORE_KEY }}
             ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
             VNRE_API_KEY: ${{ secrets.VNRE_API_KEY }}
             CLAUDE_MODEL: ${{ vars.CLAUDE_MODEL }}
             IMPORT_AI_CALLS_PER_DAY: ${{ vars.IMPORT_AI_CALLS_PER_DAY }}
             IMPORT_AI_MAX_COLUMNS: ${{ vars.IMPORT_AI_MAX_COLUMNS }}
             MESSAGING_SERVICE_KEY: ${{ secrets.MESSAGING_SERVICE_KEY }}
             VERCEL_AUTOMATION_BYPASS_SECRET: ${{ secrets.VERCEL_AUTOMATION_BYPASS_SECRET }}

     production:
       needs: staging
       runs-on: ubuntu-latest
       environment: production
       timeout-minutes: 30
       steps:
         - uses: actions/checkout@v7
         - uses: ./.github/actions/setup-project
         - run: sudo apt-get update && sudo apt-get install -y postgresql-client
         - run: npm install --global vercel@65.9.0
         - run: make deploy ENV=production
           env:
             VERCEL_TOKEN: ${{ secrets.VERCEL_TOKEN }}
             VERCEL_ORG_ID: ${{ vars.VERCEL_ORG_ID }}
             VERCEL_PROJECT_ID: ${{ vars.VERCEL_PROJECT_ID }}
             MIGRATE_DATABASE_URL: ${{ secrets.MIGRATE_DATABASE_URL }}
             LOGIN_DB_PASSWORD: ${{ secrets.LOGIN_DB_PASSWORD }}
             AUTH_SECRET: ${{ secrets.AUTH_SECRET }}
             RESEND_API_KEY: ${{ secrets.RESEND_API_KEY }}
             MAIL_FROM: ${{ vars.MAIL_FROM }}
             APP_URL: ${{ vars.APP_URL }}
             STAGING_APP_URL: ${{ vars.STAGING_APP_URL }}
             SUPABASE_URL: ${{ vars.SUPABASE_URL }}
             PHOTO_STORE_KEY: ${{ secrets.PHOTO_STORE_KEY }}
             ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
             VNRE_API_KEY: ${{ secrets.VNRE_API_KEY }}
             CLAUDE_MODEL: ${{ vars.CLAUDE_MODEL }}
             IMPORT_AI_CALLS_PER_DAY: ${{ vars.IMPORT_AI_CALLS_PER_DAY }}
             IMPORT_AI_MAX_COLUMNS: ${{ vars.IMPORT_AI_MAX_COLUMNS }}
             MESSAGING_SERVICE_KEY: ${{ secrets.MESSAGING_SERVICE_KEY }}
             VERCEL_AUTOMATION_BYPASS_SECRET: ${{ secrets.VERCEL_AUTOMATION_BYPASS_SECRET }}
   ```

   - **Đạt khi:** tab Secrets của kho liệt `RELEASE_PLEASE_TOKEN`; PR của `deploy.yml` đã gộp, tệp trên `main` có dòng
     `npm install --global vercel@65.9.0` ở cả hai việc `staging` và `production`.
   - **Đỏ thì:** kiểm của PR đỏ ở việc đọc tệp workflow — thường là dán thiếu hay lệch thụt đầu dòng: mở lại tệp, xoá hết,
     dán lại nguyên khối; Release vẫn đỏ với `GitHub Actions is not permitted to create or approve pull requests` — khoá
     chưa đặt hay sai tên; `Resource not accessible` hay mã 403 — khoá thiếu quyền hay không phủ kho này: tạo khoá mới đủ
     ba quyền trên, Update secret.

10. **Máy — bật tự động triển khai và đưa bản thử lên lần đầu.** Settings › Secrets and variables › Actions › tab Variables,
    biến kho `DEPLOY_ENABLED` = `true`; rồi Actions › Deploy › Run workflow, nhánh `main` (lần đầu chưa có thẻ phát hành).
    Lần đưa bản đầu không còn dừng giữa chừng: ngay sau `migration`, bước `bien` tự đặt biến của dự án Vercel, rồi bước
    `vai-dang-nhap` tự đặt mật khẩu vai đăng nhập. Việc `production` dừng chờ chủ kho duyệt (việc 12). Máy nhận lại: không biến mới.
    - **Đạt khi:** nhật ký lượt Deploy có `deploy staging: xong <commit>`; `<địa chỉ bản thử>/api/v1/health` trả
      `"ok":true`, `"env":"staging"`, `"vai":"dat"`.
    - **Đỏ thì:** đọc dòng đỏ trong nhật ký và làm theo bảng «Đỏ thì làm gì» của [dua-ban-len.md](dua-ban-len.md); lượt
      Deploy không chạy — `DEPLOY_ENABLED` đặt nhầm trong một môi trường thay vì ở tab Variables của kho.
11. **Máy, với tên và hộp thư chủ kho gõ trong chat — tài khoản đăng nhập đầu ở mỗi môi trường.** Máy chạy câu dưới
    trên dự án Supabase của môi trường, không ghi tên hay hộp thư vào kho, sổ hay ghi chú. Kho không có lệnh hay màn tạo sàn đầu tiên: lời mời chỉ do một
    Quản trị sàn đã đăng nhập gửi, và cơ sở dữ liệu mới chưa có ai. Máy tạo sàn và Quản trị sàn đầu tiên bằng SQL, một
    lần cho bản thử (sau việc 10), một lần cho bản thật (sau việc 12). Ở đâu: Supabase › dự án của môi trường › SQL Editor ›
    New query. Gõ câu dưới, thay `[Tên sàn]`, `[Tên]` và địa chỉ thư bằng tên sàn, tên và hộp thư thật của người quản trị
    (gõ thẳng ở SQL Editor, không ghi vào kho; địa chỉ thư viết thường, không khoảng trắng), rồi Run. Những người khác vào
    sau bằng thư mời của người này trong ứng dụng. Máy nhận lại: không biến mới.

    ```sql
    with c as (insert into companies (name) values ('[Tên sàn]') returning id),
         u as (insert into identity.users (email, name) values ('quan-tri@example.test', '[Tên]') returning id)
    insert into company_members (company_id, user_id, name, roles)
    select c.id, u.id, '[Tên]', array['CompanyAdmin'] from c, u
    returning company_id, user_id;
    ```

    - **Đạt khi:** SQL Editor trả đúng một dòng có hai mã `company_id`, `user_id`; ở trang đăng nhập của môi trường ấy,
      xin mã bằng địa chỉ thư vừa gõ thì thư mã tới và đăng nhập vào được.
    - **Đỏ thì:** `relation "companies" does not exist` — bước `migration` của môi trường ấy chưa đạt; `duplicate key value
violates unique constraint "users_email_key"` — địa chỉ ấy đã có tài khoản: không chạy lại, báo người giữ kho mã;
      `violates check constraint` — địa chỉ có chữ hoa hay khoảng trắng, hoặc tên rỗng hay quá 120 ký tự: sửa rồi Run lại;
      dòng có `row-level security` — dừng, báo người giữ kho mã; không có thư mã — kiểm việc 7 và `MAIL_FROM`.

12. **Chủ kho — duyệt bản thật.** Trước khi xin duyệt, máy gửi một gói ngắn: các thay đổi, và bản thử đã chạy đúng commit
    ấy và xanh. Ở đâu: trang của lượt Deploy trên GitHub › Review deployments › đánh dấu `production` › Approve and deploy.
    Máy nhận lại: không biến mới.
    - **Đạt khi:** nhật ký có `deploy production: xong <commit>`; `https://inventory.onehub.center/api/v1/health` trả
      `"ok":true`, `"env":"production"`, `"vai":"dat"`.
    - **Đỏ thì:** không thấy nút — tài khoản đang dùng không phải người duyệt của `production`; không muốn lên lúc này —
      bấm Reject, bản thật giữ nguyên; dòng đỏ trong nhật ký — bảng «Đỏ thì làm gì» của [dua-ban-len.md](dua-ban-len.md).
13. **Máy — báo lại và ghi.** Máy kiểm nhanh hai địa chỉ (`make smoke`), ghi kết quả vào sổ của kho và báo chủ kho một
    dòng. Lần thử khôi phục đầu theo [khoi-phuc.md](khoi-phuc.md) cần chuỗi vai đăng nhập trên máy chủ kho: xem «Mật khẩu
    vai đăng nhập ở máy chủ kho» dưới. Máy nhận lại: không biến mới.
    - **Đạt khi:** `smoke staging: đạt <commit>` và `smoke production: đạt <commit>`.
    - **Đỏ thì:** lùi bản theo [lui-ban.md](lui-ban.md), rồi tìm nguyên nhân; vừa xoay mật khẩu vai đăng nhập thì đọc
      trước mục «Lùi bản sau khi xoay mật khẩu vai đăng nhập» của [xoay-khoa.md](xoay-khoa.md).

### Mật khẩu vai đăng nhập ở máy chủ kho

`make dat-khoa` tự sinh `LOGIN_DB_PASSWORD` và `AUTH_SECRET` rồi chỉ đặt chúng ở GitHub: không ai xem lại được, và lệnh
đưa bản lên trên GitHub không cần ai xem. Việc tay trên máy chủ kho cần mật khẩu vai đăng nhập (`make cach-ly-dich`, thử
khôi phục, đưa bản lên từ máy chủ kho). Muốn làm những việc ấy, chủ kho tự giữ mật khẩu vai: sinh trong trình giữ mật
khẩu một chuỗi chữ và số từ 24 ký tự, đặt bằng `gh secret set LOGIN_DB_PASSWORD --env <env>` (lệnh hỏi giá trị), rồi
chạy một lượt Deploy để bước `vai-dang-nhap` đặt nó vào cơ sở dữ liệu. Từ đó `make dat-khoa` giữ nguyên khoá ấy; chỉ
`make dat-khoa XOAY=1` sinh lại nó. Lượt Deploy đặt mật khẩu tự giữ ấy cũng là một lần xoay mật khẩu vai đăng nhập: sau
lượt ấy, đọc mục «Lùi bản sau khi xoay mật khẩu vai đăng nhập» của [xoay-khoa.md](xoay-khoa.md) trước khi lùi bản.

## Thêm kho ảnh cho hai môi trường đang chạy

Hàng 15 (ảnh của căn) giữ byte ảnh của bản thử và bản thật ở kho tệp riêng của dự án Supabase mỗi môi trường
([quyết định 0064](../../wiki/decisions/0064-noi-giu-anh-cua-can.md)). Từ khi mã ấy lên `main`, mỗi lượt đưa bản lên đỏ ở
bước `cau-hinh` với dòng `thiếu biến SUPABASE_URL` hay `thiếu biến PHOTO_STORE_KEY` cho tới khi bốn việc dưới xong; bản
đang chạy không đổi. Máy dev, CI và lượt chấm giữ ảnh ở Postgres, không cần khoá nào. Làm theo thứ tự:

1. **Chủ kho — Supabase: hai khoá kho ảnh.** Như phần thứ hai của việc 4: ở trang API Keys của mỗi dự án
   (`onehub-inventory-thu`, `onehub-inventory`), phần «Secret keys», tạo một khoá tên `photo-store` và chép nó.
   - **Đạt khi:** hai khoá bắt đầu bằng `sb_secret_`, mỗi dự án một khoá.
   - **Đỏ thì:** như dòng «Đỏ thì» của việc 4.
2. **Chủ kho — dán khoá: `make dat-khoa`.** Như việc 8. Lệnh hỏi lại mọi khoá: Enter để giữ các khoá đã có, chỉ dán
   khoá kho ảnh khi lệnh hỏi `PHOTO_STORE_KEY` của mỗi môi trường — khoá của dự án bản thử cho `staging`, của dự án bản
   thật cho `production`.
   - **Đạt khi:** lệnh in `dat-khoa staging: đặt PHOTO_STORE_KEY`, `dat-khoa production: đặt PHOTO_STORE_KEY` và hai dòng
     `xong`.
   - **Đỏ thì:** `dat-khoa: PHOTO_STORE_KEY: không bắt đầu bằng sb_secret_ …` hay `… là khoá Publishable …` — chép lại khoá
     ở phần «Secret keys» rồi chạy lại; lệnh chưa đặt khoá nào.
3. **Máy — GitHub: biến `SUPABASE_URL`.** Như việc 3: biến không bí mật `SUPABASE_URL` ở mỗi môi trường, địa chỉ
   `https://<mã dự án>.supabase.co` của đúng dự án ấy.
   - **Đạt khi:** Settings › Environments của mỗi môi trường liệt `SUPABASE_URL`.
   - **Đỏ thì:** như việc 3.
4. **Chủ kho — gộp PR tệp CI.** Máy mở PR thêm hai dòng `SUPABASE_URL` và `PHOTO_STORE_KEY` vào bước `make deploy` của
   cả hai việc trong `deploy.yml`, đúng như khối ở việc 9. Chủ kho gộp khi các bước kiểm xanh.
   - **Đạt khi:** lượt Deploy kế có `deploy staging: cau-hinh đạt` và `bien đạt`; bản thử thêm và xem được ảnh của căn.
   - **Đỏ thì:** `cau-hinh ĐỎ — thiếu biến …` — việc 2 hay 3 chưa xong ở môi trường ấy; các dòng khác — bảng «Đỏ thì làm
     gì» của [dua-ban-len.md](dua-ban-len.md).

Xoay khoá kho ảnh: hàng `PHOTO_STORE_KEY` của bảng trong [xoay-khoa.md](xoay-khoa.md).

## Máy đoán cột khi nạp tệp

Khi nạp tệp, máy hỏi Claude xem mỗi cột chưa nhận ra ứng với mục nào. Mỗi lượt hỏi tốn tiền, nên có giới hạn theo sàn và theo ngày
([quyết định 0084](../../wiki/decisions/0084-gioi-han-goi-ai-khi-nap-tep.md)). Hết lượt, hay chưa có khoá, thì nạp tệp vẫn
chạy và người nạp tự chọn cột.

**Đặt khoá lần đầu.** Chủ kho chạy `make dat-khoa` (việc 8). Khoá `ANTHROPIC_API_KEY` chỉ tới bản chạy ở lần đưa bản kế
tiếp sau khi PR sửa `deploy.yml` đã gộp (việc 9, phần hai): trước đó tệp tự động triển khai chưa truyền khoá cho lệnh.

**Tắt máy đoán mà không đụng khoá.** Máy đặt biến `IMPORT_AI_CALLS_PER_DAY=0` ở môi trường GitHub rồi đưa lại bản.

Gõ chữ như `off` thì lệnh đưa bản lên dừng ở `cau-hinh` và gọi tên biến.

**Về mặc định.** Máy gõ `50` vào biến `IMPORT_AI_CALLS_PER_DAY`, `40` vào `IMPORT_AI_MAX_COLUMNS`, hay gõ `claude-opus-5-5`
vào `CLAUDE_MODEL`, rồi đưa lại bản. Đừng xoá biến: biến trống thì lệnh đưa bản lên bỏ qua, giá trị cũ trên Vercel còn nguyên.

**Lùi bản thì giới hạn cũng lùi.** Lùi bản là chạy lại bản dựng trước, với khoá và giới hạn lúc bản ấy được dựng. Vừa tắt máy
đoán mà lùi về bản trước đó thì máy đoán chạy lại: đưa một bản mới lên với `IMPORT_AI_CALLS_PER_DAY=0`.

Nhật ký bước `bien` có một dòng `bỏ qua biến <tên> (trống)` cho mỗi biến để trống. Dòng ấy không phải lỗi.

## Danh sách dự án của VNRE

Mỗi lần đưa bản lên, bước `du-an-vnre` đọc danh sách dự án của VNRE vào danh mục dùng chung của mọi sàn
([quyết định 0091](../../wiki/decisions/0091-du-an-cho-khop.md)). Bước này không bao giờ chặn bản lên. Nhật ký có một trong ba dòng:

- `nap-du-an-vnre: xong — đọc … dự án …`: đã nạp.
- `nap-du-an-vnre: bỏ qua — chưa có VNRE_API_KEY, …`: môi trường chưa có khoá. Chủ kho chạy `make dat-khoa` khi muốn nạp.
- `nap-du-an-vnre: giữ danh mục dự án cũ — <lý do>`: nạp hỏng, danh mục không đổi dòng nào. Lần đưa bản kế tự thử lại.

Lý do nói danh sách ngắn đi nhiều thì đừng ép: hỏi VNRE trước. Đúng là họ đã bỏ bớt thì người giữ kho mã nạp tay một lần bằng
`make nap-du-an-vnre NHAN_GIAM=1`.

**Lùi bản sau khi đã nạp.** Danh sách đã nạp ở lại cơ sở dữ liệu và bản cũ chạy đúng với nó: tìm, chọn và lưu dự án như thường. Bản
cũ chỉ kém hai chỗ: hai dự án trùng tên hiện mã thay cho phường, và dự án VNRE đã bỏ vẫn được mời.

## Bảng biến

Mọi biến sổ tay nhắc, đặt ở đâu và dùng cho gì. «Máy chủ kho» là máy của người vận hành, khi chạy lệnh bằng tay; giữ biến
ở một tệp ngoài kho (quyền chỉ chủ đọc), nạp vào vỏ lệnh trước khi chạy, không gõ thẳng giá trị vào dòng lệnh.

| Biến                              | Đặt ở đâu                                                                                                              | Dùng cho                                                                                                                                   |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `VERCEL_TOKEN`                    | GitHub, khoá của cả hai môi trường (`make dat-khoa`); máy chủ kho                                                      | Lệnh đưa bản lên gọi Vercel và API biến của dự án                                                                                          |
| `MIGRATE_DATABASE_URL`            | GitHub, khoá của mỗi môi trường (`make dat-khoa`); máy chủ kho. Không bao giờ ở Vercel                                 | Vai chủ: áp migration, đặt mật khẩu vai đăng nhập, đọc danh mục cho bộ kiểm cách ly, sao lưu                                               |
| `LOGIN_DB_PASSWORD`               | GitHub, khoá của mỗi môi trường (`make dat-khoa` tự sinh); máy chủ kho khi chủ kho tự giữ                              | Mật khẩu vai `quy_hang_login`; lệnh dựng chuỗi vai đăng nhập từ chuỗi vai chủ với mật khẩu này                                             |
| `AUTH_SECRET`                     | GitHub, khoá của mỗi môi trường (`make dat-khoa` tự sinh); lệnh đưa bản lên đẩy sang Vercel                            | Khoá băm mã đăng nhập                                                                                                                      |
| `RESEND_API_KEY`                  | GitHub, khoá của mỗi môi trường (`make dat-khoa`); lệnh đưa bản lên đẩy sang Vercel                                    | Gửi thư mã đăng nhập và thư mời                                                                                                            |
| `PHOTO_STORE_KEY`                 | GitHub, khoá của mỗi môi trường (`make dat-khoa`); lệnh đưa bản lên đẩy sang Vercel                                    | «Secret key» `sb_secret_…` của dự án Supabase: máy chủ cất và đọc byte ảnh của căn                                                         |
| `SUPABASE_URL`                    | GitHub, biến của mỗi môi trường (máy đặt); lệnh đưa bản lên đẩy sang Vercel                                            | Địa chỉ `https://<mã dự án>.supabase.co` của dự án Supabase, nơi kho ảnh nằm                                                               |
| `ANTHROPIC_API_KEY`               | GitHub, khoá của mỗi môi trường (`make dat-khoa`), tuỳ chọn; đẩy sang Vercel khi có giá trị                            | Máy đoán cột khi nạp tệp gọi Claude. Không có khoá thì nạp tệp vẫn chạy, người nạp tự chọn cột                                             |
| `VNRE_API_KEY`                    | GitHub, khoá của mỗi môi trường (`make dat-khoa`), tuỳ chọn. Không bao giờ ở Vercel                                    | Bước `du-an-vnre` của lệnh đưa bản lên đọc danh sách dự án của VNRE. Không có khoá, hay VNRE lỗi, thì giữ danh mục dự án cũ và bản vẫn lên |
| `CLAUDE_MODEL`                    | GitHub, biến của mỗi môi trường (máy đặt), tuỳ chọn; đẩy sang Vercel khi có giá trị                                    | Mô hình máy đoán dùng; chưa từng đặt thì ứng dụng dùng `claude-opus-5-5`                                                                   |
| `IMPORT_AI_CALLS_PER_DAY`         | GitHub, biến của mỗi môi trường (máy đặt), tuỳ chọn; đẩy sang Vercel khi có giá trị                                    | Số lượt đoán mỗi sàn được gọi trong một ngày, giờ Việt Nam; mặc định 50, `0` là tắt                                                        |
| `IMPORT_AI_MAX_COLUMNS`           | GitHub, biến của mỗi môi trường (máy đặt), tuỳ chọn; đẩy sang Vercel khi có giá trị                                    | Số cột còn bỏ ngỏ một lượt được hỏi; mặc định 40, ít nhất 1                                                                                |
| `MESSAGING_SERVICE_KEY`           | GitHub, khoá của mỗi môi trường (`make dat-khoa`), tuỳ chọn; đẩy sang Vercel khi có giá trị; máy chạy dịch vụ nối Zalo | Khoá chung để dịch vụ nối Zalo gọi sản phẩm ([zalo.md](zalo.md)). Không có khoá thì cửa ấy luôn đóng                                       |
| `ZALO_SESSION_KEY`                | Chỉ máy chạy dịch vụ nối Zalo, không ở GitHub hay Vercel                                                               | Mã hoá tệp chìa phiên Zalo của từng sàn                                                                                                    |
| `ZALO_DATA_DIR`                   | Máy chạy dịch vụ nối Zalo                                                                                              | Thư mục giữ các tệp chìa phiên                                                                                                             |
| `MESSAGING_PRODUCT_URL`           | Máy chạy dịch vụ nối Zalo                                                                                              | Địa chỉ sản phẩm mà dịch vụ gọi tới                                                                                                        |
| `PRODUCT_BYPASS_SECRET`           | Máy chạy dịch vụ nối Zalo, chỉ khi bản thử bật bảo vệ                                                                  | Cho dịch vụ qua lớp bảo vệ của Vercel                                                                                                      |
| `VERCEL_AUTOMATION_BYPASS_SECRET` | GitHub, khoá của cả hai môi trường (`make dat-khoa`) — chỉ khi bật bảo vệ; máy chủ kho                                 | Lệnh kiểm nhanh đọc được địa chỉ riêng của bản mới                                                                                         |
| `VERCEL_ORG_ID`                   | GitHub, biến của cả hai môi trường (máy đặt); máy chủ kho                                                              | Nhóm Vercel chứa hai dự án                                                                                                                 |
| `VERCEL_PROJECT_ID`               | GitHub, biến của mỗi môi trường (máy đặt, khác nhau); máy chủ kho                                                      | Dự án Vercel của môi trường                                                                                                                |
| `APP_URL`                         | GitHub, biến của cả hai môi trường (máy đặt); lệnh đưa bản lên đẩy sang Vercel; máy chủ kho                            | Địa chỉ của môi trường; đường dẫn trong thư dựng từ nó; lệnh kiểm nhanh đọc nó                                                             |
| `MAIL_FROM`                       | GitHub, biến của cả hai môi trường (máy đặt); lệnh đưa bản lên đẩy sang Vercel                                         | Địa chỉ gửi thư, thuộc `onehub.center` hay tên miền con                                                                                    |
| `STAGING_APP_URL`                 | GitHub, biến của môi trường `production` (máy đặt)                                                                     | Bản thật kiểm bản thử đã chạy đúng commit trước khi lên                                                                                    |
| `DATABASE_URL`                    | Vercel, mỗi dự án — lệnh đưa bản lên đặt, không ai đặt tay                                                             | Ứng dụng nối cơ sở dữ liệu bằng vai `quy_hang_login`, không bao giờ bằng vai chủ                                                           |
| `APP_ENV`                         | Vercel, mỗi dự án — lệnh đưa bản lên đặt                                                                               | `staging` hoặc `production`; bản dựng không khởi động nếu thiếu hay lạ                                                                     |
| `KHOI_PHUC_ADMIN_URL`             | Máy chủ kho                                                                                                            | Máy chủ cơ sở dữ liệu nơi thử khôi phục, bằng vai được tạo cơ sở nháp                                                                      |
| `KHOI_PHUC_LOGIN_URL`             | Máy chủ kho                                                                                                            | Vai đăng nhập trên cùng máy chủ ấy, cho bộ kiểm cách ly bản khôi phục                                                                      |
| `KHOI_PHUC_GIU`                   | Máy chủ kho, tuỳ chọn                                                                                                  | `1` để giữ cơ sở nháp sau lần thử, xem bằng tay                                                                                            |
| `SAO_LUU_LUOC_DO`                 | Máy chủ kho, tuỳ chọn                                                                                                  | Chỉ sao lưu và đếm các lược đồ của ta (trên Supabase: `public identity app`)                                                               |
| `PSQL_DICH`                       | Máy chủ kho, tuỳ chọn                                                                                                  | Lệnh `psql` dùng để nối (mặc định `psql`)                                                                                                  |
| `PG_DUMP_CMD`                     | Máy chủ kho, tuỳ chọn                                                                                                  | Lệnh `pg_dump` (mặc định `pg_dump`)                                                                                                        |
| `PG_DUMP_ARGS`                    | Máy chủ kho, tuỳ chọn                                                                                                  | Cờ thêm cho `pg_dump`                                                                                                                      |
| `PG_RESTORE_CMD`                  | Máy chủ kho, tuỳ chọn                                                                                                  | Lệnh `pg_restore` (mặc định `pg_restore`)                                                                                                  |
| `LOGIN_CODE_OUTBOX`               | Chỉ máy dev. Không bao giờ ở Vercel                                                                                    | Ghi mã đăng nhập ra tệp cho bài kiểm trình duyệt                                                                                           |
| `NEXT_PUBLIC_E2E_BUTTON_RECORD`   | Chỉ bài kiểm trình duyệt. Không bao giờ ở Vercel                                                                       | Ghi quyết định của nút quyền lên trang                                                                                                     |
| `CACH_LY_CMD`                     | Chỉ bài kiểm của kho                                                                                                   | Thay lệnh kiểm cách ly trong bài kiểm lệnh đưa bản lên                                                                                     |
| `VERCEL_API_URL`                  | Chỉ bài kiểm của kho                                                                                                   | Thay địa chỉ API của Vercel bằng máy giả trong bài kiểm lệnh đưa bản lên                                                                   |

Ba thứ không phải biến của lệnh nên không có trong bảng: khoá kho `RELEASE_PLEASE_TOKEN` của GitHub (việc «Release» mở PR
phát hành, việc 9), biến kho `DEPLOY_ENABLED` của GitHub (bật tệp tự động triển khai, việc 10) và mã commit mà lệnh đưa bản
lên tự gắn vào bản dựng để sức khoẻ trả đúng `commit`.
