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

# Lần gộp hai: main fa13846af vào 4c5941aaa (đầu mới 80b818f38)

`git diff --name-only 4c5941aaa...fa13846af` (23 tệp), cùng cách so.

| Eval | Tệp main giao |
|---|---|
| E1 | rỗng |
| E2 | rỗng |
| E3 | rỗng |
| E4 | rỗng |
| E5 | rỗng |
| E6 | rỗng |
| E7 | rỗng |
| E8 | rỗng |

## 23 tệp main mang vào

- `_acceptance/kiem-cach-ly-khi-len-production/card-plain.json`
- `_acceptance/kiem-cach-ly-khi-len-production/card.html`
- `_acceptance/kiem-cach-ly-khi-len-production/contract.md`
- `_acceptance/kiem-cach-ly-khi-len-production/decisions.jsonl`
- `_acceptance/kiem-cach-ly-khi-len-production/design-floor.json`
- `_acceptance/kiem-cach-ly-khi-len-production/evals.yaml`
- `_acceptance/kiem-cach-ly-khi-len-production/evidence-page.html`
- `_acceptance/kiem-cach-ly-khi-len-production/evidence-report.md`
- `_acceptance/kiem-cach-ly-khi-len-production/evidence/chay-y-het-kit.md`
- `_acceptance/kiem-cach-ly-khi-len-production/evidence/kiem-truoc-production.md`
- `_acceptance/kiem-cach-ly-khi-len-production/gap-probe.md`
- `_acceptance/kiem-cach-ly-khi-len-production/luat-cham.json`
- `_acceptance/kiem-cach-ly-khi-len-production/rang/so-tay-cach-ly.sh`
- `_acceptance/kiem-cach-ly-khi-len-production/review-findings.md`
- `_acceptance/kiem-cach-ly-khi-len-production/run-log.jsonl`
- `_acceptance/kiem-cach-ly-khi-len-production/s4-args.json`
- `_acceptance/kiem-cach-ly-khi-len-production/usage-report.md`
- `docs/superpowers/plans/2026-12-18-kiem-cach-ly-khi-len-production.md`
- `docs/superpowers/specs/2026-12-18-kiem-cach-ly-khi-len-production-design.md`
- `docs/van-hanh/dua-ban-len.md`
- `tools/deploy/deploy.test.ts`
- `tools/deploy/len-ban.mjs`
- `wiki/log/2026-12-18-01-make-deploy-env-production-now-runs-the.md`

# Lần gộp ba: main fe0605834 (#342) vào 0bbed6628, trong khoá s4 (đầu mới b8a074b3b)

`git diff --name-only 0bbed6628...fe0605834` (152 tệp), cùng cách so. Lượt chấm dừng trước khi có verdict vì main tiến lúc 14:42:57Z; eval nào giao thì lượt chấm lại chạy nó như mọi eval.

| Eval | Số tệp main giao |
|---|---|
| E1 | rỗng |
| E2 | rỗng |
| E3 | rỗng |
| E4 | 1 — `src/components/candidate/framed-list.tsx` |
| E5 | 1 — `src/components/candidate/framed-list.tsx` |
| E6 | 5 — `src/app/(app)/settings/members/copy.ts`, `src/app/(app)/settings/members/member-dialogs.tsx`, `src/app/(app)/settings/members/members-screen.tsx` … |
| E7 | 49 — `src/app/(app)/settings/members/copy.ts`, `src/app/(app)/settings/members/member-dialogs.tsx`, `src/app/(app)/settings/members/members-screen.tsx` … |
| E8 | 21 — `src/app/(app)/settings/members/copy.ts`, `src/app/(app)/settings/members/member-dialogs.tsx`, `src/app/(app)/settings/members/members-screen.tsx` … |
