# Quét hình lỗi «khẳng định âm không có đối chứng dương» (luật 56, S4 vòng 3, t5)

Phát hiện gốc (t5, AC-1, cao): `tests/nhap-tep-tach-o-du-lieu-nguoi.test.ts` dựng lớp công ty không có trường ghi chú,
nên mọi ô có phần ghi chú bị giữ nguyên ô vì thiếu chỗ cho ghi chú (`note-no-field`). Vì vậy hai trong ba ô sinh đôi
«không tín hiệu, không ghi chú» đúng dù luật ô sinh đôi có chạy hay không. Đối chứng dương cũ («Sổ hồng, đã bán») lại không
có phần ghi chú.

Phạm vi quét: mọi tệp kiểm của NT-C3, gồm `tests/nhap-tep-tach-o*.test.ts`, `tests/nhap-tep-tach-o*.test.tsx`,
`tests/db/nhap-tep-tach-o.db.test.ts`, `tests/e2e-db/nhap-tep-tach-o.spec.ts` và `tests/chep-cho-khach-luat-an.test.ts`.
Các khẳng định được tính là âm khi dùng `toBeUndefined`, `toBe(false)`, `toBeNull`, `not.toContain`, `not.toMatch`,
`not.toBe`, `not.toHaveProperty`, `toEqual([])`, `toEqual({})`, `toHaveLength(0)`, `toHaveCount(0)` hoặc `toBe(0)` trên
một số đếm. Số dòng lấy ở cây làm việc ngày 21/12 trên gốc `4267d09aa`; riêng `nhap-tep-tach-o.test.ts` được đọc lại sau lần sửa của phiên kia. Ba tệp `nhap-tep-tach-o.test.ts`,
`nhap-tep-tach-o-ghi.test.ts` và `db/nhap-tep-tach-o.db.test.ts` đang được một phiên khác sửa, nên số dòng ở ba tệp này có
thể xê dịch. Khi đó, tìm lời khẳng định theo câu thông báo của nó.

Cột «Đối chứng dương» trả lời một câu hỏi: trong cùng cách dựng (cùng lớp, cùng cột, cùng thước đo), có ca nào cho thấy
điều bị khẳng định vắng mặt thật sự xuất hiện được không. Ghi «thiếu» khi không có ca nào như vậy.

## Bảng quét

| file:line | Lời khẳng định âm | Đối chứng dương ở đâu (file:line) hay «thiếu» | Đã sửa / chỉ liệt kê |
|---|---|---|---|
| du-lieu-nguoi:75 | ô sinh đôi không có `proposal` (cả 3 ô sinh đôi) | du-lieu-nguoi:79 (cùng ô, thay tên bằng «chủ», cho `sold`), du-lieu-nguoi:90 | đã sửa: lớp có trường ghi chú, thêm đối chứng theo cặp từng ô |
| du-lieu-nguoi:76 | ghi chú không chứa tên bị che | du-lieu-nguoi:79: ô 1 cho «chủ đi vắng», ô 2 cho «chủ gọi lại». Ô 3 («nguyễn văn mẫu, đã bán») không có phần ghi chú: phần còn lại là giá trị của cột, nên kiểm ghi chú ở ô này không thể đỏ. Điều này đã ghi trong mã | đã sửa |
| du-lieu-nguoi:103 | câu đề xuất không mang tên | câu đề xuất chỉ chứa số dòng, nên không có ca nào trong đó mang chữ được. Đối chứng thước đo ở du-lieu-nguoi:126 (cột tập đóng hỏi ô bị che bằng chữ của ô, `holdsName` bắt được) | đã sửa: thêm đối chứng thước đo |
| du-lieu-nguoi:104-106 | dòng của ô sinh đôi không nằm trong câu đề xuất | du-lieu-nguoi:119 (cùng ô thay «chủ» thì có dòng 1), du-lieu-nguoi:132 | đã sửa |
| du-lieu-nguoi:113-115 | cột chữ tự do không hỏi gì mang tên | một phần: thước đo có đối chứng (du-lieu-nguoi:126). Trong lớp này, cột chữ tự do không đặt câu hỏi giá trị nào, nên không dựng được ca mà câu hỏi của nó mang chữ ô. Khi tắt luật ô sinh đôi, ca này vẫn xanh | đã sửa một phần, phần còn lại không dựng được |
| du-lieu-nguoi:153 | câu hỏi của tệp mẫu không mang tên | một phần: như dòng trên. Ô sinh đôi của tệp mẫu đều nằm ở cột «Pháp lý», nên câu hỏi chỉ là câu đề xuất mang số dòng. Thước đo có đối chứng ở du-lieu-nguoi:126 | chỉ ghi chú, không có ca dựng được |
| du-lieu-nguoi:159 | không dòng nhật ký nào mang tên | du-lieu-nguoi:162 (bộ theo dõi thấy một dòng mang tên) | có sẵn |
| de-xuat:79 | không có chữ bán thì không có câu hỏi | de-xuat:65 (cùng `ROWS` thì có một câu hỏi) | có sẵn |
| de-xuat:119 | dòng bị phản đối không nhận đề xuất | de-xuat:105 (dòng 0 và 3 nhận `SOLD`) | có sẵn |
| de-xuat:136 | không ô nào thành `chosen` | trước đây thiếu. Nay có de-xuat:139 (câu trả lời riêng cho một ô thì thành `chosen`) | đã sửa |
| de-xuat:148 (cột note của dòng `listed`/`blocked`) | dòng đã đăng và dòng lặp mã không mang ghi chú | trước đây thiếu, vì lớp không có trường ghi chú và ô «Sổ đỏ, …» không có phần nào đọc ra, nên không dòng nào mang ghi chú được. Nay de-xuat:148 chạy với lớp có trường ghi chú, thêm de-xuat:166 (ô có phần ghi chú trên dòng `blocked` và `listed`) cùng đối chứng de-xuat:178 (cùng ô trên dòng tạo mới cho «chủ đi vắng» và `sold`) | đã sửa |
| de-xuat:148 (cột proposal) | dòng đã đăng hoặc lặp mã không có đề xuất | de-xuat:148 (dòng 0 và 3 có `sold`) | có sẵn |
| de-xuat:190 (`more` = `[]`) | chỉ có một câu đề xuất | cùng lời khẳng định (`q.rows` khác rỗng) | có sẵn |
| man:216 | chỉ có chữ cọc thì không có hộp đề xuất | man:243 (FILE có hộp đề xuất), man:457 | có sẵn |
| man:232 | ô không tách thì không có nhóm tách | man:179 (FILE có nhóm) | có sẵn |
| man:233 | không có tiêu đề nhóm tách | trước đây thiếu, vì không ca nào cho thấy tiêu đề hiện ra. Nay có man:236 | đã sửa |
| man:341 | ô trạng thái bị phản đối không có ô gõ | man:380 (câu hỏi theo dòng của cột «Trạng thái» có ô gõ) | có sẵn |
| man:342 | ô trạng thái bị phản đối không có nút trả lời | trước đây thiếu. Nay có man:346 (ô trạng thái hỏi theo cách viết thì có nút) | đã sửa |
| man:292, man:307, man:394 | câu trả lời đề xuất hoặc câu trả lời theo dòng không vào `choices.values` | trước đây thiếu, vì không ca nào cho thấy câu trả lời giá trị đi vào `values`. Nay có đối chứng «an answer to a spelling's own question does reach the dictionary's answers» (man:400) | đã sửa |
| man:483 | từ không phải chữ bán thì không đề xuất | man:457 (mọi chữ bán đều đề xuất) | có sẵn |
| cua:42 | không có đề xuất thì không gửi `proposals` | cua:28 | có sẵn |
| cua:73 | không có câu trả lời theo dòng thì không gửi `cells` | cua:60 | có sẵn |
| tin-hieu:112 | cột không tách (Toà) không đếm cọc | tin-hieu:95 (cùng bảng: cột «Loại căn» đếm 4, ô Toà là `false`), tin-hieu:103 | có sẵn |
| toc-do:180 | độ dốc lần gọi redact bằng 0 | một phần: toc-do:168 cho thấy bộ đếm đếm được (> 0). Thiếu ca có độ dốc > 0 để chứng tỏ phép tính độ dốc bắt được tăng theo dòng | chỉ liệt kê, **thiếu** |
| ghi:102 | không có phần nào thì không có ghi chú | ghi:103 | có sẵn |
| ghi:141 | ô thiếu chỗ cho ghi chú không mang `split` | ghi:304 (có cột ghi chú thì cùng ô tách), ghi:189 | có sẵn |
| ghi:152 | `not.toBe("ask")` | chính nó là đối chứng | không áp dụng |
| ghi:201 | ô «Sổ hồng, đã cọc» khi thiếu chỗ ghi chú thì đọc nguyên ô | chỉ có ở tệp khác: man:196 (lớp có trường ghi chú thì «HĐMB, đã cọc» tách). Trong tệp này không có cặp | chỉ liệt kê, **thiếu** cặp trong tệp |
| ghi:221 | đề xuất không ghi đè câu trả lời của dòng | ghi:225 (dòng không có trạng thái thì nhận) | có sẵn |
| ghi:338 | không tạo trường ghi chú thứ hai | ghi:301 (có cột ghi chú thì tạo trường mới) | có sẵn |
| ghi:414 | mọi ô có phần ghi chú, khi bỏ cột ghi chú, đều đọc nguyên ô | ghi:410 (khi có cột thì hơn 5 ô có phần ghi chú) | có sẵn |
| tach-o:161 | chỉ có dấu phân cách thì không có phần nào | tach-o:143 (MATRIX) | có sẵn |
| tach-o:175 | `badPlaces` = `[]` | **thiếu**: `badPlaces` không có ca đỏ của riêng nó, trong khi `misplaced` có ở tach-o:285 | chỉ liệt kê |
| tach-o:238 | `saleSignalOf` là `null` với NOT_SOLD | tach-o:234 | có sẵn |
| tach-o:276 | `depositOf` là `false` với NOT_DEPOSIT | tach-o:240 | có sẵn |
| tach-o:282, 288, 342, 353 | `misplaced` = `[]` | tach-o:285-291 (bộ đếm thấy ký tự mất, ký tự đôi, dấu phân cách) | có sẵn |
| tach-o:364 | `off` = `[]` (đáp án tay tự khớp) | **thiếu**: không ca nào cho thấy phép so này bắt được một đáp án lệch | chỉ liệt kê |
| tach-o:869-870 | ô có số điện thoại hoặc tên không tách, không có ghi chú | một phần: TABLE_MATRIX (tach-o:808) cho thấy phần ghi chú đi vào ghi chú với cùng lớp. Không có cặp «cùng ô, bỏ số điện thoại hoặc tên» | chỉ liệt kê, **thiếu** cặp |
| tach-o:886 | ô còn nghi ngờ không tách | tach-o:897 | có sẵn |
| tach-o:950 | ghi chú quá dài thì không có ghi chú | một phần: TABLE_MATRIX. Không có cặp «cùng ô, ghi chú ngắn» | chỉ liệt kê, **thiếu** cặp |
| tach-o:994 | ô sinh đôi ở cột chữ tự do không tách | tach-o:1020, tach-o:1044 (cùng hàm `free`) | có sẵn |
| tach-o:999 | ô bị che nằm trên dòng bị loại: ô sinh đôi không tách | **thiếu**: không có đối chứng với `left = true` | chỉ liệt kê |
| tach-o:1008 | ô sinh đôi ở cột tập đóng («Căn hộ, nguyễn văn mẫu») không tách | **thiếu** trong tệp, không có cặp «Căn hộ, chủ» | chỉ liệt kê |
| tach-o:1017 | ô sinh đôi nằm trong phần dài hơn ở cột tập đóng | chỉ có ở tệp khác: du-lieu-nguoi:79 («Căn hộ, chủ đi vắng, đã bán» tách) | chỉ liệt kê |
| tach-o:1041 | ô sinh đôi ở trường riêng không tách | **thiếu**: không có cặp «chủ, đã bán» ở trường riêng | chỉ liệt kê |
| tach-o:1074 («masked twin split: in batch 3») | ô sinh đôi ở lô 3 không tách | tach-o:1073 (các ô khác của cùng lô tách, giống bản xem trước) | có sẵn |
| tach-o:1118 | không ghi chú nào mang số điện thoại hoặc tên bị che | **thiếu**: bộ lọc `leaks` chưa có ca nào cho thấy nó bắt được | chỉ liệt kê |
| db:294 | ô thiếu chỗ cho ghi chú được đọc nguyên ô | db:262-278 (cùng ô, có cột ghi chú, thì tách và ghi được ghi chú) | có sẵn |
| db:665 | tệp cũ không có ô nhiều nghĩa nào bị đọc khác đi | các ca E1 của tệp mẫu o-nhieu-nghia trong cùng tệp (có ô tách) | có sẵn |
| db:913 | `noteLost` là `null` | db:915 | có sẵn |
| db:1091 | trang khách không mang SEED | db:1087 (SEED nằm trong trường ghi chú nội bộ), db:1092 (giá công khai tới được) | có sẵn |
| db:1099 | công ty B không đọc được ghi chú của A | db:1098 | có sẵn |
| db:1170-1171 | không đầu ra nào cho khách mang SEED hoặc OWN | db:1163 (giá công khai tới được), db:1087 | có sẵn |
| e2e:129 | axe không có lỗi nghiêm trọng | **thiếu**: không ca nào cho thấy `seriousAxe` bắt được lỗi | chỉ liệt kê |
| e2e:130 | không chữ nào tràn khung | **thiếu**: không ca nào cho thấy `overflowing` bắt được | chỉ liệt kê |
| e2e:202 | ô bị phản đối không có ô gõ | chỉ có ở tệp khác: man:380 (câu hỏi theo dòng có ô gõ) | chỉ liệt kê |
| luat-an:135, 172, 175 | không giá trị canh gác nào tới chữ chép | luat-an:178, luat-an:242-246 | có sẵn |
| luat-an:215, 247 | `leak` là `null` | luat-an:246 | có sẵn |
| luat-an:317 | `noteOnPage` là `null` | luat-an:322-327, luat-an:318-319 | có sẵn |
| luat-an:355 | số tầng chính xác không hiện thành chữ | **thiếu**: biểu thức `word` chưa có ca nào cho thấy nó bắt được số tầng | chỉ liệt kê |
| luat-an:363 | ô không có số thì không có «Tầng» | luat-an:178 («Tầng trung» hiện ra) | có sẵn |

## Phép thử làm gãy

Mục đích: chứng tỏ các kiểm ô sinh đôi của `tests/nhap-tep-tach-o-du-lieu-nguoi.test.ts` đỏ khi luật ô sinh đôi không chạy.

- Phần tắt: trong `src/modules/imports/split-cell.ts`, hàm `twinsOf` được sửa tạm để trả về `() => false`. Như vậy không ô
  nào được coi là sinh đôi, và dòng `wholeRows` của `column-facts.ts` luôn rỗng.
- Cách chạy: `NO_COLOR=1 npx vitest run tests/nhap-tep-tach-o-du-lieu-nguoi.test.ts --coverage.enabled=false`.
- Kết quả: **6 ca đỏ, 12 ca xanh** trên 18 ca. Ca thứ 19 (đối chứng thước đo) được thêm sau phép thử. Có 8 lời khẳng định
  đỏ, đọc từ bộ báo JSON:
  - «no signal and no note», cả 3 ô: `proposal` là `sold` (3 lời khẳng định). Kiểm tên trong ghi chú đỏ ở ô 1 và ô 2
    (2 lời khẳng định), xanh ở ô 3 vì ô này không có phần ghi chú.
  - «the twin is in no proposal question», cả 3 ô: dòng 1 nằm trong câu đề xuất (3 lời khẳng định). Kiểm
    `holdsName(JSON)` của câu đề xuất vẫn xanh, vì câu đề xuất chỉ mang số dòng.
  - Vẫn xanh: mọi đối chứng dương, «a free column asks nothing that carries the name» (2 ca), ca nhật ký và tệp mẫu.
- So với bản trước: lớp cũ không có trường ghi chú. Phát hiện t5 và `tests/nhap-tep-tach-o-ghi.test.ts:121` cho thấy hai ô
  có phần ghi chú khi đó bị giữ nguyên ô vì `note-no-field`, nên kiểm tín hiệu và kiểm ghi chú của chúng không phụ thuộc
  luật ô sinh đôi.
- Khôi phục: chép lại bản `split-cell.ts` đã lưu trước khi tắt. `shasum` của mọi tệp `src/modules/imports/*.ts` trùng với
  lúc trước phép thử. `git diff src/` trùng hệt bản lưu trước phép thử: chỉ còn thay đổi sẵn có của `table.ts`, do phiên
  khác làm, không phải phép thử này.
- Sau khi khôi phục: ba tệp `du-lieu-nguoi`, `de-xuat` và `man` có 53/53 ca xanh. `eslint`, `prettier --check` và
  `node tools/typecheck_own.mjs` đều sạch.

## Vòng 4 — đóng khe

Đóng mọi dòng **thiếu** của bảng trên. Số dòng đọc ngày 21/12 trên cây làm việc, sau khi sửa. Mỗi phép thử làm gãy
sửa tạm `src/`, chạy đúng tệp kiểm (`NO_COLOR=1 npx vitest run <tệp> --coverage.enabled=false`), rồi chép lại bản đã
lưu. Sau mọi lần thử, `shasum -c` của `src/modules/imports/*.ts` và `src/modules/sharing/public-unit.ts` khớp bản trước
khi thử, và `git diff src/` trùng hệt bản trước: chỉ còn `table.ts`, thay đổi có từ trước của phiên khác.

| Khe (dòng cũ) | Sửa (file:line) | Phép thử làm gãy và kết quả |
|---|---|---|
| tach-o:175, `badPlaces` không có ca đỏ | tach-o:180: phần lệch chỗ, phần chưa cắt khoảng trắng, phần rỗng, hai phần chồng nhau. Mỗi lỗi là một lời khẳng định, cạnh đối chứng là phần thật của ô | (E) `partOf` trong `split-cell.ts` lùi `start` một ký tự: **74 đỏ** = 73 ca «every part sits at its place» (55 ô MATRIX và 18 ô NO_SPLIT), cộng ca mới |
| tach-o:364, `off` không có ca đỏ | Phép so được tách thành `handOff` (tach-o:353), dùng ở tach-o:394. Ca đỏ ở tach-o:403: thêm một ghi chú, bỏ tín hiệu, cho một giá trị ở ô hai phần đọc ra (dòng 51). Cả ba đều bị bắt; bản gốc cả ba vẫn xanh | Không có luật trong `src/`: đây là phép tự kiểm của đáp án tay. Ca đỏ dựng ngay trong tệp kiểm bằng bản sao đã sửa |
| tach-o:869-870, ô có số điện thoại hoặc tên chưa có cặp | Bảng `PERSONAL`: mỗi ô có một `pair` (cùng ô, phần số hoặc tên viết thành ghi chú thường). Ca cặp ở tach-o:951. Thêm ô thứ năm «Sổ hồng, Nguyễn Văn Mẫu, đã bán», với tên nằm ở phần ghi chú: ô «Nguyễn Văn Mẫu, đã bán» không có phần ghi chú, nên kiểm ghi chú ở ô đó không thể đỏ | (A) `holdsPersonalData` luôn trả `false`: **73 đỏ**. Gồm cả 5 ô «stays whole» (tach-o:943), 44 ô ma trận có số điện thoại, 12 ca ô sinh đôi, ca lô 3, 9 ô của tệp mẫu, ca ghi chú theo dòng và «no note holds a phone». Cả 5 ca cặp vẫn xanh |
| tach-o:950, ghi chú quá dài chưa có cặp | tach-o:1040: cùng dòng, ghi chú ngắn. Cả hai ô tách, dòng có ghi chú «view …, view …» | (C) `noteRule` bỏ giới hạn độ dài (`> Infinity`): ca tach-o:1024 đỏ, ca cặp xanh. Ở `ghi`, 2 ca độ dài cũng đỏ |
| tach-o:999, ô sinh đôi trên dòng bị loại chưa có đối chứng | tach-o:1103: cùng `free(…, true)`. Ô không mang tên che thì tách ở đúng chỗ `cells[2]` | (B) `twinsOf` trả `() => false`: ca tach-o:1098 đỏ, ca cặp xanh |
| tach-o:1008 và 1017, cột tập đóng chưa có cặp «Căn hộ, chủ» | Hàm chung `closedTwin`. Ca cặp tach-o:1137: «Căn hộ, chủ» và «Căn hộ, chủ đi vắng» cho Condominium và một ghi chú | (B): tach-o:1120 và ca «inside a longer part» đỏ, 2 ca cặp xanh |
| tach-o:1041, trường riêng chưa có cặp | Hàm chung `ownTwin`. Ca cặp tach-o:1176: «chủ, đã bán» cho giá trị «chủ» và `sold` | (B): tach-o:1169 đỏ, ca cặp xanh. Tổng (B): **21 đỏ** (8 biến thể, dòng bị loại, 2 tập đóng, trường riêng, lô 3, 6 ô tệp mẫu, ghi chú theo dòng, `leaks`); mọi ca cặp xanh |
| tach-o:1118, bộ lọc `leaks` chưa bắt được gì | Tách thành `leaksOf` (tach-o:1252). Ca đỏ tach-o:1262: bộ lọc bắt số điện thoại, «[Tên]», tên che có dấu và không dấu, và để qua «chủ đi vắng» và «view sông». Ca gốc thêm đối chứng: tệp mẫu có hơn 5 ghi chú | (A) và (B): «no note holds a phone or a masked name» đỏ ở cả hai lần |
| ghi:201, «Sổ hồng, đã cọc» khi thiếu chỗ ghi chú chưa có cặp trong tệp | ghi:232: cùng tệp, công ty có trường ghi chú. Ô tách thành «Sổ hồng» cộng ghi chú «đã cọc», và cọc được đếm đúng 1 lần | (D) `noteRule` không giữ nguyên ô khi không có chỗ: ca ghi:221 đỏ (cùng 5 ca thiếu chỗ khác), ca cặp xanh |
| toc-do:180, độ dốc bằng 0 chưa có ca > 0 | `rowsOf`, `callsOf` và `perRow` nhận `distinct`. Ca đỏ toc-do:191: khi mỗi dòng có chữ riêng (`Infinity`), độ dốc `redact` lớn hơn 1 | (F) `oncePerText` bỏ bộ nhớ: toc-do:181 đỏ (`expected 19.33 to be +0`), cùng ca «once per distinct text». Ca đỏ mới vẫn xanh, như phải thế |
| luat-an:355, biểu thức số tầng chưa bắt được gì | `floorWord` và `floorText` dùng chung. Ca đỏ luat-an:366: cùng chữ chép, khi có thêm «Tầng 15A» hoặc «(tầng 15A).», bị bắt ở đủ 11 tầng có số | (J) `publicUnit` ghép số tầng vào tên toà: **11/11** ca «never appears as a word» đỏ, cùng 2 ca hình chữ chép |

Kết quả cuối, mỗi tệp chạy riêng: `nhap-tep-tach-o` 1805/1805, `ghi` 34/34, `toc-do` 4/4, `chep-cho-khach-luat-an` 45/45.
`eslint`, `prettier --check` và `node tools/typecheck_own.mjs` đều sạch.

Còn chỉ liệt kê, ngoài phạm vi của lượt này vì tệp do phiên khác giữ: `e2e:129` (`seriousAxe`), `e2e:130`
(`overflowing`), `e2e:202`.
