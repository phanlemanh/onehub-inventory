# Sửa sau chữ ký

Chủ kho đã ký Cổng Bằng chứng của hồ sơ này. Giám sát G-2811-43 cho ghim lại hồ sơ trên nhánh VP10 lát 1
(`feat/khung-luoi-va-ngan-chi-tiet`), theo luật đợt «đổi mã hay bài của hồ sơ đã ký thì ghi ở đây và ghim lại cùng lượt».

## VP10 lát 1, 2026-11-28

| Chỗ | Người dùng thấy khác gì | Phép |
| --- | --- | --- |
| Mốc chấm (`verified_commit` 2aaa5641) mất vì PR #133 gộp bằng squash: commit đã chấm không nằm trong lịch sử main, nên `gate` của main báo «the pin is a phantom». Ghim lại trên nhánh VP10, nội dung tệp không đổi; `.github/workflows/deploy.yml` không sửa | Không | G-2811-43 |
| `rang/kiem.py` nhận `--head`; lệnh E4 trong `evals.yaml` ghim mốc cố định `--base 1f4e7d36 --head c55415fe` (cha và commit squash của PR #133 trên main). Lý do: thước E4 đo `base...HEAD`, tức cả nhánh đang đứng thay vì đoạn của PR — trên nhánh VP10 nó đỏ «PR chạm tệp ngoài phạm vi: DESIGN.md», trên main sau squash đoạn đo rỗng. Chiều đỏ giữ: đoạn có tệp khác đỏ đúng câu cũ, đoạn rỗng đỏ «PR không chạm deploy.yml»; tự kiểm 27/27. Commit `2efc5370`; `deploy.yml` không sửa | Không | G-2811-45 |

## PR #259, 2026-12-09

Giám sát G-0912-32 cho dời mốc ký của khối sổ tay, ghim lại cùng lượt trên nhánh `phanlemanh-patch-2` (PR #259).

| Chỗ | Người dùng thấy khác gì | Phép |
| --- | --- | --- |
| `rang/kiem.py`: hằng `SIGNED_AT` đổi từ `182ca5b3` sang `cea25104`, cùng chú thích của nó; logic các phép và ca `--tu-kiem` không đổi. Lý do: commit `cea25104` (quyết định 0064, kho ảnh; vào main qua PR #204, gộp 2026-12-07) thêm vào khối «Phần hai — tệp deploy.yml» của `docs/van-hanh/README.md` đúng 4 dòng (64 → 68 dòng), nên vế «khối không đổi sau mốc» của E1 đỏ trên main. PR #259 (chủ kho viết) đưa đúng 4 dòng ấy vào `.github/workflows/deploy.yml`. Khối tại `cea25104` bằng khối tại HEAD. | Không | G-0912-32 |

Bốn dòng khác nhau giữa khối tại `182ca5b3` và khối tại `cea25104` (hai việc staging và production, mỗi việc hai dòng):

```text
+          SUPABASE_URL: ${{ vars.SUPABASE_URL }}
+          PHOTO_STORE_KEY: ${{ secrets.PHOTO_STORE_KEY }}
+          SUPABASE_URL: ${{ vars.SUPABASE_URL }}
+          PHOTO_STORE_KEY: ${{ secrets.PHOTO_STORE_KEY }}
```

Kiểm tại máy trên `eaacc3f5` sau khi dời: E1, E2, E3, E3b, E4, E7 thoát 0; `--tu-kiem` 27/27. Phá thử một lần (không commit):
thêm một dòng vào khối sổ tay → `e1_pin` đỏ «khối sổ tay đã đổi sau khi ký (cea25104)».
