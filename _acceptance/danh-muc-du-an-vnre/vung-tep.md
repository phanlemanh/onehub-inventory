# Tệp hàng DT-11 sẽ chạm

Kê ở Cổng Phạm vi, theo lối khuyên. Chưa tệp nào trong danh sách này được sửa.

## Tệp mới

- `db/migrations/069_nguon_du_an_va_noi_du_an.sql`, `db/scripts/nap-du-an-vnre.ts`
- `src/modules/catalog/project-sources.ts`, `src/modules/company-config/project-link.ts`, `src/modules/company-config/ui/link-project.tsx`
- `src/app/api/v1/company-layer/pending-projects/[id]/link/route.ts`
- `tests/danh-muc-du-an-vnre.test.ts`, `tests/danh-muc-du-an-vnre-o.test.tsx`, `tests/db/danh-muc-du-an-vnre.db.test.ts`,
  `tests/e2e-db/danh-muc-du-an-vnre.spec.ts`, `tests/fixtures/vnre/server.ts`
- `wiki/decisions/0089-danh-muc-du-an-vnre.md`

## Tệp đang có

| Tệp | Chạm chung với |
| --- | --- |
| `src/modules/catalog/index.ts`, `server.ts`, `load-sql.ts`, `db/scripts/nap-danh-muc.ts` | DT-9 (MacBook), DT-6 (C) |
| `src/modules/company-config/projects.ts`, `project-names.ts`, `layer-types.ts`, `company-layer-http.ts` | — |
| `src/modules/company-config/store.ts`, `server.ts`, `index.ts` | NT-D (U) |
| `src/modules/company-config/ui/layer-screen.tsx`, `copy.ts`, `assign-project.tsx`, `project-field.tsx`, `project-suggest.ts` | DT-6 (C) nếu dùng ô Dự án |
| `src/modules/listings/add-listing.ts`, `unit-search.ts` | DT-6 (C) |
| `src/modules/listings/inventory-read.ts` | NT-D (U) |
| `src/app/(app)/nav.ts`, `next.config.ts` | — |
| `ontology/entities/Subdivision.yaml`, `PendingSubdivision.yaml` | — |
| `ontology/entities/PendingUnit.yaml`, `ontology/actions.yaml`, `labels.yaml`, `relations.yaml`, `src/generated/ontology.ts` (máy sinh) | NT-D (U) |
| `design/screens/company-layer.yaml`, `design/screens.yaml`, `design/structure.yaml`, `design/ia.md` | — |
| `db/tests/cach-ly.sql`, `tests/db/bang-quyen.db.test.ts` | NT-D (U) |
| `mk/db.mk`, `.env.example`, `tools/deploy/len-ban.mjs`, `tools/deploy/dat-khoa.mjs`, `docs/van-hanh/README.md` | — |
| các bài cũ trong bảng «Bài cũ đổi» của `contract.md` | — |

## Thứ tự giám sát xếp, 22/12/2026

Có hiệu lực khi chủ kho duyệt Cổng Phạm vi.

1. Làm trước: tệp mới, và các tệp không nằm ở mục 2–4.
2. Sau khi NT-D vào `main`: `company-config/{store,server,index}.ts`, `listings/inventory-read.ts`, `PendingUnit.yaml`,
   `ontology/{actions,labels,relations}.yaml`, `src/generated/ontology.ts`, `db/tests/cach-ly.sql`, `tests/db/bang-quyen.db.test.ts`; và phần
   của AC-10: `company-config/work-areas.ts`, `src/modules/imports/{store,file-context}.ts`, `ontology/entities/{CompanyWorkArea,ImportRun}.yaml`. Cần sớm
   hơn chỗ nào thì hỏi riêng chỗ ấy.
3. DT-9 sửa trước: `catalog/load-sql.ts`, `db/scripts/nap-danh-muc.ts`. `catalog/{index,server}.ts` chỉ thêm dòng xuất. Báo dãy C trước khi
   sửa `listings/{add-listing,unit-search}.ts`. `.env.example` chỉ thêm biến.
4. PR riêng, không lẫn vào PR tính năng: `tools/deploy/**`, `mk/db.mk` và dòng của `deploy.yml`. E4 đo bước đưa bản lên, nên Cổng Kế hoạch
   phải định PR ấy vào trước lượt chấm, hoặc chuyển E4 sang hồ sơ của PR ấy.

Giám sát chỉnh sau khi chủ kho duyệt Cổng Phạm vi, cùng ngày:

- Phần nối dự án có migration riêng, số 070.
- Mục 4 đổi: `tools/deploy/{len-ban,dat-khoa}.mjs` và `mk/db.mk` đi cùng PR của hàng này. Dòng của `deploy.yml` vẫn là việc của chủ kho.
- DT-9 kê thêm `company-config/store.ts` và `listings/inventory-read.ts`: ba hàng xếp NT-D, DT-9, rồi DT-11.

## Chờ chủ kho

`.github/workflows/deploy.yml`: các phiên máy đều bị chặn sửa thư mục ấy. Thêm đúng dòng này ngay dưới dòng `ANTHROPIC_API_KEY` ở cả hai
việc `staging` và `production`:

```yaml
          VNRE_API_KEY: ${{ secrets.VNRE_API_KEY }}
```

Môi trường chưa có khoá thì giá trị trống và bước nạp bỏ qua (AC-2), nên thêm dòng ở `production` không làm bản chính thức nhận danh sách.
