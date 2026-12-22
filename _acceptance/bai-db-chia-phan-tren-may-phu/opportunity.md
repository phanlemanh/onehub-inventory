---
schema_version: 1
slug: bai-db-chia-phan-tren-may-phu
feature: Chuỗi bài cơ sở dữ liệu chạy chia phần, mỗi phần một Postgres, và cho cùng tập bài với lượt một tiến trình, để bước ấy từ 21 phút về dưới 13 phút
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build        # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-22T01:30:23Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: CM-4
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng CM-4 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/cum-may-1.md#2c2c6ea822c1b1b3b663005afbba7dd745ec0a10` — chưa có trang: mã CM4
Mốc: Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức — 27/12/2026.

Chuỗi bài cơ sở dữ liệu chạy chia phần, mỗi phần một Postgres, và cho cùng tập bài với lượt một tiến trình, để bước ấy từ 21 phút về dưới 13 phút

Vì sao: Hàng 1z cho bước bài cơ sở dữ liệu chạy cùng lúc với phần trình duyệt, nhưng chính chuỗi ấy vẫn chạy từng tệp một trên một Postgres. Đo ngày 15/12 trên máy phụ: chuỗi chạy một mình mất 1236 giây cho 42 tệp, 627 bài, dùng chưa tới một nhân; chạy chen với phần trình duyệt thì 1977 giây. Phép thử cùng ngày chia 42 tệp ấy thành ba phần, mỗi phần một Postgres riêng: 729 giây (−41 %), đủ 627 trên 627 bài. Ba phần chưa cân; chia theo số giây đã đo của từng tệp thì ước còn 450 giây. Chủ kho ngày 2026-12-16, về việc đưa các việc của cụm máy vào lộ trình: «Có, mở PR»

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Trên cùng một commit, trên máy phụ: lượt chia phần từ 730 giây trở xuống, và từng bài cho cùng kết quả với lượt một tiến trình — tập bài bằng nhau, không bài nào mất; một bài gác đỏ khi tổng số bài của các phần khác số bài của lượt một tiến trình; bài đỏ ở lượt chia phần mà xanh ở lượt một tiến trình được chạy riêng trước khi kết luận; `make ci-db` và `.github/workflows/` không đổi; số giây của hai cách nằm trong hồ sơ» chưa?
- Kết quả nào là SỐNG: [đề xuất] Trên cùng một commit, trên máy phụ: lượt chia phần từ 730 giây trở xuống, và từng bài cho cùng kết quả với lượt một tiến trình — tập bài bằng nhau, không bài nào mất; một bài gác đỏ khi tổng số bài của các phần khác số bài của lượt một tiến trình; bài đỏ ở lượt chia phần mà xanh ở lượt một tiến trình được chạy riêng trước khi kết luận; `make ci-db` và `.github/workflows/` không đổi; số giây của hai cách nằm trong hồ sơ
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Trên cùng một commit, trên máy phụ: lượt chia phần từ 730 giây trở xuống, và từng bài cho cùng kết quả với lượt một tiến trình — tập bài bằng nhau, không bài nào mất; một bài gác đỏ khi tổng số bài của các phần khác số bài của lượt một tiến trình; bài đỏ ở lượt chia phần mà xanh ở lượt một tiến trình được chạy riêng trước khi kết luận; `make ci-db` và `.github/workflows/` không đổi; số giây của hai cách nằm trong hồ sơ» khi hết timebox
- Timebox: [đề xuất] 2026-12-27 (mốc Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức)

## Cổng Đáng

Máy hỏi trong phiên sắp mốc lộ trình của Mac Studio (`local_e0d5d6d8-9fad-4581-b85b-b7f235e21fe3`): «Anh cho ghi «build» cả 30 việc, hay chỉ 7 việc của hai mốc «Bản thử» và «Đưa hàng vào» trước?», kèm bảng 30 việc có CM-4. Chủ kho trả lời lúc 2026-12-22T01:30:23Z: «Build cả 30».
