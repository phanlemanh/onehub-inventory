---
schema_version: 1
feature: Phép đo «số nhà không lộ ra trang khách» đọc chính phần trang khách nhận được, nên một trường nội bộ mới lọt ra ngoài thì phép đo đỏ ngay
slug: do-dau-ra-trang-khach
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [sdk]
status: implemented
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
- Known limits (chủ kho chọn «Đổi cách đo» ngày 22/12, sau vòng chấm 2): phép đo đếm mỗi lần một trường nội bộ bị đọc trên đường gửi
  khách, nên bắt được mọi kiểu lộ phải đọc thêm trường ấy, kể cả khi chỗ lộ chờ đúng một giá trị. Ba thứ mà luật ẩn hay màn vốn đã đọc
  rồi thì chỉ đo bằng cách thử giá trị: số tầng thật (hai số tầng mỗi nấc, và tầng không có số), nơi lấy giá trị và số liệu danh mục
  đứng sau giá trị riêng của tin rao, mã nội bộ dùng để nối căn với dòng của nó. Chỗ lộ ba thứ ấy mà chờ đúng một giá trị ngoài các
  giá trị đã thử thì lọt. AC-4 đọc trong giới hạn này.
