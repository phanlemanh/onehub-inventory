# Xuất xứ lượt chấm vòng 3 — chạy từ bản sao của kịch bản kit

Vòng 3 chấm đầu nhánh `a75b864f71f8fa943b4726be6853dac5b3859c87` bằng bản sao của kịch bản chấm của kit, cùng cách
với vòng 1 (xem `../s4-r1-kich-ban/xuat-xu.md`): bản sao khác bản gốc đúng ở MỘT chỗ, thêm câu gán
`args = <nội dung s4-args.json>;` ngay trước dòng `if (typeof args === 'string') {`. Tham số sinh bằng `--no-carry`
(vòng sau BLOCKED ở vòng 2, chạy lại đủ).

| Vật | sha256 |
| --- | --- |
| kịch bản kit `acceptance-verify.js` (feature-loop 3.7.0) | 6d060b4272e4761f5970f99e6eccd82fab592e0d6861f5fe2abc918b23615a8c |
| tệp tham số máy sinh (`s4-args.json`) | f3937eae425814ed7a5547066ceb18ca2d4e7200e4499133ffe869aae3da185d |
| bản sao đã chạy | 6b7f74355aa0994bb8270c62dce5802f6af5888455be862a81d8ef77e4554981 |
| diff bản gốc → bản sao (`kich-ban.diff`) | 25f87d14ab987c3013ee0dd07fc1a0c36290ce5e01c5eb2fa2a701af9cd987ae |

Băm kịch bản kit trùng vòng 1 và 2: không lệch kịch bản giữa ba vòng. `kich-ban.diff` không có dòng `<` nào (không xoá
dòng gốc nào). `s4-args.json` và `kich-ban.diff` ở lại trên máy chấm, không vào git, cùng lý do ghi ở vòng 1.

## Bản diff rút gọn trong git

`kich-ban-rut-gon.diff` là `kich-ban.diff` giữ nguyên thân diff (dòng đầu, vị trí chèn, ngữ cảnh), riêng giá trị
gán `args` thay bằng một dòng trỏ «nội dung = s4-args.json, sha256 <băm>». Băm kịch bản gốc và bản sao ở bảng trên.
Dựng lại bản đầy đủ trên commit `a75b864f71f8fa943b4726be6853dac5b3859c87`:

1. `node <feature-loop>/scripts/s4-args.mjs --slug chep-cho-khach --root . --no-carry --out s4-args.json`. Trường
   `generated_at` mang giờ chạy nên băm chỉ khớp khi dùng đúng tệp tham số đã lưu trên máy chấm.
2. `L=$(grep -n "^if (typeof args === 'string') {" acceptance-verify.js | head -1 | cut -d: -f1)`, rồi
   `{ head -n $((L-1)) acceptance-verify.js; printf 'args = '; cat s4-args.json; printf ';\n'; tail -n +$L acceptance-verify.js; } > ban-sao.js`.
3. So băm `ban-sao.js` với dòng «bản sao đã chạy»; `diff` hai tệp cho lại bản đầy đủ.

## Lần gọi 10:46Z bị dừng — không phải một vòng chấm

Lần gọi đầu của vòng 3 (wf_041e60d6-2f4, khoảng 10:46Z) bị dừng theo lệnh giám sát đợt (G-1112-71) khoảng 12 phút sau,
trước khi có kết quả: máy chưa rảnh thật (đợt khác giữ khoá đo nền, tải máy 15) nên bộ e2e sẽ lại quá trần 30 phút. Lần
dừng không ghi dòng nào vào sổ chạy và không đổi hồ sơ. Trước khi gọi lại, bài «AC-8 · record and card agree…» của
`tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts` (đỏ ở thư mục của dãy khác) chạy riêng ở khổ 414 và 360 trong thư mục này:
4 passed (33 giây). Sau đó nhánh nhận bản gộp main mới, nên vòng 3 được gọi lại trên đầu mới với tham số sinh lại và bản sao chép lại (băm ở bảng trên là của lần gọi lại, xem mục cuối).

## Lần gọi chấm thật của vòng 3

Gọi lúc 13:10:55Z (wf_2db57fff-d10) trên đầu nhánh `a75b864f71f8fa943b4726be6853dac5b3859c87`, nhánh chứa main `6cb8e779` (bản gộp main
commit sau khi kiểm kiểu, kiểm định dạng và trọn bộ kiểm đơn vị xanh: 323 tệp, 4659 bài). Tải 1 phút lúc bắt đầu:
10.87 trên 14 lõi (ngưỡng giám sát đợt đặt dưới 9, G-1112-93). Nguồn điện: AC Power. Lượt máy s4 giữ từ 12:44:52Z.
Tham số sinh lại bằng `--no-carry` trên đầu này; bản sao kịch bản chép lại cùng cách; băm ở bảng trên là của lần gọi
này.
