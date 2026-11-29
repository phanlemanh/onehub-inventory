---
schema_version: 1
feature: Bước đưa bản lên không đặt lại mật khẩu vai đăng nhập khi vai đã đăng nhập được bằng mật khẩu ấy, và đọc lại sức khoẻ bản mới một lúc khi chỉ vai chưa nối — để bản thật không còn từ chối lần nối đầu của bản mới
slug: vai-dang-nhap-khong-dat-lai
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [cli, docs]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-11-29
design_doc: docs/superpowers/specs/2026-11-28-vai-dang-nhap-khong-dat-lai-design.md
---

# Acceptance Contract: vai-dang-nhap-khong-dat-lai

## Context

Ngày 28/11/2026, lần đưa bản `81bc090c` (hàng 11) lên bản thật dừng ở bước `kiem-nhanh` hai lần liền với
`sức khoẻ ok khác true (vai: không nối được cơ sở dữ liệu)`. Tên miền không đổi. Nhật ký Supabase của bản thật: mỗi lần
chạy có `alter role quy_hang_login password`, rồi khoảng 40 giây sau `password authentication failed`. Bước
`vai-dang-nhap` đặt lại mật khẩu không đổi ở mọi lần đưa bản; mỗi lần dạng băm mang muối mới, và bộ gom kết nối của bản
thật từ chối lần nối đầu của bản mới. Trang sự cố:
`wiki/incidents/2026-11-28-ban-that-tu-choi-vai-dang-nhap-sau-dat-lai-mat-khau.md`.

Ngày 29/11, giám sát đưa `f74843ab` lên bản thử: bước `cach-ly` chạy ngay sau `vai-dang-nhap` bị bộ gom kết nối từ
chối `password authentication failed for user "quy_hang_login"`, và lệnh dừng ở `cach-ly`, tên miền không đổi. Bản thử
cũng đi qua bộ gom; lỗi đánh cả bước kiểm cách ly, không chỉ kiểm sức khoẻ.

Chủ kho giao tại phiên D: «Sửa ở đây». Giám sát nhận hàng vào dãy D (G-2811-124). Nhánh `fix/deploy-login-password` cắt
từ `origin/main` ở `81bc090c`.

Source input: prompt — lời chủ kho tại phiên D, 28/11.

## Criteria

- AC-1: Given vai đăng nhập đã đăng nhập được bằng `LOGIN_DB_PASSWORD`; When chạy `make deploy` ở `staging` và ở
  `production` với máy giả; Then bước `vai-dang-nhap` in `đạt`, nhật ký lỗi in đúng dòng
  `deploy <ENV>: vai-dang-nhap giữ mật khẩu — vai đã đăng nhập được`, có đúng một lần thử đăng nhập, KHÔNG có lệnh
  `alter role … password`, sức khoẻ bản mới đọc đúng một lần, và lệnh chạy hết các bước tới `xong`. Given đưa bản hai lần
  liền với cùng mật khẩu; Then lần một đặt mật khẩu, lần hai in `giữ mật khẩu`, không đặt lại, và `kiem-nhanh đạt`.
- AC-2: Given vai đăng nhập chưa đăng nhập được bằng mật khẩu ấy (lần đầu, hay vừa xoay); When chạy `make deploy` ở hai
  môi trường; Then nhật ký lỗi in `deploy <ENV>: vai-dang-nhap đặt mật khẩu — vai chưa đăng nhập được bằng mật khẩu này`,
  có một lần thử đăng nhập, rồi đúng một lệnh `alter role … password` dạng băm SCRAM, theo thứ tự `bien` → thử đăng
  nhập → đặt mật khẩu → chờ tới khi vai đăng nhập được → bước kế (`cach-ly` ở bản thử, lệnh `vercel` đầu). Bộ gom còn từ
  chối vài lần sau khi đặt thì bước thử lại, cùng trần với AC-4, rồi mới đi tiếp; không bước nào sau gặp lời từ chối,
  và lời từ chối không bao giờ dẫn tới đặt mật khẩu lần nữa. Lần thử nhận ĐÚNG chuỗi nối `DATABASE_URL` mà bước `bien` đẩy cho ứng
  dụng, chỉ qua biến môi trường (không đối số nào); không dòng in nào chứa mật khẩu, và bài kiểm không ghi giá trị nào
  của môi trường ra đĩa — chỉ dấu băm (G-2811-111). Bản đang chạy vẫn giữ mật khẩu cũ trong chuỗi nối của nó: từ lúc đặt
  mật khẩu mới tới lúc tên miền sang bản mới, bản ấy không mở được kết nối mới — như mọi lần xoay hôm nay
  (`docs/van-hanh/xoay-khoa.md`); vòng này không đổi điều ấy.
- AC-3: Given sức khoẻ của bản mới trả `ok: false, vai: không nối được cơ sở dữ liệu` hai lần đầu rồi đạt; When chạy
  `make deploy` ở hai môi trường; Then `kiem-nhanh đạt`, không dòng ĐỎ nào, đúng ba lần đọc sức khoẻ bản mới, và lệnh
  gắn tên miền đứng sau lần đọc thứ ba.
- AC-4: Given sức khoẻ của bản mới luôn trả `ok: false` vì vai; When chạy `make deploy` với `KIEM_NHANH_LAN=3`; Then
  `kiem-nhanh ĐỎ — sức khoẻ ok khác true (vai: không nối được cơ sở dữ liệu)`, rồi `DỪNG ở kiem-nhanh — tên miền không
  đổi`, đúng ba lần đọc, không `vercel promote`. Given đã đặt mật khẩu mà vai mãi không đăng nhập được; Then
  `vai-dang-nhap ĐỎ — đã đặt mật khẩu mà vai đăng nhập vẫn chưa đăng nhập được sau <giây> giây`, `DỪNG ở vai-dang-nhap`,
  không bước nào sau chạy (không `cach-ly`, không `vercel`). Trần mặc định là 16 lần cách 15 giây (khoảng bốn phút), đổi bằng
  `KIEM_NHANH_LAN` và `KIEM_NHANH_CHO_MS`. Given lý do khác — commit khác, `ok: false` mà vai đã nối, env khác, sức
  khoẻ không trả lời; Then mỗi ca đỏ ở lần đọc đầu với đúng lý do ấy, đúng một lần đọc.
- AC-5: Given một Postgres thật đã áp mọi migration; When gọi phép thử đăng nhập của bước (thư viện `pg`) trước và sau khi
  bước đặt mật khẩu; Then trước: «không vào được»; sau: «vào được» với đúng mật khẩu, «không» với mật khẩu khác; không có
  chuỗi nối thì «không», không ném lỗi.
- AC-6: Given sổ tay `docs/van-hanh/dua-ban-len.md` và wiki; When người vận hành đọc hàng `kiem-nhanh` của mục «Đỏ thì làm
  gì»; Then hàng nói lệnh đã đọc lại sức khoẻ khoảng bốn phút, dặn đợi ít nhất năm phút rồi mới chạy lại, vẫn đỏ thì xoay
  mật khẩu một lần (`make dat-khoa ENV=<ENV> XOAY=1`) rồi đưa bản lại, không còn nói «hai bên không lệch», và trỏ tới
  trang sự cố; trang sự cố có đủ bốn mục Symptoms, Root cause, Fix, Lessons.
- AC-7: Given nhánh của vòng; When chạy `make check`; Then thoát 0.

## Câu hỏi cho chủ kho

- **Hỏi-1** — Thử đăng nhập bằng đúng đường ứng dụng dùng để nối cơ sở dữ liệu, hay bằng công cụ dòng lệnh mà bước đặt
  mật khẩu đang dùng?
  - Máy khuyên đường ứng dụng dùng: phép thử đi đúng lối mà bản mới sẽ đi qua bộ gom kết nối, và máy chứng được nó trên
    một cơ sở dữ liệu thật ở máy dãy.
  - Công cụ dòng lệnh cũng giữ được mật khẩu khỏi dòng lệnh, nhưng khác lối ứng dụng nối và không chứng được ở máy dãy.
    Đổi sau là sửa một hàm.
- **Hỏi-2** — Khi bản mới chỉ chưa nối được cơ sở dữ liệu, chờ tối đa khoảng bốn phút (16 lần, cách 15 giây)?
  - Máy khuyên bốn phút. Nhật ký 28/11: bản cũ nối lại được khoảng 3 phút sau lần đặt mật khẩu; bốn phút phủ khoảng ấy.
    Khi mật khẩu không đổi, bước không đặt lại nữa, nên việc chờ chỉ đỡ lần đưa bản đầu sau khi xoay.
  - Hai phút ngắn hơn khoảng 3 phút đã thấy, nên lần đưa bản ngay sau khi xoay có thể vẫn đỏ. Dài hơn thì một lỗi thật
    chờ lâu hơn mới báo. Đổi số không cần sửa mã.

## Out of scope

- OOS-1: Đọc nhật ký phía Vercel để chứng nguyên nhân — cần khoá của chủ kho; nhật ký cơ sở dữ liệu đủ cho cách sửa.
- OOS-2: Đổi cách xoay mật khẩu (`make dat-khoa`) hay thứ tự bước của `make deploy`.
- OOS-3: Đọc lại ở `kiem-nhanh-ten-mien` và ở lệnh lùi bản — bản đã nối được ở bước trước khi gắn tên miền.
- OOS-4: Chứng trên bản thật trong vòng này — chứng ấy là lần đưa bản thật kế tiếp sau khi gộp (xem Notes).

## Coverage

Không quét bằng `morphological-scan` (dòng `descope` trong sổ quyết định). Không gian là hai trục rời của một bước:

| Trục | Giá trị | Tiêu chí |
| --- | --- | --- |
| Mật khẩu vai lúc đưa bản | đã khớp · đưa bản hai lần liền cùng mật khẩu · chưa khớp (lần đầu, vừa xoay) · vừa đặt mà bộ gom còn từ chối vài lần · vừa đặt mà mãi không đăng nhập được · lỗi khi thử · Postgres đã khớp mà bộ gom còn giữ dạng băm cũ (chạy lại ngay sau một lần đặt) | AC-1 · AC-1 · AC-2 · AC-2 · AC-4 · AC-2 (lỗi đọc như chưa khớp, AC-5) · AC-3 (đọc lại bốn phút) và AC-6 (sổ tay dặn đợi năm phút) — `[GIẢ ĐỊNH]` thời gian bộ gom nhận mật khẩu mới lấy từ một nhật ký |
| Sức khoẻ bản mới | đạt ngay · vai chưa nối rồi đạt · vai mãi chưa nối · lý do khác (commit, `ok: false` mà vai đã nối, env, không trả lời) | AC-1 · AC-3 · AC-4 · AC-4 |
| Đường thử đăng nhập | máy giả · Postgres thật | AC-1, AC-2 · AC-5 |
| Môi trường | staging · production | AC-1, AC-2, AC-3 |
| Người vận hành | sổ tay, trang sự cố | AC-6 |

## Notes

- Chứng trên bản thử trước: lượt Deploy chạy bản thử trước bản thật. Lần đưa bản sau khi gộp, bước bản thử của cùng lượt
  phải in dòng `vai-dang-nhap giữ mật khẩu` và kiểm sức khoẻ đạt TRƯỚC khi xin chủ kho duyệt bước bản thật; gói xin duyệt
  nêu nguyên hai dòng ấy. In «đặt mật khẩu» thì chưa xin duyệt. Bản thử cũng đi qua bộ gom kết nối (sự cố 29/11 ở bước
  `cach-ly`), nên lượt bản thử chứng được cả đường «giữ mật khẩu» lẫn chỗ bộ gom trên hạ tầng thật.
- Chứng trên bản thật, sau khi gộp: lần đưa bản thật kế tiếp phải in `vai-dang-nhap giữ mật khẩu` trong nhật ký của
  bước, và nhật ký Supabase của bản thật quanh lần ấy không có `alter role quy_hang_login`. In `đặt mật khẩu` khi mật
  khẩu không xoay nghĩa là phép thử không nối được qua bộ gom — cách sửa chưa có hiệu lực, báo người giữ kho mã.
- Giới hạn đã biết, khi vừa xoay mật khẩu (`make dat-khoa ENV=<ENV> XOAY=1`): từ lúc bước đặt mật khẩu mới tới lúc gắn tên
  miền, bản đang giữ tên miền vẫn nối bằng mật khẩu cũ, nên không mở được kết nối mới — chỉ còn các kết nối đang mở. Nếu
  kiểm sức khoẻ của bản mới đỏ, không gì giữ bản cũ sống lâu dài: lùi về nó cũng không khôi phục kết nối — luật hàng
  `lui-ban-luc-xoay-mat-khau` đã ghi và đo trong mục «Lùi bản sau khi xoay mật khẩu vai đăng nhập» của
  `docs/van-hanh/xoay-khoa.md`; việc phải làm là sửa rồi đưa bản lại ngay. Hàng này KHÔNG đổi điều ấy; nó chỉ thôi tạo ra
  tình huống ấy khi mật khẩu không đổi.
- Mã và bài kiểm viết TRƯỚC Cổng Phạm vi (commit `91b86a90`, rồi chuyển phép thử sang thư viện `pg`), theo lời chủ kho
  «Sửa ở đây»; hồ sơ mở sau khi bước kiểm trước khi gộp chặn vì `tools/**` là hạng T3.
- Vùng (G-2811-124): `tools/deploy/len-ban.mjs`, `tools/deploy/kiem-nhanh.mjs`, `tools/deploy/deploy.test.ts`,
  `docs/van-hanh/**`, `wiki/incidents/**`, hồ sơ này; xin thêm `tests/db/vai-dang-nhap-thu.db.test.ts` (tệp mới),
  `wiki/log/**` và tài liệu thiết kế, kế hoạch. Không chạm `tools/deploy/dat-khoa.mjs` (PR #134); thứ tự gộp hỏi giám sát.
- Known limits — chọn ở Cổng Bằng chứng 2026-11-29:
  - Ngoài-4: Trang sự cố và kế hoạch đo còn ghi số bài kiểm cũ («13 trên 17», «bốn ca lý do khác») trong khi khối bài kiểm nay có 19 bài và sáu ca.
  - Ngoài-5: Hàng sổ tay của bước kiểm cách ly còn câu giải thích cũ «bước vai-dang-nhap vừa đặt mật khẩu nên lỗi này không còn ở lần đầu».
  - Ngoài-6: Vài phép đo kiểm bằng ca điểm thay vì ma trận đủ cả lớp (lớp lý do được đọc lại, lời hứa «khoảng bốn phút» giữa mã và sổ tay, vài điều kiện của phép kiểm sổ tay).
