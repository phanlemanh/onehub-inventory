# Review findings: ma-can-khong-co-day (round 1)

## Trong hợp đồng

- **geoTree tách một phân khu thành hai nhánh khi tên phân khu trong danh mục có hai khoảng trắng liền nhau** — `src/modules/listings/ui/geo-tree.ts:128` · low · AC: AC-7
  Căn không có dãy được đếm theo wholeName(row[COMPLEX_FIELD]), tức đã gộp khoảng trắng. Nhánh phân khu dựng từ `known` lại gọi complexOf(project, place.complex) với tên thô: vòng `known` chỉ chuẩn hoá project và building, bỏ sót complex. Trình đọc tệp danh mục (catalog-file.ts readComplexes) chỉ trim() hai đầu, nên tên có hai khoảng trắng ở giữa vẫn vào được danh mục.  Đã chạy lại bằng tsx: dự án P, phân khu «Khu  A» (hai khoảng trắng), một căn ở LK01 và một căn không dãy. Cây trả về HAI nhánh phân khu: «Khu  A» count 1 (khoá `P›Khu  A`) và «Khu A» count 1, loose (khoá `P›Khu A`).  Hệ quả: người dùng thấy hai mục trông y hệt nhau, mỗi mục đếm thiếu. Bấm mục loose thì bộ lọc so bằng wholeName nên hiện cả 2 căn, lệch với số 1 trên nhánh. Bấm mục kia thì lọc theo tên dãy nên thiếu căn không dãy. Lỗi này do thay đổi của DT-9, vì trước đó cây không đếm theo tên phân khu của dòng.  Hướng sửa: tra và so tên phân khu bằng wholeName trong complexOf hoặc trong vòng `known`. Lưu ý giữ khoá place= cũ của các toà đã có. Mức thấp vì cần tên danh mục gõ thừa khoảng trắng mới lộ.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Migration 067 viện dẫn quyết định 0092 không có trong kho; khoá «mỗi sàn một lượt khớp» không có trang quyết định**
    Người dùng thấy gì: Người dùng không thấy gì khác. Người bảo trì sau này không tìm được lý do vì sao mỗi sàn chỉ chạy một lượt khớp căn tại một thời điểm.
    Căn cứ: Không chạm tới dữ liệu hay thao tác của người dùng, nhưng dòng dẫn chiếu trong thay đổi cơ sở dữ liệu khó sửa sau khi đã gộp nên cần người cân nhắc trước khi gộp.
    file: `db/migrations/067_mot_can_mot_lan_chao_khi_khop.sql`
    severity: medium
    Đề xuất: known-limits

- **API trả matches-busy riêng, nhưng bốn màn ngoài màn nạp tệp vẫn báo «máy chủ lỗi»**
    Người dùng thấy gì: Khi sàn đang có một lượt khớp khác chạy, người thêm căn, sửa hồ sơ, khớp hay gán dự án có thể chờ lâu rồi nhận câu báo máy chủ lỗi, không biết chỉ cần bấm lại sau.
    Căn cứ: Không mất dữ liệu và bấm lại sau là được, chỉ xảy ra khi hai thao tác trùng lúc; câu báo sai nguyên nhân sửa sau được.
    file: `src/modules/listings/ui/add-row.tsx`
    severity: medium
    Đề xuất: known-limits

- **listingUnitCodes chép một phần luật unit-code-shown vào SQL và bỏ mã riêng của sàn cho căn không dãy**
    Người dùng thấy gì: Với căn không dãy mà sàn có mã riêng, tóm tắt lần nạp và nhật ký có thể gọi căn bằng mã khác mã đang hiện trên Bảng hàng, khó đối chiếu.
    Căn cứ: Chỉ gặp khi sàn đặt mã riêng cho căn không dãy, không mất hay lộ dữ liệu, và mở hồ sơ vẫn thấy đúng căn.
    file: `src/modules/listings/unit-codes.ts`
    severity: low
    Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay, không round-trip): «The inventory as readInventory gives it» dựng căn chờ có phân khu, thứ readInventory không bao giờ trả**
    Người dùng thấy gì: Một phần bài kiểm cho căn chờ khớp dùng dữ liệu mà hệ thống thật không bao giờ tạo ra, nên bài xanh chưa chắc chứng tỏ người dùng thấy đúng nhóm của căn chờ.
    Căn cứ: Không có lỗi nào được chỉ ra trên sản phẩm và không chạm dữ liệu; chỉ là độ tin của bài kiểm, sửa sau được với chi phí thấp.
    file: `tests/ma-can-khong-co-day-noi.test.ts`
    severity: medium
    Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): phép dò SQL «no query under src needs a unit to have a row» chỉ nhận một cách viết**
    Người dùng thấy gì: Phép kiểm chống việc căn không dãy bị biến mất khỏi kết quả chỉ bắt được một cách viết truy vấn, nên một thay đổi sau này viết kiểu khác có thể lọt.
    Căn cứ: Hiện người dùng chưa bị ảnh hưởng và không mất hay lộ dữ liệu; siết phép kiểm sau này rẻ.
    file: `tests/db/ma-can-khong-co-day.db.test.ts`
    severity: medium
    Đề xuất: known-limits

- **Hình dạng 5 (lớp đã tuyên thiếu một cột): E13 hứa «không chứa mã căn, số căn» trên căn đọc từ cơ sở dữ liệu, bài chỉ kiểm mã**
    Người dùng thấy gì: Bài kiểm chưa soát đủ rằng số căn không lọt vào nội dung gửi khách khi đọc từ dữ liệu thật; hiện mới soát ở một căn mẫu.
    Căn cứ: Chưa thấy số căn nào lọt ra, việc soát vẫn có ở một căn mẫu, và bổ sung phép kiểm sau này rẻ.
    file: `tests/db/ma-can-khong-co-day.db.test.ts`
    severity: low
    Đề xuất: known-limits

- **Hình dạng 4 (chiều đỏ không ghim thông điệp): ca phá E8-goi-y-thua-dau ghim tên bài thay vì câu lỗi**
    Người dùng thấy gì: Một ca phá thử chưa chứng minh chắc rằng bài kiểm đỏ đúng vì lỗi dấu ngăn thừa trong gợi ý tìm kiếm; người dùng không thấy gì khác.
    Căn cứ: Chỉ ảnh hưởng độ tin của một phép đo nội bộ, không chạm dữ liệu hay thao tác người dùng, sửa sau rẻ.
    file: `_acceptance/ma-can-khong-co-day/rang/pha-do.py`
    severity: low
    Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
