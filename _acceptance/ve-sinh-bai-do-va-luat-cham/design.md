# Thiết kế: vệ sinh bài đo và luật chấm (ve-sinh-bai-do-va-luat-cham)

Ngày 29/11/2026 · dãy H của đợt `nen` · hàng phát sinh từ gói đề xuất sửa 28/11, chủ kho «Duyệt gói» (LUAT G-2811-109) ·
hạng T2. PR chạm `AGENTS.md` (mức high của `governance/autonomy.yaml`) nên chủ kho gộp, máy không tự gộp.

Lời duyệt gói KHÔNG thay Cổng Phạm vi: các chữ ký cụ thể (đổi phép đã ký, luật vào kho) nằm ở thẻ này.

> SỐ TRONG BẢN NÁP này đo trên main b590fea9 (29/11 08:20), trước khi VP11 (#136) gộp. Khi VP11 vào main, mọi số đánh dấu
> «(tính lại)» được đo lại bằng chính lệnh của hồ sơ trước khi trình.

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

Kit không cho phép đo biết nó đang chạy trong làn ghim (làn chạy eval với môi trường đầy đủ, không có dấu nào). Vì vậy lối R
cần một biến mà lệnh gọi làn của đợt đặt. Ngoài đợt, biến vắng thì E9 chạy đủ 20 lần. Ghi cho kit: nên có dấu «đang ghim».

### (c) Bài đo hỏng âm thầm

Theo L3, cả lớp được quét bằng một bảng viết trước (`bang-lop.tsv`), không sửa từng điểm. Bảng có năm lớp, mỗi lớp một
lệnh quét. Lệnh quét in danh sách, và bảng phải bằng danh sách ấy:

| Lớp | Dáng | Đã biết | Sửa |
|---|---|---|---|
| C1 thước điểm-rẽ-nhánh | phép so `merge-base..HEAD` hay `origin/main...HEAD` của nhánh đang chạy: chỉ đúng trên nhánh gốc của hồ sơ, sau khi gộp thì đo nhánh khác | G đo: 12 hồ sơ công cụ; lệnh quét thô thấy 31 hồ sơ có chữ ấy (tính lại, tách thước sống với mốc cố định) | neo khoảng commit cố định của chính hàng ấy, như E6 của `design-assembly-adopt-checks` (G-2811-116) |
| C2 bài đọc kho đang sống | phép đếm hay liệt kê tệp của cây đang chạy (`git ls-files`, đọc thư mục hồ sơ) rồi so với số viết cứng | G đo: ≥ 8 bài; quét thô 6 hồ sơ dùng `ls-files` (tính lại) | so với điều kiện bất biến, hay neo commit |
| C3 số viết cứng của cây | `migration-vai-chu-khong-sieu-cap` (#135): E2/E4 ghim «14/15/13 tệp» trong khi cây có 20 migration | 1 hồ sơ | tính số từ cây, kỳ vọng thành quan hệ |
| C4 đạt mà không đo | ca `cach-ly-dich` của #135 đạt trên CSDL nâng cấp dở. VP11: 12/44 ô so lưới với chính nó; ca đỏ «vẽ lại ổ khoá» chạy trên bản ghi dựng tay, không qua bộ đọc trang; E8 hứa lượt đỏ «ghi giá trị chưa hiểu» mà chưa có (lệch so với điều chủ kho duyệt ở Cổng Phạm vi VP11). #134: ca phá ghi thẳng biến mồi nên không còn đi cùng đường với lỗi thật | 5 chỗ ở 3 hồ sơ | mỗi chỗ một lượt đỏ thật đi qua đúng đường |
| C5 mặc định rơi sang dãy khác | `tests/db/helpers.ts:108`: thiếu `DB_LANE` thì lấy `"n"`. Một lần chạy của dãy R đã gọi `migrate.sh` sang thùng CSDL của dãy N | 1 chỗ | thiếu `DB_LANE` thì dừng với câu nói rõ; bài kiểm cho điều ấy |

Còn một phép ghi cứng lỗi đã biết, `design-assembly-adopt-checks` E4/E7, đã sửa trong #136. Hàng chỉ kiểm lại trên main sau
khi VP11 gộp, và ghi vào bảng là «đã sửa ở #136».

Mọi sửa ở (c) chỉ siết hoặc neo, không nới: không phép nào bị bỏ hay hạ kỳ vọng. Mỗi hồ sơ đã ký bị sửa nhận một dòng
sửa-sau-ký (tiền lệ A1, G-2811-116) và được ghim riêng.

### (d) Khai vùng tệp (việc đã soạn 28/11, nhập nguyên)

Thiết kế, số đo và bảng 57 hồ sơ của hàng `khai-vung-cho-phep-do` ở `do-khai-vung-28-11.md` và trong ghi chú
`H-khai-vung-*` của đợt. Tóm lại, lối B:

- khai vùng cho mọi hồ sơ mà khai xong không bị coi là cũ («tập miễn phí»: 11 hồ sơ ngày 28/11, tính lại);
- ghi phần còn lại vào danh sách nợ `no.tsv`;
- thêm phép chặn `rang/kiem-vung.mjs`: đỏ khi hồ sơ ngoài danh sách nợ thiếu vùng, hay có vùng trỏ vào tệp không còn.

Đổi so với 28/11:

- **Lợi đã khác.** Ngày 28/11, trên ba PR đang mở, khai vùng bớt 0 hồ sơ phải ghim. Sáng 29/11, một PR đổi hai tệp công cụ
  (#134) làm 8 hồ sơ của VP11 cũ, mất 70 phút máy. Tính lại trên main sau VP11: những hồ sơ nào trong 8 hồ sơ ấy đã có vùng
  thì #134 đã không làm cũ.
- **Câu «phép chạy cả bộ» trở lại là câu cho chủ kho.** Đó là 15 phép `make check`, build, e2e ở 9 hồ sơ (tính lại). Bản 28/11
  ghi «máy đi theo khuyến nghị» (`d-20261128T073941Z-10` của hồ sơ cũ). Hàng V KHÔNG mang lời ấy sang: câu này đổi nghĩa phép
  đã ký, nên chủ kho quyết. Khuyên: vùng = hợp vùng các phép khác của chính hồ sơ. Nghĩa là «lần chạy cả bộ của hồ sơ này bảo
  chứng phần hàng ấy đổi»; kho hôm nay có xanh không là việc của CI ở mỗi PR. Lối khác: để nguyên, và 9 hồ sơ ấy không bao
  giờ hưởng bộ lọc.
- Câu «chỗ chạy phép chặn» giữ nguyên. Khuyên: một bước trong việc `gate` của CI. PR đã do chủ kho gộp vì `AGENTS.md`, nên
  đổi `ci.yml` không thêm người.

## Thứ tự và máy

1. Ban ngày, không cần máy: viết trang quyết định, bảng lớp, mã sửa, bài đo của chính hàng.
2. Tính lại tập miễn phí và bảng lớp trên main sau VP11.
3. Lượt chấm của hàng: các phép của hàng V đều là lệnh nhỏ, chỉ đọc hay chạy trên bản chép. Không phép nào là cả bộ.
4. Làn ghim các hồ sơ đã ký bị sửa ở (b) và (c), chạy lúc máy rảnh hay ban đêm (gói 28/11). Hàng lộ trình luôn được máy
   trước. Ước (tính lại): các hồ sơ công cụ ở C1, C2 vài phút mỗi hồ sơ; VP11 và `bo-kiem-chung-khi-dang-nhap` là hai làn
   dài nhất.
5. Không đẩy gì trước khi G soi thẻ; mọi lần xin máy theo LUAT.

## Câu hỏi cho chủ kho

- **«ba phép nặng»** (b): K, R hay N. Khuyên K.
- **«phép chạy cả bộ»** (d): hợp vùng các phép khác, hay để nguyên. Khuyên hợp vùng.
- **«chỗ chạy phép chặn»** (d): bước CI, hay chỉ trong lượt chấm của hồ sơ này. Khuyên bước CI.

## Ngoài hàng này

- Thu hẹp vùng rộng có sẵn (`**`, `src/**`) của 45 hồ sơ, ví dụ E12/E13 `**` của `bo-kiem-chung-khi-dang-nhap`. Việc này đổi
  nghĩa từng phép; để một hàng riêng nếu chủ kho muốn.
- `ci.yml` dòng 39, 92 (bỏ điều kiện nháp của bộ nặng): việc của chủ kho (A6).
- Việc của kit: dấu «đang ghim» cho phép đo; ghim theo phép bị chạm thay vì cả hồ sơ; ba ghi chú K1–K3 ngày 28/11.
