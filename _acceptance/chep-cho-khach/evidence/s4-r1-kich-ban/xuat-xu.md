# Xuất xứ kịch bản chấm — lượt 1 (run wf_9517085a-b49)

Lượt chấm chạy từ một BẢN SAO của kịch bản chấm của kit, chứ không gọi thẳng bản gốc. Lý do: tệp tham số máy sinh nặng 97 KB,
quá lớn để chép tay vào lệnh gọi. Bản sao khác bản gốc đúng ở MỘT chỗ: thêm một câu gán `args = <nội dung s4-args.json>;`
ngay trước dòng đọc tham số. Thân kịch bản giữ nguyên.

| Vật | sha256 |
| --- | --- |
| kịch bản gốc của kit (feature-loop 3.7.0) `/Users/manhphan/dev/delivery-loop/plugins/feature-loop/workflows/acceptance-verify.js` | 6d060b4272e4761f5970f99e6eccd82fab592e0d6861f5fe2abc918b23615a8c |
| tệp tham số máy sinh (`s4-args.json`, bản chép ở đây) | 344513e22633bbb472391b5116e7b5a92d70f7cda57857d9cbccf63137390f18 |
| bản sao đã chạy | 806d6e331fdedc2b758c1343103992900169e2b01cfab586b09eb1fb47886cfd |

- `kich-ban.diff` là diff thống nhất giữa bản gốc và bản sao: không dòng `-` nào, chỉ có các dòng `+` của câu gán.
- Kiểm lại: bỏ các dòng của câu gán khỏi bản sao thì được đúng bản gốc, từng byte.

## Hai tệp lớn không vào git

`s4-args.json` và `kich-ban.diff` nằm trong thư mục này trên máy chấm nhưng không vào git: bộ quét bí mật đọc
các mã băm tệp bên trong (dạng `"<tệp>": "<64 hex>"`) thành khoá, và móc sửa khoảng trắng cuối dòng làm đổi byte, tức
làm hỏng chính phép đối chiếu băm. Sổ bỏ qua của bộ quét thuộc vùng quản trị nên vòng này không sửa. Bằng chứng còn lại
trong git là bảng băm ở trên, cộng băm của bản diff: `5e48f6724f53dba71da2cf7f4caf2b9b7c6cc0176e8f56cab8c230f7c958cce6`. Dựng lại được: chạy lại lệnh tham số trên commit
42f29e8b và lệnh chép ở đầu tệp, rồi so băm.

## Bản diff rút gọn trong git

`kich-ban-rut-gon.diff` là `kich-ban.diff` giữ nguyên thân diff (dòng đầu, vị trí chèn, ngữ cảnh), riêng giá trị
gán `args` thay bằng một dòng trỏ «nội dung = s4-args.json, sha256 <băm>». Băm kịch bản gốc và bản sao ở bảng trên.
Dựng lại bản đầy đủ trên commit `42f29e8bca6bb64e905e885f141720146eafb57b`:

1. `node <feature-loop>/scripts/s4-args.mjs --slug chep-cho-khach --root . --out s4-args.json`. Trường
   `generated_at` mang giờ chạy nên băm chỉ khớp khi dùng đúng tệp tham số đã lưu trên máy chấm.
2. `L=$(grep -n "^if (typeof args === 'string') {" acceptance-verify.js | head -1 | cut -d: -f1)`, rồi
   `{ head -n $((L-1)) acceptance-verify.js; printf 'args = '; cat s4-args.json; printf ';\n'; tail -n +$L acceptance-verify.js; } > ban-sao.js`.
3. So băm `ban-sao.js` với dòng «bản sao đã chạy»; `diff` hai tệp cho lại bản đầy đủ.

Móc trước-commit của kho cắt dấu cách cuối dòng: một dòng ngữ cảnh rỗng của `kich-ban-rut-gon.diff` mất dấu cách đầu dòng, nên bản rút gọn để đọc, không để áp bằng `patch`. Bản đầy đủ dựng lại theo ba bước trên.
