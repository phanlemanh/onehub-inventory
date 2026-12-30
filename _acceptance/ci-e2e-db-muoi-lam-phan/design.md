# Thiết kế: e2e-db mười lăm phần

Viết theo `main` `9f1141ce3`, ngày 30/12/2026. Bản vá `ci.yml` tính trên bản có PR 472, nên chỉ áp và chỉ chạy E3, E7, E8, E9 trên nhánh sau khi PR 472 đã vào `main`. Không chạm màn nào.

## Số đo

Từ 60 lượt CI gần nhất. Giữa và cao nhất chỉ tính phần tự chạy xong.

| Phần | Giữa | Cao nhất | Bị cắt ở 150 |
| --- | --- | --- | --- |
| co-phien-1440-1 | 112 | 135 | 0 |
| co-phien-1440-2 | 114 | 148 | 3 |
| bai-db-1 | 92 | 130 | 1 |
| cach-ly-bai-db | 91 | 142 | 0 |
| bảy phần còn lại | 17 tới 25 | 50 | 0 |

## Mỗi cách chia ra bao nhiêu phút

Mỗi tệp lấy số cao nhất trong bốn lượt GitHub; tệp chưa có số lấy trung bình. Chưa gồm khoảng 2 phút dựng máy. Chưa lượt nào chạy theo cách mới.

| Danh sách tệp | Hai phần như nay | Bốn phần |
| --- | --- | --- |
| 1440, ghép thử có PR 468 | 156 · 152 | 80 · 80 · 76 · 72 |
| 1440, đầu ZL-8 | 141 · 173 | 72 · 97 · 69 · 76 |
| bai-db, ghép thử có PR 468 | 148 · 145 | 91 · 68 · 56 · 76 |
| bai-db, đầu ZL-8 | 191 · 159 | 115 · 68 · 76 · 90 |

Ba phần `bai-db` ở đầu ZL-8 là 127 · 99 · 124 phút: dưới trần nhưng sát, nên chọn bốn.

## Mười lăm phần

`khong-phien`; `co-phien-360-1`, `-2`; `co-phien-414-1`, `-2`; `co-phien-1024-1`, `-2`; `co-phien-1440-1` tới `-4`; `cach-ly-bai-db` (cách ly rồi phần 2 của
`bai-db`); `bai-db-1`, `bai-db-3`, `bai-db-4`.

Tệp thứ i theo tên vào phần i chia dư cho 4. Giữ tên `cach-ly-bai-db` vì hồ sơ đã ký đọc tên ấy. Cách ly chỉ mất 1 tới 2,5 phút nên không tách riêng.

## Tệp đổi

| Tệp | Đổi gì |
| --- | --- |
| `.github/workflows/ci.yml` | chủ kho áp `rang/ci-yml.patch`: ma trận, một dòng chú thích, một câu in số phần |
| `db/scripts/ci-db.sh` | `1/4` tới `4/4` cho khổ 1440; bốn bước `bai-db-1` tới `-4`; báo cáo bài có ảnh thành `co-phien-1440-9.json` |
| `db/scripts/ci-db-chia-phan.sh`, `mk/db.mk` | mười lăm phần, mười bảy bước |
| `db/scripts/bai-do.sh` | đọc bốn báo cáo `bai-db` |
| `tests/e2e-db/dem-giao-nhan.ts` | đọc bốn báo cáo `bai-db`, đòi đủ khi bài trình duyệt về theo phần; đếm từng tệp ở từng khổ; mốc cảnh báo 65 thành 120 phút |
| năm tệp bài kiểm của các phần trên | số phần, và các phép phá mới |

## Kế hoạch

1. Bài kiểm mới viết trước, thấy đỏ, rồi sửa kịch bản.
2. Chạy từng phép phá, mỗi phép phải đỏ đúng lời báo của nó.
3. Chủ kho áp bản vá `ci.yml` lên nhánh và cho đẩy; CI chạy một lượt trọn.
4. Chấm một vòng: E1 tới E7 và E9 là bài nhẹ, không cần trình duyệt hay Postgres; E8 chỉ đọc lượt CI đã chạy.
