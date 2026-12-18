---
schema_version: 1
feature: Đầu chủ mở, gập từng dự án và phân khu ở cột trái của Bảng hàng để tới đúng toà hay dãy mà không phải cuộn qua mọi toà của sàn
slug: bang-hang-cot-trai-gap
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [inventory]
status: draft
approved_by:
approved_at:
design_doc: _acceptance/bang-hang-cot-trai-gap/design.md
---

# Acceptance Contract: bang-hang-cot-trai-gap

## Context

Hàng lộ trình BH-1, đợt `bo-cuc-bang-hang`, mốc «Ra mắt» 21/12. Chủ kho 16/12: cột trái của Bảng hàng «sẽ rất dài» khi sàn
có nhiều phân khu và toà; chọn giữ ba tầng và cho gập, «dùng lại … @reui/c-sidebar-2 nhưng cho gập, không cần ô search»;
vạch ở mép cột «Cho kéo luôn». Tệp thật đầu tiên của sàn có khoảng 1.500 căn thấp tầng, nhiều dãy. Người dùng: Đầu chủ,
Đầu khách, Trưởng nhóm trên máy tính và điện thoại.

Source input: hàng BH-1 của `docs/plan/lo-trinh.json` · `opportunity.md` · `design.md` của hồ sơ ·
`docs/tri-thuc/raw/2026-12-17-bo-cuc-bang-hang/loi-chu-kho.md`.

## Criteria

- **AC-1** — Given Bảng hàng của một sàn có nhiều dự án, phân khu và toà, When mở trang, Then cột trái giữ ba tầng: mỗi dự
  án một nhóm có mục «Tất cả», phân khu với toà hay dãy của nó, toà không thuộc phân khu đứng thẳng dưới dự án; không có ô
  tìm trong cột, không mục nào mang số.
- **AC-2** — Given cột trái của Bảng hàng, When bấm mũi tên cạnh một dự án hay một phân khu, Then phần bên trong ẩn hay hiện,
  mũi tên đổi hướng; nơi đang mở, lưới và đường dẫn không đổi, trang không tải lại; bấm tên một phân khu vẫn mở phân khu ấy
  và không gập hay mở gì. Toà và dãy không có mũi tên.
- **AC-3** — Given cột trái, When dùng bàn phím, Then Tab tới được mũi tên của mỗi dự án và phân khu, Enter hay Space gập và
  mở, `aria-expanded` đúng với trạng thái, tên đọc được là «Gập <tên>» hay «Mở <tên>», tiêu điểm ở lại mũi tên sau khi bấm.
- **AC-4** — Given một đường dẫn Bảng hàng (không nơi, một dự án, một phân khu, một toà trong phân khu, nhiều nơi), When mở
  nó trong thẻ mới, Then nhánh của nơi đang mở đã mở sẵn ngay lần vẽ đầu và nơi ấy sáng; các nhánh khác theo luật chủ kho
  chọn ở Hỏi-1. Theo lối khuyên B: mở trang không nơi trên sàn ba dự án × tám phân khu × mười lăm dãy thì cột chỉ bày «Tất
  cả hàng» và tên ba dự án, không cuộn ở 1440 × 900; sàn một dự án thì dự án ấy mở; ba dự án không phân khu, mỗi dự án hai
  mươi dãy, cũng chỉ bày tên ba dự án. (Chủ kho chọn A thì số mục lúc mở là tổng của mỗi dự án 2 + số phân khu + số toà thẳng
  dưới dự án, và bỏ vế không cuộn.)
- **AC-5** — Given cột đang mở trên Bảng hàng, When nơi đang mở đổi trong trang (bấm ở cột, lọc ô Dự án và Toà ra đúng một
  nơi, mở một góc nhìn mang nơi), Then nhánh của nơi mới tự mở; những nhánh người đã tự gập hay mở giữ nguyên, kể cả khi
  sang màn khác rồi quay lại Bảng hàng trong cùng thẻ; riêng nhánh chứa nơi đang mở, người gập thì nó gập tới khi rời Bảng
  hàng và mở lại khi quay về; lọc chưa ra đúng một nơi thì không nhánh nào tự mở; tải lại trang thì về luật mặc định.
- **AC-6** — Given cột trái mở ở 1024 và 1440, When kéo vạch «|» ở giữa mép cột, Then bề rộng cột đổi theo, kẹp trong 192–320
  px, nhớ sau tải lại, cột không gập; bấm vạch mà không kéo thì gập cột như trước; mép cột vẫn bấm, kéo và đổi bằng phím
  mũi tên như trước.
- **AC-7** — Given Bảng hàng ở 360 và 414, When mở ngăn cột trái, Then có cùng mũi tên và cùng luật mặc định như máy tính;
  bấm mũi tên không đóng ngăn; bấm một nơi thì ngăn đóng và lưới lọc theo nơi ấy như trước.
- **AC-8** — Given đường dẫn và góc nhìn đã có trước hàng này (`place=` một và nhiều nơi, góc nhìn đã lưu mang nơi, đường dẫn
  giữ qua đăng nhập), When mở chúng, Then mở đúng nơi và lọc đúng như trước; các bài cũ của 2d, 2c, IA-3 và
  `dang-nhap-giu-du-bo-loc` xanh, chỉ đổi đường bấm hay bước mở nhánh khi nhánh gập sẵn, không bỏ và không nới phép so.
- **AC-9** — Given các màn khác có cột trái (Liên hệ, Cài đặt) và Bảng hàng, When mở ở bốn khổ, sáng và tối, Then cột trái
  của màn khác không có mũi tên nào và giữ như trước; trên Bảng hàng axe không có lỗi nặng mới; tệp của khung theo đúng
  khuôn `app-frame`.

## Coverage

Quét không gian (Zwicky) trên bốn trục; Core là các AC, ô Later/Never ở Out of scope. Chân ngành: cột thứ hai của mẫu
Verve CRM của ReUI và cây gập của bộ sidebar shadcn `[NGÀNH: Verve, shadcn sidebar — chưa đối chiếu sâu]`.

- Tầng của nơi: dự án (AC-1, AC-2) · phân khu (AC-2, AC-4) · toà trong phân khu (AC-4) · toà thẳng dưới dự án (AC-1, AC-4) ·
  nhiều nơi cùng lúc (AC-4, AC-8).
- Cách đổi nơi hay nhánh: chuột (AC-2) · bàn phím (AC-3) · đường dẫn (AC-4, AC-8) · lọc cột (AC-5) · góc nhìn (AC-5, AC-8) ·
  sang màn khác rồi về (AC-5) · tải lại (AC-5).
- Mép cột: vạch «|» kéo và bấm (AC-6) · mép cũ (AC-6).
- Khổ và giao diện: 360, 414 (AC-7) · 1024, 1440 (AC-4, AC-6) · sáng, tối (AC-9).
- Màn khác dùng cột trái: Liên hệ, Cài đặt — không đổi (AC-9).

## Đường đo

Ngưỡng sống của `opportunity.md` nối sang tiêu chí và bài đo — mỗi điều một bài đỏ khi phá:

- Ba tầng dự án, phân khu, toà hay dãy; không ô tìm, không số — số từ E1 · AC-1 bảo đảm
- Gập và mở được bằng chuột và bàn phím — số từ E2, E3 · AC-2, AC-3 bảo đảm
- Mở từ đường dẫn thì nhánh của nơi đang chọn mở sẵn; cột không cuộn qua mọi toà — số từ E4 · AC-4 bảo đảm
- Vạch ở mép cột bấm thì gập, kéo thì đổi bề rộng trong khoảng đã có — số từ E6 · AC-6 bảo đảm
- Ngăn cột trái trên điện thoại làm như máy tính — số từ E7 · AC-7 bảo đảm
- Đường dẫn và góc nhìn cũ vẫn mở đúng nơi — số từ E8 · AC-8 bảo đảm

Bỏ có tên: phần UAT của ngưỡng không đo ở vòng này — UAT một lần khi hết lộ trình MVP (lời chủ kho); Cổng Giá trị đọc
bảng này khi ấy.

## Vai × Màn

Hàng này không quyết vai nào vào màn nào; khối ghi ai gặp phần đổi trên màn mà hợp đồng chạm.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| inventory | được — mũi tên gập, vạch kéo (AC-1…8) | được — như Đầu chủ | được — như Đầu chủ | được — như Đầu chủ khi vai mở Bảng hàng |

## Out of scope

- **OOS-1** — Kiểu cột trái chung (tên nhóm in hoa 12 px, biểu tượng, chấm màu, thẳng một lề): hàng BH-3 (CT4, CT5).
- **OOS-2** — Ô tìm trong cột trái: chủ kho bỏ («không cần ô search vì trùng với header»).
- **OOS-3** — Nhớ trạng thái gập qua lần tải lại hay sang máy khác: lưu trên máy giữ tên dự án, phân khu của sàn trên thiết
  bị (kho cấm tới khi có chế độ ngoại tuyến); lưu trên máy chủ cần migration. Mở từ đường dẫn luôn theo luật mặc định.
- **OOS-4** — CT3, nơi thành phạm vi riêng thay ô lọc và chip «Đang lọc»: theo Hỏi-2 ở Cổng Phạm vi; khuyên tách hàng riêng.
- **OOS-5** — Gập ở cột trái của Liên hệ và Cài đặt: chỉ nhóm khai `foldable` mới gập.

## Notes

- Hàng không có migration, không đọc hay ghi dữ liệu mới; ba luật sản phẩm không bị chạm (gập chỉ ở giao diện).
- Bài cũ đổi đường bấm khi nhánh gập sẵn (giám sát cấp vùng G-1812-25): mỗi bài đổi ghi ở đây trước Cổng Bằng chứng.
  - `tests/dia-ly.test.tsx`: bộ dựng cột của bài (`shell`) bấm mở mọi mũi tên đang gập trước mỗi ca, nên mọi ca đọc và bấm
    trọn cây như trước; không phép so nào đổi, không ca nào bỏ (22/22 xanh).
