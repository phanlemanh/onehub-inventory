---
type: entity
title: FeeItem (Khoản phí) và FeeSchedule (Thuế phí)
links:
  [
    ontology/entities/FeeItem.yaml,
    ontology/entities/FeeScheduleVersion.yaml,
    ontology/entities/Listing.yaml,
  ]
sources:
  [
    "_acceptance/thue-phi/contract.md",
    "docs/superpowers/specs/2026-11-14-thue-phi-design.md",
    "_acceptance/lich-su-muc-thue-phi/contract.md",
    "docs/superpowers/specs/2026-11-29-lich-su-muc-thue-phi-design.md",
  ]
summary: khoản của thuế phí của sàn, và Về tay
---

# FeeItem (Khoản phí) và FeeSchedule (Thuế phí)

## Definition

Thuế phí của một sàn là các khoản tính bằng phần trăm của Giá chào, trừ ra khỏi lần chào Bao phí để ra Về tay. Hai khoản
theo luật (Thuế thu nhập cá nhân 2%, Lệ phí trước bạ 0,5%) và các khoản riêng của sàn (mặc định Phí môi giới 1%). Nội bộ;
trang khách không đọc (SP-4).

Mức thuế phí (`FeeScheduleVersion`, hàng 19b) là một mức sàn đã áp, giữ trọn các khoản cùng lúc bắt đầu áp. Mỗi lần chào
có Lúc đặt giá (`Listing.priceSetAt`): lúc Giá chào hay Điều kiện phí đổi lần cuối.

## Rules

- Khoản theo luật chỉ bật hay tắt, không đổi tên, không đổi tỉ lệ, không bỏ.
- Ai đặt, ai đọc: chỉ Quản trị sàn đặt mức (`setFeeSchedule`); Đầu chủ, Đầu khách, Trưởng nhóm và Quản trị sàn cùng đọc
  mức và cột Về tay (`readFeeSchedule`). Người chỉ đọc thấy phần Thuế phí nhưng không có ô sửa.
- Phí môi giới mặc định 1%, sàn đặt trong khoảng 0–5%, bước 0,1%; sàn đổi tên hay bỏ được nó như mọi khoản riêng.
- Khoản riêng: tên 1–40 ký tự, không trùng với khoản nào, kể cả khoản theo luật; tỉ lệ 0–5%, bước 0,1%; tối đa 5 khoản
  đang dùng.
- Tổng các khoản đang bật tối đa 10%; ít nhất một khoản bật. Tỉ lệ lưu bằng phần vạn số nguyên.
- Về tay = Giá chào × (1 − tổng tỉ lệ đang bật), làm tròn xuống tới đồng, cho lần chào Bao phí; Không bao phí thì bằng Giá
  chào; thiếu giá, thiếu Điều kiện phí hay cho thuê thì trống. Tỉ lệ là của mức đang áp lúc đặt giá (hàng 19b): đổi mức
  không đổi Về tay của giá đã đặt; giá đặt lại (đổi Giá chào hay Điều kiện phí) thì theo mức mới.
- Lưu làm đổi mức (kể cả đổi tên khoản riêng) thêm một mức mới, lúc bắt đầu lấy giờ của cơ sở dữ liệu sau khoá của sàn;
  Lưu không đổi gì hay bị từ chối thì không thêm. Mức đã áp không sửa, không xoá; một mức hết áp khi mức kế bắt đầu. Mức
  đầu của mỗi sàn là «từ trước», bằng mức đang áp lúc hàng 19b vào; sàn chưa có mức nào thì theo mức mặc định của lõi.
- Lưu phải nói đã thấy mức nào (mã mức mới nhất lúc mở màn, hoặc «chưa có mức nào»). Mức đang áp đã khác thì lần lưu bị
  từ chối, không ghi gì, và màn cho chọn «Dùng bản mới» hay «Giữ bản của tôi»; không nói đã thấy mức nào cũng bị từ chối.
  Thứ muốn lưu đã đúng bằng mức đang áp thì coi như đã lưu. Máy không tự gộp hai bản.
- Bảng chỉ giữ khoản sàn đã đổi hay thêm; khoản không có dòng là mặc định. Không xoá: trả về mặc định hay bỏ khoản là ghi
  người và lúc ngừng dùng; mã của khoản sàn thêm không dùng lại.
- Phí môi giới đã bỏ mà được đưa vào lại (như khi chọn «Giữ bản của tôi») thì vẫn là Phí môi giới, giữ mã cũ, nên máy
  tính lúc gọi đọc đúng mức của nó.

## Where in the code

Lõi tính và kiểm mức: `src/modules/company-config/fee-schedule.ts`. Bảng `company_fee_items`:
`db/migrations/012_thue_phi.sql`. Đọc, ghi: `src/modules/company-config/fee-store.ts`, qua
`/api/v1/company/fee-schedule` (bảng quyền `readFeeSchedule`, `setFeeSchedule`). Bảng hàng đọc mức của sàn đang đăng
nhập để tính cột Về tay. Tên người sửa lấy qua cửa công khai của danh tính (`sessionMemberName` ở
`src/modules/identity/server.ts`), không đọc bảng thành viên; `tests/thue-phi-ranh-gioi.test.ts` giữ điều này.

## History

Hàng phi-va-truong-rieng-khong-de-len-nhau, 25/12/2026: hai Quản trị sàn cùng sửa thì người lưu sau không còn lặng lẽ bỏ
khoản người trước vừa thêm; chủ kho duyệt phạm vi cùng ngày.

Hàng 19b (lich-su-muc-thue-phi), 29/11/2026: thêm mức thuế phí đã áp và lúc đặt giá; Về tay tính theo mức lúc đặt
giá. Chủ kho ký phạm vi và kế hoạch cùng ngày.

Thêm ở hàng 19 (thue-phi), 14/11/2026; chủ kho duyệt phạm vi và kế hoạch cùng ngày (Hỏi-7 B: sàn thêm khoản riêng).

Phép kiểm vòng đời (hàng 1t) đọc khoản riêng ở dạng ô «qua lưu cả bảng»: thêm và bỏ khoản riêng đi trong một lần Lưu
cả bảng bằng `setFeeSchedule` (G N-1511-3, [`ontology/entities/FeeItem.yaml`](../../ontology/entities/FeeItem.yaml)).

Hàng 1x (vong-doi-them-do-he-thong), 12/12/2026: mức thuế phí khai vòng đời bằng ô «thêm do hệ thống trong lần lưu của»
khoản thuế phí — mỗi lần Lưu thuế phí có đổi thêm một mức; sửa và gỡ không bao giờ, theo chữ ký phạm vi của hàng 19b
([`ontology/entities/FeeScheduleVersion.yaml`](../../ontology/entities/FeeScheduleVersion.yaml),
[`tools/coverage_matrix/lifecycle.py`](../../tools/coverage_matrix/lifecycle.py)).
