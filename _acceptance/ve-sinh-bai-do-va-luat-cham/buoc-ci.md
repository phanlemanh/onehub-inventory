# Bước CI soạn sẵn cho phép kiểm vùng tệp (AC-9)

Lời chủ kho ở Cổng Phạm vi (29/11), câu «chỗ chạy phép chặn»: anh tự thêm một bước vào CI; máy soạn sẵn đoạn bước và không
sửa tệp nào dưới `.github/workflows/`. Đoạn này cũng nằm trong mô tả PR của lát.

Sau đó (29/11) anh bảo máy thêm chính đoạn này («Thêm bước CI vào ci.yml giúp tôi», lối ci-may, sổ `d-20261129T051945Z-29`):
bước đã có trong `ci.yml` của PR, và phép chặn đo rằng khoảng commit chỉ thêm đúng hai dòng dưới đây vào `.github/workflows/`.

Chỗ đặt: trong việc `gate` của `.github/workflows/ci.yml`, ngay SAU bước «Fetch the kit by tag, outside the repository» (bước
ấy đặt `CLAUDE_PLUGIN_ROOT`, mà phép kiểm đọc vùng tệp bằng hàm của kit). Không thêm `continue-on-error`.

```yaml
      - name: Every signed record declares paths that point at real files (ve-sinh-bai-do-va-luat-cham)
        run: node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
```

Phép chạy khoảng nửa giây cho 91 hồ sơ. Đỏ khi một hồ sơ đã ký ngoài `no.tsv` có phép thiếu vùng hay mục vùng trỏ vào tệp
không còn, kèm tên hồ sơ và phép. Hồ sơ trong `no.tsv` đã đủ thì chỉ in một dòng nhắc.

Khi anh đã thêm, phép E9 của hồ sơ thấy bước ấy và đòi một lượt CI thật cho thấy nó chạy và thoát 0.
