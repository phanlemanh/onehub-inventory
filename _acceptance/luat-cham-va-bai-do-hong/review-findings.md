## Trong hợp đồng

- **Một ca phá của E7 (`khong-noi-bo-phep`) vẫn đỏ khi phép kiểm hỏng, vì bản sửa dc2dbba2 kéo đỉnh khoảng commit sang HEAD** — `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs:550` · medium · AC: AC-7
  Đổi ở dc2dbba2: trong pha(), mỗi bản chép giờ ghi `dinh <commit phá>` vào khoang.txt. Commit phá nằm trên HEAD của nhánh, không nằm trên d282eadc, tức đỉnh mà khong-noi.diff đã commit dùng để vẽ. Sau d282eadc, nhánh đã gộp main (56485aab) và kéo vào tests/them-can-tren-luoi.test.ts, tests/db/them-can-tren-luoi.db.test.ts, tests/e2e-db/them-can-tren-luoi.spec.ts... (khoảng 3.500 dòng dưới tests/). Đã kiểm: `git diff --stat 9b3ee2a9 d282eadc -- tests` không có tệp them-can nào, còn `git diff 9b3ee2a9 HEAD -- tests` có sáu tệp. Vì vậy, trong mọi bản chép chạy `--khong-noi`, khongNoi() (dòng 263-278) dựng diff trên goc..commit-phá. Diff này luôn khác khong-noi.diff đã commit, nên luôn in «DO khong-noi: khong-noi.diff lệch khoảng commit», bản phá làm gì cũng thế. Thông điệp ghim của ca `khong-noi-bo-phep` chỉ là tiền tố «DO khong-noi:», nên ca này vẫn đạt khi phần dò «bỏ phép <id>» (dòng 243) bị hỏng hay bị bỏ. Chiều đỏ của E7 thành rỗng, đúng kiểu ca phá không đi cùng đường với lỗi thật mà luật 0056 / G-2811-127 cấm. Ca `khong-noi-lech-hai-lan` cũng đỏ vì độ trôi này chứ không vì dòng nó cố ý thêm. Ca `khong-noi-hai-dong` ghim thông điệp riêng nên không bị. Hướng sửa: các ca --khong-noi chép từ đúng đỉnh đã ghim (banChep(dinh)), hoặc ghim thông điệp riêng của từng lỗi («bỏ phép»), hoặc vẽ lại diff trong bản chép trước khi phá.
- **E9 (--tu-kiem-neo) is red at HEAD: the copy moves the tip to HEAD, which now contains the main merge** — `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs:310` · high · AC: AC-9
  tuKiemNeo() takes `tip = rev-parse HEAD` and writes `dinh <HEAD>` into the copy's khoang.txt. It does not keep the committed tip (d282eadc). Since f780c94c, khoang.txt names d282eadc as the tip. Merge 56485aab then pulled origin/main into the branch after that tip. So E7 in the copy now reads goc..HEAD, and that range includes main's changes: the signed record them-can (so-do-vong.json) and about 3.5k lines in tests/. I ran it on HEAD 4f0588f8. `node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --tu-kiem-neo` prints «DO tu-kiem-neo: E7 đỏ trên bản chép sau đỉnh: DO khong-noi: them-can thiếu dòng sổ» and exits 1. E7 on the real range (`--khong-noi --khoang`, 9b3ee2a9..d282eadc) is green, so the bug is in E9: it no longer measures the committed range. The copy should start from the committed `dinh`, or keep it, instead of HEAD.
- **Two --pha breaks for E7 are red even without their break, so the self-test proves nothing** — `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs:559` · medium · AC: AC-7
  dc2dbba2 sets each break copy's tip to the break commit. The copy is cut from HEAD, so the range goc..break also includes merge 56485aab with main's changes. I checked an unbroken copy of HEAD with dinh set to HEAD, and E7 already prints «DO khong-noi: them-can thiếu dòng sổ» and «DO khong-noi: khong-noi.diff lệch khoảng commit». So two cases match their expected message for a reason other than their break. `khong-noi-bo-phep` (line 544) expects only the prefix «DO khong-noi:». `khong-noi-lech-hai-lan` (line 550) expects «khong-noi.diff lệch khoảng commit». Both turn green in the self-test (ok …) even if the E7 check they guard stops working. The break copy should start from the committed `dinh`, not HEAD, so the range holds only the break.
- **Hình dạng 4 (âm tính một mình, không đối chứng dương): bản phá khong-noi-lech-hai-lan vẫn đỏ đúng thông điệp ghim khi bỏ dòng cấy** — `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs:550` · medium · AC: AC-9
  Từ dc2dbba2 (dòng 556-563), mỗi bản phá đổi đỉnh trong khoang.txt thành commit phá, nằm trên HEAD hiện tại. Khoảng của bản chép vì thế là goc..(HEAD+phá), chứ không còn là goc..d282eadc mà khong-noi.diff đã commit dùng. Từ d282eadc đến HEAD, lần gộp main 56485aab đã đổi tests/** (them-can-tren-luoi*.test.ts, tests/db/them-can-*.db.test.ts, tests/e2e-db/them-can-tren-luoi*.ts, tests/vai-man-nut-sinh.test.ts) và đổi them-can/decisions.jsonl. them-can đã ký ở goc nên được tính vào hs, thêm hai dòng sổ mà không dòng nào là fix của SLUG. Vì vậy khongNoi() ở dòng 263-276 dựng một diff khác tệp đã commit và in «DO khong-noi: khong-noi.diff lệch khoảng commit» kể cả khi tệp không có dòng «+ a line the range does not have» nào được cấy. Đã soát lại: goc..HEAD có 51 khối đổi ở tests/, và hs có thêm them-can. Phép thử chỉ xét r.code===1 và r.out.includes(ghim), không có bản chép cùng cách ghim đỉnh nhưng không cấy gì để chứng minh E7 xanh. Kết quả là ca này đỏ vì khoảng trôi chứ không vì dòng đã cấy, và không tách được hai nguyên nhân.
- **Hình dạng 4 (không ghim thông điệp): khong-noi-bo-phep chỉ ghim «DO khong-noi:», trong khi lỗi lệch diff luôn đỏ kèm** — `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs:544` · medium · AC: AC-7
  Bản phá xoá một phép khỏi evals.yaml của hồ sơ đã ký (kyRoi). evals.yaml lại nằm trong vùng của khong-noi.diff (vung, dòng 257). Vì đỉnh nay ghim vào chính commit phá (dòng 556-563), diff của khoảng chắc chắn khác tệp đã commit, nên «DO khong-noi: khong-noi.diff lệch khoảng commit» luôn đỏ kèm. Thêm nữa, them-can thiếu dòng sổ do lần gộp main. Thông điệp ghim chỉ là tiền tố chung «DO khong-noi:», nên mấy dòng đỏ kèm ấy đã đủ làm ca đạt. Thông điệp evals.yaml E7 hứa cho chiều này là «DO khong-noi: <hồ sơ> bỏ phép <E>» thì không được kiểm. Nếu nhánh phát hiện phép bị bỏ ở dòng 244 hỏng, ca vẫn báo «ok». Các ca cùng loạt như khong-noi-hai-dong («có 2 dòng sổ mới») đều ghim thông điệp riêng.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 4 (âm tính một mình): nửa luật L4 của pha-plan-mang-env kiểm tệp do chính phép đo vừa che, không thể đỏ**
  Người dùng thấy gì: Một nửa phép đo chống lộ giá trị thật của máy ra đĩa không thể báo đỏ. Nếu có đường ghi khác làm lộ giá trị, bài đo này sẽ không phát hiện.
  Căn cứ: Không ảnh hưởng người dùng cuối hay dữ liệu, chỉ làm một lớp phòng thủ của bài đo yếu đi; nửa còn lại của phép đo vẫn chạy và sửa sau không tốn kém.
  file: `_acceptance/dat-khoa-cau-hoi-hien/rang/kiem.mjs`
  severity: low
  Đề xuất: known-limits

- **Change to AGENTS.md (high tier) is bundled with low-tier test and acceptance work in one PR (r1)**
  Người dùng thấy gì: Một dòng đổi luật của kho nằm lẫn trong một bản đổi rất lớn, nên chủ kho khó soi riêng dòng ấy và các sửa nhỏ phải chờ ông duyệt.
  Căn cứ: Không làm mất hay lộ dữ liệu, chỉ làm việc duyệt chậm và khó soi hơn, và chủ kho đã biết PR này do ông tự gộp.
  file: `AGENTS.md`
  severity: medium
  Đề xuất: known-limits

- **L4 self-test break still writes real machine environment values to disk (r1 · tệp đã đổi)**
  Người dùng thấy gì: Khi phép tự kiểm chạy, tên người dùng và thư mục nhà của máy chấm bị ghi tạm ra một tệp rồi xoá ngay sau đó.
  Căn cứ: Chỉ là thông tin máy cục bộ, không phải khoá bí mật, tệp bị xoá ngay và không ra khỏi máy nên hậu quả nhẹ.
  file: `_acceptance/dat-khoa-cau-hoi-hien/rang/kiem.mjs`
  severity: low
  Đề xuất: known-limits

- **Bản phá L4 vẫn ghi biến môi trường thật của máy chấm (PATH, HOME, USER, TMPDIR, SHELL, LOGNAME) ra tệp kế hoạch trên đĩa (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phép tự kiểm làm tên người dùng, thư mục nhà và đường dẫn của máy chấm lọt ra một tệp tạm trên máy, trái với luật chấm mới của kho.
  Căn cứ: Dữ liệu chỉ nằm tạm trên máy của người chấm rồi bị xoá, không ai khác thấy được, nên rủi ro thấp dù trái luật.
  file: `_acceptance/dat-khoa-cau-hoi-hien/rang/kiem.mjs`
  severity: high
  Đề xuất: known-limits

- **Bài canh executor trong config.yaml không có tác dụng: `DB_LANE=${DB_LANE:-n}` vẫn qua (r1)**
  Người dùng thấy gì: Một số lệnh chạy bài kiểm cơ sở dữ liệu vẫn tự rơi sang cơ sở dữ liệu của làn khác khi người chạy quên đặt biến, và bài canh không báo.
  Căn cứ: Có thể chạy nhầm vào dữ liệu của làn khác trên máy dev, nhưng đó là dữ liệu thử dùng lại được và lỗi hiện ra khi chạy.
  file: `tests/db-helpers-lane.test.ts`
  severity: medium
  Đề xuất: known-limits

- **E7 ghi đè khong-noi.diff trước khi so, nên lượt đỏ tự lành ở lần chạy sau (r1 · tệp đã đổi)**
  Người dùng thấy gì: Nếu bản ghi các chỗ đã đổi bị lệch, lần chạy đầu báo đỏ nhưng lần chạy lại sẽ xanh mà không ai sửa gì.
  Căn cứ: Chỉ làm một cảnh báo biến mất sau khi chạy lại, không ảnh hưởng người dùng sản phẩm, và dễ phát hiện khi soi nhật ký chạy.
  file: `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs`
  severity: medium
  Đề xuất: known-limits

- **change-list và tep-nhanh ghim khoảng commit nhưng kiểm trang máy vẽ trên cây đang sống (r1)**
  Người dùng thấy gì: Phép đo của vài hồ sơ cũ có thể đổi kết quả khi bản đồ sản phẩm trên nhánh chính thay đổi, dù phần đã gộp không đổi.
  Căn cứ: Chỉ có thể làm một phép đo cũ báo đỏ sai, người chấm chạy lại và đọc ra được, không ảnh hưởng người dùng.
  file: `_acceptance/bring-out-claude-design/rang/change-list.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (đo «chuỗi có mặt» trong khi lời hứa là quan hệ): bài «mọi lệnh CSDL đặt dãy của chính nó» xanh ngay trên chính dạng lỗi C5 (r1)**
  Người dùng thấy gì: Bài canh nói mọi lệnh cơ sở dữ liệu tự đặt làn của mình, nhưng vẫn cho qua các lệnh mặc định sang làn khác, nên lời hứa rộng hơn điều nó kiểm.
  Căn cứ: Rủi ro chỉ là chạy nhầm sang dữ liệu thử của làn khác và gây hiểu lầm về độ phủ, người chạy tự thấy và chạy lại được.
  file: `tests/db-helpers-lane.test.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 4 (khẳng định âm tính một mình, không có đối chứng dương): ca (v) của E5 tìm biến mồi trong tệp mà ca phá đã xoá trước khi tìm (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm xác nhận không có giá trị thật nào lọt ra đĩa nhưng có thể luôn báo xanh vì tệp cần soi đã bị xoá trước.
  Căn cứ: Chỉ làm một phép đo kém nhạy, không ảnh hưởng người dùng, và sửa sau không đắt.
  file: `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (khẳng định âm tính một mình): E3 coi một chỗ C5 «hỏng» là đã neo chỉ vì khoá tệp:dòng không còn, nên dòng bị dời là đủ để qua (r1 · tệp đã đổi)**
  Người dùng thấy gì: Một chỗ lỗi cũ chỉ bị dời xuống vài dòng có thể bị coi là đã sửa dù nội dung còn nguyên.
  Căn cứ: Chỉ làm phép đo bỏ sót một lỗi vẫn còn ở bài kiểm, không chạm dữ liệu người dùng, và người chấm đọc lại bảng là thấy.
  file: `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
