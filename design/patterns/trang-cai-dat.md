---
nhom: trang-cai-dat
doi_tuong: Trang của mục Cài đặt mà mỗi điều người xem hay chọn là một hàng — tên và câu mô tả bên trái, giá trị hay điều khiển ở cuối hàng.
khuon:
  ten: SettingsRow
  nhap: "@/components/candidate/settings-row"
nhan_dien:
  - "src/app/(app)/settings/profile/page.tsx"
  - "src/app/(app)/settings/companies/my-companies-list.tsx"
  - "src/app/(app)/settings/appearance/appearance-choice.tsx"
mau_dang_chay:
  tep: "src/components/candidate/settings-row.tsx"
khe_bat_buoc: [title]
cam_ngoai_khuon: [DataGrid, DataGridTable, Table, DataRegion, FramedList]
ngoai_le: []
nhan_viec: Nhân viên sàn xem mình là ai, chọn giao diện và chuyển sang sàn khác mình thuộc
---

Họ màn Trang cài đặt (`settings-page` trong `design/screens.yaml`), mở ở hàng IA-2 theo luật 32 của đợt macbook (chủ kho
07/12: «Để tới trang thứ hai» — khối dùng chung mở khi có trang cài đặt thứ hai). Dáng hàng theo khối ReUI `settings-3`,
dựng từ `Item` của kho. Khuôn và nhận diện ở trên do bộ đọc bản đồ khuôn của kit đọc; bốn mục Triết lý, Màn mẫu, Khổ so,
Mặt so do lưới chứng minh màn của kho đọc (`tools/proof_gate/check.py`, quyết định 0019).

## Triết lý

Mỗi điều một hàng: tên điều ấy và một câu nói nó làm gì ở bên trái, giá trị hay điều khiển ở cuối hàng. Nhiều hàng cùng
một chỗ nằm chung một khung, một đường kẻ giữa hai hàng; một hàng đứng riêng tự có khung. Hàng chỉ xem không có điều
khiển, giá trị là chữ thường, dài thì xuống dòng, không cắt. Trên điện thoại điều khiển xuống dưới tên thay vì ép chữ.

Khuôn là `SettingsRow` và `SettingsGroup` (`src/components/candidate/settings-row.tsx`); trang của họ chỉ điền khe, không
thêm lớp kiểu lên `Item`.

## Khe

| Chỗ   | Khe                                                               | Bắt buộc             | Ví dụ                       |
| ----- | ----------------------------------------------------------------- | -------------------- | --------------------------- |
| Hàng  | `title` — tên điều hàng nói tới                                   | có                   | «Chế độ màu», «Tên»         |
| Hàng  | `description` — một câu dưới tên                                  | không                | «Lựa chọn lưu trên máy này» |
| Hàng  | `children` — giá trị (`SettingsValue`) hay điều khiển ở cuối hàng | không                | ba nút chọn, «Đổi sang»     |
| Khung | `SettingsGroup` `label` — tên đọc của nhóm hàng                   | có khi có nhiều hàng | «Hồ sơ»                     |

## Màn mẫu

Màn: profile

## Khổ so

360, 414, 1024, 1440

## Mặt so

- Khung và bố cục
- Hàng: tên trái, giá trị hay điều khiển cuối hàng
- Chữ dài xuống dòng
- Trạng thái chờ, lỗi, không đủ quyền
- Chữ và nhãn
- Điện thoại

## Dùng khi

Một chỗ của mục Cài đặt có vài điều để xem hay chọn, mỗi điều một giá trị hay một điều khiển — hồ sơ của mình, giao diện,
các sàn mình thuộc.

## Không dùng

Danh sách người hay thứ mà người quản trị chỉnh từng dòng (Thành viên, Thuế phí): dùng họ Danh sách khung
(`design/patterns/danh-sach-khung.md`). Bảng nhiều cột, lọc, sửa từng ô: dùng họ Lưới (`design/patterns/luoi.md`).

## Ví dụ sai

```tsx
<Item variant="outline" className="rounded-none border-0">
  …
</Item>
```

Phủ lớp kiểu lên `Item` để nối hàng vào khung: kho cấm sửa dáng thành phần nhà cung cấp; nối hàng bằng `SettingsGroup`,
hàng trong nhóm tự lấy biến thể thường của `Item`.
