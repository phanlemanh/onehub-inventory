---
slug: nang-kit-3-12-0
at: 2026-12-31T09:59:50Z
verdict: findings
p0: 1
p1: 7
p2: 6
---

# Gap-probe — nang-kit-3-12-0

Hai lượt, mỗi lượt một tác tử đọc tươi soi `contract.md`, `evals.yaml`, `decisions.jsonl` và bản thiết kế: lượt đầu cho phần kit (năm mục đầu),
lượt hai cho phần design-assembly thêm sau (chín mục sau). Mọi mục đã xử lý trong hồ sơ trước Cổng Phạm vi; không mục nào còn mở.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | decisions.jsonl (dòng 4, 7) | Một lần duyệt cho cả v3.12.0 lẫn v3.11.0 mà không nói v3.11.0 có thể đánh rơi lỗi đã tìm ra. | Quá 19:00 máy đổi sang v3.11.0; chủ kho đã duyệt bật khoá mới mà không biết rủi ro ấy. | Hỏi chủ kho, hoặc tách theo đích. | fixed: hợp đồng chỉ còn v3.12.0; lỡ hạn thì soạn lại và trình lại (dòng 15). |
| P1 | contract AC-8, evals E8 | Đòi hai kit cùng mốc so trong khi bản mới đổi cách chọn mốc. | Bản clone có nhánh main cục bộ chậm thì E8 đỏ trên kit đúng; hai nhánh trùng thì thay đổi không được đo. | Hai bản clone: main bằng và main chậm một commit. | fixed: AC-8 và E8 đo cả hai trường hợp, có chiều đỏ. |
| P1 | decisions.jsonl (dòng 6, 7) | Lối khác của hai câu hỏi không nói phải sửa tiêu chí nào. | Chủ kho chọn tắt khoá thì E6 đỏ; chọn áp bản vá muộn thì E3, E9 đỏ ở lượt chấm. | Ghi vào giá của từng lối. | fixed: dòng 17, 18 và bản thiết kế nêu tiêu chí phải sửa. |
| P1 | contract Known limit (2) | Nói «chỉ chạy từ lượt hai» trong khi đối chứng, bộ đọc paths và mẫu báo cáo chạy từ lượt đầu. | Phần ấy hỏng thì lộ ngay lượt đầu của đợt mới, người duyệt tưởng chưa chạy tới. | Tách phần chạy từ lượt đầu. | fixed: Known limit (2) tách hai phần và nói lượt chấm của hồ sơ này chạy bằng kit cũ trên máy; dòng 19 đưa chủ kho quyết. |
| P1 | evals E11 | Bài đếm theo thông điệp, mà hai ca của E3 chung một thông điệp; ca «lượt CI chưa xong» không có bài. | Bộ bài đủ vẫn đỏ, hoặc một ca ghim mà không ai chạy. | Đếm theo cặp phép đo và tên ca. | fixed: đếm theo cặp, E3 có thông điệp riêng, E10 thêm một bài, tổng 50. |
| P1 | contract Notes, Hỏi-3 | Nói plugin mới chạy tốt với kho cũ, trong khi lệnh ghi câu hỏi cho chủ kho từ chối. | Nâng máy sớm thì mọi dãy chưa nhận nhánh chính mới không hỏi được chủ kho. | Chạy thật lệnh ấy trên bản sao. | fixed: đã chạy thử, đúng; Notes và Hỏi-3 nói rõ, nâng sát lúc gộp và dãy lấy nhánh chính về ngay. |
| P1 | contract Notes, Hỏi-4 | Bỏ hai tiêu chí bằng một dòng sổ trong khi luật kit đòi duyệt lại. | Đêm 31/12 phần design-assembly đỏ: hoặc hợp đồng đổi mà không ai duyệt, hoặc kit lỡ đợt. | Xin duyệt sẵn đúng bản rút gọn. | fixed: Hỏi-4 nói rõ là duyệt sẵn; Notes kê đúng phần bỏ và phép chứng 13 tệp đã về như cũ. |
| P1 | contract Notes, Hỏi-3 | Điều kiện nâng máy không kiểm được; plugin cài riêng theo từng cây làm việc. | Nâng mục chung rồi gộp; cây còn mục cũ vẫn không sửa được màn. | Đọc danh sách bản cài của máy. | fixed: Notes đòi đọc danh sách, mọi mục còn sống của kho phải ở bản mới. |
| P2 | evals E13 | Không ghim chế độ chạy của ba bộ đọc. | Chế độ kiểm in rỗng, phép đo đỏ trên bản đúng. | Ghim cờ. | fixed: `--dien` và `--dem`. |
| P2 | evals E13 | Ca phá có thể đỏ bằng dòng của phần khác. | Ca bỏ phép soát raw-table đỏ ở dòng đếm trước. | Chạy hết rồi in mọi dòng đỏ. | fixed: ghi vào expected của E13. |
| P2 | contract AC-11, evals E12 | Chưa loại commit gộp nhánh chính về. | Gộp nhánh chính mang cả hai loại tệp thì đỏ oan. | Trừ commit gộp. | fixed: AC-11 và E12. |
| P2 | contract Notes | Nói ngược: gỡ ngoại lệ thì hỏi. | Người đọc hiểu sai lúc nào phải hỏi chủ kho. | Đọc mã của bản mới. | fixed: thêm ngoại lệ hay bỏ điều đã khai thì hỏi. |
| P2 | evals E13, E14 | `paths` thiếu tệp mà phép đo đọc. | Tệp ấy đổi mà phép đo không chạy lại. | Thêm tệp. | fixed: thêm tests, tools, mk, Makefile, cấu hình. |
| P2 | contract Notes | Lùi sau khi gộp không chỉ là đảo một commit. | PR đảo không có hồ sơ thì cổng chặn. | Nói rõ. | fixed: kèm hồ sơ T3, giữ mục sổ phát hành thêm sau, hạ plugin. |

Ngoài bảng: AC-7 ghi rõ trạng thái hồ sơ lúc dựng thẻ, và Notes ghi thứ tự «áp bản vá, mở PR, CI xong, rồi chấm».

Lỗi của kit thấy khi soạn (ghi lại, không sửa ở đây): khuôn dòng «giữ cỡ» bảo trích từ hợp đồng của chính vòng, mà `can-cu-s1.cjs` 3.9.0 đỏ
với căn cứ như vậy («căn cứ trỏ vào vật của chính vòng»). Hồ sơ này dùng căn cứ «chỉ một lối» cho dòng ấy.
