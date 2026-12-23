# Thiết kế: bài cơ sở dữ liệu của CI chia làm hai phần

Viết theo `main` `baa0d969c`, ngày 23/12/2026. Không chạm màn nào. Thay bản ba luồng viết cùng ngày.

## Kết quả cần có

Phần cơ sở dữ liệu của CI không còn hết giờ khi DT-9, NT-D và DT-11 vào `main`, vẫn chạy đủ mọi bài. Hạn 90 phút giữ nguyên.

## Số đo

Giờ của cả phần ở mười lượt chạy trọn, lấy từ GitHub:

| Lượt | Cả phần |
| --- | --- |
| #422 (DT-9) | 88 phút |
| #410 (NT-D) | 49 và 76 phút |
| #417 | 74 phút |
| #419 | 62 phút |
| #420 (DT-11, phần đầu) | 48 phút |
| `main`, bốn lượt xanh 21 tới 23/12 | 45 tới 74 phút |

Ở lượt 88 phút: chuẩn bị máy khoảng 2,7 phút, cách ly 4,3 phút, bài cơ sở dữ liệu 81 phút.

### Mỗi cách chia ra bao nhiêu phút, trên máy chậm như lượt 88 phút

| Cách chia | Riêng DT-9 | Khi DT-9, NT-D, DT-11 đều ở `main` |
| --- | --- | --- |
| Để nguyên một phần | 88 (đo thật) | 94 tới 100 |
| Tách riêng cách ly | 7 và 83 | 7 và 90 tới 96 |
| Chia đôi tệp bài, cách ly đi với nửa 2 | 44 và 46 | 54 tới 58 và 43 tới 45 |

Mọi số ngoài ô «đo thật» là số tính: cộng giờ từng tệp mà vitest in ở lượt ấy; tệp chỉ có ở nhánh khác thì quy về cùng tốc độ máy bằng trung
vị tỉ số của các tệp chung. Chưa lượt CI nào chạy theo cách mới.

Tách riêng cách ly không đủ, vì bước ấy chỉ là 4,3 trong 88 phút.

Sau khi ba hàng vào, thêm từ một tới tám tệp mới, mỗi tệp một phút, có thể làm đổi chỗ các tệp nặng. Thử 20.000 cách chen: phần dài hơn thường ở
55 tới 58 phút, 95% cách chen không quá 65, xấu nhất 76. Vẫn dưới hạn 90.

## Cách làm

```text
Hôm nay     cach-ly-bai-db : chuan-bi → cach-ly → mọi tệp bài
Sau         bai-db-1       : chuan-bi → tệp lẻ            máy 1, Postgres riêng
            cach-ly-bai-db : chuan-bi → cach-ly → tệp chẵn máy 2, Postgres riêng
                       ↘ dem đọc cả hai báo cáo, như đang đọc tám phần trình duyệt
```

1. **Chia theo thứ tự tên, lẻ và chẵn.** Đúng cách tám phần trình duyệt đang chia. Danh sách đọc từ thư mục lúc chạy, nên tệp mới tự rơi vào một
   nửa. Không có danh sách nào phải nhớ cập nhật.
2. **Hai bước mới trong `ci-db.sh`:** `bai-db-1` và `bai-db-2`. Bước `bai-db` cũ còn nguyên cho máy của dãy.
3. **Mỗi nửa vẫn chạy từng tệp một.** Các tệp có đo giờ không bị bài khác chạy cạnh làm sai số.
4. **Cách ly đi với nửa 2.** Nửa 1 nặng hơn ở tám trong mười lượt đã đo, một lượt hai bên ngang nhau.
5. **Phần có cách ly giữ tên `cach-ly-bai-db`.** Bộ kiểm của hồ sơ đã ký `sua-sau-gop-19a` tìm phần ấy theo tên.
6. **Tệp bị sót hay chạy hai lần** bị bắt ở hai chỗ: bài canh chạy trong `make check` so hai nửa với thư mục, và bước `dem` của CI đỏ khi một tệp
   không có ca nào đạt.
7. **Khi nào phải chia lại.** Hai nửa chạy trên hai máy nhanh chậm khác nhau tới 1,8 lần, nên so số phút hai bên không nói được gì. Mốc là phần
   dài hơn: báo cáo của một nửa quá 65 phút (cộng chuẩn bị và cách ly là khoảng 70) thì `dem` in cảnh báo ở trang của lượt CI. Với lượng bài sau
   ba hàng, mốc ấy tương đương một nửa gánh hơn 70% số giờ. Không làm đỏ, vì máy chậm không phải lỗi của PR.

### Dòng đổi trong `ci.yml`

```diff
-          - { phan: cach-ly-bai-db, buoc: "chuan-bi cach-ly bai-db", kho: "", nua: "" }
+          - { phan: bai-db-1, buoc: "chuan-bi bai-db-1", kho: "", nua: "" }
+          - { phan: cach-ly-bai-db, buoc: "chuan-bi cach-ly bai-db-2", kho: "", nua: "" }
-  # e2e-db-khoa holds the key and the two shortcuts and says whether the parts run; e2e-db-phan runs ten parts at
+  # e2e-db-khoa holds the key and the two shortcuts and says whether the parts run; e2e-db-phan runs eleven parts at
-            echo "e2e-db runs: ten parts"
+            echo "e2e-db runs: eleven parts"
```

Không dòng nào khác của `ci.yml` được đổi. Bản vá đầy đủ nằm ở `rang/ci-yml.patch`, viết sau khi duyệt; phép đo E8 so `ci.yml` với khối ở trên,
không với bản vá. Chủ kho áp bằng một lệnh trên nhánh của hàng này.

## Tệp

| Tệp | Đổi gì |
| --- | --- |
| `.github/workflows/ci.yml` | như trên; chủ kho áp |
| `db/scripts/ci-db.sh` | hai bước mới, và lệnh in danh sách tệp của một nửa |
| `db/scripts/ci-db-chia-phan.sh` | mười một phần; hai nửa nối đuôi trên Postgres thứ hai |
| `db/scripts/bai-do.sh` | nhận báo cáo của hai nửa |
| `tests/e2e-db/dem-giao-nhan.ts` | gộp hai nửa, bắt thiếu hay trùng, in cảnh báo quá dài |
| `mk/db.mk` | một chữ trong lời giúp: mười thành mười một phần |
| `tests/ci-db.test.ts`, `tests/dem-giao-nhan.test.ts`, `tests/bai-do.test.ts` | chỉ thêm ca |
| `tests/ci-yml-patch.test.ts`, `tests/ci-db-chia-phan.test.ts` | danh sách và số phần mới |

## Lối đã bỏ

- **Tách riêng cách ly:** phần còn lại vẫn 83 phút, và vượt 90 khi NT-D vào.
- **Ba luồng trong cùng một phần:** không phải sửa `ci.yml`, nhưng phải tự giao Postgres cho từng luồng, giữ một danh sách tệp đo giờ, và viết bộ
  bắt tệp treo. Nhiều mã hơn, và ba luồng tranh nhau bốn nhân của một máy.
- **Chia ba phần:** thêm một máy nữa mỗi lượt để bớt chừng 20 phút, trong khi phần trình duyệt lâu nhất đã 56 phút.
- **Nới hạn 90 phút:** không chữa gì, chỉ dời ngày hết giờ.

## Rủi ro

| Rủi ro | Xử lý |
| --- | --- |
| Một tệp ngầm dựa vào dữ liệu tệp khác để lại, nay nằm ở nửa kia | lượt CI trọn phải xanh (AC-6). Trọn bộ này đã chạy chia trên ba Postgres ở máy chấm ngày 23/12, không tệp nào phải chạy lại |
| Dãy C đang sửa ba dòng trong `ci-db-chia-phan.sh` | xin giám sát xếp thứ tự; hàng này ghép theo bản của dãy C |
| NT-D vào `main` trước hàng này | ở tốc độ của mười lượt đã đo, một tới ba lượt sẽ quá 90 phút; chạy lại phần ấy là cách chữa tạm |
| Hồ sơ đã ký đếm mười phần | bảng ở hợp đồng nêu từng phép đo; không sửa bằng chứng của hồ sơ nào |
