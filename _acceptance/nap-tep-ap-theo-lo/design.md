# nap-tep-ap-theo-lo — thiết kế

## Vì sao

Bài `tests/e2e-db/nhap-excel.spec.ts:1293` (tệp thật `dang-that.xlsx`, 1.515 dòng, tới bước «Áp») mất 1,8 phút ở máy dãy
và 2,2–3,1 phút trên máy CI. Giới hạn của bài là 180 giây, nên bài đỏ ngắt quãng trên PR #310 và một lần trên main
(b1d134c0). Chủ kho cho làm (G-1412-1, «Cho GC-2 làm»): tìm gốc, sửa ở PR riêng, không nới giới hạn và không đụng bài.

## Đo trước khi sửa

Bài `tests/db/nap-tep-ap-theo-lo.db.test.ts` nạp 1.000 dòng qua handler thật, đếm và bấm giờ từng câu truy vấn của từng lô.
Trên 9f331403:

| Lô | Câu truy vấn | Thời gian |
|---|---|---|
| 1–2 (mã danh mục) | 1.425 | 0,8 s |
| 3 | 1.929 | 1,1 s |
| 4 | 2.024 | 3,8 s |
| 5 (lô cuối) | 3.048 | 8,1 s |

Phần lớn thời gian nằm ở một câu: `select … from company_pending_units where retired_at is null and upper(raw_code) =
upper(btrim($1))`, 568 lần, 8,1 s. Mỗi lần nó đọc mọi căn chờ còn dùng của sàn và chạy luật đọc lớp riêng
(`app.allowed('readCompanyLayer')`) trên từng dòng. Số căn chờ tăng theo số dòng đã áp, số lần tra cũng tăng theo số dòng,
nên thời gian tăng theo bình phương. Ghi giá trị trường riêng mới từng ô (1.000 câu, 1,3 s) đứng thứ hai.

## Cách sửa

- `company-config`: thêm `lookupManyInCompany(run, codes)`. Ba bước đầu (mã riêng, mã gốc danh mục, đọc mã theo toà-tầng)
  vẫn như `lookupInCompany`. Các mã còn lại đọc căn chờ bằng MỘT câu: `unnest` các mã, `left join` bảng căn chờ, `distinct
  on (code)`. Luật khớp (`PENDING_BY_CODE`) là một đoạn dùng chung cho câu tra từng mã và câu tra gộp. Câu tra từng mã
  (`lookupInCompany`, dùng ở Thêm căn và tìm căn) nay lấy điều kiện từ đoạn ấy, nhưng điều kiện ra đúng từng chữ như câu cũ
  (`retired_at is null and upper(raw_code) = upper(btrim($1))`). Vì hai câu dùng chung đoạn, phép «câu gộp trả như câu từng
  mã» không bắt được lỗi trong chính đoạn ấy: tệp mẫu (ghi trên mã cũ), ca căn chờ đã ngừng ở E4 và bài them-can, lop-rieng
  (E6) mới là chỗ bắt.
- `imports`: `context()` gom cách viết đầu tiên của mỗi mã rồi gọi câu tra gộp một lần cho cả bảng của lô.
- Lô cuối gom giá trị trường riêng mới theo tin rao, rồi ghi bằng một câu `update … from unnest($1::uuid[], $2::jsonb[])`.

Ba lối đã loại:

- **Chỉ mục `(company_id, upper(raw_code))`**: đã thử (migration nháp, không commit), thời gian không đổi. Luật theo dòng
  vẫn chạy trên mọi dòng mà chỉ mục trả về, và kế hoạch truy vấn vẫn quét.
- **Truy vấn con theo mã (`left join lateral … limit 1`)**: bản giữa của a410b24a. Một lượt khứ hồi, nhưng trong cơ sở dữ liệu
  vẫn chạy một lần cho mỗi mã: một lần đọc 2,4 s, bài e2e vẫn 1,5–1,6 phút. e1357cf0 thay bằng `left join` + `distinct on`.
- **Nới giới hạn 180 giây hoặc chia bài**: trái lời giao.

## Sau khi sửa

Bài 1.000 dòng, hai trường riêng mới (đo 14/12, `AP_SO_DO=<tệp>`):

| Lô | Tổng thời gian | Câu đọc căn chờ theo mã |
|---|---|---|
| 0 (mã danh mục) | 755 ms | không chạy |
| 1 (mã danh mục) | 814 ms | không chạy |
| 2 (mã chưa ai có) | 920 ms | 1 lần, 0,6 ms |
| 3 | 1.019 ms | 1 lần, 13,8 ms |
| 4 (lô cuối) | 1.307 ms | 1 lần, 27,9 ms; ghi trường riêng 1 lần |

Mốc của AC-2 là lô 1: chỉ mã danh mục, không đọc căn chờ, chạy sau lô 0 (lô 0 mang chi phí làm nóng kết nối). Ngưỡng là
nửa lô 1 (407 ms); bản đúng dùng 28 ms ở lô nặng nhất, bản truy vấn con theo mã dùng 2.418 ms.

Bài e2e `:1293` ở khổ 1440, trong cùng một lượt máy (14/12 02:06Z): mã cũ 1,8 phút và 1,8 phút; mã mới 21,3 s và 19,3 s.

## Giữ nguyên kết quả

Tệp mẫu `tests/fixtures/nhap-excel/ap-giong-truoc.json` ghi bằng `AP_GHI_MAU=<tệp>` trên ba tệp mã của 9f331403 (lấy về chỗ
bằng `git checkout 9f331403 -- <ba tệp>` rồi trả lại từ HEAD; khi ấy không bài nào khác chạy trong thư mục này). Ghi hai lần,
hai lần trùng từng byte. Mã căn của danh mục (khoá dạng `unt_…`) được đọc thành mã gốc của căn ấy, để tệp không mang chuỗi giống khoá bí mật mà bộ quét khoá chặn. Tệp commit là bản ghi ấy qua prettier (bài so đối tượng đã đọc, không so từng byte). Trước khi ghi lần cuối, tệp mẫu đời đầu (ba cột) đã ghi trên mã cũ và trên mã mới, hai bản trùng
từng byte. Tệp 225 dòng có một lần nạp nhỏ trước để «Hạng riêng» thành trường sàn đã có.

Dựng lại mã cũ ở mỗi lượt chấm đã được thử (chép cây 9f331403 ra thư mục ngoài làm việc rồi chạy bài trên đó) và bị chốt
quyền của máy từ chối; lượt chấm chỉ so với tệp mẫu đã commit.

## Chiều đỏ đã chạy

Mỗi lần phá chạy trên bản tạm của tệp mã, rồi trả lại từ HEAD; không lần nào để lại thay đổi.

| Phép | Phá | Thông điệp đỏ |
|---|---|---|
| E1 | ba tệp mã về 9f331403 | «batch 2: pending units read by code: expected 168 to be less than or equal to 1» |
| E1 | ghi trường riêng từng tin rao | «custom field writes of the last batch: expected 1000 to be 1» |
| E1, E3 | gom giữ ô cuối mỗi tin rao | «listings carrying both new fields: expected +0 to be 1000»; E3: so tệp mẫu đỏ |
| E2 | câu tra gộp bằng truy vấn con theo mã | «batch 3: ms reading pending units by code, against 804 ms for batch 1: expected 2418.58… to be less than 402.10…» |
| E3 | bước Áp coi căn chờ đã khớp là chưa khớp (câu tra gộp không đổi) | «expected { marked: … } to deeply equal { marked: … }» |
| E3 | câu tra gộp bỏ `unit_key` của căn chờ đã khớp | «lookup of «CHO-B»: expected … to deeply equal …» (bản bài đời đầu) |
| E3 | `AP_GHI_MAU` được đặt | exit 2, «giong-truoc: AP_GHI_MAU is set» |
| E4 | câu tra chạy bằng kết nối chủ bảng, ngoài `withCompany` | «expected { source: 'company', … } to deeply equal …» |
| E4 | đoạn luật khớp chung bỏ `retired_at is null` | «a retired pending unit: expected { source: 'pending', …(2) } to be null» |
| E4 | câu tra gộp bỏ `btrim` | «expected null to deeply equal { source: 'pending', … }» («zz-chung ») |
| E6 | đoạn luật khớp chung bỏ `retired_at is null` | vẫn xanh 29/29 — E6 không đo điều kiện ấy, E4 đo |
| E5 | ba tệp mã của 9f331403 (lượt máy s4 14/12 02:52Z, trước lượt chấm) | hai lần 1,8 phút → «DO ap-that: 0/2 runs passed under a minute», exit 1 |

E3 không bắt được lần phá «bỏ `btrim`», vì `context()` đã cắt khoảng trắng trước khi tra. E4 bắt được lần phá ấy.
Phần nạp tệp của sàn A ở E4 chưa có chiều đỏ riêng: trong mã không có lối nào để bước Áp lấy kết nối chủ bảng, nên không
dựng được bản phá «Áp tra ngoài cửa» mà không viết thêm một cửa mới.

## Đặc tả UX

Không chạm giao diện (sổ `descope` «bỏ đặc-tả-UX»).
