# Thiết kế: một lệnh đọc số đo của đợt bỏ Sheet theo từng sàn (hàng 20, mã R3)

## Vì sao

Đợt 1 «Bỏ Sheet, gửi link» đo năm tín hiệu (`docs/tri-thuc/raw/2026-11-09-mvp-mo-dan/mvp-mo-dan.md`, bảng «Các đợt và
ngưỡng»): số ngày Sheet không sửa; người quay lại; căn xác nhận trong 14 ngày; khách hỏi → gửi (bấm giờ 10 lần); link gửi
và tỉ lệ mở. Hôm nay không có cách nào đọc các số ấy theo sàn: chủ kho phải tự viết câu truy vấn. Trang vận hành đầy đủ là
mã L9, cắt khỏi đợt; hàng này thay nó bằng một lệnh. Lượt cắt 17/12 tách thu Core Web Vitals sang hàng 20a
(`cwv-nguoi-dung-that`), hàng ấy sẽ thêm số của nó vào cùng lệnh.

## Lệnh

```
make so-do DB=<cơ sở dữ liệu>            # trên Postgres của dãy (DB_PORT)
MIGRATE_DATABASE_URL=… make so-do        # trên bản thử hay bản thật, chuỗi nối từ shell của chủ kho
make so-do … TU=2026-12-22 DEN=2027-01-04 JSON=1
```

`tools/so-do/so-do.mjs` (Node ESM như `tools/deploy/*.mjs`, không qua `tsconfig`), gọi từ `mk/so-do.mk`. Lệnh in, với
mỗi sàn có trong cơ sở dữ liệu, một khối:

```
[MAU] Sàn trải nghiệm · kỳ 2026-12-04 → 2026-12-17 (giờ Việt Nam)
  Căn đang bán đã xác nhận 14 ngày  40 / 52 (77 %)
  Người có việc ≥ 3 ngày ở tuần hai  5 / 8 (63 %)
  Sheet không sửa                  đo ngoài máy — chủ sàn đếm ngày
  Khách hỏi → gửi                  đo ngoài máy — bấm giờ 10 lần
  Link gửi và đã mở                chưa ghi trong máy — chờ ZL-8
```

`JSON=1` in cùng số dưới dạng JSON, một đối tượng mỗi sàn. Tỉ lệ có mẫu số 0 in «—», không in 0 %.

## Định nghĩa từng số

Kỳ đo: `TU`..`DEN` theo ngày giờ Việt Nam (UTC+7), gồm cả hai đầu; mặc định 14 ngày kết thúc hôm nay (đợt 1 đo hai tuần).
«Tuần hai» là 7 ngày cuối của kỳ.

| Số | Đọc từ | Định nghĩa |
| --- | --- | --- |
| Căn đang bán đã xác nhận 14 ngày | `listings` | mẫu số: lần chào `Active`, chưa gỡ (`removed_at` trống) lúc chạy lệnh; tử số: trong đó `last_confirmed_at` nằm trong 14 ngày kết thúc `DEN` |
| Người có việc ≥ 3 ngày ở tuần hai | `listing_events`, `owner_calls`, `company_members` | mẫu số: thành viên của sàn vào lúc hết `DEN`; tử số: thành viên có ít nhất 3 ngày khác nhau trong tuần hai mà họ làm một việc ghi được (việc trên căn, ghi cuộc gọi chủ nhà) |
| Sheet không sửa, khách hỏi → gửi | — | không có trong máy; lệnh nói rõ «đo ngoài máy», không in số |
| Link gửi và đã mở | — | hàng 16a (chep-cho-khach, ký 11/12) bỏ tạo link: không còn dòng Lần gửi nào được ghi, và chưa mã nào tăng lượt mở; ghi lần gửi dời sang ZL-8. Lệnh in «chưa ghi trong máy — chờ ZL-8», không đọc bảng `share_link` (dòng cũ trước 16a sẽ đọc thành số lệch với sự thật) |

Số căn đã xác nhận đọc trạng thái lúc chạy lệnh (bảng `listings` không giữ trạng thái quá khứ): chạy với `DEN` trong quá
khứ thì mẫu số vẫn là căn đang bán hôm nay. Lệnh ghi điều này dưới dòng ấy khi `DEN` khác hôm nay.

## Đọc bằng quyền nào (Hỏi-1, chạm SP-1)

Số theo từng sàn của mọi sàn không đọc được qua cửa chung `withCompany`: cửa đặt một người và một sàn, và luật theo dòng
thu hẹp theo vai — Quản trị sàn không đọc được link (029), còn vai đọc được mọi thứ (Trưởng nhóm) là vai làm việc thấy số
chủ nhà, đúng điều tài liệu MVP dặn OneHub không giữ trong sàn thật.

- **Lối khuyên — chủ cơ sở dữ liệu, giao dịch chỉ đọc, chỉ số tổng hợp.** Lệnh nối bằng chuỗi của chủ (`MIGRATE_DATABASE_URL`
  hay Postgres của dãy), mở `begin transaction read only`, chạy các câu `count`/`group by company_id` cố định, không câu
  nào trả một dòng dữ liệu riêng. Cùng lối với `sao-luu`, `cach-ly-dich`, `du-lieu-thu` và tiền lệ chủ kho đã duyệt ở
  `tin-rao-giu-gia-tri-rieng#d-20261128T122818Z-54` — tiền lệ ấy HẸP hơn: quyền chủ chỉ liệt kê mã lần nhập, mọi bước đọc nội dung vẫn qua cửa chung; lần này quyền chủ đọc số đếm của mọi sàn. Mã nằm ở
  `tools/`, ngoài `src/` và `db/`: ứng dụng vẫn chỉ có một cửa. Không migration.
- Lối khác — vai vận hành riêng: một vai chỉ đọc số tổng hợp qua hàm `security definer`, có ca cách ly. Đúng thiết kế trang
  vận hành của tài liệu MVP; giá: một migration, hạng T3 có Cổng 1.5, thêm khoảng một hàng việc, nhiều khả năng trễ mốc 21/12; đụng `db/migrations/**` đang ngoài vùng.
- Lối khác — đọc dưới tên một Trưởng nhóm của sàn: giữ cửa chung, nhưng OneHub phải giữ vai làm việc trong sàn thật.

## Không làm

- Không trang `/ops`, không cờ, không lưu bản số theo kỳ (mã L9).
- Không Core Web Vitals (hàng 20a).
- Không đọc nhật ký truy cập hay phiên đăng nhập để đếm «người quay lại»: chỉ việc đã ghi.
- Không ngưỡng: ngưỡng của đợt chưa ký; lệnh in số, không chấm đạt/không đạt.

## Kiểm

- `tools/so-do/*.test.ts` (vitest mặc định): hàm tính thuần từ các dòng đếm ra số và chuỗi in, cắt ngày giờ Việt Nam,
  mẫu số 0, đầu ra không mang chữ nào ngoài tên sàn và số.
- `tests/db/so-do-dot-bo-sheet.db.test.ts` (xin thêm vùng, HỎI gửi giám sát 17/12): hai sàn mẫu dựng từ đầu với đáp án
  ghi sẵn, chạy đúng lệnh trên Postgres của dãy; so số từng sàn, thêm dữ liệu vào sàn B thì số sàn A không đổi, băm mọi
  bảng trước và sau bằng nhau, giao dịch của lệnh từ chối ghi.

Đặc tả UX: không áp (xem sổ quyết định, `bỏ đặc-tả-UX`).
