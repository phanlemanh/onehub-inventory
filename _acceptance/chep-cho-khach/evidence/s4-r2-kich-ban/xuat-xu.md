# Xuất xứ lượt chấm vòng 2 — chạy từ bản sao của kịch bản kit

Vòng 2 chấm đầu nhánh `8a1f2a0a3af700476ce28091a560638c3c251344` bằng bản sao của kịch bản chấm của kit, cùng cách
với vòng 1 (xem `../s4-r1-kich-ban/xuat-xu.md`): bản sao khác bản gốc đúng ở MỘT chỗ, thêm câu gán
`args = <nội dung s4-args.json>;` ngay trước dòng `if (typeof args === 'string') {`. Tham số sinh bằng `--no-carry`
(vòng sửa sau REJECT chạy lại đủ).

| Vật | sha256 |
| --- | --- |
| kịch bản kit `acceptance-verify.js` (feature-loop 3.7.0) | 6d060b4272e4761f5970f99e6eccd82fab592e0d6861f5fe2abc918b23615a8c |
| tệp tham số máy sinh (`s4-args.json`) | 99d9d7dd085b336d227c4d95e510e63c35733757e4567b937cced694dfe2991e |
| bản sao đã chạy | 06c1c9f7296000780832f775a8801a09bce06b7bc102162279e844ddcf8f5043 |
| diff bản gốc → bản sao (`kich-ban.diff`) | 389dcf5ecfccb8938b27ef97e6bc6ff17746ef315e76a72068ff432b0ea1a9ee |

Băm kịch bản kit trùng vòng 1: không lệch kịch bản giữa hai vòng. `kich-ban.diff` không có dòng `<` nào (không xoá
dòng gốc nào). `s4-args.json` và `kich-ban.diff` ở lại trên máy chấm, không vào git, cùng lý do ghi ở vòng 1.

## Bản diff rút gọn trong git

`kich-ban-rut-gon.diff` là `kich-ban.diff` giữ nguyên thân diff (dòng đầu, vị trí chèn, ngữ cảnh), riêng giá trị
gán `args` thay bằng một dòng trỏ «nội dung = s4-args.json, sha256 <băm>». Băm kịch bản gốc và bản sao ở bảng trên.
Dựng lại bản đầy đủ trên commit `8a1f2a0a3af700476ce28091a560638c3c251344`:

1. `node <feature-loop>/scripts/s4-args.mjs --slug chep-cho-khach --root . --no-carry --out s4-args.json`. Trường
   `generated_at` mang giờ chạy nên băm chỉ khớp khi dùng đúng tệp tham số đã lưu trên máy chấm.
2. `L=$(grep -n "^if (typeof args === 'string') {" acceptance-verify.js | head -1 | cut -d: -f1)`, rồi
   `{ head -n $((L-1)) acceptance-verify.js; printf 'args = '; cat s4-args.json; printf ';\n'; tail -n +$L acceptance-verify.js; } > ban-sao.js`.
3. So băm `ban-sao.js` với dòng «bản sao đã chạy»; `diff` hai tệp cho lại bản đầy đủ.
