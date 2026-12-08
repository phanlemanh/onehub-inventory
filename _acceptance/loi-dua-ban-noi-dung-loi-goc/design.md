# Thiết kế: Đưa bản lên báo đúng lỗi gốc (hàng 22a)

Hợp đồng: `contract.md` cùng thư mục. Ô cơ hội: `opportunity.md`. Sổ quyết định: `decisions.jsonl`.

## Vấn đề

Ba chỗ của lệnh đưa bản lên nói sai hay không nói lỗi gốc (Ngoài-1, -2, -3 của hàng «Vai đăng nhập không đặt lại»):

1. **Sổ tay.** Bảng «Đỏ thì làm gì» của `docs/van-hanh/dua-ban-len.md` có một hàng `kiem-nhanh` khớp mọi
   `sức khoẻ ok khác true`. Hàng ấy bảo đợi năm phút, chạy lại, rồi xoay mật khẩu. Từ hàng trước, lệnh chỉ đọc lại khi
   lý do là «không nối được cơ sở dữ liệu»; cửa cách ly từ chối vai (SP-1), cấu hình thiếu hay hỏng đều đỏ ngay ở lần
   đọc đầu — nhưng người đọc sổ tay vẫn nhận lời dặn đợi và xoay.
2. **Đăng nhập thử.** `loginRoleSignsIn` nuốt mọi lỗi thành `false`. Bước `vai-dang-nhap` in «vai chưa đăng nhập được
   bằng mật khẩu này», đặt mật khẩu, chờ tới trần, rồi đỏ «đã đặt mật khẩu mà vai đăng nhập vẫn chưa đăng nhập được sau
   N giây» — không nói lỗi là mật khẩu hay mạng.
3. **Bài kiểm.** Chữ «không nối được cơ sở dữ liệu» được gõ tay trong `tools/deploy/deploy.test.ts`. Đổi chữ ở
   `src/modules/identity/health.ts` thì `kiem-nhanh` thôi đọc lại mà bài vẫn xanh.

## Cách làm

### Sổ tay (AC-1, AC-2, AC-5)

Hàng `kiem-nhanh` «vai nối chưa đạt · sức khoẻ ok khác true» tách thành ba hàng, khớp theo chữ mà mô-đun sức khoẻ trả:

| Dòng đỏ | Việc làm |
|---|---|
| `sức khoẻ ok khác true (vai: không nối được cơ sở dữ liệu)` | lời dặn hiện có: đợi năm phút, chạy lại, xoay một lần, báo |
| `sức khoẻ ok khác true (vai: cửa từ chối vai nối …)` | lỗi cách ly giữa các sàn (SP-1): không đưa bản lên, không tự sửa trên cơ sở dữ liệu, báo người giữ kho mã kèm nguyên dòng |
| `sức khoẻ ok khác true (vai: <lý do khác>)` · `vai nối chưa đạt: …` | cấu hình cơ sở dữ liệu của bản mới thiếu hay hỏng: đỏ ở lần đọc đầu, không đợi, không xoay; kiểm `DATABASE_URL` của dự án Vercel qua bước `bien`, báo người giữ kho mã |

Hàng `vai-dang-nhap` «đã đặt mật khẩu … sau <giây> giây» nhận thêm đuôi `— lỗi cuối: <lý do>` và chia hai ca: lỗi cuối
«mật khẩu chưa khớp (28P01)» → lời dặn hiện có; lỗi khác (từ chối nối, hết giờ, bộ gom) → đọc lý do in trong dòng,
kiểm `MIGRATE_DATABASE_URL`, đường mạng tới Supabase và trạng thái dự án trước; chỉ khi lý do nhắc xác thực mật khẩu
(một bộ gom có thể trả mã khác 28P01 cho mật khẩu sai) mới làm như ca mật khẩu.

Bài `tools/deploy/so-tay-loi-goc.test.ts` đọc bảng, đổi cột «dòng đỏ» thành biểu thức (`…`, `<x>` là chỗ bất kỳ), và
khớp từng dòng đỏ mà lệnh in thật — chạy `make deploy` với máy giả cho mỗi lý do trong tập `VAI_LY_DO` mà `health.ts`
xuất, cộng lý do rỗng — với đúng một hàng. «Câu dặn» được đo theo mệnh đề: tách ô «Việc làm» thành câu và vế, một vế
mở đầu (không phân biệt hoa thường) bằng «đợi», «chạy lại» hay «xoay» mà không có «không» ngay trước là một lời dặn;
«không đợi, không xoay» không phải lời dặn. `health.test.ts` đòi mọi lý do `healthOf` trả khi `ok` khác true thuộc tập
xuất (lý do của cửa thuộc tập qua tiền tố «cửa từ chối vai nối »).

### Đăng nhập thử (AC-3, AC-4, AC-5, AC-6, AC-8)

- `loginProbe(env) → { ok, matKhau, lyDo }`: một lần nối bằng pg như hôm nay. Lỗi đi qua `phanLoaiLoiDangNhap(err,
  env)`: mã `28P01` → `matKhau: true`, lý do «mật khẩu chưa khớp (28P01)»; `ECONNREFUSED` → «từ chối nối»;
  hết giờ → «hết giờ»; mã khác → «<mã>: <thông điệp>». Lý do luôn qua `redact()`.
- `loginRoleSignsIn(env)` giữ chữ ký, là `(await loginProbe(env)).ok` — bài Postgres thật của hàng trước gọi nó.
- Lệnh giả `LOGIN_CHECK_CMD` in `<mã> <thông điệp>` khi hỏng; dòng ấy thành `{ code, message }` rồi đi qua cùng hàm
  phân loại.
- Bước `vai-dang-nhap`: mật khẩu chưa khớp → dòng stderr hiện có; lỗi khác → `đặt mật khẩu — đăng nhập thử lỗi khác
  mật khẩu: <lý do>`. Đặt mật khẩu và chờ như cũ (lựa chọn đã duyệt). `waitLoginSignsIn` giữ lý do của lần thử cuối; hết
  trần thì dòng đỏ mang `— lỗi cuối: <lý do>`.

### Nguồn chữ lý do (AC-7)

`health.ts` xuất hằng `VAI_KHONG_NOI` = «không nối được cơ sở dữ liệu» (cùng tập `VAI_LY_DO`) và dùng nó. `deploy.test.ts` dựng sức khoẻ bản
mới bằng `healthOf` với kho giả nối hỏng. `rang/hai-chieu.mjs` chạy ca ấy trên vật (xanh) và trên bản sao kho có hằng
đổi chữ (đỏ). `len-ban.mjs` giữ biểu thức đọc lại của mình: tools/deploy chạy bằng node thuần, không nạp được
`health.ts` (import không đuôi).

## Rủi ro

- Thông điệp lỗi của pg có thể mang tên máy chủ cơ sở dữ liệu. Tên máy chủ không phải khoá (`kiem-nhanh.mjs`:
  «The address is not a secret»); khoá và chuỗi nối đầy đủ bị `redact()` thay bằng `***`.
- Phân loại theo mã: một lỗi mật khẩu trả mã khác 28P01 sẽ in như lỗi khác — người vận hành vẫn thấy lý do gốc.

## Không làm

Xem «Out of scope» của hợp đồng.
