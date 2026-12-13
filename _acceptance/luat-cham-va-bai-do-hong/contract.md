---
schema_version: 1
feature: Vệ sinh bài đo, lát 2 — luật chấm vào kho và sửa bài đo hỏng âm thầm theo bảng cả lớp
slug: luat-cham-va-bai-do-hong
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [config]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-09
design_doc: _acceptance/luat-cham-va-bai-do-hong/design.md
---

# Acceptance Contract: luat-cham-va-bai-do-hong

## Context

Gói đề xuất sửa 28/11 (`.acceptance-runs/dieu-phoi-nen/goi-de-xuat-sua-2026-11-28.md`, mục A2–A8) được chủ kho «Duyệt gói»
(LUAT G-2811-109) với hàng V gồm bốn phần (a)–(d). Hợp đồng bốn phần có 18 tiêu chí, vượt trần 12 của kit. Vì vậy hàng tách
hai lát (G-2911-7), trình trong cùng một lần ngồi:

- lát này làm (a) luật chấm và (c) bài đo hỏng âm thầm;
- lát `ve-sinh-bai-do-va-luat-cham` làm (b) ba phép nặng và (d) khai vùng tệp.

Lời duyệt gói không thay cổng này: luật vào kho và đổi phép đã ký được quyết ở đây.

«Hồ sơ đã ký» = hồ sơ có `status: signed-off` hay `machine-cleared` trên main lúc làm. «Khoảng commit của PR» = gốc và đỉnh
ghi trong `rang/khoang.txt` (`design.md`, mục «Phép của chính lát»).

## Criteria

### (a) Luật chấm

- AC-1: Given cây của PR và lời chủ kho ở câu «luật thứ tư», When đọc trang quyết định `wiki/decisions/*-luat-cham-bai-do.md`,
  Then trang có đúng các luật của `design.md`: L1–L3, cộng L4 nếu chủ kho chọn đưa vào. Mỗi luật có gốc (hàng, vòng), giá đo
  được và cách người chấm áp. Trang qua kiểm định dạng của kho (`make ontology`).
- AC-2: Given `AGENTS.md`, When đọc trên cây và so trong khoảng commit của PR, Then:
  - trên cây có đúng một dòng trỏ trang của AC-1;
  - trong khoảng ấy, PR chỉ thêm đúng dòng đó, không đổi dòng nào khác.

### (c) Bài đo hỏng âm thầm

- AC-3: Given main ngày 29/11 (d14549be, ngày bảng lớp được quét) và cây của nhánh, When chạy lệnh quét ba lớp C1 (thước
  điểm-rẽ-nhánh), C2 (bài đọc kho đang sống) và C5 (mặc định rơi sang dãy khác), Then:
  - `bang-lop.tsv` có đúng một dòng cho mỗi phép lệnh quét thấy trên d14549be, với hồ sơ, phép, lớp, phán «hỏng» hay «ổn»
    kèm căn cứ;
  - bảng được commit trước commit sửa đầu tiên của lát; dòng của ba lớp viết từ commit ấy trở đi nói ra tại chỗ (dòng chú
    thích «Thêm <ngày>» đứng ngay trên nhóm dòng ấy, hoặc căn cứ mở đầu «(phán lại <ngày>»);
  - số «hỏng» đạt sàn theo đo của giám sát (C1 ≥ 12 hồ sơ, C2 ≥ 4 hồ sơ), hoặc bảng có dòng đối chiếu nói vì sao khác;
  - trên bản chép có cấy một phép mang mỗi dáng lệnh quét nhận (C1 năm dáng thước sống kể cả `<sha>..HEAD`, và một phép chỉ
    mang dáng trong lệnh của nó; C2 ba dáng đọc cây; C5 `??`, `||`, `:-` và `?=` của tệp make), lệnh quét thấy từng phép cấy;
  - mỗi phép «hỏng» đã được neo khoảng commit cố định hay điều kiện bất biến, và còn xanh trên cây của nhánh (phép nặng —
    trình duyệt, CSDL — chỉ được liệt kê; làn ghim chạy lại) — trừ hai nhóm: phép của các hồ sơ hoãn có tên trong
    `rang/hoan.txt` (mỗi hồ sơ hoãn có dòng trong bảng, và PR không đổi tệp nào của nó), và ba chỗ C5 «hỏng» trong vùng T3
    mà lát T2 không sửa (`db/scripts/nap-mau-dev.ts:20`, `tools/deploy/thu-ban-dung.sh:26`, `:27`; bảng giữ phán «hỏng»,
    hàng `quet-lai-lop-bai-do-tren-main` nhận);
  - trên cây của nhánh, mọi chỗ lệnh quét thấy nằm trong bảng hoặc trong danh sách chuyển `chuyen-hang-moi.tsv`. Danh sách do
    `rang/chuyen.mjs` sinh, đúng bằng phần cây có mà bảng không có (cả ba lớp so theo hồ sơ, phép, tệp và chữ của dòng, đếm
    từng bản: dòng chỉ dời chỗ vẫn là dòng của bảng, một dòng mới hay một bản chép thêm trong phép hay tệp bảng đã có thì
    không), và mọi dòng của nó có cả trên main ở gốc khoảng commit.
    Một chỗ PR tự thêm thì đỏ, dù có ghi vào danh sách hay không. Hàng `quet-lai-lop-bai-do-tren-main` nhận danh sách.

  C3 và C4 không có lệnh quét: lát chỉ sửa các chỗ đã gom (AC-4, AC-5).
- AC-4: Given `migration-vai-chu-khong-sieu-cap` (C3), When đếm migration, Then các số tệp lấy từ cây, không viết cứng: trên
  bản chép có thêm một migration giả, phép vẫn xanh và in số mới; bản phá viết cứng số cũ thì đỏ.
- AC-5: Given năm chỗ của lớp C4, When chạy lượt đỏ của mỗi chỗ, Then mỗi lượt đỏ đi qua đúng đường của lỗi thật:
  - (i) ca `cach-ly-dich` của #135 đỏ trên CSDL nâng cấp dở;
  - (ii) VP11: số ô so màu ghi sẵn là 32, không tính từ chính danh sách đem so; danh sách mất một ô thì bài đỏ «measured 30
    of 32 cells»; không còn ô so lưới với chính nó;
  - (iii) ca đỏ «vẽ lại ổ khoá» đọc một ổ khoá thật hiện lại trên trang, qua bộ đọc trang;
  - (iv) E8 của VP11 có lượt đỏ đã hứa: ghi một giá trị chưa hiểu thì bài đỏ;
  - (v) ca phá của #134 đưa biến mồi vào môi trường và để đúng đường mã thật ghi ra, không ghi thẳng vào tệp.
- AC-6: Given `tests/db/helpers.ts` và các tệp dưới `tests/db/`, `tests/support/` (C5, A8 của gói), When chạy với `DB_PORT` mà
  thiếu `DB_LANE`, Then lệnh dừng trước khi gọi `migrate.sh`, với câu nói tên biến thiếu. Bài kiểm đo ba điều:
  - điều trên, đo ở `migrate()` của `helpers.ts`, kèm đối chứng có đủ hai biến;
  - không tệp mã nào dưới `tests/db/`, `tests/support/` (mọi tầng thư mục, cả tệp `.sh`) có mặc định dãy hay cổng (dáng
    `??`, `||`, `:-` của lệnh quét C5), kể cả hai bài thêm sau 29/11 (`cach-ly-hai-luot`, `migrate-so-thieu`) — hai bài này giao dãy cho `migrate.sh` và `docker exec`, đúng dáng sự cố;
  - mọi lệnh chạy bài CSDL của kho (`vitest.db.config`, `playwright.db.config`, `tests/db/`, `tests/e2e-db/`) khai trong
    `_acceptance/config.yaml` có `DB_LANE=` và `DB_PORT=`. Hai lệnh `cach-ly.sh` thiếu biến (`cach_ly`, `cach_ly_n`) ở ngoài
    phép đo này và thuộc hàng `quet-lai-lop-bai-do-tren-main` (xem Ngoài phạm vi).

  Các chỗ C5 khác mà lệnh quét thấy nằm trong bảng hoặc danh sách chuyển của AC-3.
- AC-7: Given mọi hồ sơ đã ký mà lát sửa, When so trong khoảng commit của PR, Then:
  - không phép nào bị bỏ; số và thứ tự phép giữ nguyên;
  - không kỳ vọng nào bị hạ. Vế này do một phép phán đoán đọc tệp diff mà phép máy sinh ra, kèm một tệp diff mồi có cấy một
    chỗ nới mà hội đồng phải gọi đúng tên;
  - mỗi hồ sơ có đúng một dòng mới `type: fix` trong `decisions.jsonl`, nêu tên lát này, các phép được đổi và vì sao.
- AC-8: Given main lúc làm, When chạy E4, E6, E7 của `design-assembly-adopt-checks`, Then cả ba xanh. Bảng lớp ghi chúng là
  «đã sửa ở #136».

### Chung

- AC-9: Given các phép của chính lát so «điều PR đổi», When chạy, Then chúng đọc khoảng commit cố định từ `rang/khoang.txt`,
  không đọc `origin/main` hay điểm rẽ của nhánh đang chạy. Một ca tự kiểm chạy chúng trên bản chép có thêm một commit sau đỉnh
  khoảng, commit ấy chạm vùng của chúng, và chúng vẫn xanh.

## Coverage

Trục: phần (a luật · c bài đo hỏng) × loại tệp chạm (trang wiki · hướng dẫn kho · `evals.yaml` và `rang/` của hồ sơ đã ký ·
bài kiểm của kho) × chiều (xanh trên main · đỏ trên bản phá · không nới).

- Trang wiki → AC-1; hướng dẫn kho → AC-2.
- `evals.yaml` và `rang/` đã ký → AC-3, AC-4, AC-5(i, v), AC-7.
- Bài kiểm của kho → AC-5(ii–iv), AC-6.
- Đỏ trên bản phá → AC-4, AC-5; không nới → AC-7; xanh trên main → AC-3, AC-8.
- Bài của chính lát hỏng khi kho đổi → AC-9.

## Out of scope

- Phần (b) ba phép nặng và (d) khai vùng tệp: lát `ve-sinh-bai-do-va-luat-cham`.
- Quét cả lớp C3 (số viết cứng của cây) và C4 (đạt mà không đo): không có dấu chữ đủ chắc để quét bằng máy. Lát chỉ sửa sáu
  chỗ đã gom.
- Thu hẹp vùng rộng có sẵn (`**`, `src/**`) của 45 hồ sơ.
- Sửa kit. Chủ kho mở riêng ở kho kit.
- Mọi chỗ của ba lớp mà main thêm sau 29/11 (chủ kho chọn lối 1 ở thẻ Lối ra lượt 3, 09/12): danh sách chuyển
  `chuyen-hang-moi.tsv`, máy sinh bằng `rang/chuyen.mjs`, hàng `quet-lai-lop-bai-do-tren-main` nhận. Lát chỉ sửa hai bài CSDL
  mang đúng dáng sự cố (AC-6). Mặc định `${DB_LANE:-…}` trong `_acceptance/config.yaml`, và hai lệnh `cach-ly.sh` thiếu biến
  ở đó (`cach_ly`, `cach_ly_n`), cũng thuộc hàng ấy: tệp nằm ngoài ranh giới của dãy. Ba chỗ C5 vùng T3 của AC-3 cũng vậy.
- Neo phép «hỏng» của 8 hồ sơ có phép còn đỏ trên main (chủ kho chọn lối 1 ở thẻ Lối ra, 09/12): bring-out-claude-design,
  design-decisions-40-of-40, dua-deploy-yml-len-main, english-query-words, nang-kit-3-1, upgrade-design-assembly-0-33-0,
  0-69-0, 0-76-0. Tệp của chúng giữ y như main; hàng `quet-lai-lop-bai-do-tren-main` nhận lại (phần neo đã làm ở commit
  7ca536f6). Hai lỗi thật của main trong số này (#235 ở english-query-words, #204 ở dua-deploy-yml-len-main) không thuộc
  hàng ấy.

## Notes

- Hạng T2. PR chạm `AGENTS.md` (mức high của `governance/autonomy.yaml`) nên chủ kho gộp. Máy không tự gộp PR này.
- L4 không có trong gói 28/11; nó là câu «luật thứ tư» cho chủ kho ở cổng này.
- Sửa ở AC-3–AC-6 chỉ siết hay neo. Phép nào phải nới để xanh thì dừng và hỏi, không sửa.
- Ghim riêng sau khi làm: mỗi hồ sơ đã ký mà lát sửa bài của nó. Sau lối 1 còn 5 hồ sơ: `chuan-hoa-he-design` (VP11, hai tệp
  bài trình duyệt của nó đổi ở AC-5), `migration-vai-chu-khong-sieu-cap`, `dat-khoa-cau-hoi-hien` (giữ vì AC-5 (v) nằm ở đó),
  `nang-kit-3-1-1`, `sua-ba-luat-lint-giao-dien`. Phép nặng của chúng chỉ làn ghim đo.
- Lượt chấm 2 trả về (09/12): 51 phép đã neo vẫn đỏ, 47 phép trong số đó đỏ cả trên main. Chủ kho chọn lối 1 — thu vế cuối của
  AC-3 về các hồ sơ không hoãn — và mở hàng mới cho phần hoãn (`lop-tren-main.md`).
- Số đo trên main d14549be (`do-29-11.md`). Bảng lớp giữ số đo ấy; phần main thêm sau là danh sách chuyển.
- Lượt chấm 3 trả về (09/12) vì AC-3 hứa «đúng cả lớp trên main lúc làm» mà main đi tiếp — lượt 2 và lượt 3 đỏ cùng gốc. Chủ
  kho chọn lối 1 («Đồng ý lối 1»): lời hứa thôi đổi theo main (`loi-ra-r3.md`). Lượt 4 vượt trần 3 lượt theo lời ấy.
- Người đọc ngữ cảnh sạch trước lượt 4 (09/12) tìm năm câu sai trên cây: miễn ba chỗ vùng T3 không có trong lời; trừ C5 theo
  cả tệp giấu chỗ mới trong tệp bảng đã có (một chỗ chính lát thêm ở `playwright.db.config.ts`, đã bỏ); vế ba của AC-6 rộng
  hơn bài đo. Sửa mã cho chỗ sửa được, đổi lời cho chỗ phải khai; chủ kho ký lại.
- Người đọc sạch lần hai (302f1f95) tìm một câu sai: C1, C2 còn trừ theo hồ sơ và phép, nên hai chỗ chính lát viết trong
  `nang-kit-3-1-1` (một chú thích nêu tên tệp làm lệnh quét lan sang tệp ấy, một kiểm tổ tiên viết bằng `merge-base`) không
  đỏ. Nay cả ba lớp so theo tệp và chữ của dòng; hai chỗ ấy viết lại cùng nghĩa, không nới.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-12, chọn lại 2026-12-13 ở lượt 8 (số mục lùi một):
  - Ngoài-3: Nhiều lệnh chạy bài cơ sở dữ liệu của bộ nghiệm thu vẫn rơi sang cơ sở dữ liệu của làn khác nếu người chạy quên đặt làn, và bài kiểm vẫn xanh.
  - Ngoài-4: Khi bộ kiểm không dựng được cơ sở dữ liệu thử, nó in dòng báo đã qua thay vì nói lỗi thật; kết quả cuối vẫn đỏ.
  - Ngoài-5: Phép đo «giá trị môi trường thật của máy không ra đĩa» ở chỗ (v) không thể đỏ; nó chỉ là lớp bảo đảm thêm.
  - Ngoài-6: Một nửa phép kiểm môi trường thật không ra đĩa của hàng đặt khoá chỉ đọc lại những gì bên ghi đã che.
  - Ngoài-7: Chỗ thôi so đầu nhánh khi PR đã gộp của hàng đặt khoá chưa có ca thử nào giữ.
  - Ngoài-8: Hai ca cố ý làm hỏng chỉ ghim «bài đỏ», không có đối chứng nên chưa chứng đỏ đúng vì chỗ cấy.
  - Ngoài-9: Bài kiểm khai làn chỉ xem có chữ khai làn, nên lệnh khai làn mặc định sang làn khác vẫn qua.
