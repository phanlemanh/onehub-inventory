# Bản phạm vi đợt cum-may-1: rút phút khoá chấm của cụm máy chính và máy phụ

Từ 09/12 tới 16/12/2026 một phiên của đợt studio đo cụm hai máy của kho. Kết luận: sức máy không phải chỗ nghẽn; chỗ
nghẽn là một khoá chấm nối tiếp trên máy chính, và trong một lượt chấm bộ bài trình duyệt chung chiếm khoảng bốn phần
năm đồng hồ. Chủ kho nói ngày 16/12, khi được hỏi có đưa các việc của kho vào lộ trình bằng một PR không: «Có, mở PR».

Bảy mã dưới đây đều là việc phát triển. Mã CM7 do giám sát đợt studio thêm ngày 16/12 từ số đo của hàng 18b; chủ kho
chưa nghe về nó. Các hàng không đứng trên dữ liệu của nhau nên dáng cắt là làn vá; thứ tự chủ kho
chốt ngày 16/12 là CM1, CM2, rồi CM3. Hai mã chưa cắt được thành hàng: CM5 chờ chủ kho quyết, CM6 chờ một vòng của kit.

<!-- <<<PHAM-VI-MA -->

```
dot: cum-may-1
dang: lan-va
nguon: wiki/dot/cum-may-1.md#2c2c6ea822c1b1b3b663005afbba7dd745ec0a10

- `CM1` — lượt chấm chờ bộ bài trình duyệt chung quá 30 phút mà vẫn ra phán quyết
- `CM2` — cắt chuỗi nối đuôi một tiến trình của bộ kiểm sinh từ sổ màn
- `CM3` — lượt sửa không đổi tệp bộ bài trình duyệt đọc thì không chạy lại bộ ấy; danh sách tệp có bài gác
- `CM4` — chuỗi bài cơ sở dữ liệu chạy chia phần, mỗi phần một Postgres
- `CM5` — bộ bài trình duyệt chung chạy trên bản build thay cho máy chủ dev
- `CM6` — phần máy của một lượt chấm chạy trên máy phụ
- `CM7` — bài đo khung chờ thôi đỏ oan khi trang đang tải dần có hai khung chờ
```

<!-- PHAM-VI-MA>>> -->
