# Thử trước s4 vòng 3 (luật 42)

Đỉnh đem chấm: `a41bedfc0`. Lane DB `ntg` (5640), `DATABASE_URL=` rỗng.

## Vì sao kết quả ở các đỉnh trước vẫn tính

- `9e0be83f1` → `9e888157c`: chỉ đổi nhánh E11 của `rang/chay.sh` (thêm `derived.mjs` trước `proof_gate`, sổ
  `d-20261220T032724Z-46`). Không eval nào khác dùng đoạn ấy, nên E15 chạy ở `9e0be83f1` vẫn tính cho `9e888157c`
  (G, 20/12).
- `9e888157c` → `a41bedfc0`: chỉ đổi thứ tự hai mục của 18d trong `design/release-notes.md`, đưa lên trên các mục của
  main như luật `ledger-shapes` đòi. Không eval nào có đường dẫn tới tệp này, nên chỉ chạy lại `make check` và build
  (G đồng ý, 20/12).

## Kết quả từng eval

| Eval | Đỉnh | Máy | Kết quả |
|---|---|---|---|
| E1, E3, E7 | `9e0be83f1` | Studio | xanh |
| E5, E8, E13 | `9e0be83f1` | Studio, từng cái một | xanh |
| E2, E4, E6, E9, E10, E12 | `9e0be83f1` | Mini M6, tối đa 4 việc nặng một lúc | xanh |
| E14 (`make e2e`) | `9e0be83f1` | Mini M6 | xanh |
| E11, E17 | `9e888157c` | Mini M6, worktree mới chưa từng chạy e2e | xanh |
| E15 | `9e0be83f1` | Mini M6 | tests/db 931/931; e2e-db 1834 đạt, 2 đỏ (xem đối chứng) |
| E16 (ui-check) | — | — | không chạy thử; bên chấm chạy |
| `make check`, build | `a41bedfc0` | Mini M6, sau đối chứng | xanh (265s, 15s; tải 1′ 1.85 / 2.64) |

## Đối chứng hai ca đỏ của E15

Chạy trên Mini M6, nối tiếp nhau, sau khi lượt thử xong và không có việc nặng nào khác. Mỗi ca chạy cùng khổ, cùng số
lần trên 18d (`9e0be83f1`) và main (`eb6aa942e`).

- busy-save `tests/e2e-db/khung-luoi-3.spec.ts:734` [1440] ×3: 18d 3/3, main 3/3; tải 1′ trước lượt 3.05 / 2.79. Lần
  đỏ trong E15 («Lưu · chủ nhà» không gửi lệnh ghi trong 20s) rơi vào lúc máy tải trên 7; đó là do tải, không phải do
  18d.
- mo-khoa `tests/e2e-db/khoa-ban-giao.spec.ts:274` [414] ×5: 18d 4/5, main 4/5; tải 2.77 / 2.13. Cả hai bên đều đỏ
  đúng lần lặp thứ 3, cùng 20.9s, cùng lỗi (bấm Escape mà menu vẫn mở). Đây là lỗi của main, lặp lại được, nằm ngoài
  vùng 18d; G ghi nó thành việc riêng. Nếu ca này đỏ trong lượt chấm, đây là chứng A/B.

## Sau lượt chấm 3 (REJECT trên E15)

- Ca đỏ: `tests/db/cach-ly-hai-luot.db.test.ts` › `tu-choi-co-so-dang-dung (E4)`, lỗi «thiếu lời từ chối». Lượt cách ly thoát 2, nhưng không in đúng câu từ chối mà ca chờ. tests/db 930/931, 2625 s, trên Studio.
- Tải trong lượt (`evidence/tai-r3.log`, mỗi phút): Studio 22–30 lúc 05:37–05:39Z, khi dãy L chạy e2e; 4–10 ở các phút khác. Mini M6 1,1–1,8.
- Đối chứng sau lượt, trên Mini M6 nhàn (tải 1′ 1,3–1,4), ca chạy riêng 5 lần mỗi bên: 18d (9e888157c, cùng mã với đỉnh chấm ở vùng này) 5/5, main eb6aa942e 5/5.
- 18d không đổi `db/scripts/cach-ly.sh` hay `tests/db/cach-ly-hai-luot.db.test.ts`. Lượt chấm xếp ca này vào loại đo dưới tải, không phải lỗi của 18d.

## Lượt 4 (20/12, Studio, đỉnh 0d052eaad, mã như a41bedfc0) — PASS

- Lượt thêm do chủ kho chọn «Lối 2: chấm thêm» (sổ quyết định dòng 47–48). Mã không đổi so với lượt 3; args do kit sinh (`s4-args.r4.json`, diffBase eb6aa942e).
- Ca đỏ ở lượt 3, `tu-choi-co-so-dang-dung (E4)`, xanh trong 141 ms. tests/db 931/931; e2e-db 1836 qua, 0 đỏ (cách đếm ca bỏ qua: `evidence/bo-qua-e2e-db-r4.md`); e2e không DB 2442 qua, 0 đỏ, 33,1′. Các bài đều xanh, nên không chạy đối chứng A/B (G 20/12).
- Tải trong lượt (`evidence/tai-r4.log`, mỗi phút): 25–39 lúc 07:52–07:54Z, khi lượt bắt đầu; 08:20–08:23Z có lượt NT-C2 chạy trên Studio, tải lên 12; 17–24 lúc 09:46–10:02Z, do NT-C3 chạy eslint toàn kho rồi tới e2e 7 worker của chính lượt này. tests/db và e2e-db xong trước 09:45Z. e2e không DB chạy qua khoảng ấy mà không ca nào đỏ.

## Trước vòng 6 (21/12, luật 42) — cây main `ea4860b8b` + DT-8 `4383634d2` + 18d

Các lượt dưới đây là lượt THỬ, ghi tách nhau; lượt chấm vòng 6 chưa chạy.

### Lượt thử trọn ở `3cc639a52` (19:56–21:42Z, Studio, mảnh 1 của E15 trên Mini M6)

- 15/15 eval máy khác E15 xanh. Ba suite trên Mini M6 xanh: make check 434/434 tệp, build, make e2e 2469 qua.
- E15 thoát 1. Phần tests/db có hai ca E9b của `cach-ly.db.test.ts` hết trần 300 s (552 s, 614 s) khi Studio tải 12–13;
  chạy riêng trên Mini M6 yên thì 3/3 xanh, mỗi ca khoảng 171 s (`lai-cachly-e9b-2142`). Từ đó E15 chạy tests/db thành
  hai lượt (sổ, dòng S4-r6 21:50Z).
- Hai ca e2e-db đỏ là hai ca cũ đã biết. Chứng cứ ở `chung-cu-doi-chung.md`.

### Lượt giả tải E15 ở `f88c400ae` (21:47Z, worktree tạm, hai mảnh cùng trên Studio)

- Lượt này giả tải chứ không phải lượt thử luật 42. G cho dừng lúc khoảng 21:52Z, khi vòng 2 của NT-C3 bắt đầu chấm trên
  Studio. Kết quả không tính.

### Lượt thử ở `f88c400ae` (21:58–23:13Z, Mini M6, ssh thẳng, cả hai mảnh trên một máy)

- Chạy hai mảnh trên một máy là chặt hơn vòng 6, vì vòng 6 chia hai mảnh sang hai máy.
- E14 xanh (2469 qua). Mảnh e2e-db 1/2: 782 qua; mảnh 2/2: 1090 qua; gop-manh phủ 2786/2786, 0 đỏ. tests/db lượt 1:
  65 tệp, 979/979.
- Lượt này bắt được hai lỗi có sẵn, cả hai đều làm E15 đỏ dù test xanh (sổ, dòng S4-r6 23:50Z):
  1. Dòng ghi máy chạy `may="$(grep … | tail | sed …)"`: dưới `set -euo pipefail`, log không có dòng xuất xứ làm chay.sh
     dừng im lặng ngay sau tests/db lượt 1. Lỗi này cũng giải thích E15.log 52 byte ở lượt `3cc639a52`.
  2. Gốc so `d7b5a71c4` của chi-mot-ky-vong đã cũ sau khi gộp main và DT-8: «lượt thật từ d7b5a71c4: 14 ca đỏ», đều là
     ca main và DT-8 sửa. Gốc mới là `4383634d2`; cây của `4383634d2` gộp `d7b5a71c4` bằng đúng cây `4383634d2` (diff
     rỗng). Từ gốc mới: «lượt thật từ 4383634d2: xanh», mọi đối chứng dương và âm vẫn «đỏ đúng».
- Dừng lúc 23:13Z, khi khe phu được cấp cho vòng chấm của K; 14 eval khác chưa chạy.

### Quét lớp (luật 56): lệnh có thể thoát khác 0 trong phép gán hay pipeline, dưới `set -e`

Chỉ `rang/chay.sh` bật `set -euo pipefail`. `e13-doi-chung.sh` và `khoa-doi-chung.sh` bật `-uo pipefail` không `-e`,
và lượt chấm không chạy hai tệp này. `khoa.sh` được nạp vào chay.sh. `gop-manh.mjs`, `gop-db.mjs` không chạy lệnh shell.

| Chỗ (chay.sh) | Có thể thoát khác 0 khi | Xử lý |
|---|---|---|
| `may="$(grep -a '^may-phu-xuat-xu: ' … \| tail \| sed …)"` | log không có dòng xuất xứ (tests/db, mảnh chạy tại chỗ) | sửa: `\|\| true` |
| `may_phu_tim`: `ls …/may-phu.mjs \| head -1` | máy không có may-phu (mini, M6-01) | sửa: `\|\| true` |
| `out="${DEM_RA:-$(mktemp …)}"`, `out="$(mktemp …)"` | thư mục không ghi được | giữ: lỗi thật, phải dừng |
| `goc="$(cd "$(git rev-parse …)/.." && pwd)"` | không phải kho git | giữ: lỗi thật |
| `git archive … \| tar -x …` (snap của E13) | git hay tar hỏng | giữ: lỗi thật, nằm trong chuỗi `&&` |
| `$(seq …)`, `$(hostname -s)`, `$(uptime)` | không | — |
| `echo "E15 gốc: $(git rev-parse …)"` | gốc không có trong kho | giữ: thay thế lệnh trong `echo` không làm dừng; lỗi hiện trên log, và chi-mot-ky-vong đỏ có tên |
| `khoa.sh`: `p="$(cat …/pid … \|\| true)"` | — | đã có `\|\| true` |

### Đối chứng của bản sửa (bộ giả npx/make phát lại báo cáo thật của lượt mini; `env -i PATH=…`, `command -v npx` trỏ bộ giả)

| Chiều | Kết quả |
|---|---|
| chay.sh ở `f88c400ae`, log không dòng xuất xứ | thoát 1, 0 dòng `e15-chia:` |
| bản sửa, log không dòng xuất xứ | thoát 0; bốn dòng `… thoát 0, chạy trên Mac-Studio-cua-Phan (tại chỗ)`; gop-db 1006 đạt; gop-manh 2786/2786; «lượt thật từ 4383634d2: xanh» |
| bản sửa, mảnh 1 có dòng `may-phu-xuat-xu: Mini M6 phu` | thoát 0; `e2e-db mảnh 1/2 thoát 0, chạy trên Mini M6 phu` |

### Sự cố của U trong lúc chuẩn bị (23:15–23:21Z)

Lần đầu chạy bộ giả, U gọi `PATH=… bash` từ zsh, và npx trỏ tới npx thật. Kết quả là `vitest list`, `vitest run tests/db`
và `playwright --list` thật chạy trên Studio khoảng 6′, ở lane ntg, trong lúc K chấm vòng 1 trên Studio (K đỏ vì thước
DATABASE_URL, không vì tải, theo G). U đã dừng và soát không còn tiến trình nào. Từ đó mọi bộ giả chạy bằng
`env -i PATH=…`, có kiểm `command -v npx` trước. Trước đó, lúc 21:55–21:57Z, một lệnh may-phu cũng đã chạy E14 + E15
trên Studio, vì khe phu của U bị kit nhả (KIT-S9).

### Đầu DT-8 đổi sau khi 18d gộp (21/12 00:00Z)

Đầu DT-8 `b386d536e` = `4383634d2` + 8 tệp `_acceptance/dat-va-duong-thap-tang/` (báo cáo vòng 2 của DT-8); tests/, db/,
src/ giống hệt. chi-mot-ky-vong xanh ở cả hai gốc: «lượt thật từ 4383634d2: xanh», «lượt thật từ b386d536e: xanh».
G 21/12: không gộp `b386d536e` vào 18d. Khi DT-8 vào main, 18d gộp main sau vòng 6; phần hồ sơ ấy không đụng tệp nào
của 18d.

### Lượt thử luật 42 ở `9e237cad9` (20/12 23:33Z – 21/12 01:05Z, Mini M6-01, khe phu-2 qua may-phu)

- Chạy đủ 16 eval máy, đúng cmd của `evals.yaml` (E15: `GOC_18D=4383634d2`), tối đa 3 việc nặng cùng lúc. Cả hai mảnh
  e2e-db của E15 chạy trên một máy, chặt hơn vòng 6, vì vòng 6 chia hai mảnh sang hai máy. Cùng lúc ấy, M6-01 còn chạy
  tests/db của dãy A (ntc3-b).
- 15/16 eval xanh: E14 41.3′, E12 37.7′, E13 5.8′; các eval khác dưới 1.5′. E15 thoát 1 sau 87′:
  - tests/db: «gop-db: danh sách 67 tệp; cộng hai lượt 1006 đạt, 0 bỏ qua, 0 đỏ» (lượt 2 cách ly 27/27);
  - e2e-db: «gop-manh: danh sách 2786 ca, các mảnh phủ 2786 ca khác nhau, thiếu 0»; mảnh 1 781 đạt, 1 đỏ; mảnh 2
    1088 đạt, 2 đỏ;
  - chi-mot-ky-vong: «lượt thật từ 4383634d2: xanh».
- Ba ca đỏ, mỗi ca chạy riêng ×3 trên M6-01 (`--workers=1 --retries=0`, ghi tải 1′/5′/15′ trước mỗi lần, 01:06–01:10Z):

| Ca | Lỗi trong lượt thử | Nhánh 18d `249ae2162` | main `847db93ac` |
|---|---|---|---|
| [414] `khoa-ban-giao.spec.ts:274` mo-khoa-tren-man | menu còn mở sau 20s | 3/3 xanh, tải 2.7–6.5 | 3/3 xanh, tải 4.7–5.2 |
| [1440] `sua-go-xoa-du-lieu.spec.ts:1187` xoá căn | ô «Lọc cột Căn» còn "0905", chờ "1604" | 3/3 xanh, tải 5.3–6.6 | 3/3 xanh, tải 4.7–4.9 |
| [co-phien-360] `screens.spec.ts` cho-tai «hai khung cho cung luc» | pha mà hàm kiểm vẫn xanh | 3/3 xanh, tải 4.3–5.3 | 3/3 xanh, tải 4.0–4.3 |

- Phán của G (luật 35): ca mo-khoa là lỗi của main, đã có chứng ở `chung-cu-doi-chung.md`. Hai ca kia xanh ở cả hai nhánh,
  nên là chập chờn khi máy tải nặng: hai mảnh cùng chạy trên một máy, cùng E12, E14 và tests/db của dãy A. Kịch bản thử
  không ghi tải theo phút, nên không có số tải đúng lúc đỏ. Không chặn vòng 6.
- Ba suite không chạy lại theo lệnh G. Lần xanh gần nhất là ở `3cc639a52`: make check 434/434 tệp, build, make e2e 2469
  qua. Từ `3cc639a52` tới `249ae2162` có 8 tệp đổi (215 dòng thêm, 9 dòng bỏ), cả 8 trong
  `_acceptance/nhan-can-va-doi-nguoi-giu/`, không tệp nào ngoài. make check chạy lại ở đỉnh chấm, theo lệnh chung 00:15Z.
- Thước đóng băng từ lúc thử xanh (lệnh chung 00:15Z): `evals.yaml`, `rang/` và `chay.sh` không đổi từ `3ce5c7a23`.
- main `847db93ac` (DT-8 vào main 00:43Z) chứa `4383634d2`. Từ `4383634d2` tới `847db93ac` có 11 tệp đổi, cả 11 trong
  `_acceptance/dat-va-duong-thap-tang/`. Vòng 6 chấm ở đỉnh đã định; main được gộp sau PASS và chữ ký, trước khi đẩy.
- Tệp `_acceptance/nhan-can-va-doi-nguoi-giu/evidence-page.html` không thuộc phiên này và chưa được theo dõi. Tệp đã
  dời, không xoá, sang `.acceptance-runs/nhan-can-va-doi-nguoi-giu/nhap/evidence-page.html` để cây sạch trước lượt chấm.

## Trước vòng 7 (21/12, chủ kho «Lối ra 18d vòng 7: 1»; thước không đổi từ `3ce5c7a23`)

- Mã và thước giống vòng 6; chỉ đổi cách chạy. 03:52Z, ngay trước lượt, kit cấp khe phu (Mini M6), s4 trống, Studio
  yên (A nhả s4 lúc 03:51Z). Đổi tên, không xoá, bộ đệm biên dịch cũ của Playwright trên hai máy dùng tới:
  - Studio: `/var/folders/9d/08v498213jd2lcnpvdlky46m0000gn/T/playwright-transform-cache-501` →
    `….cu-20261221`;
  - Mini M6: `/var/folders/ht/x9jx1x015tq36spkv2qk1fv00000gn/T/playwright-transform-cache-501` → `….cu-20261221`.
- Kiểm sau khi đổi: `playwright --list` trên Studio cho `app-shell-doi-san.spec.ts` ra «the company name in the top
  bar…» ở dòng 102 và «the switch check fails…» ở dòng 115, đúng với mã. Trước khi đổi ra 80 và 98.

## Trước vòng 8 (21/12, chủ kho «Lối ra 18d vòng 8: 1»)

- G cho thử riêng E13+E15 lúc 06:0xZ; mã giống `ee1e2c2da` (diff chỉ `_acceptance/18d`); 15 eval kia ĐẠT ở vòng 7.
- Lệnh: `git diff --name-only ee1e2c2da cd109e240`. Kết quả: 27 tệp, tất cả trong
  `_acceptance/nhan-can-va-doi-nguoi-giu/` (sổ quyết định, evals.yaml, rang/chay.sh, hồ sơ chấm vòng 7, khung E16, thẻ vòng 8); không tệp nào ngoài thư mục ấy.
- Thử ở `82d10025a` trên Mini M6 (khe phu, qua may-phu), 06:17–07:07Z: E13 thoát 0 (290 giây, tải 2,1); E15db thoát 0
  (2676 giây, tải 3,6): gop-db 67 tệp, 1006 đạt, 0 bỏ qua, 0 đỏ; chi-mot-ky-vong: các đối chứng đỏ đúng, lượt thật xanh.
