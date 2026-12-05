# Thiết kế: vệ sinh bài đo, lát 1 — ba phép nặng và vùng tệp (ve-sinh-bai-do-va-luat-cham)

Ngày 29/11/2026 · dãy H của đợt `nen` · hàng phát sinh từ gói đề xuất sửa 28/11, chủ kho «Duyệt gói» (LUAT G-2811-109) ·
hạng T2. PR do người gộp (mức medium; thêm `ci.yml` nếu chọn bước CI), máy không tự gộp.

Gói đặt hàng V gồm bốn phần (a)–(d) trong một Cổng Phạm vi. Hợp đồng bốn phần có 18 tiêu chí, vượt trần 12 của kit, nên hàng
tách hai lát (G-2911-7), trình trong cùng một lần ngồi:

- lát này làm (b) ba phép nặng và (d) khai vùng tệp: bớt máy cho mọi hàng sau;
- lát `luat-cham-va-bai-do-hong` làm (a) luật chấm và (c) bài đo hỏng âm thầm.

Lời duyệt gói KHÔNG thay Cổng Phạm vi: chữ ký đổi phép đã ký nằm ở thẻ này.

> Số đo trên main d14549be (29/11 09:23, sau hàng 11, #134 và VP11), bằng hàm của kit 3.1.1 trên bản chép tạm ngoài cây.
> Lúc làm, các lệnh của hồ sơ tính lại trên main khi ấy; số có thể đổi nếu main đi tiếp.

## Vấn đề

Hàng 11 (Nhập Excel) tốn 33 giờ 20 phút, và phần lớn số giờ thừa không do mã mà do bài đo và luật chấm (gói 28/11, ba trang
đo của phiên ĐO). Lát này lo một loại giá: **làn ghim chạy lại phép nặng không liên quan.**

Trong làn 106 phút của #130, ba phép chiếm 48,1 phút:

- `khung-luoi-va-ngan-chi-tiet` E15: 17,7 phút, cả bộ trình duyệt có CSDL;
- `bo-kiem-chung-khi-dang-nhap` E14: 17,6 phút, cùng bộ ấy;
- `bo-kiem-chung-khi-dang-nhap` E9: 12,8 phút, lặp 20 lần với CPU hãm.

Kit ghim theo cả hồ sơ: hồ sơ cũ thì mọi phép của nó chạy lại. Sáng 29/11, #134 chỉ đổi hai tệp công cụ mà làm 8 hồ sơ của
VP11 cũ: hai làn liền sau chữ ký, 32,7 và 37,6 phút máy (G-2911-2).

Hai việc bớt khoản ấy: (b) phép nặng nào đo trùng CI thì đọc CI; (d) hồ sơ có vùng tệp thì PR ngoài vùng không làm nó cũ.

## Hai phần

### (b) Ba phép nặng của làn ghim (đổi phép ĐÃ KÝ → câu cho chủ kho)

E14 và E15 chạy đúng bộ mà việc `e2e-db` của CI chạy ở mỗi PR (`make ci-db`). Chạy lại tại máy trong làn ghim là đo hai lần
cùng một thứ.

| Lối | E14 + E15 khung lưới | E9 | Máy mỗi làn chạm hồ sơ ấy | Mất gì |
|---|---|---|---|---|
| **K — khuyên** | Đọc kết quả `e2e-db` của GitHub trên đúng commit được ghim, hay một lượt dùng lại cùng đầu vào. Cùng khuôn `rang/ci.mjs` của `migration-vai-chu-khong-sieu-cap`: xanh, chạy thật hay dùng lại có mã giống, đúng commit | giữ nguyên | bớt ~35 phút | Làn ghim của hai hồ sơ ấy từ nay phải chạy SAU khi GitHub chạy xong trên đúng bản (như #134 phải chờ GitHub rồi mới chấm). PR nháp không có e2e-db (A6, dòng 39/92 của `ci.yml` là việc của chủ kho) |
| R — rút gọn | như K | làn ghim lặp 3 lần thay vì 20, bằng biến môi trường; lượt chấm vẫn 20. Bằng chứng in số lần đã lặp | bớt ~45 phút | Phép săn ca chập chờn chỉ đủ sức ở lượt chấm; pin của làn nói «3 lần» |
| N — để nguyên | — | — | 0 | Mọi làn chạm hai hồ sơ ấy trả 48 phút |

E15 của khung lưới chạy `make -s design-role-table` trước bộ trình duyệt. Với lối K, bước ấy vẫn chạy tại máy (vài giây),
chỉ phần bộ trình duyệt đổi sang đọc CI. CI chạy bước `co-phien` của `make ci-db`, tức mọi tệp trình duyệt có đăng nhập
(`db/scripts/ci-db.sh`).

Ba điều đi kèm lối K, đã kiểm trên mã của kho:

- Cùng bộ: E14 chạy `npx playwright test -c playwright.db.config.ts`; bước `co-phien` của CI chạy đúng lệnh ấy, bốn khổ màn
  (`db/scripts/ci-db.sh` dòng 105–107).
- Khác máy: kết quả là của máy GitHub (Linux), không còn của máy chấm.
- `e2e-db` không nằm trong các việc bắt buộc để gộp (ci.yml dòng 159: `check` chỉ chờ `quick` và `e2e`), trần 60 phút. Với lối
  K, nó đỏ hay quá giờ thì chặn việc ghim hai hồ sơ này.

E9 khác: việc `e2e` của CI chạy các bài hãm CPU một lần, không lặp 20 lần, nên E9 không có kết quả CI để đọc.

Kit không cho phép đo biết nó đang chạy trong làn ghim (làn chạy eval với môi trường đầy đủ, không có dấu nào). Vì vậy lối R
cần một biến mà lệnh gọi làn của đợt đặt. Ngoài đợt, biến vắng thì E9 chạy đủ 20 lần. Ghi cho kit: nên có dấu «đang ghim».

Hai hồ sơ của (b) bị sửa ngoài dòng `paths`: không phép nào bị bỏ, ngoài `cmd` và `expected` của phép đổi không trường nào
đổi. Mỗi hồ sơ nhận một dòng sửa-sau-ký (tiền lệ A1, G-2811-116) và được ghim riêng.

### Phép của chính lát không dùng thước điểm rẽ nhánh

Lát 2 đi sửa dáng «thước điểm rẽ nhánh» (bài so `origin/main...HEAD` chỉ đúng trên nhánh gốc), nên phép của lát này cũng không
được mang dáng ấy. Mọi phép so «điều PR đổi» đọc một khoảng commit cố định từ
`rang/khoang.txt`: gốc là commit của main mà nhánh rẽ ra; đỉnh để trống thì là HEAD. Khi PR gộp, một dòng sửa-sau-ký ghi đỉnh là
đầu nhánh đã gộp. Một ca tự kiểm chạy các phép ấy trên bản chép của main có thêm một commit sau đỉnh chạm vùng của chúng,
và các phép phải vẫn xanh.

### (d) Khai vùng tệp (việc đã soạn 28/11, nhập nguyên)

Thiết kế, số đo và bảng 57 hồ sơ của hàng `khai-vung-cho-phep-do` ở `do-khai-vung-28-11.md` và trong ghi chú
`H-khai-vung-*` của đợt. Tóm lại, lối B:

- khai vùng cho mọi hồ sơ mà khai xong không bị coi là cũ («tập miễn phí»: 11 hồ sơ ngày 28/11, tính lại);
- ghi phần còn lại vào danh sách nợ `no.tsv`;
- thêm phép chặn `rang/kiem-vung.mjs`: đỏ khi hồ sơ ngoài danh sách nợ thiếu vùng, hay có vùng trỏ vào tệp không còn.

Hồ sơ của phần (d) chỉ đổi dòng `paths`, và nhận một dòng sổ ghi đã khai gì, vì sao. Dòng sổ không làm hồ sơ cũ: cổng của kit
bỏ mọi tệp dưới `_acceptance/` khỏi danh sách tệp đổi (đo 28/11; dòng 295 của `pre-merge-check.sh`). Tập miễn phí được tính lại trên cây của chính PR, và lại một lần nữa
nếu lát 2 gộp trước: sửa ở (c) của lát 2 chạm `tests/` có thể làm một hồ sơ rời tập.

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
- **Câu «chỗ chạy phép chặn».** Máy không sửa tệp CI (tệp của người, G-2911-8). Phép kiểm chạy khoảng nửa giây cho 91 hồ sơ
  (đo `rang/ke.mjs`, cùng hàm của kit), nên chỗ chạy không làm chậm ai. Ba lối:
  - **khuyên — chủ kho thêm một bước vào việc `gate` của CI**; máy soạn sẵn đoạn bước trong mô tả PR. Việc `gate` là chỗ duy
    nhất trên CI có bộ kit (ci.yml dòng 180–185), mà phép kiểm đọc vùng tệp bằng chính hàm của kit;
  - `make check`: CI không chạy `make check` nguyên; việc `quick` chạy `make check-quick` và không tải bộ kit (ci.yml dòng 34),
    nên trên CI phép kiểm chỉ in «không có kit — bỏ qua» và không chặn gì.
    Nó chỉ chạy ở máy có cài kit. Thêm đích vào `Makefile` hay `mk/` còn làm lát lên hạng T3 (vùng T3, mức high);
  - chỉ trong lượt chấm và lượt ghim của hồ sơ này: tệp dời chỗ lại làm hồ sơ mất bộ lọc âm thầm như 17/11.

## Thứ tự và máy

1. Ban ngày, không cần máy: viết `rang/doc-ci.mjs`, `rang/kiem-vung.mjs`, sửa bộ vá giữ kiểu viết, khai vùng.
2. Tính lại tập miễn phí trên main lúc làm.
3. Lượt chấm của lát: lệnh nhỏ, chỉ đọc hay chạy trên bản chép; E2 đọc CI bằng `gh`. Không phép nào là cả bộ.
4. Làn ghim riêng hai hồ sơ của (b), một lần: ước khoảng 40 phút máy với lối K (số làn 28/11: hai hồ sơ 62,5 phút, bớt 35,3
   phút của hai phép nặng, cộng ba bộ chung 14,4 phút). Làn chạy sau khi GitHub xong trên đúng bản. Hồ sơ của tập miễn phí vào diff mà không cũ.
5. Đề xuất thứ tự hai lát: **lát này trước**, vì nó bớt máy cho mọi làn ghim sau, kể cả làn ghim của lát 2. Hai lát không chạy
   máy cùng lúc; hàng lộ trình luôn được máy trước. Mỗi lát một nhánh từ main, không dựng chồng.
6. Không đẩy gì trước khi G soi thẻ; mọi lần xin máy theo LUAT.

## Câu hỏi cho chủ kho

- **«ba phép nặng»** (b): K, R hay N. Khuyên K.
- **«phép chạy cả bộ»** (d): hợp vùng các phép khác, hay để nguyên. Khuyên hợp vùng.
- **«chỗ chạy phép chặn»** (d): anh thêm một bước CI (máy soạn sẵn), `make check`, hay chỉ trong lượt chấm của hồ sơ này.
  Khuyên bước CI do anh thêm.

  **Sau Cổng Phạm vi (29/11), lối ci-may.** Anh chọn bước CI, rồi bảo máy thêm («Thêm bước CI vào ci.yml giúp tôi», sổ
  `d-20261129T051945Z-29`). Từ đó PR mang chính bước ấy, và phép chặn đo: trong khoảng commit, `.github/workflows/` chỉ đổi
  `ci.yml`, chỉ thêm đúng hai dòng của bước, bước đứng sau bước tải kit và không được phép đỏ. Câu «máy không sửa tệp CI» ở
  trên là của lối ci, không còn áp cho PR này. Các chỗ phải theo lời ấy kê ở `bang-lop-ci-may.tsv`.

## Ngoài lát này

- Phần (a) và (c): lát `luat-cham-va-bai-do-hong`.
- Thu hẹp vùng rộng có sẵn (`**`, `src/**`) của 45 hồ sơ, ví dụ E12/E13 `**` của `bo-kiem-chung-khi-dang-nhap`. Việc này đổi
  nghĩa từng phép; để một hàng riêng nếu chủ kho muốn.
- `ci.yml` dòng 39, 92 (bỏ điều kiện nháp của bộ nặng): việc của chủ kho (A6).
- Việc của kit: dấu «đang ghim» cho phép đo; ghim theo phép bị chạm thay vì cả hồ sơ; các ghi chú K1–K5.
