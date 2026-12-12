# Thiết kế: bo-chip-cho-nha-dia-chi

## Vấn đề

Bảng hàng là chỗ ghi địa chỉ trang duy nhất của lưới (`src/modules/listings/ui/use-filter-address.ts`). Từ hàng
`dang-nhap-giu-du-bo-loc` (PR #264), khi bộ lọc Toà và Dự án không quy về một chỗ của cây, hàm `placeToWrite` trả «để
nguyên» (`undefined`) nếu bộ lọc chỗ HIỆN TẠI bằng bộ lọc chỗ LÚC MỞ. Ý định: địa chỉ mở với hai `place=` giữ chúng
chừng nào người dùng chưa đụng bộ lọc chỗ.

Lỗi: so trạng thái hiện tại với lúc mở không phân biệt «chưa từng đổi» với «đổi rồi quay về». Lúc mở không lọc chỗ →
chọn một toà (địa chỉ ghi `place=` của toà) → bỏ hai chip: bộ lọc chỗ lại rỗng = lúc mở, luật giữ bật lại, `place=` của
toà ở lại. Chứng cứ trên hàm thật: `placeToWrite(null, {}, {})` → `undefined`.

## Cách sửa (đã chọn)

Luật giữ chỉ áp chừng nào bộ lọc chỗ CHƯA TỪNG rời trạng thái lúc mở trong lần xem này.

- `placeToWrite(place, opening, now, placeMoved = false)`: trả `undefined` chỉ khi `place === null`, `placeMoved` sai và
  bộ lọc chỗ hiện tại bằng lúc mở. Ba đối số cũ giữ nghĩa cũ, nên sáu ca đã ký của hàng cũ giữ nguyên lời.
- Hook `useFilterAddress` giữ một cờ (ref) «bộ lọc chỗ đã từng đổi», bật lần đầu bộ lọc chỗ khác lúc mở, không bao giờ
  tắt trong lần xem; truyền cờ ấy cho `placeToWrite`.

Lối bỏ: «chỉ giữ khi lúc mở có chỗ» (đề xuất lúc mở hàng) — làm đỏ ca đã ký «địa chỉ nêu một `place=` cây không có, lúc
mở không lọc chỗ: giữ khi chưa đổi gì» (AC-3). Lối bỏ: so `place=` đang có trên địa chỉ với `place=` lúc mở — hook không
có địa chỉ lúc mở, phải thêm đường đọc mới; cờ lịch sử đủ và nhỏ hơn.

Hệ quả (AC-4, ngoài phạm vi khôi phục): bộ lọc chỗ đổi rồi quay về đúng hai toà lúc mở → địa chỉ bỏ `place=`; bộ lọc toà
vẫn vào `filter=` như mọi bộ lọc khác. Trước vòng, ca này giữ `place=` của chỗ đơn ghi giữa chừng — sai với lưới.

## Ma trận E1

| # | Lúc mở | Đã từng đổi | Bây giờ | Chỗ | Kết quả | Nguồn |
|---|---|---|---|---|---|---|
| 1 | hai toà | (không truyền) | hai toà + giá | null | undefined | ca đã ký |
| 2 | {} | (không truyền) | giá | null | undefined | ca đã ký (AC-3) |
| 3 | hai toà | (không truyền) | một toà | null | null | ca đã ký |
| 4 | hai toà | (không truyền) | {} | null | null | ca đã ký |
| 5 | hai toà | (không truyền) | hai toà | «Khu A›S1.03» | «Khu A›S1.03» | ca đã ký |
| 6 | hai toà | (không truyền) | {} | undefined | undefined | ca đã ký |
| 7 | {} | có | {} | null | null | mới — AC-1 |
| 8 | hai toà | có | hai toà | null | null | mới — AC-4 |
| 9 | {} | không | {} | null | undefined | mới — đối chứng AC-3 |
| 10 | hai toà | không | hai toà + giá | null | undefined | mới — đối chứng AC-2 |
| 11 | {} | có | một toà | «Khu A›S1.03» | «Khu A›S1.03» | mới — chỗ đơn thắng |
| 12 | hai toà | có | một toà | undefined | undefined | mới — chưa biết vẫn chưa biết |
| 13 | một chỗ của cây | có | đúng chỗ ấy | «Khu A›S1.03» | «Khu A›S1.03» | mới — lúc mở một chỗ |
| 14 | hai toà | có | {} | null | null | mới — đã đổi, đang khác |

Chiều đỏ (code cũ bỏ qua đối số thứ tư): hàng 7 và 8 đỏ, mười hai hàng còn lại xanh — nhật ký
`evidence/do-truoc-khi-sua.txt`.

## Ô của Coverage → hàng E1

Luật chỉ đọc bốn điều: chỗ hiện tại có phải `null` không, cờ «đã từng đổi», và phần chỗ lúc mở có bằng phần chỗ bây giờ
không. Nên các ô của ba trục gộp theo bốn lớp tương đương:

| Lớp | Ô của ba trục | Kết quả | Hàng |
|---|---|---|---|
| Chỗ hiện tại là một chỗ của cây | mọi «lúc mở» × mọi «trong lần xem» | chỗ ấy | 5, 11, 13 |
| Chỗ hiện tại chưa biết | mọi «lúc mở» × mọi «trong lần xem» | để nguyên | 6, 12 |
| Không chỗ đơn, chưa từng đổi | lúc mở {không chỗ · nhiều chỗ · chỗ cây không có} × chưa từng đổi (bằng lúc mở) | để nguyên | 1, 2, 9, 10 |
| Không chỗ đơn, bộ lọc chỗ khác lúc mở | mọi «lúc mở» × {đang khác} | bỏ | 3, 4, 14 |
| Không chỗ đơn, đã đổi rồi quay về | lúc mở {không chỗ · nhiều chỗ} × quay về | bỏ (AC-4 theo Hỏi-1) | 7, 8 |

Ô «lúc mở một chỗ của cây × chưa từng đổi × không chỗ đơn» không xảy ra: bộ lọc chỗ bằng lúc mở thì quy về đúng chỗ ấy.

Cờ «đã từng đổi» do hook tính: bật lần đầu phần chỗ khác lúc mở. Phần này không đo ở lớp mã; bài trình duyệt đo nó qua
đường người dùng (E2: cờ phải bật khi chọn toà rồi bỏ chip; E3: cờ không được bật khi chỉ đổi giá).

## Đặc tả UX

Bỏ, có tên trong sổ: vòng không đổi gì nhìn thấy trên màn ngoài địa chỉ trang.
