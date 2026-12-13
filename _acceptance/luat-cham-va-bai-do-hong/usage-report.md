### S4 round 2 — wf_c6d8048a-956 (27 agent, 128,177 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| machine:node _acceptance/luat-cham-va-bai-do-hon | claude-haiku-5-5 | 30 | 30,618 | 60 | 1,215,174 | 2772 |
| review:bugs | claude-opus-5-5 | 21 | 15,133 | 42 | 1,198,947 | 165 |
| review:measurement | claude-opus-5-5 | 14 | 13,412 | 28 | 734,737 | 134 |
| synthesize:report | claude-sonnet-5-5 | 2 | 11,405 | 4 | 38,614 | 66 |
| review:conventions | claude-opus-5-5 | 14 | 9,143 | 28 | 594,756 | 95 |
| baseline:diffBase | claude-sonnet-5-5 | 3 | 7,863 | 6 | 64,647 | 46 |
| judge:E7j:spec-alignment | claude-sonnet-5-5 | 9 | 7,563 | 18 | 911,136 | 71 |
| judge:E7j:operational-feasibility | claude-sonnet-5-5 | 9 | 7,207 | 18 | 734,465 | 69 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 16 | 5,855 | 32 | 392,293 | 1621 |
| triage | claude-sonnet-5-5 | 2 | 2,603 | 4 | 22,912 | 19 |
| judge:E7j:domain-correctness | claude-sonnet-5-5 | 2 | 2,193 | 4 | 18,524 | 19 |
| machine:make check | claude-haiku-5-5 | 2 | 1,632 | 4 | 18,790 | 220 |
| refute:kiem.mjs | claude-sonnet-5-5 | 4 | 1,572 | 8 | 77,323 | 15 |
| refute:kiem.mjs | claude-sonnet-5-5 | 4 | 1,483 | 8 | 78,186 | 14 |
| refute:kiem.mjs | claude-sonnet-5-5 | 3 | 1,473 | 6 | 48,638 | 13 |
| refute:kiem.mjs | claude-sonnet-5-5 | 2 | 1,381 | 4 | 21,104 | 12 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,062 | 4 | 22,288 | 14 |
| refute:kiem.mjs | claude-sonnet-5-5 | 4 | 878 | 8 | 72,283 | 15 |
| machine:node _acceptance/luat-cham-va-bai-do-hon | claude-haiku-5-5 | 2 | 833 | 4 | 22,345 | 7 |
| machine:node _acceptance/luat-cham-va-bai-do-hon | claude-haiku-5-5 | 2 | 771 | 4 | 22,342 | 7 |
| machine:node _acceptance/luat-cham-va-bai-do-hon | claude-haiku-5-5 | 2 | 713 | 4 | 22,342 | 6 |
| machine:node _acceptance/luat-cham-va-bai-do-hon | claude-haiku-5-5 | 2 | 684 | 4 | 22,345 | 13 |
| machine:node _acceptance/luat-cham-va-bai-do-hon | claude-haiku-5-5 | 2 | 681 | 4 | 22,338 | 7 |
| machine:node _acceptance/luat-cham-va-bai-do-hon | claude-haiku-5-5 | 2 | 583 | 4 | 22,338 | 212 |
| machine:node _acceptance/luat-cham-va-bai-do-hon | claude-haiku-5-5 | 2 | 580 | 4 | 22,341 | 10 |
| machine:node _acceptance/luat-cham-va-bai-do-hon | claude-haiku-5-5 | 2 | 513 | 4 | 22,342 | 6 |
| capture:provenance | claude-sonnet-5-5 | 2 | 343 | 4 | 17,584 | 4 |


wall: 2880s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 7,863 | 64,647 | 47 | 02:36:21 | 02:37:08 |
| judge | 3 | 16,963 | 1,664,125 | 79 | 02:36:21 | 02:37:40 |
| machine | 12 | 44,525 | 1,827,278 | 2773 | 02:36:21 | 03:22:34 |
| review | 3 | 37,688 | 2,528,440 | 165 | 02:36:30 | 02:39:15 |
| triage | 1 | 2,603 | 22,912 | 19 | 03:22:34 | 03:22:54 |
| refute | 5 | 6,787 | 297,534 | 16 | 03:22:54 | 03:23:10 |
| capture | 1 | 343 | 17,584 | 4 | 03:23:10 | 03:23:14 |
| synthesize | 1 | 11,405 | 38,614 | 66 | 03:23:15 | 03:24:21 |

- **claude-haiku-5-5**: 12 agent · 66 calls · out 44,525 · in 132 · cache_read 1,827,278 · cache_create 309,965
- **claude-opus-5-5**: 3 agent · 49 calls · out 37,688 · in 98 · cache_read 2,528,440 · cache_create 220,835
- **claude-sonnet-5-5**: 12 agent · 46 calls · out 45,964 · in 92 · cache_read 2,105,416 · cache_create 639,790
