---
slug: sua-tin-rao-cat-gia-1024
---

# Kế hoạch — sua-tin-rao-cat-gia-1024

**Mục tiêu:** phần «Các lần chào» đổi cách xếp theo bề ngang lòng hồ sơ (mốc 376 px, lối a của Hỏi-1), giá và ngày không
bao giờ bị cắt, và bài AC-8 của `main` xanh lại trên Linux.

Mã và bài đã dựng làm bản nháp trước Cổng Phạm vi để đo trên Mac mini; sau khi duyệt lối a không đổi dòng nào.

- [x] Việc 1 (AC-1…4) — bài đỏ trước: LC-1 tới LC-4 ở cuối `tests/e2e/khung-luoi-3.spec.ts`; đỏ trên mã cũ ở macOS và Linux
      (`evidence/do-truoc-khi-sua.txt`, `evidence/linux-truoc.txt`).
- [x] Việc 2 (AC-1…4) — `src/modules/listings/ui/listing-record-full.tsx`: danh sách thành khung đo, mốc theo lòng hồ sơ, bỏ
      cắt «…», hết chỗ thì xuống dòng; xanh ở cả hai máy (`evidence/linux-sau.txt`).
- [x] Việc 3 (AC-1, AC-2) — câu luật ở `design/behaviors.md`, mục «Thân hồ sơ căn».
- [ ] Việc 4 (AC-5) — `make check`, `npm run build`; trọn bộ bài trình duyệt đã chạy trên Mac mini với đúng mã này
      (`evidence/e2e-tron-bo.txt`).
- [ ] Việc 5 — một dòng nhật ký wiki, commit mã, chuyển hồ sơ sang `implemented`.
