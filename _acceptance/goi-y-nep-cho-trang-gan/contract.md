---
schema_version: 1
feature: Bài e2e gợi ý của nút gập cột thứ hai chờ trang gắn xong trước khi rê chuột; không đổi sản phẩm, không nới hạn, không thử lại
slug: goi-y-nep-cho-trang-gan
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [tests]
status: machine-cleared
approved_by: Manh Phan
approved_at: 2026-12-13
design_doc: _acceptance/goi-y-nep-cho-trang-gan/design.md
---

# Acceptance Contract: goi-y-nep-cho-trang-gan

## Context

Bài «AC-6 · a press on the fold's hint does not fold the column» (`tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts`, nhóm
«IA-3 on a computer») đỏ 5/8 lượt job `e2e` của main ngày 11–13/12. Lỗi là «không thấy gợi ý». Lượt xanh chạy 2–3,5 s,
lượt đỏ 6,2–7,0 s.

Gốc đã chứng tại máy, số đo ở design doc:

- `beforeEach` chỉ chờ cột mở. Trạng thái mở có sẵn trong HTML máy chủ gửi về, nên bài rê chuột khi React chưa gắn xong.
- Gợi ý (Base UI) chỉ mở khi chuột đi vào nút. Chuột đã đứng sẵn trên nút từ trước thì gợi ý không bao giờ mở.

Hai ca AC-2 của `chuan-hoa-mau` không thuộc hàng này: chúng thuộc hàng V-2 (#263).

## Criteria

- **AC-1** — bài chờ trang gắn xong
  - Given: `beforeEach` của nhóm «IA-3 on a computer».
  - When: một bài của nhóm bắt đầu.
  - Then: `beforeEach` gọi `await pageReady(page)` sau khi đọc cột mở, và trước khi bài nào của nhóm chạy.
    `pageReady` nhập từ `./sua-trang`. Nó là lời chờ các bài khác của kho đã dùng: dấu `data-hydrated` ở gốc trang,
    không còn phần trang đang chờ đổ vào, mọi vùng dữ liệu mang dấu của nó.
- **AC-2** — không nới gì
  - Given: diff của tệp spec so với main `d74769a0`.
  - When: soi từng dòng.
  - Then: diff chỉ gồm ba thứ:
    - dòng import từ `./sua-trang`, thêm `pageReady` mà giữ các tên cũ;
    - dòng `await pageReady(page);`;
    - chú thích.

    Không dòng `expect` nào bị bỏ hay sửa. Không thêm `retries`, `test.slow` hay hạn mới. Hạn 5 giây chờ gợi ý hiện
    giữ nguyên.
- **AC-3** — tái hiện được lỗi, và bản sửa hết lỗi
  - Given: CPU của trình duyệt chậm đi 4 lần và 6 lần, ở khổ 1024 và 1440, không thử lại.
  - When: bài gợi ý chạy 8 lần ở mỗi mức, trên bản của main và trên bản đã sửa.
  - Then:
    - bản của main đỏ ít nhất 6/8 ở mỗi mức;
    - bản đã sửa xanh 8/8 ở mỗi mức.

    Bản chép của bài nằm trong `.acceptance-runs/`, không trong `tests/`.
- **AC-4** — nhóm IA-3 vẫn xanh
  - Given: nhóm «IA-3 on a computer» như trên nhánh, khổ 1024 và 1440.
  - When: chạy một lần, không thử lại.
  - Then: 0 bài đỏ, và ít nhất 18 bài xanh.
- **AC-5** — nhật ký nói đúng điều đã sửa và điều để lại (judgment)
  - Given: dòng nhật ký `wiki/log/2026-12-13-01-b-i-e2e-g-i-n-t-g-p-c-t-th-hai-ia-3-ac-6.md`.
  - When: người đọc chỉ đọc dòng ấy.
  - Then: dòng ấy nói ba điều:
    - vì sao bài đỏ;
    - bản sửa chỉ ở bài kiểm, không nới hạn, không thử lại;
    - điều người dùng gặp nằm ngoài phạm vi, và chủ kho quyết.

## Coverage

Bỏ quét hình thái: bài toán một chiều, một bài kiểm, một chỗ chờ (sổ ghi `bỏ coverage-scan`). Phần cấu trúc do AC-1 và
AC-2 giữ. AC-3 đo đúng lỗi đã thấy trên CI, ở hai mức chậm. Các bài khác của nhóm không rê chuột trước khi gắn xong
theo cùng cách, nhưng vẫn được chờ, vì lời chờ nằm ở `beforeEach` chung (AC-4).

## Out of scope

- **Điều người dùng gặp — việc của màn, ngoài phạm vi hàng này.** Rê vào nút gập trước khi trang gắn xong thì không
  thấy gợi ý, cho tới khi rê ra rồi rê lại. Khoảng ấy là 0,3–0,6 s trên máy dev này, ước 1–3,5 s trên máy chậm 4–6 lần.
  Chủ kho quyết có mở hàng riêng cho màn không.
- Hai ca AC-2 của `chuan-hoa-mau`: thuộc hàng V-2 (#263).
- Vì sao job e2e trên CI chậm gấp đôi máy dev: chưa chứng minh.
- Các bài khác của kho rê chuột ngay sau `goto` mà không chờ gắn xong: không rà ở hàng này.

## Notes

- AC-3 là mẫu thử 8 lần mỗi mức, không chứng được cuộc đua đã hết trên mọi máy. Bằng chứng cấu trúc là AC-1.
- Hồ sơ `cot-thu-hai-chi-noi-chon` (đã ký) có `paths` gồm tệp spec này. Lưới trước-gộp chạy trên bản sửa hai lần ngày
  13/12 (bản chỉ có sửa bài, và bản có cả hồ sơ này), so với main `d74769a0`. Cả hai lần đều báo hồ sơ ấy
  `OK … PASS`, không hoá cũ. Lần hai chỉ còn một vi phạm: hồ sơ này còn ở `draft`, đúng như phải thấy trước Cổng Phạm
  vi. Mỗi lần lấy main về thì chạy lại lưới. Nếu lưới báo hồ sơ ấy hoá cũ, ghi một dòng sổ: ghim lại trong hàng này,
  hay để cho một đợt ghim lại riêng.
- Mốc so `d74769a0` ghim cứng. `chay.sh` thoát 2 «mốc cũ, cần ghim lại» khi main đã đổi tệp spec sau mốc.
- Ngoài-1 (máy định tuyến 2026-12-13, đề xuất S4 known-limits): Dòng nhật ký chưa chỉ tới yêu cầu gộp nào, nên người đọc lại sau này phải tự tìm thay đổi này nằm ở đâu. Người dùng sản phẩm không thấy gì. — `wiki/log/2026-12-13-01-b-i-e2e-g-i-n-t-g-p-c-t-th-hai-ia-3-ac-6.md`
- Ngoài-2 (máy định tuyến 2026-12-13, đề xuất S4 known-limits): Sau khi bản sửa được gộp, việc chạy lại bộ kiểm của hồ sơ này sẽ dừng với báo lỗi «mốc cũ» dù không có thay đổi nào sau đó. Người dùng sản phẩm không bị ảnh hưởng, chỉ người chạy lại hồ sơ bị vướng. — `_acceptance/goi-y-nep-cho-trang-gan/rang/chay.sh`
