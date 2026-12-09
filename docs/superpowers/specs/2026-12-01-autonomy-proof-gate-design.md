---
type: spec
title: Bước gate làm bằng chứng máy — hồ sơ T3 cho PR 154
---

# Bước gate làm bằng chứng máy — hồ sơ T3 cho PR 154

## Bối cảnh

Chủ kho muốn máy tự động tối đa. Anh tự sửa hai dòng của `governance/autonomy.yaml`: bậc mặc định từ `medium` thành
`low`, và bằng chứng máy (`proof.check`) là bước kiểm `gate` — pre-merge-check của kit nghiệm thu 3.3.0. `make codeowners`
sinh lại `.github/CODEOWNERS`, bỏ dòng giao mọi đường cho chủ kho. Phiên giám sát đã bật trên GitHub luật nhánh đòi
`gate` cùng bốn bước kiểm khác, và tắt gộp kiểu rebase.

`governance/**` là T3, nên PR cần hồ sơ có chữ ký. Hồ sơ này chỉ đo — không đổi luật.

## Cách đo

Bảy phép đo trong `_acceptance/autonomy-proof-gate/rang/`, cùng một ma trận viết trước (`matrix.mjs`):

1. `tiers.mjs` — bộ xếp bậc của HEAD trên luật của HEAD: mười lăm đường, ba kiểu đổi bài kiểm trên bản sao có commit, ba
   mức cập nhật phụ thuộc.
2. `codeowners.mjs` — CODEOWNERS khớp luật, đúng bản máy sinh, không dòng sở hữu chung.
3. `gate-every-pr.mjs` — `ci.yml` không lọc PR nào khỏi `gate`; trên GitHub, PR của dependabot có lượt `gate` đã báo.
4. `signoff-still.mjs` — kit mà CI ghim không đọc tệp luật; cấu hình nghiệm thu vẫn đòi chữ ký T3; cặp xanh/đỏ trên
   merge của PR 143: còn chữ ký thì sạch, xoá chữ ký thì chặn.
5. `ruleset.mjs` — luật nhánh, cách gộp và môi trường `production`, đọc qua `gh api`.
6. `change-set.mjs` — PR chỉ đổi đúng hai dòng luật và một dòng CODEOWNERS, ngoài ra chỉ hồ sơ.
7. `two-way.mjs` — mỗi phép đo xanh trên cây và đỏ đúng lời trên bản phá.

## Lựa chọn

- Vế «T3 vẫn đòi chữ ký» không đo bằng cách ghép luật mới vào một hồ sơ cũ: ghép làm hồ sơ cũ thành «bằng chứng cũ» chứ
  không thử chữ ký. Thay vào đó đo hai điều nối nhau: kit không đọc luật bậc (nên luật không chạm được bước `gate`), và
  cặp có/không chữ ký trên một hồ sơ T3 đã gộp.
- Đọc GitHub chỉ bằng `gh api` GET; phép đo nhận tệp thay cho GitHub để bài phá không cần đổi gì ngoài kho.
- Chấm từ bản chép ngoài kho (`~/dev/onehub-inventory-cham-154`) khi chủ kho cho, vì móc của đợt đang nghỉ chặn lượt chấm
  trong thư mục kho.
