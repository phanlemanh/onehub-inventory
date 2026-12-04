---
type: spec
title: Luật tự chủ theo mặc định đề xuất — hồ sơ T3 cho PR 157
---

# Luật tự chủ theo mặc định đề xuất — hồ sơ T3 cho PR 157

## Bối cảnh

Ngày 01/12 chủ kho chỉnh luật tự chủ theo cột «Mặc định đề xuất» của bảng repo standard: «cứ mặc định và đưa về low».
PR 157 đổi hai chỗ của `governance/autonomy.yaml` — bậc `medium` thôi có người duyệt (`owners.medium: []`), danh sách
`high` chỉ còn luật của cuộc chơi (`governance/**`, `.claude/settings*`, `.github/workflows/**`) — và sinh lại
`.github/CODEOWNERS`. Bậc mặc định `low` với bằng chứng máy `gate` đã có từ PR 154.

`governance/**` là T3, nên PR cần hồ sơ có chữ ký. Hồ sơ này chỉ đo — không đổi luật, không đổi cấu hình nghiệm thu
(ontology vẫn T3).

## Cách đo

Năm phép đo trong `_acceptance/autonomy-defaults/rang/`, cùng một ma trận viết trước (`matrix.mjs`), cộng một bộ bài
hai chiều:

1. `tiers.mjs` — bộ xếp bậc của HEAD trên luật của HEAD: hai mươi tám đường, mỗi đường kèm hạng của bước `gate` (ai còn
   giữ cửa khi bậc là `low`); ba kiểu đổi bài kiểm và hai kiểu đổi quyền tác tử trong ontology, trên bản sao có commit; ba
   mức cập nhật phụ thuộc.
2. `policy.mjs` — bộ xếp bậc chấp nhận luật: không lỗi luật, `low` không rơi về `medium`, bằng chứng là `gate`, không có
   đường ống tác tử.
3. `codeowners.mjs` — `make governance` xanh; CODEOWNERS đúng bản máy sinh, ba dòng có chủ, không dòng chung.
4. `change-set.mjs` — ngoài `owners.medium` và `high`, tệp luật giữ nguyên so với `main` (đọc YAML và so từng dòng); PR
   chỉ đổi điều đã nói; luật của nền xếp PR `high`.
5. `limits.mjs` — giới hạn đã biết, nói ra ở mỗi lượt: luật nhánh đòi `gate`; mọi luật hiệu lực trên nhánh mặc định đòi
   bao nhiêu người duyệt, có đòi chủ mã không; khi không đòi thì bậc `high` chỉ được giữ bằng câu của AGENTS.md — câu ấy
   phải còn, và dòng kết quả nói ra AGENTS.md tự nó là `low` và T1.
6. `two-way.mjs` — mỗi phép đo xanh trên cây và đỏ đúng lời trên bản phá.

## Lựa chọn

- Hạng của bước `gate` đi cạnh bậc tự chủ trong cùng ma trận: hạ hai mươi sáu mẫu xuống `low` chỉ đúng nghĩa khi người ký biết
  đường nào vẫn cần chữ ký Cổng 2 (T3), đường nào máy thông được (T2), đường nào không ai xem (T1). Hệ quả được nói ra ở
  thẻ, không đổi thành câu hỏi: chủ kho đã chốt hướng.
- Luật nâng quyền tác tử thử bằng một tệp ontology dựng trên bản sao, vì hôm nay chưa tệp ontology nào mang `agent:`.
- Giới hạn «GitHub không bắt chủ mã duyệt» được đo như một dòng nói ra, không như một điều kiện xanh: kho một chủ không
  tự duyệt PR của mình được, nên không có trạng thái «đúng» nào để ghim.
- Đọc GitHub chỉ bằng `gh api` GET; phép đo nhận tệp thay cho GitHub để bài phá không cần đổi gì ngoài kho.
- Chấm từ bản chép ngoài kho (`~/dev/onehub-inventory-cham-157`) khi chủ kho cho, như PR 154.
