# Thiết kế: vệ sinh bài đo, lát 2 — luật chấm và bài đo hỏng âm thầm (luat-cham-va-bai-do-hong)

Ngày 29/11/2026 · dãy H của đợt `nen` · hàng phát sinh từ gói đề xuất sửa 28/11, chủ kho «Duyệt gói» (LUAT G-2811-109) ·
hạng T2. PR chạm `AGENTS.md` (mức high của `governance/autonomy.yaml`) nên chủ kho gộp, máy không tự gộp.

Gói đặt hàng V gồm bốn phần (a)–(d) trong một Cổng Phạm vi. Hợp đồng bốn phần có 18 tiêu chí, vượt trần 12 của kit, nên hàng
tách hai lát (G-2911-7), trình trong cùng một lần ngồi:

- lát này làm (a) luật chấm và (c) bài đo hỏng âm thầm;
- lát `ve-sinh-bai-do-va-luat-cham` làm (b) ba phép nặng và (d) khai vùng tệp.

Lời duyệt gói KHÔNG thay Cổng Phạm vi: chữ ký cho luật vào kho và đổi phép đã ký nằm ở thẻ này.

> Số đo trên main d14549be (29/11 09:23, sau hàng 11, #134 và VP11), `do-29-11.md`. Lúc làm, lệnh quét tính lại trên main
> khi ấy.

## Vấn đề

Hàng 11 (Nhập Excel) tốn 33 giờ 20 phút, và phần lớn số giờ thừa không do mã mà do bài đo và luật chấm (gói 28/11, ba trang
đo của phiên ĐO). Lát này lo hai loại giá:

1. **Luật chấm chỉ nằm trong luật đợt.** Thiếu tiêu chí so giá trị cho hàng «xem trước rồi ghi» làm hàng 11 thừa 6 vòng
   (~3 giờ). Một lỗi mất dữ liệu nêu ở vòng 1 bị mang qua 9 vòng. Một dáng lỗi chỉ được quét cả lớp sau lần thứ năm (~3 giờ).
   Ba luật này đã có hiệu lực trong đợt, nhưng chưa vào kho, nên phiên ngoài đợt và đợt sau không thấy.
2. **Bài đo hỏng âm thầm.** Bài vẫn xanh trên nhánh nó được viết, rồi đỏ, hay xanh mà không đo gì, khi kho đổi. Lỗi chỉ lộ
   khi một làn ghim chạm, tức là đúng lúc đắt nhất. Danh sách đã gom ở phần (c).

## Hai phần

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
G-2811-111 và 127). Vì vậy L4 vào kho là câu «luật thứ tư» cho chủ kho: **điều này nằm ngoài gói anh đã duyệt 28/11**. Máy đề nghị thêm, vì
nó cùng loại với ba luật kia (bài đo tự làm hỏng điều nó đo) và đảo rẻ (bỏ một mục trên trang). Lối khác: chỉ sửa chỗ của #134 ở C4, không ghi luật.

`AGENTS.md` thêm đúng một dòng trỏ trang ấy, trong mục «After you finish a task» hay một mục chấm. `CLAUDE.md` đã nạp
`AGENTS.md`, nên không phải đổi.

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
| C3 số viết cứng của cây | `migration-vai-chu-khong-sieu-cap` (#135): E2/E4 ghim «14/15/13 tệp» trong khi cây có 22 migration | 1 hồ sơ | tính số từ cây, kỳ vọng thành quan hệ |
| C4 đạt mà không đo | ca `cach-ly-dich` của #135 đạt trên CSDL nâng cấp dở. VP11: 12/44 ô so lưới với chính nó; ca đỏ «vẽ lại ổ khoá» chạy trên bản ghi dựng tay, không qua bộ đọc trang; E8 hứa lượt đỏ «ghi giá trị chưa hiểu» mà chưa có (lệch so với điều chủ kho duyệt ở Cổng Phạm vi VP11). #134: ca phá ghi thẳng biến mồi nên không còn đi cùng đường với lỗi thật | 5 chỗ ở 3 hồ sơ | mỗi chỗ một lượt đỏ thật đi qua đúng đường |
| C5 mặc định rơi sang dãy khác | `tests/db/helpers.ts:111`: thiếu `DB_LANE` thì lấy `"n"`. Một lần chạy của dãy R đã gọi `migrate.sh` sang thùng CSDL của dãy N | 1 chỗ | thiếu `DB_LANE` thì dừng với câu nói rõ; bài kiểm cho điều ấy |

Còn một phép ghi cứng lỗi đã biết, `design-assembly-adopt-checks` E4/E7, đã sửa trong #136. Hàng chỉ kiểm lại trên main sau
khi VP11 gộp, và ghi vào bảng là «đã sửa ở #136».

Mọi sửa ở (c) chỉ siết hoặc neo, không nới: không phép nào bị bỏ hay hạ kỳ vọng. Mỗi hồ sơ đã ký bị sửa nhận một dòng
sửa-sau-ký (tiền lệ A1, G-2811-116) và được ghim riêng.

### Phép của chính lát không dùng thước điểm rẽ nhánh

Lát này đi sửa dáng C1, nên phép của nó không được mang dáng ấy. Mọi phép so «điều PR đổi» đọc một khoảng commit cố định từ
`rang/khoang.txt`: gốc là commit của main mà nhánh rẽ ra; đỉnh để trống thì là HEAD. Khi PR gộp, một dòng sửa-sau-ký ghi đỉnh là
đầu nhánh đã gộp. Phép nói về trạng thái (trang có đủ luật, `AGENTS.md` có đúng một dòng trỏ trang) đo điều bất biến trên cây,
không đo «có trang mới». Một ca tự kiểm chạy các phép ấy trên bản chép của main có thêm một commit sau đỉnh chạm vùng của chúng,
và các phép phải vẫn xanh.

## Thứ tự và máy

1. Ban ngày, không cần máy: viết trang quyết định, bảng lớp (commit trước mọi sửa), mã sửa, bài đo của chính lát.
2. Lượt chấm của lát: lệnh nhỏ, chỉ đọc hay chạy trên bản chép. Bài trình duyệt của C4 chạy đúng một tệp spec ở một khổ;
   không phép nào là cả bộ.
3. Làn ghim riêng các hồ sơ đã ký mà lát sửa bài: ước khoảng 15 hồ sơ — khoảng 12 hồ sơ công cụ nhỏ của C1 và ba hồ sơ lớn
   (`chuan-hoa-he-design`, `migration-vai-chu-khong-sieu-cap`, `dat-khoa-cau-hoi-hien`). Ước khoảng một giờ máy, chưa đo; số
   chốt khi bảng lớp đã viết.
4. Đề xuất thứ tự hai lát: lát `ve-sinh-bai-do-va-luat-cham` trước, vì nó bớt máy cho mọi làn ghim sau, kể cả làn ghim của
   lát này. Hai lát không chạy máy cùng lúc; hàng lộ trình luôn được máy trước. Mỗi lát một nhánh từ main, không dựng chồng.
5. Không đẩy gì trước khi G soi thẻ; mọi lần xin máy theo LUAT.

## Câu hỏi cho chủ kho

- **«luật thứ tư»** (a): đưa L4 vào trang cùng ba luật, hay chỉ sửa chỗ của #134. Khuyên đưa vào. Điều này ngoài gói đã
  duyệt 28/11.

## Ngoài lát này

- Phần (b) và (d): lát `ve-sinh-bai-do-va-luat-cham`.
- Quét cả lớp C3, C4: không có dấu chữ đủ chắc để quét bằng máy.
- Thu hẹp vùng rộng có sẵn (`**`, `src/**`) của 45 hồ sơ.
- Việc của kit: ghi chú K1–K6 trong thư mục ghi chú của đợt.
