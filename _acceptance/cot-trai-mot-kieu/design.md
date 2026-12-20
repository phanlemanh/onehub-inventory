# Thiết kế: cột trái một kiểu cho mọi màn (BH-3)

## Hình mẫu

Bản thử chủ kho đã chốt, commit `8caf16d1` của nhánh `claude/ban-thu-bo-cuc-bang-hang` («Chốt như bản thử», 16/12 21:52).
Ảnh đặt cạnh nhau ở `figures/` (xem `figures/index.md`). Hàng dựng lại theo bản thử; không gộp, không mang phần `TRIAL`.

## Cách dựng (theo bản thử)

1. **Một khối nhóm dùng chung** trong `second-column.tsx`: `SidebarGroup` + `SidebarGroupLabel` + `SidebarGroupContent`.
   Chữ in hoa nằm ở một `<span className="uppercase">` bên trong nhãn nhóm, vì `shadcn/no-restyle` không cho đổi kiểu chữ
   ngay trên `SidebarGroupLabel`. Cỡ 12 px là cỡ sẵn của nhãn nhóm (`text-xs`); 11 px bị `no-arbitrary-text-size` chặn.
2. **Mục cấp một** vẽ bằng `SidebarMenuItem`/`SidebarMenuButton` (như dòng «Tất cả hàng» của Bảng hàng), có `icon` rồi
   tên. Bỏ `SidebarMenuSub` ở cấp một nên mất vạch dọc và thẳng một lề với tên nhóm.
3. **Mục lồng** (`children`, hàng 2d) giữ `SidebarMenuSub`, không icon.
4. **`NavLink.icon`** thêm vào `nav-items.ts` (tuỳ chọn). `nav.ts` gắn biểu tượng lucide cho từng mục Cài đặt (Hồ sơ của
   tôi, Giao diện, Các sàn của tôi, Thành viên, Bàn giao, Bảng quyền, Nhật ký quản trị, Nạp tệp, sáu phần lớp sàn), «Tất
   cả liên hệ», «Tất cả hàng»; bốn loại liên hệ mang chấm `bg-chart-1..4` (chỉ để nhìn, `aria-hidden`).
5. **Liên hệ**: nhóm thứ hai lấy tên nhãn `ContactTypes` («Loại liên hệ») thay chữ viết cứng `CONTACTS_COPY.byType`
   («Theo loại»), bỏ khoá `byType` khi không còn ai dùng.
6. **Bảng hàng**: sau BH-1 chỉ còn đổi tên nhóm sang khối chung (in hoa). Cây gập, dòng dự án là của BH-1.

## Luật thiết kế phải sửa cùng hàng

- `design/ia.md` C-2: «Cột trái là cách chia chính của màn: nhóm và mục của nó chia màn thành các chỗ. Màn chỉ có một trang
  thì không có cột trái và không có nút gập.» C-3: thêm kiểu chung.
- `design/decisions.yaml`: sửa `second-column-only-places` (lật phần «chỉ liệt kê chỗ», giữ phần màn một trang); thêm
  `left-column-one-look` với lời chủ kho 16/12 21:52.
- `design/language.md` dòng «Viết hoa»: ngoại lệ duy nhất là tên nhóm ở cột trái, in hoa bằng kiểu chữ, chữ nhãn không đổi.
- Phép kiểm máy (E7) giữ ngoại lệ ở đúng một chỗ.

## Rủi ro đã thấy

- Bài đọc chữ bằng `innerText` sẽ thấy chữ hoa. Bài hiện có đọc tên nhóm bằng `textContent`; S3 soát cả kho.
- Trùng tệp với BH-1 (`second-column.tsx`, `nav-items.ts`): mã viết sau khi BH-1 gộp, trên main có BH-1.
