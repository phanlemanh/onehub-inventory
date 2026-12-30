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

## PR sửa deploy.yml cho máy đoán cột, 2026-12-17

Chủ kho cho dời mốc ký của khối sổ tay (gõ «Hướng A» ở phiên của hàng NT-K, 2026-12-17), ghim lại cùng PR. PR này xếp chồng
trên PR #334 và gộp ngay sau nó. PR #334 vào main bằng commit gộp, nên commit `d5230dfe1` của nhánh hàng nằm trên main dưới tên `969538a35` (cùng nội dung sổ tay); mốc ghim là `969538a35`.

| Chỗ | Người dùng thấy khác gì | Phép |
| --- | --- | --- |
| `rang/kiem.py`: hằng `SIGNED_AT` đổi từ `cea25104` sang `969538a35`, cùng chú thích của nó; logic các phép và ca `--tu-kiem` không đổi. Lý do: commit `969538a35` (quyết định 0084, giới hạn gọi AI; vào main qua PR #334) thêm vào khối «Phần hai — tệp deploy.yml» của `docs/van-hanh/README.md` đúng 8 dòng, nên vế «khối không đổi sau mốc» của E1 đỏ. PR này đưa đúng 8 dòng ấy vào `.github/workflows/deploy.yml`. Khối tại `969538a35` bằng khối tại HEAD. | Không | Chủ kho, 2026-12-17 |

Tám dòng khác nhau giữa khối tại `cea25104` và khối tại `969538a35` (hai việc staging và production, mỗi việc bốn dòng):

```text
+          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
+          CLAUDE_MODEL: ${{ vars.CLAUDE_MODEL }}
+          IMPORT_AI_CALLS_PER_DAY: ${{ vars.IMPORT_AI_CALLS_PER_DAY }}
+          IMPORT_AI_MAX_COLUMNS: ${{ vars.IMPORT_AI_MAX_COLUMNS }}
+          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
+          CLAUDE_MODEL: ${{ vars.CLAUDE_MODEL }}
+          IMPORT_AI_CALLS_PER_DAY: ${{ vars.IMPORT_AI_CALLS_PER_DAY }}
+          IMPORT_AI_MAX_COLUMNS: ${{ vars.IMPORT_AI_MAX_COLUMNS }}
```

## PR đưa khoá Zalo và khoá VNRE vào deploy.yml, 2026-12-29

Đề xuất, chưa có phép. Chủ kho nhờ soạn sẵn PR này ngày 2026-12-29; việc dời mốc ký chỉ có hiệu lực khi chủ kho gộp. Kho cấm
máy sửa `.github/workflows/`, nên bốn dòng dưới đây do chủ kho tự ghi vào `deploy.yml` trên nhánh của PR.

| Chỗ | Người dùng thấy khác gì | Phép |
| --- | --- | --- |
| `rang/kiem.py`: hằng `SIGNED_AT` đổi từ `969538a35` sang `5e3b64e12`, cùng chú thích của nó; logic các phép và ca `--tu-kiem` không đổi. Lý do: hai hàng đã vào main thêm vào khối «Phần hai — tệp deploy.yml» của `docs/van-hanh/README.md` đúng 4 dòng (khoá Zalo qua PR #399, quyết định 0093; khoá VNRE qua PR #403, quyết định 0091), nên vế «khối không đổi sau mốc» của E1 đỏ. `5e3b64e12` là commit gộp của PR #403; khối tại đó bằng khối tại HEAD. | Không | Chờ chủ kho gộp PR |
| `rang/kiem.py`, ca `--tu-kiem` «E3 đỏ · khoá không của môi trường»: bản phá nay tìm dòng `VERCEL_TOKEN` theo tên biến, không theo số khoảng trắng của bảng. Lý do: bảng biến đã rộng ra trên main nên câu thay cũ không khớp dòng nào, bản «phá» giống bản lành và ca ấy hỏng (26/27). Câu đỏ phải thấy không đổi; tìm không đúng một dòng thì ca dừng với lỗi. | Không | Chờ chủ kho gộp PR |

Bốn dòng khác nhau giữa khối tại `969538a35` và khối tại `5e3b64e12` (hai việc staging và production, mỗi việc hai dòng):

```text
+          VNRE_API_KEY: ${{ secrets.VNRE_API_KEY }}
+          MESSAGING_SERVICE_KEY: ${{ secrets.MESSAGING_SERVICE_KEY }}
+          VNRE_API_KEY: ${{ secrets.VNRE_API_KEY }}
+          MESSAGING_SERVICE_KEY: ${{ secrets.MESSAGING_SERVICE_KEY }}
```

Trần thời gian của lượt ghim đêm 2026-12-29: chủ kho trả lời «Cho 180 phút» tại phiên giám sát lúc 21:03 (sổ đợt, mục 2246). Chỉ áp cho một lượt ghim của PR #467, qua `--tran-phut 180`; `repin_budget_min` trong `_acceptance/config.yaml` giữ nguyên 140.

Lượt ghim mở 22:18 ngày 2026-12-29 trên `93ddac499` bị dừng lúc 22:25 theo lịch, chưa lệnh nào xong: giám sát cho dừng vì một PR sửa bài kiểm sẽ vào main khoảng 1:00 và làm hồ sơ này cũ. Đây không phải lượt đỏ; dòng `bi-ngat` trong `run-log.jsonl` là dấu của lần dừng này. Lượt thay nó chạy trên main mới với `--tran-phut 172`: lượt đã dừng dùng hết 7,7 phút, nên tổng hai lần vẫn nằm trong 180 phút chủ kho cho.

Kết quả: lượt thay chạy 00:33–02:12 ngày 2026-12-30 trên `d03395de7` (chứa main `3e879ac22`), xanh cả 3 bộ và 10/10 phép, 99 phút. Ba ca trình duyệt đỏ ở lượt 13:27 ngày 29/12 (`hop-thu.spec.ts:114`, `hop-thu.spec.ts:260` axe tối, `ket-ban.spec.ts:493` axe tối 2/3, cùng khổ 1440) lặp lại không đỏ. Nguyên nhân chạy chậm ở lượt ấy chưa rõ; lúc đó máy đang nặng.
