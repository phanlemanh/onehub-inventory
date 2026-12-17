# Bài kiểm khung chờ («cho-tai») cũng đỏ trên `main` không có mã của hàng này

- Cây đo: `main` ở `b2e1da01d2df4d6f61ef83b14e79f664df821595`, Mac mini, tối 2026-12-17, lượt trọn bộ kiểm có đăng nhập.
  Bàn M6 chạy; phiên NT-G đọc lại trace.
- Kết quả giám sát báo: 1.655 bài đạt, 5 bài đỏ.
- Ba bài đỏ thuộc họ «cho-tai»: co-phien-360 contacts (bài phá vùng), co-phien-360 inventory, co-phien-414 contacts. Cả ba
  trace đều có «resolved to 2 elements».
- Hai bài đỏ còn lại là lỗi khác: `anh-can.spec.ts:349` ở 360 và 1440. Trace của chúng không có câu ấy; nguyên nhân chưa rõ.
- Chạy lặp trên Mac mini trước đó, hai bài ở 360 và 414, mỗi bài 10 lần: `468e2cc08` đỏ 28/40; bản gộp thử với NT-C ở
  `255f7f2ad` đỏ 26/40. Cả 54 lần đỏ đều có câu ấy trong trace.
- Còn thiếu: hai lần đỏ trong lượt trọn của bản gộp thử ấy không có trace. Vì sao có hai khung chờ cùng lúc thì chưa biết.
