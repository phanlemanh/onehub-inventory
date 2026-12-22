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

## Chờ chủ kho

- `.github/workflows/deploy.yml`: một dòng truyền `VNRE_API_KEY` cho hai môi trường, PR riêng. Phiên này bị chặn sửa thư mục ấy.
