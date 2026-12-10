# Thời gian của xlsxOf trên tệp 1.600.000 dòng — căn cứ cho CHILD_LIMIT_MS

Mỗi dòng là một lần `npx tsx _acceptance/xlsx-sinh-lenh-con-treo/rang/bam.mts 1600000` trên Mac Studio (node v24.16.0),
ngày 2026-12-10. Thời gian là của cả hàm `xlsxOf` (dựng XML, nén các phần nhỏ trong tiến trình, nén phần lớn trong lệnh
con), nên lớn hơn thời gian của riêng lệnh con.

| Lúc (UTC) | Mã | Máy đang chạy gì | Thời gian |
|---|---|---|---|
| ~02:40 | trước khi sửa | đường nền của vòng (make check, build, e2e) | 17 723 ms |
| ~02:41 | trước khi sửa | đường nền của vòng | 16 106 ms |
| ~02:42 | trước khi sửa | đường nền của vòng | 32 588 ms |
| ~02:43 | trước khi sửa | đường nền của vòng | 29 510 ms |
| ~02:47 | sau khi sửa | đường nền của vòng | 4 491 ms |
| ~02:55 | sau khi sửa | đường nền của vòng (e2e) | 12 938 ms |

Lần chậm nhất là 32,6 giây, khi đường nền chạy song song. Giới hạn 90 giây cho khoảng 2,8 lần dư so với lần chậm nhất, và
nằm dưới giới hạn 120 giây của ca vitest. E5 in thời gian của hai ca 1.600.000 dòng cạnh giới hạn ở mỗi lượt chấm.
