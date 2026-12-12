# Tham khảo cho ho-so-can

Lệnh references của plugin viết trang này từ design/references/ho-so-can.json; sửa bản ghi, đừng sửa trang này.

Câu hỏi: Đầu chủ mở một căn cạnh Bảng hàng thì phải thấy gì trước, và đọc hết hồ sơ một căn dài ra sao?

- sản phẩm: Các sàn mà đầu chủ Việt Nam đăng và đọc tin bày trang một căn ra sao: giá, diện tích, số phòng đứng ở đâu?
- nghiên cứu: Nghiên cứu khả dụng nói gì về phần tóm tắt các thông số chính ở đầu trang, và về phần gập được trong một trang dài?
- kit: Khối nào của ReUI bày một bản ghi trong tấm bên cạnh, và nó đặt gì ở đầu tấm?
- thư viện màn: Các công cụ quản lý khách hàng thật bày hồ sơ một bản ghi cạnh danh sách ra sao: các phần có gập được không?

Nguồn: sản phẩm 2, nghiên cứu 2, kit 2, thư viện màn 3, người dùng 0. Rộng.

## Mẫu chung

Từ 2 nguồn độc lập trở lên, đặt cạnh design/patterns/ho-so-can.md.

- **anh-va-gia-dau-ho-so** (trùng, dòng 25: «Một căn một hồ sơ, đọc từ trên xuống: thấy căn (ảnh), biết giá và tình trạng»): Mở một căn thì thấy ảnh trước, rồi ngay sau là giá. Nguồn: Batdongsan.com.vn, Nhà Tốt (Chợ Tốt), @reui.
- **so-chinh-canh-gia** (khác, dòng 38: «Tóm tắt: trạng thái, giá chào, nơi»): Ngay cạnh giá là các số chính của căn: diện tích và số phòng ngủ, trên cùng một hàng; bảng đầy đủ bên dưới vẫn nhắc lại. Nguồn: Batdongsan.com.vn, Nhà Tốt (Chợ Tốt), Baymard Institute. Câu hỏi reference-ho-so-can-so-chinh-canh-gia: chờ chủ repo.
- **phan-gap-duoc** (thiếu): Mỗi phần của hồ sơ gập được bằng cách bấm tên phần; mở hết khi mới mở hồ sơ. Nguồn: Twenty, HubSpot, Pipedrive, Nielsen Norman Group, @reui. Câu hỏi reference-ho-so-can-phan-gap-duoc: chờ chủ repo.

## Ý

Chỉ từ một nguồn, để riêng: không hỏi gì về chúng.

- **dau-dinh-khi-cuon**: Khi cuộn, đầu trang dính lại với tên, giá và một dải ngăn tới từng phần. Nguồn: Nhà Tốt (Chợ Tốt).
- **tien-ich-quanh-can**: Trang một căn có tiện ích quanh căn (trường học gần đó) và điểm khu vực. Nguồn: Nhà Tốt (Chợ Tốt).

## Nguồn

- **batdongsan**, sản phẩm: Batdongsan.com.vn, https://batdongsan.com.vn/ban-can-ho-chung-cu-duong-dien-bien-phu-vinhomes-central-park/sieu-hot-ban-3pn-3-116m2-gia-11-7-ty-btp-pr46613373 (2026-12-12, công khai). Trang một căn: ảnh đầu trang, rồi tên tin và địa chỉ, rồi ngay dưới là một hàng ba số chính «Khoảng giá · Diện tích · Phòng ngủ» (giá kèm giá mỗi m²). Bảng «Đặc điểm bất động sản» phía dưới nhắc lại cả ba.

  ![batdongsan](ho-so-can/batdongsan.png)

- **nhatot**, sản phẩm: Nhà Tốt (Chợ Tốt), https://www.nhatot.com/mua-ban-can-ho-chung-cu-quan-10-tp-ho-chi-minh/135601627.htm (2026-12-12, công khai). Trang một căn: ảnh đầu trang, tên tin, dòng «3 PN · Chung cư», rồi một hàng «giá · giá mỗi m² · diện tích». Khi cuộn, đầu trang dính lại với tên, giá và số phòng, kèm một dải ngăn Tổng quan, Đặc điểm, Mô tả, Bản đồ.

  ![nhatot](ho-so-can/nhatot.png)

- **baymard**, nghiên cứu: Baymard Institute, https://baymard.com/blog/spec-sheet-scannability (2026-12-12). Bài nghiên cứu về bảng thông số: bảng dài hơn hai màn thì nên có thêm phần tóm tắt các thông số chính ở đầu, và mọi thông số trong phần tóm tắt vẫn có mặt trong bảng đầy đủ; chỉ 3% trang bán hàng làm điều này. Bảng thông số đặt nhãn bên trái, giá trị bên phải.
- **nngroup**, nghiên cứu: Nielsen Norman Group, https://www.nngroup.com/articles/accordions-on-desktop/ (2026-12-12). Bài «Accordions on Desktop»: phần gập hợp với trang nhiều nội dung khi người đọc chỉ cần vài phần; tránh dùng khi họ cần gần hết nội dung, vì phải bấm mới thấy. Nếu dùng thì cho mở nhiều phần cùng lúc và giữ nguyên trạng thái mở hay gập tới khi người dùng đổi.
- **reui-crm-4**, kit: @reui, @reui/solution-crm-4 (2026-12-12). Khối mẫu của bộ linh kiện (giao dịch bán phần mềm, không phải căn): tấm bên phải mở từ danh sách, đầu tấm là giai đoạn và giá trị giao dịch, rồi nhóm người, dòng thời gian và việc. Ruột hồ sơ căn đã theo khối này.
- **reui-schedule-7**, kit: @reui, @reui/schedule-7 (https://reui.io/blocks/application/schedule) (2026-12-12). Khối mẫu của bộ linh kiện (ảnh nền tối, như trang khối của ReUI bày): thẻ sự kiện có ba phần, mỗi phần có mũi tên gập ở bên phải tên phần, dựng trên Collapsible của shadcn.

  ![reui-schedule-7](ho-so-can/reui-schedule-7.png)

- **mobbin-twenty**, thư viện màn: Twenty, https://mobbin.com/screens/02d0d302-bdc3-4b3c-bdda-7675ba46819e (2026-12-12). Tấm hồ sơ một công ty cạnh danh sách: các nhóm trường (General, Business, Contact, System) mỗi nhóm có mũi tên gập ở bên phải tên nhóm; nhãn bên trái, giá trị bên phải.

  ![mobbin-twenty](ho-so-can/mobbin-twenty.png)

- **mobbin-hubspot**, thư viện màn: HubSpot, https://mobbin.com/screens/d5ecef27-352b-42dc-b629-d961d3cf7a70 (2026-12-12). Tấm xem nhanh một liên hệ cạnh danh sách: mỗi phần (tóm tắt bản ghi, «About this contact») có mũi tên gập trước tên phần; việc của phần ở bên phải tên phần.

  ![mobbin-hubspot](ho-so-can/mobbin-hubspot.png)

- **mobbin-pipedrive**, thư viện màn: Pipedrive, https://mobbin.com/screens/6907b97b-8e65-4ed8-bb86-a775fdcdc2b9 (2026-12-12). Cột trái của trang một tổ chức: các phần Summary, Details, Deals mỗi phần có mũi tên gập trước tên; nút của phần (sửa, thêm) ở bên phải tên phần.

  ![mobbin-pipedrive](ho-so-can/mobbin-pipedrive.png)
