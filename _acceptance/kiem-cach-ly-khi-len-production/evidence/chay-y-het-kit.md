# Vòng chấm 1 chạy y hệt kit — ba dòng chứng minh

Lượt: wf_112bbc95-080 · sha chấm ac3320eb31e633a166078e38315a7664ddc033b4 · kit feature-loop 3.9.0

## 1. Script chấm chép bằng script của kit

```
4da9d53a81ab803e990f6cd63aa007ca853ff18dea0750a5004bdc9e06d3df35  <plugin-cache>/feature-loop/3.9.0/workflows/acceptance-verify.js
4da9d53a81ab803e990f6cd63aa007ca853ff18dea0750a5004bdc9e06d3df35  .acceptance-runs/kiem-cach-ly-khi-len-production/acceptance-verify.js
```

## 2. Script chấm không đọc hai khoá ảnh chụp; tệp đối số còn nguyên trên đĩa

```
grep -c 'thuocChup\|cayChup' acceptance-verify.js → 0
fc32d8e9ad6f0cdb9a7b9b5457ae62909ec74294a07d05abf9b3e9c2168f235f  _acceptance/kiem-cach-ly-khi-len-production/s4-args.json
```

thuoc-vat.mjs và luat-san-pham.cjs đọc hai khoá ấy từ tệp đối số trên đĩa (tệp trên, không sửa sau khi sinh).

## 3. Đối số đưa vào Workflow, trừ hai khoá ấy, giống từng giá trị tệp kit sinh

Rút `args` của lời gọi Workflow từ nhật ký phiên, so với `s4-args.json` bỏ `thuocChup`, `cayChup`; cả hai in JSON khoá sắp xếp:

```
python: a == k → True
diff args-kit-tru-hai-khoa.json args-da-dua.json → (rỗng)
diff thoát 0
```

## Ghi chú khi commit

Lúc commit, hook `end-of-file-fixer` của kho thêm đúng một byte `\n` vào cuối `s4-args.json`, sau khi `thuoc-vat.mjs`
và `luat-san-pham.cjs` đã đọc tệp. Bản đã commit có sha256
`ad12ba280ce9f5d4811b5466ff0eab780151ba27a803a486995603324f878265`. Bỏ byte cuối ấy thì sha256 là
`fc32d8e9ad6f0cdb9a7b9b5457ae62909ec74294a07d05abf9b3e9c2168f235f`, đúng bản kit sinh, và JSON hai bản bằng nhau.
