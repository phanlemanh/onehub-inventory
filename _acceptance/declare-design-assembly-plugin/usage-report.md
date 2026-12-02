### S4 round 1 — wf_a9d79c46-cb7 (18 agent, 52,567 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| baseline:diffBase | claude-sonnet-5-5 | 3 | 7,315 | 6 | 56,636 | 222 |
| review:measurement | claude-opus-5-5 | 6 | 6,822 | 12 | 159,821 | 69 |
| review:bugs | claude-opus-5-5 | 10 | 6,113 | 20 | 307,244 | 89 |
| review:conventions | claude-opus-5-5 | 14 | 5,505 | 28 | 503,131 | 65 |
| synthesize:report | claude-sonnet-5-5 | 2 | 5,215 | 4 | 26,059 | 29 |
| machine:make check | claude-haiku-5-5 | 5 | 3,810 | 10 | 89,985 | 219 |
| machine:node _acceptance/declare-design-assembly | claude-haiku-5-5 | 5 | 2,597 | 10 | 90,457 | 27 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 6 | 2,588 | 12 | 88,543 | 810 |
| machine:node _acceptance/declare-design-assembly | claude-haiku-5-5 | 3 | 2,193 | 6 | 43,234 | 30 |
| machine:node _acceptance/declare-design-assembly | claude-haiku-5-5 | 3 | 2,117 | 6 | 43,183 | 74 |
| machine:node _acceptance/declare-design-assembly | claude-haiku-5-5 | 3 | 2,007 | 6 | 43,194 | 22 |
| machine:node _acceptance/declare-design-assembly | claude-haiku-5-5 | 3 | 1,907 | 6 | 43,185 | 21 |
| triage | claude-sonnet-5-5 | 2 | 1,499 | 4 | 17,701 | 12 |
| machine:npm run build | claude-haiku-5-5 | 2 | 976 | 4 | 19,433 | 15 |
| machine:node _acceptance/declare-design-assembly | claude-haiku-5-5 | 2 | 613 | 4 | 19,503 | 9 |
| machine:node _acceptance/declare-design-assembly | claude-haiku-5-5 | 2 | 501 | 4 | 19,502 | 9 |
| machine:node _acceptance/declare-design-assembly | claude-haiku-5-5 | 2 | 468 | 4 | 19,502 | 9 |
| capture:provenance | claude-sonnet-5-5 | 2 | 321 | 4 | 14,819 | 4 |


wall: 1089s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 7,315 | 56,636 | 222 | 05:05:15 | 05:08:57 |
| review | 3 | 18,440 | 970,196 | 90 | 05:05:15 | 05:06:45 |
| machine | 11 | 19,777 | 519,721 | 1044 | 05:05:15 | 05:22:39 |
| triage | 1 | 1,499 | 17,701 | 12 | 05:22:39 | 05:22:51 |
| capture | 1 | 321 | 14,819 | 4 | 05:22:51 | 05:22:55 |
| synthesize | 1 | 5,215 | 26,059 | 29 | 05:22:55 | 05:23:24 |

- **claude-sonnet-5-5**: 4 agent · 9 calls · out 14,350 · in 18 · cache_read 115,215 · cache_create 113,075
- **claude-opus-5-5**: 3 agent · 30 calls · out 18,440 · in 60 · cache_read 970,196 · cache_create 145,130
- **claude-haiku-5-5**: 11 agent · 36 calls · out 19,777 · in 72 · cache_read 519,721 · cache_create 227,559
