---
schema_version: 1
feature: Phép đo «số nhà không lộ ra trang khách» đọc chính phần trang khách nhận được, nên một trường nội bộ mới lọt ra ngoài thì phép đo đỏ ngay
slug: do-dau-ra-trang-khach
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [sdk]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-22
design_doc: docs/superpowers/specs/2026-12-22-do-dau-ra-trang-khach-design.md
---

# Acceptance Contract: do-dau-ra-trang-khach

## Context

Hàng DT-10 của lộ trình, mở từ mục Ngoài-7 ở Cổng Bằng chứng của DT-4. Phép đo cũ chỉ đọc danh sách trường công khai, còn hàm dựng
phần khách nhận không đọc danh sách ấy. Đo ngày 22/12 trên main `d2639df8`: hôm nay không trường nội bộ nào lộ, nhưng gieo thử số nhà
vào dữ liệu công khai thì cả 45 ca hiện có vẫn xanh.

Trang khách đã bỏ theo quyết định 0078, nên «phần khách nhận» ở đây là dữ liệu công khai của căn và chữ chép gửi khách. Hàng này giữ
luật SP-4 (phần nội bộ không ra trang khách) và không đổi chữ khách đọc.

Source input: hàng DT-10 của `docs/plan/lo-trinh.json`; `_acceptance/khai-niem-dat-duong-dia-chi/decisions.jsonl` mục 30 và 37.

## Criteria

- AC-1: Given luật ẩn có một danh sách trường công khai, When dữ liệu công khai của một căn được dựng, Then nó mang đúng các trường
  của danh sách, không thừa không thiếu, vì hàm dựng đi theo chính danh sách ấy: bỏ một trường khỏi danh sách thì trường ấy không còn
  trong dữ liệu, thêm một hàm đọc mà không thêm vào danh sách thì không gì ra ngoài. Danh sách vẫn là chín trường đã duyệt ở hàng
  16a, và chữ khách đọc không đổi một ký tự.
- AC-2: Given một căn có đủ mọi trường của tin rao và của căn trong danh mục, gồm số nhà, tên đường, mã căn, người giữ căn, giá chốt,
  tên và số của chủ trong trường riêng của sàn, When đổi giá trị của từng trường nội bộ, mỗi lần một trường, Then dữ liệu công khai và
  chữ của căn giống hệt trước khi đổi; hai số tầng cùng nấc cũng cho kết quả như nhau. Danh sách trường nội bộ lấy từ mô hình nghiệp
  vụ lúc chạy, không chép tay. Điều ấy đúng cả với căn đủ thông tin lẫn căn để trống mọi ô công khai không bắt buộc.
- AC-3: Given cùng căn ấy đi đúng đường của màn Bảng hàng tới ngăn «Gửi cho khách», When đổi giá trị của từng trường nội bộ, mỗi lần
  một trường, Then bản chép của căn ở cửa chép, bản chép màn đưa cho ngăn, và chữ của «Chép tất cả» giống hệt trước khi đổi, cả ở căn
  đủ thông tin lẫn căn để trống các ô công khai không bắt buộc; đổi số tầng trong cùng nấc cũng vậy. Trường trạng thái bán chỉ đo ở
  AC-2, vì đổi nó thì căn không còn gửi được.
- AC-4: Given một bản chép của mã nguồn bị sửa để cho một trường nội bộ ra ngoài, When chạy đúng phép đo của AC-2 và AC-3 trên bản
  ấy, Then phép đo đỏ và gọi tên đúng trường, đúng lớp bị lộ và mọi lớp nhận tiếp từ lớp ấy; bỏ chỗ sửa thì xanh. Bản cho mọi
  trường ra ngoài thì mọi trường đều bị gọi tên. Một trường mới thêm vào mô hình nghiệp vụ tự vào phép đo; trường có kiểu mà phép đo chưa biết thì phép đo đỏ, không bỏ
  qua.

## Coverage

Bỏ quét hình thái: `bat_khi` của hàng đã cắt đủ phạm vi (dòng sổ `bỏ coverage-scan`). Phủ theo ba trục có sẵn nguồn đếm:

- Trục trường nội bộ: mọi khoá của `Listing` (52) và `Unit` (24) ngoài đầu vào công khai [thước CE: kiểu sinh ra từ ontology, rút lúc chạy]
- Trục căn gốc: đủ mọi ô công khai | trống mọi ô công khai không bắt buộc, ở cả tin rao lẫn danh mục [thước CE: mỗi ô công khai có hoặc trống]
- Trục lớp đầu ra: dữ liệu công khai | chữ của căn | cửa chép | bản chép của màn | «Chép tất cả» [thước CE: mọi nơi gọi `publicUnit`,
  `publicUnitText`, `customerCopies` trong `src/`; cửa mới của mô-đun gửi khách bị `tests/them-can-canh-trang-khach.test.ts` chặn lại]

## Đường đo

- Thước: phép đo dựng phần khách nhận từ một căn đủ số nhà, tên đường, trường nội bộ rồi đọc đầu ra · số từ: E2 · bảo đảm bởi: AC-2
- Thước: thêm một trường nội bộ thì đỏ, bỏ ra thì xanh · số từ: E4 · bảo đảm bởi: AC-4
- Thước: trang khách và bản chép đều được đo · số từ: E2, E3 · bảo đảm bởi: AC-2, AC-3
- Thước: danh sách trường công khai và hàm dựng là một chỗ · số từ: E1 · bảo đảm bởi: AC-1

## Out of scope

- Khách thấy tên đường hay địa chỉ tới mức nào: mục chờ DTH1, chủ kho chốt sau. Hôm nay tên đường không ra ngoài, và phép đo giữ như
  vậy cho tới khi chủ kho thêm nó vào danh sách.
- Dữ liệu nội bộ do người dùng tự gõ vào một ô công khai (số nhà gõ vào ô Toà), và lời nhắn người gửi tự viết.
- Ảnh gửi kèm: đã đo ở hàng 16a.
- Zalo: sản phẩm chưa có đường gửi căn qua Zalo (soát `src/` ngày 22/12: Zalo chỉ có trong nhãn và nguồn khách). Hàng ZL-8 dựng đường
  ấy và phải thêm lớp đo của nó.
- Đã gửi, ontology, cơ sở dữ liệu, giao diện.

## Notes

- Luật sản phẩm chạm: SP-4. SP-1 và SP-3 không chạm.
- Known limits (chủ kho chọn «Đổi cách đo» ngày 22/12, sau vòng chấm 2). Phép đo giữ ba điều cùng lúc: đổi một thông tin nội bộ thì
  chữ khách nhận không đổi; mỗi thông tin nội bộ bị đọc đúng số lần một bảng viết tay cho phép; và chữ khách nhận bằng đúng từng chữ
  bản viết tay từ các ô công khai. Những điều sau nằm **ngoài khả năng** của cách đo này; AC-4 đọc trong giới hạn ấy:
  1. Thông tin mà đường gửi vốn phải đọc (số tầng thật, nơi lấy số liệu, số liệu danh mục đứng sau giá trị riêng của tin rao, mã căn,
     trạng thái, pháp lý, tình trạng ở, mã nối căn với dòng của nó) chỉ đo được bằng cách thử giá trị. Chỗ lộ chờ đúng một giá trị
     ngoài các giá trị đã thử thì lọt.
  2. Chỗ lộ chỉ hiện ở một giá trị công khai, một tổ hợp giá trị công khai, hay một số lượng căn chưa thử. Đã thử: bốn loại hình × mức
     nội thất, căn studio, bốn mức giá, mọi tầng từ 0 tới 60 cùng vài tầng có chữ, căn không có toà, căn
     chưa có trong danh mục (có và không có số liệu riêng), bán và cho thuê, gửi một tới ba căn, có căn đang giao dịch đứng cạnh.
  3. Bước dựng dòng lưới của Bảng hàng đọc nhiều thông tin nội bộ để hiện cho người trong sàn, nên phép đo không đếm lần đọc ở bước ấy; nó
     kiểm phần sau: không ô nào của dòng lưới được ra tới chữ khách nhận. Chỗ lộ mà bước dựng dòng lưới và màn cùng phối hợp, chỉ ở đúng
     một giá trị chưa thử, thì lọt.
  4. Chặng ngoài đường được đo: bước tính phí của màn đứng giữa dòng lưới và ngăn gửi, và ngăn «Gửi cho khách» trong trình duyệt (lời
     chào mặc định, chữ chia sẻ của điện thoại). Bài của hàng 16a giữ một phần chặng sau.
  5. Mã cố tình viết để né phép đo (vd nhận ra bản theo dõi rồi đổi cách chạy).
  6. Từ trong bảng nhãn và cách viết số: bản viết tay dùng chung với sản phẩm, nên một nhãn sai hiện giống nhau ở cả hai bên. Hai thứ này
     chỉ nhận giá trị công khai.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-22:
  - Ngoài-1: Khi ai đó sửa phần chép gửi khách hay màn Bảng hàng, máy có thể không nhắc rằng bằng chứng của phần dữ liệu và chữ cần đo lại.
  - Ngoài-2: Hồ sơ ghi số trường đã so là 76, còn bài đo in 81; các phép đo thêm ở vòng 3 chưa được mô tả ở đó.
  - Ngoài-3: Một ca phá thử báo đỏ vì thiếu một lần đọc, không vì gọi đúng tên thông tin bị lộ; kiểu lộ ấy phép đo không bắt được.
  - Ngoài-4: Nếu công cụ sinh mô hình dữ liệu đổi cách viết, một thông tin nội bộ mới có thể không được đo mà không ai được báo.
  - Ngoài-5: Nếu ai đó làm phép đo thử ít giá trị hơn, bài kiểm vẫn xanh và không ai được báo.
  - Ngoài-6: Nếu phần đo bản chép gửi khách bị gỡ, bước nghiệm thu riêng của nó vẫn báo đạt.
  - Ngoài-7: Khi màn Bảng hàng đổi, máy có thể không nhắc rằng bằng chứng của phần chứng minh phép đo biết đỏ cần đo lại.
  - Ngoài-8: Trùng Ngoài-6: phần đo bản chép bị gỡ hay đổi tên thì bước nghiệm thu của nó vẫn báo đạt.
  - Ngoài-9: Trùng Ngoài-7: màn Bảng hàng hay phần thuộc tính căn đổi thì máy có thể không nhắc đo lại.
  - Ngoài-10: Nếu bản chép gửi khách mất tầng, số phòng ngủ hay hướng lấy từ danh mục, bài đo riêng của phần ấy không báo.
  - Ngoài-11: Nếu bản chép gửi khách không còn ghi nấc tầng, ca đo hai tầng cùng nấc vẫn báo đạt.
