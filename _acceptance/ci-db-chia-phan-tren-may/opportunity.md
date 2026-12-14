---
schema_version: 1
slug: ci-db-chia-phan-tren-may
feature: Trên máy của kho, một lệnh chạy trọn bộ kiểm trên cơ sở dữ liệu theo cách CI chia — co-phien tám phần, ba phần một lúc, bai-db song song — và cho cùng kết quả từng bài với lượt nối đuôi, để một dãy thôi chờ 71 phút mỗi lượt
owner: phanlemanh@gmail.com
stage: decided                # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-13T07:58:07Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 1z
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 1z của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/nen.md#62f3436c865d314a74eb1b137f40c1cf5f5789dd`
Mốc: chưa gắn — việc này chưa thuộc mốc nào của kế hoạch; gắn nó vào một mốc, hoặc ghi vì sao chưa.

Trên máy của kho, một lệnh chạy trọn bộ kiểm trên cơ sở dữ liệu theo cách CI chia — co-phien tám phần, ba phần một lúc, bai-db song song — và cho cùng kết quả từng bài với lượt nối đuôi, để một dãy thôi chờ 71 phút mỗi lượt

Vì sao: Số đo 11/12 trên máy chấm phụ (12 nhân): `make ci-db` trọn mất 71 phút ở hai lượt (`31215652`, `8bbd6511`), trong đó bước co-phien 2879 và 2961 giây, bước bai-db 1020 và 991 giây. Bước co-phien chạy 2042 bài bằng một thợ (`playwright.db.config.ts`), bước bai-db chạy từng tệp một (`vitest.db.config.ts`, `fileParallelism: false`), nên tải máy quanh 3 trên 12 nhân. CI đã chia bước co-phien thành tám phần từ hàng 1w (`.github/workflows/ci.yml`, ma trận `e2e-db-phan`), mỗi phần có cổng, cơ sở dữ liệu, thư mục build và hộp thư riêng; trên máy của kho chưa có lệnh nào chạy theo cách ấy. Trong 24 giờ tới trưa 11/12 một dãy chạy hai lượt `ci-db` trọn và hai lượt co-phien, tức 236 phút máy. Một bài chỉ đỏ trong lượt nối đuôi 48 phút và xanh 3/3 khi chạy riêng (tin A-1112-6 của sổ đợt studio). Chủ kho duyệt phương án này ngày 2026-12-11 («Duyệt B, C và D», theo tin của giám sát đợt studio)

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Một lệnh `make` mới chạy: `chuan-bi` một lần; tám phần co-phien đúng như ma trận của CI (bốn khổ, mỗi khổ hai nửa, cùng phép chọn `--lua-chon` của `ci-db.sh`), nhiều nhất ba phần một lúc; `bai-db` cùng lúc trên một Postgres thứ hai; `dem` ở cuối; dòng kết đếm bước đạt như `make ci-db` và mã thoát khác 0 khi có phần đỏ. Hồ sơ mang một lượt đo trên CÙNG một commit: lượt nối đuôi `make ci-db` và lượt chia phần, so TỪNG bài — tập bài chạy bằng nhau, không bài nào mất; bài đỏ ở lượt chia phần mà xanh ở lượt nối đuôi được chạy riêng trước khi kết luận. Nếu ba phần một lúc đỏ hơn lượt nối đuôi thì số phần chạy cùng lúc hạ xuống hai và hồ sơ ghi lý do. `make ci-db` và `.github/workflows/` không đổi; không bài nào bị bỏ hay nới; số phút đo được của cả hai cách nằm trong hồ sơ» chưa?
- Kết quả nào là SỐNG: [đề xuất] Một lệnh `make` mới chạy: `chuan-bi` một lần; tám phần co-phien đúng như ma trận của CI (bốn khổ, mỗi khổ hai nửa, cùng phép chọn `--lua-chon` của `ci-db.sh`), nhiều nhất ba phần một lúc; `bai-db` cùng lúc trên một Postgres thứ hai; `dem` ở cuối; dòng kết đếm bước đạt như `make ci-db` và mã thoát khác 0 khi có phần đỏ. Hồ sơ mang một lượt đo trên CÙNG một commit: lượt nối đuôi `make ci-db` và lượt chia phần, so TỪNG bài — tập bài chạy bằng nhau, không bài nào mất; bài đỏ ở lượt chia phần mà xanh ở lượt nối đuôi được chạy riêng trước khi kết luận. Nếu ba phần một lúc đỏ hơn lượt nối đuôi thì số phần chạy cùng lúc hạ xuống hai và hồ sơ ghi lý do. `make ci-db` và `.github/workflows/` không đổi; không bài nào bị bỏ hay nới; số phút đo được của cả hai cách nằm trong hồ sơ
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Một lệnh `make` mới chạy: `chuan-bi` một lần; tám phần co-phien đúng như ma trận của CI (bốn khổ, mỗi khổ hai nửa, cùng phép chọn `--lua-chon` của `ci-db.sh`), nhiều nhất ba phần một lúc; `bai-db` cùng lúc trên một Postgres thứ hai; `dem` ở cuối; dòng kết đếm bước đạt như `make ci-db` và mã thoát khác 0 khi có phần đỏ. Hồ sơ mang một lượt đo trên CÙNG một commit: lượt nối đuôi `make ci-db` và lượt chia phần, so TỪNG bài — tập bài chạy bằng nhau, không bài nào mất; bài đỏ ở lượt chia phần mà xanh ở lượt nối đuôi được chạy riêng trước khi kết luận. Nếu ba phần một lúc đỏ hơn lượt nối đuôi thì số phần chạy cùng lúc hạ xuống hai và hồ sơ ghi lý do. `make ci-db` và `.github/workflows/` không đổi; không bài nào bị bỏ hay nới; số phút đo được của cả hai cách nằm trong hồ sơ» khi hết timebox
- Timebox: 21/12/2026 (chủ kho, Cổng Đáng 13/12: «Cổng Đáng 1z: build · timebox: 21/12»)
