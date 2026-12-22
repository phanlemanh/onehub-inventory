---
schema_version: 1
feature: Bài Postgres của CI chạy ba luồng, để phần cach-ly-bai-db không còn sát hạn 90 phút
slug: ci-bai-db-ba-luong
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ci]
status: draft
design_doc: _acceptance/ci-bai-db-ba-luong/design.md
approved_by:
approved_at:
---

# Acceptance Contract: ci-bai-db-ba-luong

## Context

Phần `cach-ly-bai-db` của CI chạy các tệp `tests/db/*.db.test.ts` lần lượt trên một Postgres. Hạn của phần là 90 phút. Mười bảy lượt chạy
trọn trong ngày 22/12/2026 (giờ UTC) mất từ 44 tới 79 phút, tuỳ máy GitHub nhanh hay chậm. Ba hàng sắp vào `main` cộng thêm khoảng sáu phút.

Hàng này cho các tệp ấy chạy trên ba Postgres cùng lúc. Không bớt bài, không nới hạn giờ, không sửa `.github/workflows/`.

Source input: yêu cầu của giám sát đợt ngày 22/12/2026; chủ kho mở hàng ngày 23/12/2026 («Mở hàng»), xếp sau DT-11.

## Criteria

- AC-1: Given ba luồng, When chạy bước `bai-db`, Then mọi tệp `tests/db/*.db.test.ts` chạy đúng một lần: không tệp nào sót, không tệp nào
  chạy hai lần. Tệp ở luồng nào chỉ chạm Postgres của luồng ấy, dù nối bằng cổng, bằng lệnh `psql` hay bằng vai đăng nhập.
- AC-2: Given một ca đỏ ở luồng bất kỳ, When bước chạy, Then các tệp khác vẫn chạy hết, bước đỏ và in tên tệp đỏ.
- AC-3: Given một luồng chết giữa chừng, When bước kết thúc, Then bước đỏ, in tên tệp đang chạy dở, và `bai-db.json` không ghi tệp ấy là đạt.
- AC-4: Given một tệp chạy quá 20 phút, kể cả khi nó đứng trong một lệnh con, When quá hạn, Then bước dừng, đỏ, in tên tệp, và không còn tiến
  trình con nào của nó.
- AC-5: Given các tệp có đo giờ, When bước chạy, Then chúng chạy từng tệp một, sau khi ba luồng đã xong hết. Tệp mới có đo giờ mà chưa vào danh
  sách thì bài canh đỏ và nêu tên tệp.
- AC-6: Given ba luồng, When bước xong, Then vẫn có một `bai-db.json`, cùng tập tên ca với lượt chạy một luồng trên cùng mã; bước `dem` và
  `make bai-do` đọc được như cũ.
- AC-7: Given bước xong, đỏ hoặc bị dừng, When thoát, Then hai Postgres thừa đã được gỡ và Postgres của CI còn nguyên. Không dựng được Postgres
  thừa thì bước đỏ, không lặng lẽ về một luồng.
- AC-8: Given máy không phải CI, When chạy `make ci-db` hay `make ci-db-chia-phan`, Then bước chạy một luồng như hôm nay và không dựng thêm Postgres.
- AC-9: Given ba lượt CI trên PR của hàng này, When đọc giờ từng bước, Then ở mỗi lượt giờ `bai-db` chia giờ `cach-ly` không quá 10, và cả
  phần không quá 60 phút.
- AC-10: Given hàng này xong, When so với `main`, Then không tệp nào trong `tests/db/`, `mk/`, `.github/` đổi, và không có thêm `skip`, `retry` hay
  hạn giờ nào được nới.

## Đường đo

- Thước: phần `cach-ly-bai-db` không quá 60 phút · số từ: E9 · bảo đảm bởi: AC-9

## Coverage

- Trục một tệp bài: chạy song song · chạy riêng · mới thêm [thước CE: danh sách tệp mà `vitest.db.config.ts` nhận] → AC-1, AC-5
- Trục đường nối tới Postgres: cổng · lệnh `psql` của chủ · lệnh `psql` của vai đăng nhập · tên dãy [thước CE: các biến `ci-db.sh` đang
  xuất cho bài] → AC-1
- Trục kết cục một luồng: xanh · ca đỏ · luồng chết · treo trong mã · treo trong lệnh con [thước CE: các kết cục đã thử bằng tệp giả] → AC-2,
  AC-3, AC-4
- Trục kết cục cả bước: xanh · đỏ · bị dừng · không dựng được Postgres [thước CE: các lối thoát của `ci-db.sh`] → AC-7
- Trục nơi chạy: CI · máy của dãy, trọn bộ · máy của dãy, chia phần [thước CE: các lệnh gọi `ci-db.sh`] → AC-8
- Trục người đọc báo cáo: `dem` · `make bai-do` · người đọc nhật ký [thước CE: các lệnh đọc `bai-db.json`] → AC-6

## Out of scope

- OOS-1 — Sửa `.github/workflows/`, đổi hạn 90 phút, bớt hay sửa bài trong `tests/db/`.
- OOS-2 — Chia bước `cach-ly` và các phần trình duyệt. Sau hàng này phần lâu nhất là một phần trình duyệt, 57 phút ở lượt đã đo.
- OOS-3 — Ca tỉ lệ của `hoan-tac-lan-nhap-lon`: https://github.com/phanlemanh/onehub-inventory/pull/416 đang chữa.

## Notes

- Hạng T3 vì chạm `db/**`; có Cổng Kế hoạch.
- Thước chính là phép chia, vì máy GitHub nhanh chậm lệch nhau tới 1,67 lần. Bước `cach-ly` chạy ngay trước, trên cùng máy, nên làm mốc cho tốc độ
  của máy ấy. Trước hàng này phép chia nằm trong khoảng 15,0 tới 18,2.
- `ci-db-chia-phan-tren-may` E9 đòi `ci-db.sh` và `tests/ci-db.test.ts` không đổi so với `main`: đỏ trên nhánh này, xanh lại sau khi gộp.
- Để gộp thì không phải ghim lại hồ sơ nào khác. Hàng này làm cũ thêm một hồ sơ đã chốt: `doc-moc-nhac-nhanh-e10-cua`.

### Bài cũ đổi

| Tệp | Được đổi gì |
| --- | --- |
| tests/ci-db.test.ts | chỉ thêm ca; không ca cũ nào đổi |
