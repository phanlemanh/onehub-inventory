# Hai lỗi có sẵn trên bản đang chạy, đo lại ngày 31/12

Bài: `tests/db/nap-tep-cot-la-loi-cu.db.test.ts`, gọi ba cửa nạp tệp thật trên Postgres. Cùng một tệp bài, chạy trên hai mã.

| Ca | Mã `b1417f4db` | Mã của hàng này |
| --- | --- | --- |
| Cột giá lấy ra rồi bỏ: không giá nào được ghi | đỏ | xanh |
| Cột giá lấy ra rồi giữ làm trường riêng: không giá nào được ghi | đỏ | xanh |
| Để yên cột giá: giá vẫn vào như trước (đối chứng) | xanh | xanh |
| Cột của trường đã ngừng dùng, không ai trả lời: không mở lần nạp, không ô nào nằm lại | đỏ | xanh |

Câu lỗi trên `b1417f4db`, lượt 19:15:

```
AssertionError: prices of a column the person dropped: expected [ '6000000000', '7000000000', …(1) ] to deeply equal [ null, null, null ]
AssertionError: prices of a column the person moved to a field: expected [ '6000000000', '7000000000', …(1) ] to deeply equal [ null, null, null ]
AssertionError: cells kept of a column nobody answered: expected [ 'Nguyễn Văn Mẫu 0900 000 001', …(2) ] to deeply equal []
Tests  3 failed | 1 passed (4)
```

Lỗi thứ ba lượt soát tìm ra (kẹt ở bước Áp khi mở hai trang) không có trên `b1417f4db`: ở đó máy đưa cột vào trường cũ và không chặn.
Nó chỉ có ở mã giữa chừng của hàng này; bài đo là «two tabs with one file» trong `tests/nap-tep-cot-la.test.ts`.

Chạy lại: trải `git archive b1417f4db` ra một thư mục, chép `tests/db/cot-la-cua.ts` và tệp bài vào `tests/db/`, rồi
`DB_LANE=<lane> DB_PORT=<cổng> npx vitest run -c vitest.db.config.ts tests/db/nap-tep-cot-la-loi-cu.db.test.ts`.
