# Thiết kế: vệ sinh bài đo và luật chấm (ve-sinh-bai-do-va-luat-cham)

Ngày 29/11/2026 · dãy H của đợt `nen` · hàng phát sinh từ gói đề xuất sửa 28/11, chủ kho «Duyệt gói» (LUAT G-2811-109) ·
hạng T2. PR chạm `AGENTS.md` (mức high của `governance/autonomy.yaml`) nên chủ kho gộp, máy không tự gộp.

Lời duyệt gói KHÔNG thay Cổng Phạm vi: các chữ ký cụ thể (đổi phép đã ký, luật vào kho) nằm ở thẻ này.

> Số đo trên main d14549be (29/11 09:23, sau hàng 11, #134 và VP11), bằng hàm của kit 3.1.1 trên bản chép tạm ngoài cây.
> Lúc làm, các lệnh của hồ sơ tính lại trên main khi ấy; số có thể đổi nếu main đi tiếp.

## Vấn đề

Hàng 11 (Nhập Excel) tốn 33 giờ 20 phút, và phần lớn số giờ thừa không do mã mà do bài đo và luật chấm (gói 28/11, ba trang
đo của phiên ĐO). Ba loại giá:

1. **Luật chấm chỉ nằm trong luật đợt.** Thiếu tiêu chí so giá trị cho hàng «xem trước rồi ghi» làm hàng 11 thừa 6 vòng
   (~3 giờ). Một lỗi mất dữ liệu nêu ở vòng 1 bị mang qua 9 vòng. Một dáng lỗi chỉ được quét cả lớp sau lần thứ năm (~3 giờ).
   Ba luật này đã có hiệu lực trong đợt, nhưng chưa vào kho, nên phiên ngoài đợt và đợt sau không thấy.
2. **Làn ghim chạy lại phép nặng không liên quan.** Trong làn 106 phút của #130, ba phép chiếm 48,1 phút:
   - `khung-luoi-va-ngan-chi-tiet` E15: 17,7 phút, cả bộ trình duyệt có CSDL;
   - `bo-kiem-chung-khi-dang-nhap` E14: 17,6 phút, cùng bộ ấy;
   - `bo-kiem-chung-khi-dang-nhap` E9: 12,8 phút, lặp 20 lần với CPU hãm.

   Kit ghim theo cả hồ sơ: hồ sơ cũ thì mọi phép của nó chạy lại. Sáng 29/11, #134 chỉ đổi hai tệp công cụ mà làm 8 hồ sơ
   của VP11 cũ: hai làn liền sau chữ ký, 32,7 và 37,6 phút máy (G-2911-2).
3. **Bài đo hỏng âm thầm.** Bài vẫn xanh trên nhánh nó được viết, rồi đỏ, hay xanh mà không đo gì, khi kho đổi. Lỗi chỉ lộ
   khi một làn ghim chạm, tức là đúng lúc đắt nhất. Danh sách đã gom ở phần (c).

## Bốn phần

### (a) Luật chấm vào kho

Một trang quyết định `wiki/decisions/NNNN-luat-cham-bai-do.md` (số kế tiếp lúc viết) ghi bốn luật, mỗi luật có gốc, giá đo
được và cách người chấm áp:

- L1 «xem trước rồi ghi»: hàng có bước xem trước rồi ghi phải có tiêu chí so GIÁ TRỊ của từng ô ghi với ô đã xem, kèm bảng
  viết trước ở Cổng Phạm vi. Chỉ đếm số dòng là không đủ.
- L2 «lỗi chặn vòng»: phát hiện ngoài hợp đồng thuộc loại mất dữ liệu, sai quyền hay lộ dữ liệu cá nhân thì chặn vòng. Nó
  không được ghi «Known limits» rồi mang sang vòng sau.
- L3 «lặp hai lần thì quét cả lớp»: một dáng lỗi gặp lần thứ hai thì trước vòng kế phải có bảng viết trước cho cả lớp ấy
  (mọi chỗ cùng dáng, có số đếm). Sửa từng điểm là không đủ.
- L4 «thước không chép môi trường máy ra đĩa»: bài đo và bản phá không ghi biến môi trường thật của máy ra tệp. Bản phá
  dùng môi trường giả chỉ có biến mồi, và dọn trong `finally`.

L1–L3 là A2–A4 của gói đã duyệt. L4 KHÔNG có trong gói: nó lấy từ danh sách gom của giám sát cho phần (c) (bài học của #134,
G-2811-111 và 127). Vì vậy L4 vào kho là câu «luật thứ tư» cho chủ kho. Khuyên đưa vào, vì cùng loại với ba luật kia và đảo
rẻ (bỏ một mục trên trang). Lối khác: chỉ sửa chỗ của #134 ở C4, không ghi luật.

`AGENTS.md` thêm đúng một dòng trỏ trang ấy, trong mục «After you finish a task» hay một mục chấm. `CLAUDE.md` đã nạp
`AGENTS.md`, nên không phải đổi.

### (b) Ba phép nặng của làn ghim (đổi phép ĐÃ KÝ → câu cho chủ kho)

E14 và E15 chạy đúng bộ mà việc `e2e-db` của CI chạy ở mỗi PR (`make ci-db`). Chạy lại tại máy trong làn ghim là đo hai lần
cùng một thứ.

| Lối | E14 + E15 khung lưới | E9 | Máy mỗi làn chạm hồ sơ ấy | Mất gì |
|---|---|---|---|---|
| **K — khuyên** | Đọc kết quả `e2e-db` của GitHub trên đúng commit được ghim, hay một lượt dùng lại cùng đầu vào. Cùng khuôn `rang/ci.mjs` của `migration-vai-chu-khong-sieu-cap`: xanh, chạy thật hay dùng lại có mã giống, đúng commit | giữ nguyên | bớt ~35 phút | Đỏ khi CI chưa xong; PR nháp không có e2e-db (A6, dòng 39/92 của `ci.yml` là việc của chủ kho). Làn phải đợi CI |
| R — rút gọn | như K | làn ghim lặp 3 lần thay vì 20, bằng biến môi trường; lượt chấm vẫn 20. Bằng chứng in số lần đã lặp | bớt ~45 phút | Phép săn ca chập chờn chỉ đủ sức ở lượt chấm; pin của làn nói «3 lần» |
| N — để nguyên | — | — | 0 | Mọi làn chạm hai hồ sơ ấy trả 48 phút |

E15 của khung lưới chạy `make -s design-role-table` trước bộ trình duyệt. Với lối K, bước ấy vẫn chạy tại máy (vài giây),
chỉ phần bộ trình duyệt đổi sang đọc CI. CI chạy bước `co-phien` của `make ci-db`, tức mọi tệp trình duyệt có đăng nhập
(`db/scripts/ci-db.sh`).

Kit không cho phép đo biết nó đang chạy trong làn ghim (làn chạy eval với môi trường đầy đủ, không có dấu nào). Vì vậy lối R
cần một biến mà lệnh gọi làn của đợt đặt. Ngoài đợt, biến vắng thì E9 chạy đủ 20 lần. Ghi cho kit: nên có dấu «đang ghim».

### (c) Bài đo hỏng âm thầm

Theo L3, lớp nào quét được bằng máy thì quét cả lớp bằng một bảng viết trước (`bang-lop.tsv`), không sửa từng điểm. Bảng
được commit TRƯỚC commit sửa đầu tiên.

- **Ba lớp có lệnh quét: C1, C2, C5.** Lệnh quét tự tìm, in danh sách, và bảng phải bằng danh sách ấy. Mỗi lệnh có sàn số đếm
  theo đo của giám sát: C1 ≥ 12 hồ sơ «hỏng»; C2 ≥ 4 hồ sơ. Dưới sàn thì đỏ, trừ khi bảng có dòng đối chiếu nói vì sao khác số
  G đo. Mỗi lệnh còn có ca mồi: trên bản chép, cấy một phép mang đúng dáng (từng biến thể của thước sống; một bài
  `git ls-files` so số cứng; một mặc định `?? "<dãy>"`), và lệnh quét phải thấy.
- **Hai lớp chỉ sửa điểm đã biết: C3, C4.** «Số viết cứng của cây» và «đạt mà không đo» không có dấu chữ đủ chắc để quét bằng
  máy. Hàng sửa đúng sáu chỗ đã gom; thẻ nói rõ điều này, không hứa đã quét cả lớp.

A8 của gói (`DB_LANE` mặc định) là lớp C5.

| Lớp | Dáng | Đã biết | Sửa |
|---|---|---|---|
| C1 thước điểm-rẽ-nhánh | phép so `merge-base..HEAD` hay `origin/main...HEAD` của nhánh đang chạy: chỉ đúng trên nhánh gốc của hồ sơ, sau khi gộp thì đo nhánh khác | G đo: 12 hồ sơ công cụ hỏng thật. Quét thô trên d14549be: 29 hồ sơ đã ký có dấu thước sống, phần lớn là bộ nâng công cụ và kit; bảng tách thước sống với mốc cố định, từng phép | neo khoảng commit cố định của chính hàng ấy, như E6 của `design-assembly-adopt-checks` (G-2811-116) |
| C2 bài đọc kho đang sống | phép đếm hay liệt kê tệp của cây đang chạy (`git ls-files`, đọc thư mục hồ sơ) rồi so với số viết cứng | G đo: ≥ 8 bài. Quét thô: 2 hồ sơ đã ký gọi `git ls-files`; bài đọc thư mục hồ sơ được bảng kê khi làm | so với điều kiện bất biến, hay neo commit |
| C3 số viết cứng của cây | `migration-vai-chu-khong-sieu-cap` (#135): E2/E4 ghim «14/15/13 tệp» trong khi cây có 20 migration | 1 hồ sơ | tính số từ cây, kỳ vọng thành quan hệ |
| C4 đạt mà không đo | ca `cach-ly-dich` của #135 đạt trên CSDL nâng cấp dở. VP11: 12/44 ô so lưới với chính nó; ca đỏ «vẽ lại ổ khoá» chạy trên bản ghi dựng tay, không qua bộ đọc trang; E8 hứa lượt đỏ «ghi giá trị chưa hiểu» mà chưa có (lệch so với điều chủ kho duyệt ở Cổng Phạm vi VP11). #134: ca phá ghi thẳng biến mồi nên không còn đi cùng đường với lỗi thật | 5 chỗ ở 3 hồ sơ | mỗi chỗ một lượt đỏ thật đi qua đúng đường |
| C5 mặc định rơi sang dãy khác | `tests/db/helpers.ts:108`: thiếu `DB_LANE` thì lấy `"n"`. Một lần chạy của dãy R đã gọi `migrate.sh` sang thùng CSDL của dãy N | 1 chỗ | thiếu `DB_LANE` thì dừng với câu nói rõ; bài kiểm cho điều ấy |

Còn một phép ghi cứng lỗi đã biết, `design-assembly-adopt-checks` E4/E7, đã sửa trong #136. Hàng chỉ kiểm lại trên main sau
khi VP11 gộp, và ghi vào bảng là «đã sửa ở #136».

Mọi sửa ở (b) và (c) chỉ siết hoặc neo, không nới. Ngoại lệ duy nhất là đổi cách đo ở (b), do chủ kho quyết. Không phép
nào bị bỏ hay hạ kỳ vọng. Mỗi hồ sơ đã ký bị sửa ở (b), (c) nhận một dòng sửa-sau-ký (tiền lệ A1, G-2811-116) và được ghim
riêng.

Hồ sơ của phần (d) chỉ đổi dòng `paths`, và nhận một dòng sổ ghi đã khai gì, vì sao. Dòng sổ không làm hồ sơ cũ: cổng của kit
bỏ mọi tệp dưới `_acceptance/` khỏi danh sách tệp đổi (đo 28/11). Hồ sơ vừa ở (c) vừa ở tập miễn phí (`chuan-hoa-he-design`,
`dat-khoa-cau-hoi-hien`) theo luật của (c). Tập miễn phí được tính lại trên cây của chính PR: sửa ở (c) chạm `tests/` có thể
làm một hồ sơ rời tập.

### Phép của chính hàng không dùng thước điểm rẽ nhánh

Hàng đi sửa dáng C1, nên phép của nó không được mang dáng ấy. Mọi phép so «điều PR đổi» đọc một khoảng commit cố định từ
`rang/khoang.txt`: gốc là commit của main mà nhánh rẽ ra; đỉnh để trống thì là HEAD. Khi PR gộp, một dòng sửa-sau-ký ghi đỉnh là
đầu nhánh đã gộp. Phép nói về trạng thái (trang có đủ luật, `AGENTS.md` có đúng một dòng trỏ trang) đo điều bất biến trên cây,
không đo «có trang mới». Một ca tự kiểm chạy các phép ấy trên bản chép của main có thêm một commit sau đỉnh chạm vùng của chúng,
và các phép phải vẫn xanh.

### (d) Khai vùng tệp (việc đã soạn 28/11, nhập nguyên)

Thiết kế, số đo và bảng 57 hồ sơ của hàng `khai-vung-cho-phep-do` ở `do-khai-vung-28-11.md` và trong ghi chú
`H-khai-vung-*` của đợt. Tóm lại, lối B:

- khai vùng cho mọi hồ sơ mà khai xong không bị coi là cũ («tập miễn phí»: 11 hồ sơ ngày 28/11, tính lại);
- ghi phần còn lại vào danh sách nợ `no.tsv`;
- thêm phép chặn `rang/kiem-vung.mjs`: đỏ khi hồ sơ ngoài danh sách nợ thiếu vùng, hay có vùng trỏ vào tệp không còn.

Số trên main d14549be (91 hồ sơ có `evals.yaml`):

- Bộ lọc áp cho 31, không áp cho 60 (đều đã ký). Thiếu vùng: 43 phép phán đoán, 18 phép chạy cả bộ ở 10 hồ sơ, 6 lệnh khác.
  74 phép có mục vùng trỏ vào chỗ không còn.
- Khai thử cả 60 trên bản chép rồi chạy cổng của kit:
  - lối «hợp vùng» (khuyên ở câu «phép chạy cả bộ»): cả 91 hồ sơ áp; 49 hồ sơ bị coi là cũ (vùng đã trôi từ ngày ký),
    **11 miễn phí**: `bang-hang-dung-tay-nhu-sheet`, `bien-do-sau-xoay-mat-khau`, `chuan-hoa-he-design`, `dan-tu-excel`,
    `danh-muc-reui-doc-chac`, `dat-khoa-cau-hoi-hien`, `hanh-vi-trong-luoi-khung`, `ho-so-can`, `khung-va-giao-dien`,
    `luoi-va-o-theo-kieu`, `sua-tren-o`;
  - lối «để nguyên»: 10 hồ sơ không bao giờ áp; tập miễn phí còn 9 (mất `bien-do-sau-xoay-mat-khau`,
    `dat-khoa-cau-hoi-hien`).
- Tập miễn phí ngày 28/11 cũng là 11, nhưng 7 trong 11 hồ sơ đã khác: hàng 11, VP11 và #134 vừa ghim mới nhiều hồ sơ.

Đổi so với 28/11:

- **Lợi đã khác, có số đo.** Ngày 28/11, trên ba PR đang mở, khai vùng bớt 0 hồ sơ phải ghim. Sáng 29/11, #134 chỉ đổi hai tệp
  công cụ (`tools/deploy/dat-khoa.mjs` và bài kiểm của nó) mà làm 8 hồ sơ của VP11 cũ: làn chỉ đo 32,7 phút cộng làn ghim
  37,6 phút sau chữ ký. Cả 8 hồ sơ nằm trong tập miễn phí hôm nay. Đo thẳng bằng `staleByPaths` của kit với hai tệp của #134
  trên bản đã khai: **5/8 hồ sơ thoát**. Ba hồ sơ còn bị bắt (`chuan-hoa-he-design`, `dan-tu-excel`, `sua-tren-o`) chỉ vì
  phép `**` có sẵn trên main, là phần thu hẹp vùng rộng, ngoài hàng này.
- **Bộ vá giữ nguyên kiểu viết.** Bản 28/11 của `rang/va.mjs` viết lại cả dòng vùng vốn đúng (bỏ dấu nháy). Lúc làm, bộ vá
  chỉ đổi dòng có mục phải đổi, và giữ dấu nháy như dòng cũ.
- **Câu «phép chạy cả bộ» trở lại là câu cho chủ kho.** Đó là 18 phép `make check`, build, e2e ở 10 hồ sơ. Bản 28/11
  ghi «máy đi theo khuyến nghị» (`d-20261128T073941Z-10` của hồ sơ cũ). Hàng V KHÔNG mang lời ấy sang: câu này đổi nghĩa phép
  đã ký, nên chủ kho quyết. Khuyên: vùng = hợp vùng các phép khác của chính hồ sơ. Nghĩa là «lần chạy cả bộ của hồ sơ này bảo
  chứng phần hàng ấy đổi»; kho hôm nay có xanh không là việc của CI ở mỗi PR. Lối khác: để nguyên, và 10 hồ sơ ấy không bao
  giờ hưởng bộ lọc.
- Câu «chỗ chạy phép chặn» giữ nguyên. Khuyên: một bước trong việc `gate` của CI. PR đã do chủ kho gộp vì `AGENTS.md`, nên
  đổi `ci.yml` không thêm người.

## Thứ tự và máy

1. Ban ngày, không cần máy: viết trang quyết định, bảng lớp, mã sửa, bài đo của chính hàng.
2. Tính lại tập miễn phí và bảng lớp trên main sau VP11.
3. Lượt chấm của hàng: các phép của hàng V đều là lệnh nhỏ, chỉ đọc hay chạy trên bản chép. Không phép nào là cả bộ.
4. Làn ghim các hồ sơ đã ký mà hàng sửa trong thư mục hồ sơ của chúng ở (b) và (c). Cổng chỉ xét hồ sơ có tệp trong diff;
   hồ sơ của tập miễn phí vào diff mà không cũ. Ước khoảng 16 hồ sơ: 2 của (b), khoảng 12 hồ sơ công cụ của C1, và
   `migration-vai-chu-khong-sieu-cap`, `dat-khoa-cau-hoi-hien` của C3, C4. Khoảng 2–2,5 giờ máy, phần lớn ở
   `bo-kiem-chung-khi-dang-nhap` và `khung-luoi-va-ngan-chi-tiet`; với lối K, hai phép nặng nhất của chúng thôi chạy tại máy.
   Chạy lúc máy rảnh hay ban đêm (gói 28/11); hàng lộ trình luôn được máy trước. Số đúng chốt khi bảng lớp đã viết.
5. Không đẩy gì trước khi G soi thẻ; mọi lần xin máy theo LUAT.

## Câu hỏi cho chủ kho

- **«luật thứ tư»** (a): đưa L4 vào trang cùng ba luật, hay chỉ sửa chỗ của #134. Khuyên đưa vào.
- **«ba phép nặng»** (b): K, R hay N. Khuyên K.
- **«phép chạy cả bộ»** (d): hợp vùng các phép khác, hay để nguyên. Khuyên hợp vùng.
- **«chỗ chạy phép chặn»** (d): bước CI, hay chỉ trong lượt chấm của hồ sơ này. Khuyên bước CI.

## Ngoài hàng này

- Thu hẹp vùng rộng có sẵn (`**`, `src/**`) của 45 hồ sơ, ví dụ E12/E13 `**` của `bo-kiem-chung-khi-dang-nhap`. Việc này đổi
  nghĩa từng phép; để một hàng riêng nếu chủ kho muốn.
- `ci.yml` dòng 39, 92 (bỏ điều kiện nháp của bộ nặng): việc của chủ kho (A6).
- Việc của kit: dấu «đang ghim» cho phép đo; ghim theo phép bị chạm thay vì cả hồ sơ; ba ghi chú K1–K3 ngày 28/11.
