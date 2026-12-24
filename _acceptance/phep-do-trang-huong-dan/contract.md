---
schema_version: 1
feature: Phép đo trang hướng dẫn dữ liệu thử thôi đòi một câu đã lỗi thời, và đòi mục xoá dữ liệu nói đúng màn thật, để hồ sơ đã ký ấy chạy lại không đỏ oan
slug: phep-do-trang-huong-dan
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ci, docs]
status: approved
approved_by: Manh Phan
approved_at: 2026-12-24
---

# Acceptance Contract: phep-do-trang-huong-dan

## Context

Hồ sơ `du-lieu-thu` ký ngày 2026-12-16, khi phần xoá dữ liệu (18b, PR #316) chưa gộp. Phép đo trang hướng dẫn của nó vì vậy đòi
mục 14 ghi «chờ PR #316». PR ấy đã gộp, trang đã viết lại mục 14 theo màn thật, và phép đo nay đỏ trên một trang đúng.

**Một vế chủ kho đã ký hết hiệu lực.** AC-10 của hồ sơ ấy có vế «mục 18b ghi rõ PR nó chờ (#316)». Trang hôm nay không còn đạt vế
này, vì không còn gì để chờ. Phép đo mới thay vế ấy; chữ của hợp đồng đã ký không sửa, và `sua-sau-ky.md` của hồ sơ ấy ghi rõ.

Hàng Zalo sắp tới phải chạy lại nhiều hồ sơ đã ký. Hồ sơ này có thể nằm trong đó, nên phép đo phải sửa trước.

Source input: chủ kho ở Cổng Bằng chứng của `thuc-don-cot-dong-han` ngày 2026-12-24, «Ngoài-1: mở hợp đồng mới».

## Criteria

- AC-1: Given trang hướng dẫn hôm nay, When chạy phép đo mới, Then nó xanh; và mỗi trang sai trong mười hai trang sau đều đỏ với
  đúng lời nêu lỗi: mục 14 lại chờ PR đã gộp, một dòng chờ gộp ở phần đăng nhập, sai vai, sai vai mà vẫn nhắc Trưởng nhóm, thiếu
  lối «Xoá căn», thiếu lối «Xoá tên và số», thêm một lối không có, không nói xoá là hẳn, không dặn chừa căn mẫu, sản phẩm đổi tên
  nút mà trang giữ tên cũ, sản phẩm rút ngắn tên nút, nhãn mất khỏi từ điển.
- AC-2: Given thay đổi của nhánh, When so với nhánh chính, Then trong hồ sơ `du-lieu-thu` chỉ phép đo của mục 14 đổi, cùng lời mô tả và
  vùng tệp của nó (thêm từ điển nhãn); mọi dòng thêm và bớt đều nằm trong danh sách kê sẵn, không dòng đo nào khác bị bỏ hay nới, hợp đồng đã ký giữ nguyên chữ, không tệp mã sản phẩm nào đổi.
- AC-3: Given hồ sơ `du-lieu-thu` với phép đo mới, When chạy lại trọn các phép đo máy của nó, Then mọi phép xanh và hồ sơ được ghim
  lại trên đúng bản phép đo ấy.
- AC-4 (judgment): Given trang hướng dẫn đã viết lại, When đọc cùng nhãn của sản phẩm và dữ liệu lệnh nạp, Then trang vẫn đạt câu
  hỏi mà hồ sơ `du-lieu-thu` đã đặt cho nó: đúng nhãn, đúng số liệu, không dữ liệu của người thật. Lượt ghim lại không tự đọc
  được câu này.

## Coverage

Kê tay (dòng `descope` trong sổ), theo điều phép đo cũ đòi × điều mục 14 nay phải nói: chờ gộp, vai, hai lối vào, hậu quả, lời dặn,
nguồn của tên nút. Mỗi ô có ít nhất một trang sai ở AC-1.

## Out of scope

- OOS-1 — Sửa trang hướng dẫn. Trang đã viết lại ở `thuc-don-cot-dong-han`; AC-4 chỉ ra chỗ sai thì báo, không tự sửa ở đây.
- OOS-2 — Sửa lệnh nạp dữ liệu thử sau khi xoá căn mẫu hay sau khi nhận căn: đã nằm ở danh sách chờ của giám sát.
- OOS-3 — Các hồ sơ đã ký khác có phép đo nhắc PR đã gộp: chưa soát, báo riêng nếu gặp.

## Notes

- Nhánh dựng trên `thuc-don-cot-dong-han` vì cần trang đã viết lại. AC-2 so với nhánh chính, nên chỉ chấm sau khi hồ sơ kia đã gộp
  và nhánh này đã lấy nhánh chính về.
- Thêm từ điển nhãn vào vùng tệp của E11 không làm hồ sơ `du-lieu-thu` phải ghim lại nhiều hơn: E14 của hồ sơ ấy vốn đã khai
  `src/**` và từ điển nhãn.
