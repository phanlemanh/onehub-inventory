# Lần chạy lại `make e2e` sau vòng 5 (24/12)

Vòng 5 chấm commit 04af6aa79d052aded184abd13ead2692e5725b89 trên Studio: cả 14 phép đo đạt, `make check` và `npm run build` thoát 0, riêng `make e2e` thoát 2. Phán quyết của vòng là TRẢ LẠI và được giữ nguyên trong sổ chạy.

**Lần đỏ (vòng 5, 10:29 tới 10:52): 1 ca đỏ, 2.598 ca đạt, 2.925 ca bỏ qua.**

```text
[1440] tools/e2e_templates/suite.ts:120:9 › man contacts › khung axe-sang-toi
Error: page not hydrated (trang chua gan xong) after 30000ms: mark 0, pending 0, regions unmarked 1, element 0
```

**Nguyên nhân gần.** Vết của ca đỏ, lượt mở trang lúc 10:46:39: trang gửi 52 yêu cầu, 51 về đủ, không có 5xx, không yêu cầu nào quá 3 giây. Một yêu cầu đứt sau 0,1 giây, đúng tệp `react-dom`:

```text
Failed to load resource: net::ERR_NETWORK_CHANGED
http://127.0.0.1:3818/_next/static/chunks/1daa_next_dist_compiled_react-dom_cjs_react-dom-client_development_…
```

Thiếu tệp ấy thì trang không gắn được React, nên phép chờ hết 30 giây. Hàng này không sửa trang Liên hệ hay bộ khung trình duyệt.

**Nguồn đổi mạng, rất có thể (tìm ra sau lần chạy lại).** Nhật ký macOS của Studio: Wi-Fi (en1) nhận một địa chỉ IPv6 mới lúc 10:46:39.818, và hệ thống ghi «network changed» lúc 10:46:39.827. Yêu cầu tệp `react-dom` bắt đầu lúc 10:46:39.741 và đứt sau 0,10 giây. Đây là suy từ mốc giờ, chưa tái hiện được; giám sát thử Docker 16 lần thì không gây ra.

**Chạy lại một lần,** cùng máy, cùng commit, không đổi mã, 11:29:23 tới 11:52:35, thoát 0:

```text
2925 skipped
2599 passed (23.2m)
gac-hydration: 0 canh bao
gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
```

Căn cứ: luật 48 mục 3 của đợt, và lời chủ kho 21/12 12:08Z «Luật 48 mục 3 áp cho đỏ do hạ tầng». Giám sát xác nhận ca này ngày 24/12.
