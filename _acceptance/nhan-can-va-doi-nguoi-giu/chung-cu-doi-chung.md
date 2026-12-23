# Chứng cứ đối chứng cho vòng 6 (luật 35)

Hai ca e2e-db có thể đỏ trong E15 của vòng 6 mà không do 18d. Tệp này gom căn cứ để bên chấm và người ký Cổng 2 xét theo
luật 35: lượt chỉ đỏ đúng ca ấy, và mốc main cũng đỏ ca ấy, thì không tính vào hàng (G, 20/12; tiền lệ DT-7 lượt 4).
Cây chấm vòng 6: `3cc639a52` (main `ea4860b8b` + DT-8 `4383634d2` + 18d).

## 1. mo-khoa-tren-man — `tests/e2e-db/khoa-ban-giao.spec.ts:274`

Lỗi của main, nằm ngoài vùng 18d: bấm Escape mà menu vẫn mở (`toHaveCount(0)` trên `getByRole('menu')`, hết 20 s ở
dòng 144).

| Khi | Cây | Máy, tải | Khổ | Kết quả |
|---|---|---|---|---|
| 19/12 05:25Z | main `2c97ea4cc` (CM-6) | M6-01 | 1440 | đỏ thật trên main (sổ đợt, dòng CM-6) |
| 19/12 17:40Z, 18:50Z | main `bc32c803d` | M6-01, retries=0 | 414, 1024, 1440 | đỏ ở cả hai vòng đối chứng |
| 20/12 05:05Z | main `eb6aa942e` và 18d `9e0be83f1` | Mini M6, 2,1–2,8 | 414, ×5 | 4/5 mỗi bên, cùng lần lặp, cùng lỗi |
| 20/12 19:47Z | 18d `010f8632f` | Mini M6, yên, 3,0 | 1024, ×5 | 5/5 |
| 20/12 20:54Z | 18d + DT-8 `3cc639a52` | Mini M6, 3,2 | 1024, ×5 | 4/5 (lần lặp 2 đỏ, cùng lỗi dòng 144) |

Lượt thử trọn trước s4 ở `3cc639a52` (mảnh 1/2 trên Mini M6) cũng đỏ đúng ca này ở 1024.

## 2. busy-save — `tests/e2e-db/khung-luoi-3.spec.ts:734` [1440]

Đỏ khi máy tải: «"«Lưu · chủ nhà» sent no write at 1440"» (dòng 772).

| Khi | Cây | Máy, tải | Kết quả |
|---|---|---|---|
| 20/12 05:05Z | main `eb6aa942e` và 18d `9e0be83f1` | Mini M6, 3,0 | 3/3 mỗi bên |
| 20/12 20:55Z | 18d + DT-8 `3cc639a52` | Mini M6, 4,9 | 5/5 |

Lượt thử trọn trước s4 ở `3cc639a52` đỏ ca này một lần, lúc Mini M6 đang chạy việc của dãy C.

## Nhật ký

Trong `.acceptance-runs/nhan-can-va-doi-nguoi-giu/` của worktree làn (không vào kho):
`lap5-chap-chon-1947-*.log`, `lap-r6thu-2054-*.log` (kèm `.tai`), `e15-chia/manh-1.log`. Đối chứng main 19/12:
`cm6-m601-20261219/` trên M6-01. Dòng sổ đợt: `.acceptance-runs/dieu-phoi-studio/LUAT.md`, các dòng 19/12 05:25Z,
17:40Z, 18:50Z và 20/12 05:05Z.

## Sau vòng 6 (REJECT trên E15, đỉnh `ddd993cbf`)

Ca đỏ ở vòng 6, chạy riêng trên Mini M6-01 (21/12 03:08–03:22Z, `--workers=1 --retries=0`, tải 1′/5′/15′ ghi trước mỗi
lần). main là `847db93ac`, chạy qua ssh. Nhánh 18d là `0fa1aded0`, chạy qua may-phu trong khe phu-2; mã giống `ddd993cbf`.

| Ca | Vòng 6 | main | 18d |
|---|---|---|---|
| `dong-hop-xoa.spec.ts:482` [360] | đỏ trên M6-01: «dong-da-xoa light», axe `color-contrast: div[data-title=""]` | đỏ 2/3, cùng lỗi; tải 0,8–2,5 | xanh 3/3 (20,6–23,6s); tải 2,0–2,8 |
| `cach-ly.db.test.ts` E9b «control: an unchanged copy passes with 70 cases» | hết trần 300s (436s); Studio tải 28,37 trước lượt | xanh 174s; tải 3,1 | xanh 174s; tải 2,5 |
| `cach-ly.db.test.ts` E9b «a deleted, two harmless and an unparsable break file are each named» | hết trần 300s (407s) | xanh 171s; tải 3,2 | xanh 172s; tải 2,1 |

- `dong-hop-xoa:482` [360] đã có trong sổ đợt từ trước: LUAT.md 19/12 21:15Z ghi nó «đỏ 1/2 do axe color-contrast,
  cũng đỏ trên chính nền main 535e52d6e → ca chập chờn của nền, không do 18d».
- Hai ca E9b cũng đã hết giờ ở lượt thử `3cc639a52` (Studio tải 12–13), rồi xanh 3/3 khi chạy riêng trên máy yên.
- «gop-manh: … thiếu 551» là lỗi của cách đo, không phải ca đỏ. Danh sách ca lập trên Studio, nơi bộ nhớ đệm biên dịch
  của Playwright đã cũ, nên ghi sai số dòng: `app-shell-doi-san.spec.ts` «the company name in the top bar…» ra dòng 80,
  trong khi ở mọi commit ca này nằm ở dòng 102. Chạy lại với `PWTEST_CACHE_DIR` trỏ thư mục mới thì ra 102. Mảnh 1
  chạy trên M6-01 với bộ đệm sạch nên khoá ghép lệch đúng 551 ca. Mọi ca đều đã chạy.
- Ghi chú đo vòng: dòng `gio-may` vòng 6 ghi `phan_tram_tuan: 95.94`. Đó không phải hạn mức tuần của tài khoản: lúc
  ấy get_usage ghi tuần khoảng 36–37%. Lần sau đọc hạn mức tuần bằng get_usage, không đọc từ trường này.
