---
slug: lien-he-tren-luoi
at: 2026-12-07T09:30:00Z
route: http://localhost:3495/proto/lien-he-tren-luoi?role=<vai>&record=<mã liên hệ>&state=<trạng thái> (máy chạy thử của dãy P, dữ liệu mẫu, không cơ sở dữ liệu; màn thật ở /contacts vào ở S3)
material: real-components
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-trang)
options: anh/cho-dat-a-*, anh/cho-dat-b-*, anh/cot2-a-*
divergence: opened
ds_skill: inventory-ui
states: [danh-sach, dang-tai, trong, loi, mot-phan, khong-quyen, ho-so, hien-so, sua, so-trung, nhap, nhap-loi, menu-dau-chu, menu-truong-nhom, gop, con-chu-nha, xoa-hoi, dau-khach, nhap-du, sua-truong-nhom, tra-so, tra-so-khong, cot2]
breakpoints: [mobile-360, mobile-414, desktop-1024, desktop-1440]
themes: [light, dark]
patched: 10
deferred: 3
---
# design-pass — lien-he-tren-luoi

Màn Liên hệ dựng thật bằng mã của hàng (lưới chung, ngăn hồ sơ, hồ sơ nháp, hộp gộp, lời báo chặn), chạy trên App Shell thật
với dữ liệu mẫu của sàn MAU (40 chủ bán, 10 người mua, số `0900 000 0xx`). Mọi việc ghi đi qua cửa mẫu giữ đúng luật máy
chủ sẽ giữ: một số một liên hệ, so phiên bản khi sửa, không xoá liên hệ đang là chủ nhà. Vai giả bằng `?role=`. Mục
«Liên hệ» trên thanh bên chưa có trong mã (`src/app/(app)/nav.ts` thuộc dãy I, phán quyết G-0712-5): hai lối chỗ đặt
vẽ thêm vào trang đang chạy bằng kịch bản chụp để so cùng chỗ, cùng dữ liệu. Cột thứ hai (lối A, chủ kho duyệt cả gói
07/12) cũng vẽ thêm như vậy; còn lọc theo loại thì màn chạy thật qua `?loai=`, nên ảnh «Người mua» là màn thật.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| danh-sach (Đầu chủ) | 360, 414, 1024, 1440 | light | anh/danh-sach-360.jpg, -414, -1024, -1440 |
| danh-sach | 360, 1440 | dark | anh/danh-sach-360-toi.jpg, anh/danh-sach-1440-toi.jpg |
| dang-tai | 1440 | light | anh/dang-tai-1440.jpg |
| trong | 360, 1440 | light | anh/trong-360.jpg, anh/trong-1440.jpg |
| loi | 1440 | light | anh/loi-1440.jpg |
| mot-phan | 1440 | light | anh/mot-phan-1440.jpg |
| khong-quyen (Quản trị sàn) | 360, 1440 | light | anh/khong-quyen-360.jpg, anh/khong-quyen-1440.jpg |
| ho-so | 360, 1440 | light | anh/ho-so-360.jpg, anh/ho-so-1440.jpg |
| ho-so | 1440 | dark | anh/ho-so-1440-toi.jpg |
| hien-so | 360, 1440 | light | anh/hien-so-360.jpg, anh/hien-so-1440.jpg |
| sua | 360, 1440 | light | anh/sua-360.jpg, anh/sua-1440.jpg |
| sua | 1440 | dark | anh/sua-1440-toi.jpg |
| so-trung | 360, 1440 | light | anh/so-trung-360.jpg, anh/so-trung-1440.jpg |
| nhap | 360, 1440 | light | anh/nhap-360.jpg, anh/nhap-1440.jpg |
| nhap | 1440 | dark | anh/nhap-1440-toi.jpg |
| nhap-loi | 360, 1440 | light | anh/nhap-loi-360.jpg, anh/nhap-loi-1440.jpg |
| menu-dau-chu | 360, 1440 | light | anh/menu-dau-chu-360.jpg, anh/menu-dau-chu-1440.jpg |
| menu-truong-nhom | 360, 1440 | light | anh/menu-truong-nhom-360.jpg, anh/menu-truong-nhom-1440.jpg |
| gop (Trưởng nhóm) | 360, 1440 | light | anh/gop-360.jpg, anh/gop-1440.jpg |
| gop | 1440 | dark | anh/gop-1440-toi.jpg |
| con-chu-nha (Hỏi-4 lối C) | 360, 1440 | light | anh/con-chu-nha-360.jpg, anh/con-chu-nha-1440.jpg |
| xoa-hoi | 360, 1440 | light | anh/xoa-hoi-360.jpg, anh/xoa-hoi-1440.jpg |
| dau-khach (hồ sơ, Hỏi-2 lối R1) | 1440 | light | anh/dau-khach-1440.jpg |
| nhap-du (hồ sơ nháp đủ trường: Email liên hệ, Nguồn liên hệ, Ghi chú liên hệ) | 360, 1440 | light | anh/nhap-du-360.jpg, anh/nhap-du-1440.jpg |
| sua-truong-nhom (Trưởng nhóm đổi Người phụ trách) | 360, 1440 | light | anh/sua-truong-nhom-360.jpg, anh/sua-truong-nhom-1440.jpg |
| tra-so (gõ trọn số ở bộ lọc cột Số liên hệ) | 360, 1440 | light | anh/tra-so-360.jpg, anh/tra-so-1440.jpg |
| tra-so-khong (số không thuộc liên hệ nào) | 1440 | light | anh/tra-so-khong-1440.jpg |
| cot2 lối A (Tất cả liên hệ + Theo loại, có vệt đường dẫn) | 1440 | light | anh/cot2-a-1440.jpg, anh/cot2-a-nguoi-mua-1440.jpg |
| chỗ đặt lối A (sau «Đã gửi») | 360, 1440 | light | anh/cho-dat-a-360.jpg, anh/cho-dat-a-1440.jpg |
| chỗ đặt lối B (trước «Đã gửi») | 360, 1440 | light | anh/cho-dat-b-360.jpg, anh/cho-dat-b-1440.jpg |

## Cảnh ngữ-cảnh

- Không cần cảnh riêng: mọi ảnh chụp trên App Shell thật (`host-embedded`).

## Findings

### Nhóm 1 — vá-được-trong-từ-vựng-token (đã vá tại chỗ)

- Lỗi «số này đã là của …» đứng dưới ô số thứ nhất dù số trùng là số thứ hai — cửa trả thêm vị trí số, lỗi đứng đúng ô.
- «Sửa» khi chưa «Hiện số» mở ô số rỗng, lưu sẽ xoá số — vào trạng thái sửa nay hiện số trước (để một dấu như «Hiện số»).
- Dấu chấm vàng «thiếu» trước «Chủ nhà căn» với người mua — bỏ: không là chủ nhà không phải thiếu thông tin.
- Bốn ô chọn loại không có tên cho trình đọc màn hình — thêm tên theo nhãn loại.
- Hộp gộp hiện hai dấu chọn trên dòng đã chọn — bỏ dấu của màn, giữ dấu của khối lệnh.
- Tiêu đề hộp gộp dài đè lên nút đóng ở 360 — tiêu đề còn «Gộp liên hệ», tên người chuyển vào câu mô tả.
- Bốn nhãn cột trùng chữ đã viết ở màn khác («Tên», «Loại», «Số điện thoại», «Người tạo») — đổi thành «Tên liên hệ», «Loại liên hệ», «Số liên hệ», «Người thêm»; ảnh chụp lại.
- Hộp chặn khi xoá liên hệ còn là chủ nhà dựng riêng một hộp thoại, trái luật «màn không dựng lại hành vi» — nay là lời báo chung ở góc màn (`anh/con-chu-nha-*.jpg`).
- Cột «Người thêm» chiếm chỗ của cột «Người phụ trách» (chủ kho duyệt cả gói): «Người thêm» chuyển vào hồ sơ, lưới giữ bảy cột ở 1440.
- Rà chữ 07/12, chủ kho chốt «Đổi cả bốn»: «Nguồn khách» → «Nguồn liên hệ» (liên hệ gồm cả chủ nhà), giá trị «Người giới thiệu» →
  «Được giới thiệu» (tránh trùng trường người giới thiệu của hàng sau), cột «Chủ nhà của» → «Chủ nhà căn», «Người thêm» → «Người tạo»
  (đi cặp với «Ngày tạo»).
- Bản bấm được chuyển từ `/contacts` sang `/proto/lien-he-tren-luoi`: kho chặn trang `/contacts` khi màn còn «dự kiến» và các việc của liên hệ còn «dự kiến»; màn thật vào cùng cửa ghi ở S3.

### Nhóm 2 — đòi-đổi-DS/component (chờ Gate 1)

- «Xoá liên hệ» trên liên hệ còn là chủ nhà không có chữ đỏ trong «…»: bộ nút chỉ tô đỏ việc đi qua hộp xác nhận, còn việc
  này mở lời báo chặn (Hỏi-4 lối C). Đề xuất: giữ như ảnh `anh/menu-truong-nhom-*.jpg` ở lượt này; muốn đỏ thì bộ nút cần một
  kiểu «việc xoá bị chặn» — việc của hàng khác.
- Chỗ đặt mục «Liên hệ» (Hỏi-3): ở 360, thanh đáy năm mục làm chữ «Bảng hàng» xuống hai dòng (`anh/cho-dat-*-360.jpg`).
  Thanh đáy là vùng của dãy I (IA-1); chủ kho chọn lối thì giám sát xếp dòng `nav.ts` qua dãy I.
- Đường «Mở [Tên]» của lỗi số trùng đứng trên câu lỗi (khung trường chung đặt câu lỗi cuối trường). Đề xuất: giữ ở lượt này.

## Nấc

context: host-embedded (ảnh chụp trên App Shell thật). reaction: nac-1 — ảnh gửi kèm trang thẻ Cổng Phạm vi.
