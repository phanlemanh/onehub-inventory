### S4 round 1 — wf_6dd7c8e7-e81 (12 agent, 41,120 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| review:bugs | claude-opus-5-5 | 11 | 9,189 | 24 | 415,546 | 94 |
| review:measurement | claude-opus-5-5 | 9 | 6,840 | 20 | 284,701 | 71 |
| review:conventions | claude-opus-5-5 | 12 | 6,269 | 24 | 440,486 | 67 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 6 | 4,417 | 12 | 92,320 | 850 |
| baseline:diffBase | claude-sonnet-5-5 | 3 | 3,618 | 6 | 48,313 | 23 |
| synthesize:report | claude-sonnet-5-5 | 2 | 3,435 | 4 | 23,980 | 21 |
| machine:bash _acceptance/cua-ghi-theo-cot/rang/c | claude-haiku-5-5 | 2 | 2,549 | 4 | 20,152 | 80 |
| machine:make check | claude-haiku-5-5 | 2 | 1,547 | 4 | 16,607 | 173 |
| triage | claude-sonnet-5-5 | 2 | 1,371 | 4 | 18,025 | 12 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,024 | 4 | 20,105 | 13 |
| machine:bash _acceptance/cua-ghi-theo-cot/rang/c | claude-haiku-5-5 | 2 | 511 | 4 | 20,153 | 6 |
| capture:provenance | claude-sonnet-5-5 | 2 | 350 | 4 | 15,399 | 4 |


wall: 1071s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 3,618 | 48,313 | 23 | 14:53:51 | 14:54:14 |
| review | 3 | 22,298 | 1,140,733 | 95 | 14:53:51 | 14:55:26 |
| machine | 5 | 10,048 | 169,337 | 1035 | 14:53:51 | 15:11:06 |
| triage | 1 | 1,371 | 18,025 | 12 | 15:11:06 | 15:11:18 |
| capture | 1 | 350 | 15,399 | 4 | 15:11:18 | 15:11:21 |
| synthesize | 1 | 3,435 | 23,980 | 21 | 15:11:21 | 15:11:42 |

- **claude-opus-5-5**: 3 agent · 32 calls · out 22,298 · in 68 · cache_read 1,140,733 · cache_create 151,547
- **claude-haiku-5-5**: 5 agent · 14 calls · out 10,048 · in 28 · cache_read 169,337 · cache_create 118,338
- **claude-sonnet-5-5**: 4 agent · 9 calls · out 8,774 · in 18 · cache_read 105,717 · cache_create 109,278
