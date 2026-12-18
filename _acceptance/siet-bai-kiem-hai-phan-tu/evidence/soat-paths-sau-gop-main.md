# Soát paths sau khi gộp main 9b848e5c0 vào 139f66422 (đầu mới 64e667def)

Cách dựng: `git diff --name-only 139f66422...9b848e5c0` (34 tệp) so với `paths` của từng eval trong evals.yaml; glob `**` khớp mọi tầng thư mục, `*` khớp một tầng.

| Eval | Số glob paths | Tệp main giao |
|---|---|---|
| E1 | 5 | rỗng |
| E2 | 8 | rỗng |
| E3 | 3 | rỗng |
| E4 | 5 | rỗng |
| E5 | 5 | rỗng |
| E6 | 4 | rỗng |
| E7 | 6 | `src/generated/display.ts`, `src/generated/labels.ts`, `src/generated/ontology.ts`, `tests/db/danh-muc.db.test.ts`, `tests/design-check.test.ts` |
| E8 | 4 | `src/generated/display.ts`, `src/generated/labels.ts`, `src/generated/ontology.ts` |

## 34 tệp main mang vào

- `_acceptance/khai-niem-dat-duong-dia-chi/card-plain.json`
- `_acceptance/khai-niem-dat-duong-dia-chi/card.html`
- `_acceptance/khai-niem-dat-duong-dia-chi/contract.md`
- `_acceptance/khai-niem-dat-duong-dia-chi/decisions.jsonl`
- `_acceptance/khai-niem-dat-duong-dia-chi/design.md`
- `_acceptance/khai-niem-dat-duong-dia-chi/duong-nen.md`
- `_acceptance/khai-niem-dat-duong-dia-chi/evals.yaml`
- `_acceptance/khai-niem-dat-duong-dia-chi/evidence-page.html`
- `_acceptance/khai-niem-dat-duong-dia-chi/evidence-report.md`
- `_acceptance/khai-niem-dat-duong-dia-chi/gap-probe.md`
- `_acceptance/khai-niem-dat-duong-dia-chi/plan.md`
- `_acceptance/khai-niem-dat-duong-dia-chi/rang/cot-danh-muc.sh`
- `_acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs`
- `_acceptance/khai-niem-dat-duong-dia-chi/rang/ma-tran.mjs`
- `_acceptance/khai-niem-dat-duong-dia-chi/review-findings.md`
- `_acceptance/khai-niem-dat-duong-dia-chi/run-log.jsonl`
- `architecture/modules.yaml`
- `db/migrations/055_dat_duong_danh_muc.sql`
- `ontology/entities/Building.yaml`
- `ontology/entities/PendingSubdivision.yaml`
- `ontology/entities/Unit.yaml`
- `ontology/glossary.md`
- `ontology/labels.yaml`
- `ontology/relations.yaml`
- `src/generated/display.ts`
- `src/generated/labels.ts`
- `src/generated/ontology.ts`
- `tests/db/danh-muc.db.test.ts`
- `tests/design-check.test.ts`
- `tools/design_codegen.py`
- `wiki/entities/building.md`
- `wiki/entities/pending-subdivision.md`
- `wiki/entities/unit.md`
- `wiki/log/2026-12-18-03-dt-4-khai-niem-dat-duong-dia-chi-ontolog.md`
