---
schema_version: 1
feature: Dọn bốn lớp bài kiểm chập chờn đã đo được (trùng cổng, E8 chụp sớm, ca vitest sát trần 20 giây, ca e2e sát trần 30 giây), không bỏ hay làm yếu bài nào
slug: don-bai-chap-chon
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [tests]
status: verified
approved_by: Phan Le Manh
approved_at: 2026-12-22
design_doc: _acceptance/don-bai-chap-chon/design.md
---

# Acceptance Contract: don-bai-chap-chon

## Context

Hàng CM-6 của lộ trình. Mỗi lần một bài chập chờn đỏ, cả CI hoặc cả lượt chấm phải chạy lại. Ô cơ hội nêu ba chỗ; khi đo ngày
22/12 lòi ra chỗ thứ tư: các ca e2e chạy sát trần chung 30 giây của Playwright. Lớp này đã làm đỏ thật một lượt CI
(việc 156744513557, hai ca) và làm đỏ đường nền của chính hồ sơ này (một ca). G cho nhận lớp thứ tư vào hàng (XONG K-2212-31).

Hồ sơ chỉ sửa tệp trong `tests/`, không đổi mã sản phẩm và không đổi cấu hình chung, nên là hạng T2.

**Hai điều chủ kho cần biết trước khi duyệt.**

1. **Hồ sơ này nới thời gian chờ cho 13 ca e2e**, từ trần chung 30 giây lên hạn riêng 90 giây. Trần chung giữ nguyên, khẳng định của các
   ca giữ nguyên. Bảng từng ca kèm số đo ở design doc.
2. **Hồ sơ làm ít hơn câu ở ô cơ hội.** Ô ghi «ca vitest nào quá 10 giây thì làm nhanh lại hoặc tách nhỏ». Hồ sơ chỉ nhận các ca sống dưới
   trần chung 20 giây, là chỗ đã đỏ. Còn hơn 20 ca chậm khác đã có hạn riêng 60–360 giây và chưa đỏ lượt nào; chúng ở phần không làm.

Thứ tự: chấm sau khi #400 vào main, vì #400 là bản sửa của lớp vitest và AC-3 đo lại lớp ấy. Nếu tới 12:00 ngày 23/12 #400 chưa vào main
thì hồ sơ dừng và hỏi chủ kho, không tự cắt AC-3.

## Criteria

- **AC-1** — bài kiểm cổng không đỏ vì một bài khác trong cùng lượt vitest đang giữ cổng
  - Given: nạp một cấu hình Playwright là giữ một cổng trong thư mục tạm chung của lượt vitest. Ba tệp làm vậy cạnh `tests/cong-chay.test.ts`:
    `tests/chay-lai-ci.test.ts` (2 cổng), `tests/thu-muc-ket-qua.test.ts` (3 cổng), và `tools/e2e_templates/e2e-templates.test.ts` qua tiến
    trình con, trong lượt chạy dài tới 208 giây trên CI.
  - When: chạy `tests/cong-chay.test.ts` trong lúc mọi cổng của hai khoảng 3500–3899 và 4000–4899 đã có chủ còn sống.
  - Then: bài xanh đủ 16 ca, vì nó giữ cổng trong thư mục tạm riêng. Bản ở main 2973a26ac đỏ trong cùng điều kiện.
    - `chay-lai-ci` và `thu-muc-ket-qua` giữ 0 cổng, vẫn nạp đủ hai cấu hình thật, và vẫn đỏ khi cấu hình bị phá (`retries: 1`, bỏ `outputDir`).
- **AC-2** — ca E8 của `tests/e2e-db/hoi-dau-chu-bao-sai.spec.ts` ở 1440 xanh 20 lượt liền, không thử lại
  - Given: ca từng đỏ 2/10 vì chụp «trước» khi lịch sử của căn chưa tải xong. Bước chờ đã có ở main (498c755f3).
  - When: chạy ca 20 lượt liền ở 1440 với `--retries=0`; rồi chạy với lịch sử trả về chậm, một lần có bước chờ, một lần bỏ.
  - Then: 20/20 lượt xanh. Khi lịch sử về chậm: bản thật xanh 5/5, bản bỏ bước chờ đỏ 5/5 ở đúng phép so «trước» và «sau».
- **AC-3** — trên máy CI, không ca vitest nào sống dưới trần chung 20 giây mà chạy từ 10 giây trở lên
  - Given: 13 lượt CI từ 20/12 không có mã của #400: năm ca như vậy, đều ở `tests/vong-doi-thao-tac.test.ts`; một ca đỏ vì hết giờ ở 2 lượt.
  - When: đọc thời gian từng ca từ ít nhất ba lượt CI có mã của #400, trong đó ít nhất một lượt rơi vào máy chậm (tệp mốc
    `e2e-templates.test.ts` chạy từ 200 giây), và đọc hạn riêng của từng ca bằng cú pháp.
  - Then: danh sách rỗng. Cùng phép đọc trên 13 lượt kia gọi tên đúng năm ca ấy.
- **AC-4** — trong `tests/e2e`, mọi ca đo được từ 20 giây trở lên trên CI có hạn giờ riêng
  - Given: bốn lượt e2e trên CI và đường nền: 13 chỗ trong 9 tệp chạy 22,9–32,0 giây dưới trần chung 30 giây.
  - When: ghép số đo với hạn riêng đọc bằng cú pháp.
  - Then: 0 ca thiếu. 13 chỗ mang `test.setTimeout(90_000)` ở đầu thân ca. Trên bản ở main phép đọc gọi tên đủ 13 chỗ; thêm một
    ca 20 giây không có hạn riêng thì phép đọc gọi tên ca ấy.
- **AC-5** — không bài nào bị bỏ hay làm yếu
  - Given: mọi tệp nhánh đổi ngoài `_acceptance/` và `wiki/`, so với chỗ nhánh gặp main lần cuối.
  - When: soi từng dòng thêm và bớt.
  - Then: đúng 12 tệp được đổi: ba tệp cổng (`cong-chay`, `chay-lai-ci`, `thu-muc-ket-qua`) và 9 tệp e2e của AC-4. Ở tệp e2e, dòng thêm chỉ là 13 hạn riêng của AC-4, không dòng nào bị bỏ. Ở
    ba tệp cổng, không dòng `expect` nào bị bỏ hay sửa. Không có `retries`, `.skip(`, `.fixme(`, `.only(`, `test.slow`,
    `describe.configure`, `testTimeout`; không tệp cấu hình nào đổi.

## Coverage

Trục là lớp nguyên nhân làm bài đỏ mà mã đúng. Bỏ quét hình thái: dòng sổ `bỏ coverage-scan`. Mọi lớp dưới đây đã được đo.

| Lớp | Số đo | Trong hồ sơ | AC |
|---|---|---|---|
| Bài kiểm cổng tranh cổng với bài cùng lượt | 3 tệp khác giữ cổng; dựng lại được: 5 ca đỏ | có | AC-1 |
| Chụp «trước» khi trang còn tải (E8) | 2/10 đỏ trước 498c755f3 | có | AC-2 |
| Ca vitest sát trần 20 giây | 5 ca, 2 lượt CI đỏ | có, bản sửa ở #400 | AC-3 |
| Ca e2e sát trần 30 giây | 13 chỗ, 1 lượt CI đỏ và 1 đường nền đỏ | có | AC-4 |
| Phím bấm trước khi tiêu điểm tới | `sua-tren-o` ở 1440 | không — #397 đang mở, sửa đúng gốc | — |
| Cách ly hai lượt (`cach-ly-hai-luot` E1) | dãy C đang tìm gốc | không | — |

## Out of scope

- Hơn 20 ca vitest chậm đã có hạn riêng 60–360 giây: chưa lượt nào đỏ trong 14 lượt CI, chậm nhất 42,7 giây.
- `layer-screen.test.tsx`, có tên trong ô cơ hội: #377 đã sửa; nay ca chậm nhất của nó 1,4 giây trên CI.
- Ca e2e chạy từ 15 tới dưới 20 giây trên CI dưới trần chung: chưa ca nào đỏ; làm khi số đo lên tới 20 giây.
- `sua-tren-o.spec.ts` «phim-giu-nguyen»: #397 sửa đúng gốc và đang mở; tới khi nó vào main thì ca này còn có thể đỏ. `cach-ly-hai-luot` E1: dãy C đang tìm nguyên nhân.
- Làm 13 ca e2e chạy nhanh hơn hoặc tách nhỏ: phải viết lại ca, dễ đổi điều ca khẳng định.
- Đổi trần chung, thêm thử lại, đổi cấu hình Playwright hay vitest, thêm một chốt vĩnh viễn vào `make check`.

## Đường đo

- «E8 chạy 20 lượt liền ở 1440 không đỏ»: AC-2. «Đặt cổng trước khi nạp cấu hình»: AC-1.
- «Ca vitest quá 10 giây trên CI»: AC-3, tính các ca dưới trần chung. «Quét cả lớp»: AC-1, AC-3, AC-4. «Không bỏ, không làm yếu»: AC-5.

## Notes

### Known limits

- Phép đọc của AC-3 và AC-4 dựa trên nhật ký CI đã có. Ca chậm được thêm sau khi gộp chỉ bị gọi tên khi có người chạy lại phép đọc
  trên nhật ký mới.
- `phim-dau-cot.spec.ts:108` ở 1440 (năm ca) chạy 20,3–25,3 giây trên Studio khi hai bộ e2e chạy cùng lúc, nhưng chỉ 13,8–17,7 giây trên CI.
  Ngưỡng của hồ sơ tính theo CI nên năm ca này không được sửa; một lượt chấm trên Studio quá tải còn có thể đỏ ở đây.
- `e2e-templates.test.ts` vẫn giữ cổng qua tiến trình con. AC-1 làm cho bài kiểm cổng không còn bị ảnh hưởng, không gỡ việc giữ cổng ấy.
- Ngoài-1 (máy định tuyến 2026-12-22, đề xuất S4 known-limits): Người dùng sản phẩm không thấy khác gì. Người làm việc trên kho sau này có thể không tìm thấy trong nhật ký dự án vì sao thời gian chờ của một số bài kiểm đã được nới. — `_acceptance/don-bai-chap-chon/plan.md`
- Ngoài-2 (máy định tuyến 2026-12-22, đề xuất S4 known-limits): Một số bài kiểm trên trình duyệt đã có trong nhánh nhưng chưa được lượt máy chủ nào đo thời gian, và phép đo không nói ra điều đó. Nếu bài nào trong số đó chạy sát hạn, nó có thể thỉnh thoảng đỏ và làm phải chạy lại. — `_acceptance/don-bai-chap-chon/rang/sat-tran-e2e.mjs`
- Ngoài-3 (máy định tuyến 2026-12-22, đề xuất S4 known-limits): Kết quả hiện tại đúng, nhưng nếu sau này một lượt đi trong nhóm bài giữ nút chậm lên ở cỡ màn chưa được nới giờ, phép đo vẫn báo ổn. Khi đó bài có thể đỏ ngẫu nhiên mà không được báo trước. — `_acceptance/don-bai-chap-chon/rang/sat-tran-e2e.mjs`
- Ngoài-4 (máy định tuyến 2026-12-22, đề xuất S4 known-limits): Phép đo chỉ xem bài chậm có đặt giờ riêng hay không, không xem giờ đó có đủ dài. Nếu sau này ai đặt giờ quá ngắn, phép đo vẫn báo ổn và bài sẽ đỏ khi chạy. — `_acceptance/don-bai-chap-chon/rang/sat-tran-e2e.mjs`
- Ngoài-5 (máy định tuyến 2026-12-22, đề xuất S4 known-limits): Với số đo hiện tại mọi bài chậm đều đã được nới giờ đúng chỗ. Nhưng một bài chậm mới, ở cỡ màn chưa được nới, có thể không bị phép đo gọi tên và sẽ thỉnh thoảng đỏ. — `_acceptance/don-bai-chap-chon/rang/sat-tran-e2e.mjs`
