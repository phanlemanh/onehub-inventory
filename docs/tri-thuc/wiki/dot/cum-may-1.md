---
loai: dot
ma: [CM1, CM2, CM3, CM4, CM5, CM6, CM7]
nguon: [raw/2026-12-16-cum-may-studio-may-phu/do-va-toi-uu-cum-may.md]
cap_nhat: 2026-12-16
---
# Đợt cum-may-1: rút phút khoá chấm để máy phụ làm được việc cùng máy chính

Từ 09/12 tới 16/12/2026 một phiên của đợt studio đo cụm hai máy của kho: máy chính chạy đợt và giữ khoá chấm, máy phụ là máy mở rộng của nó. Mười một phép thử trên máy phụ cho thấy sức máy không phải chỗ nghẽn. Máy phụ chỉ bận khoảng một phần sáu thời gian của đợt, còn khoá chấm trên máy chính bị giữ quá nửa thời gian. Trong một lượt chấm, bộ bài trình duyệt chung chiếm khoảng bốn phần năm đồng hồ.

Phí đi theo ba đường. Bộ bài chạy quá mốc chờ của kit nên lượt không ra phán quyết, 17 trên 79 lần trong một tuần (CM1). Mỗi lần chạy dài hơn cần: một phần ba đồng hồ là các nhân máy chờ một chuỗi bài nối đuôi (CM2), và chuỗi bài cơ sở dữ liệu chạy một tiến trình trên một Postgres (CM4). Và bộ bài chạy lại cả khi lần sửa không chạm thứ nó đọc (CM3).

Năm việc vào lộ trình thành hàng nền. CM1 khai mốc chờ cho bộ bài trình duyệt chung, làm được khi kho đã nhận kit 3.8.0. CM2 cắt chuỗi nối đuôi của bộ kiểm sinh từ sổ màn ra nhiều tệp; phép thử rút gần một phần tư đồng hồ, không bài nào đỏ. CM3 khai danh sách đường dẫn mà bộ bài trình duyệt đọc, kèm bài gác danh sách ấy và việc tách phép kiểm «dòng lệch trỏ hàng» ra khỏi bài trình duyệt, để lần sửa chỉ đổi giấy tờ không kéo bộ bài chạy lại. CM4 chia chuỗi bài cơ sở dữ liệu thành nhiều phần, mỗi phần một Postgres; phép thử rút hai phần năm đồng hồ, đủ số bài.

Việc thứ năm do giám sát đợt thêm: CM7 sửa bài đo khung chờ đang đỏ oan khi trang tải dần có hai khung chờ, vì mỗi ca đỏ oan là một lượt chấm phải chạy lại; chủ kho chưa nghe về việc này.

Hai việc chờ điều kiện. CM5 chạy bài trình duyệt trên bản build thay cho máy chủ dev: cộng với CM2 thì rút hơn nửa đồng hồ, nhưng chạm luật giữ dữ liệu nội bộ khỏi trang khách và lượt thử còn bài đỏ, nên chờ chủ kho quyết. CM6 cho phần máy của lượt chấm chạy trên máy phụ: chủ kho đã chọn hướng này, làm sau mốc 21/12, và cần kit có vòng tách lượt chấm trước.

Chủ kho chốt thứ tự: mốc chờ trước, rồi cắt chuỗi nối đuôi, rồi danh sách đường dẫn kèm bản tách. Ba việc không thành hàng vì là việc của người hoặc của kit: gộp hồ sơ nâng kit 3.8.0 sau đợt, dọn các bản sao thử trên máy phụ, và các đề nghị gửi sang kho kit.
