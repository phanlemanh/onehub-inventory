### S4 round 2 — wf_28fd3e02-2cd (18 agent, 77,271 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 18 | 18,301 | 36 | 615,793 | 1602 |
| review:bugs | claude-opus-5-5 | 21 | 12,057 | 44 | 1,101,158 | 128 |
| review:measurement | claude-opus-5-5 | 7 | 9,600 | 14 | 242,760 | 91 |
| review:conventions | claude-opus-5-5 | 19 | 9,250 | 42 | 912,241 | 99 |
| baseline:diffBase | claude-sonnet-5-5 | 3 | 6,302 | 6 | 25,470 | 516 |
| synthesize:report | claude-sonnet-5-5 | 2 | 5,759 | 4 | 30,086 | 33 |
| machine:DB_LANE=${DB_LANE:-i} DB_PORT=${DB_PORT: | claude-haiku-5-5 | 2 | 2,715 | 4 | 22,612 | 97 |
| judge:E6:operational-feasibility | claude-sonnet-5-5 | 2 | 2,141 | 4 | 22,300 | 15 |
| triage | claude-sonnet-5-5 | 2 | 2,060 | 4 | 21,509 | 16 |
| judge:E6:domain-correctness | claude-sonnet-5-5 | 2 | 1,562 | 4 | 18,539 | 12 |
| judge:E6:spec-alignment | claude-sonnet-5-5 | 3 | 1,440 | 8 | 49,451 | 12 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,183 | 4 | 22,487 | 15 |
| machine:bash _acceptance/sua-sau-gop-19a/rang/ci | claude-haiku-5-5 | 2 | 1,127 | 4 | 22,536 | 13 |
| machine:make check | claude-haiku-5-5 | 2 | 1,089 | 4 | 22,483 | 229 |
| machine:DB_LANE=${DB_LANE:-i} DB_PORT=${DB_PORT: | claude-haiku-5-5 | 2 | 1,025 | 4 | 19,105 | 13 |
| machine:node _acceptance/sua-sau-gop-19a/rang/di | claude-haiku-5-5 | 2 | 753 | 4 | 22,533 | 6 |
| machine:DB_LANE=${DB_LANE:-i} DB_PORT=${DB_PORT: | claude-haiku-5-5 | 2 | 575 | 4 | 22,593 | 78 |
| capture:provenance | claude-sonnet-5-5 | 2 | 332 | 4 | 17,778 | 6 |


wall: 1999s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 6,302 | 25,470 | 516 | 05:27:31 | 05:36:06 |
| machine | 8 | 26,768 | 770,142 | 1944 | 05:27:31 | 05:59:55 |
| review | 3 | 30,907 | 2,256,159 | 129 | 05:27:31 | 05:29:40 |
| judge | 3 | 5,143 | 90,290 | 17 | 05:27:31 | 05:27:47 |
| triage | 1 | 2,060 | 21,509 | 16 | 05:59:55 | 06:00:11 |
| capture | 1 | 332 | 17,778 | 6 | 06:00:11 | 06:00:16 |
| synthesize | 1 | 5,759 | 30,086 | 33 | 06:00:17 | 06:00:50 |

- **claude-haiku-5-5**: 8 agent · 32 calls · out 26,768 · in 64 · cache_read 770,142 · cache_create 200,623
- **claude-opus-5-5**: 3 agent · 47 calls · out 30,907 · in 100 · cache_read 2,256,159 · cache_create 184,685
- **claude-sonnet-5-5**: 7 agent · 16 calls · out 19,596 · in 34 · cache_read 185,133 · cache_create 239,824
