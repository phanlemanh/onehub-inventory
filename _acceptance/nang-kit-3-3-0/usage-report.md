### S4 round 1 — wf_6bc18ac5-0f8 (21 agent, 82,013 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| review:bugs | claude-opus-5-5 | 20 | 12,747 | 40 | 1,404,745 | 184 |
| review:measurement | claude-opus-5-5 | 14 | 12,069 | 28 | 885,717 | 158 |
| baseline:diffBase | claude-sonnet-5-5 | 3 | 8,857 | 6 | 85,689 | 230 |
| synthesize:report | claude-sonnet-5-5 | 2 | 7,756 | 4 | 43,595 | 48 |
| review:conventions | claude-opus-5-5 | 17 | 7,701 | 34 | 1,011,598 | 123 |
| machine:node --test _acceptance/nang-kit-3-3-0/r | claude-haiku-5-5 | 6 | 6,541 | 12 | 182,231 | 352 |
| machine:make check | claude-haiku-5-5 | 4 | 3,931 | 8 | 101,427 | 207 |
| triage | claude-sonnet-5-5 | 2 | 3,295 | 4 | 30,989 | 26 |
| machine:node _acceptance/nang-kit-3-3-0/rang/sig | claude-haiku-5-5 | 4 | 3,052 | 8 | 105,137 | 141 |
| machine:node _acceptance/nang-kit-3-3-0/rang/gat | claude-haiku-5-5 | 4 | 2,868 | 8 | 105,010 | 178 |
| machine:node _acceptance/nang-kit-3-3-0/rang/gat | claude-haiku-5-5 | 3 | 2,155 | 6 | 68,585 | 50 |
| machine:node _acceptance/nang-kit-3-3-0/rang/ci- | claude-haiku-5-5 | 3 | 2,143 | 6 | 68,649 | 13 |
| machine:node _acceptance/nang-kit-3-3-0/rang/kie | claude-haiku-5-5 | 3 | 1,969 | 6 | 68,524 | 17 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 4 | 1,580 | 8 | 72,138 | 648 |
| refute:signed-cards.mjs | claude-sonnet-5-5 | 2 | 1,203 | 4 | 26,745 | 12 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,103 | 4 | 31,106 | 11 |
| machine:node _acceptance/nang-kit-3-3-0/rang/kit | claude-haiku-5-5 | 2 | 834 | 4 | 31,153 | 7 |
| machine:node _acceptance/nang-kit-3-3-0/rang/ci- | claude-haiku-5-5 | 2 | 640 | 4 | 31,153 | 6 |
| machine:node _acceptance/nang-kit-3-3-0/rang/tag | claude-haiku-5-5 | 2 | 639 | 4 | 31,150 | 7 |
| machine:node _acceptance/nang-kit-3-3-0/rang/set | claude-haiku-5-5 | 2 | 556 | 4 | 31,149 | 6 |
| capture:provenance | claude-sonnet-5-5 | 2 | 374 | 4 | 26,407 | 6 |


wall: 958s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 8,857 | 85,689 | 230 | 21:22:59 | 21:26:49 |
| machine | 13 | 28,011 | 927,412 | 867 | 21:22:59 | 21:37:26 |
| review | 3 | 32,517 | 3,302,060 | 186 | 21:23:06 | 21:26:12 |
| triage | 1 | 3,295 | 30,989 | 26 | 21:37:26 | 21:37:52 |
| refute | 1 | 1,203 | 26,745 | 12 | 21:37:52 | 21:38:04 |
| capture | 1 | 374 | 26,407 | 6 | 21:38:04 | 21:38:09 |
| synthesize | 1 | 7,756 | 43,595 | 48 | 21:38:09 | 21:38:57 |

- **claude-opus-5-5**: 3 agent · 51 calls · out 32,517 · in 102 · cache_read 3,302,060 · cache_create 279,959
- **claude-sonnet-5-5**: 5 agent · 11 calls · out 21,485 · in 22 · cache_read 213,425 · cache_create 215,408
- **claude-haiku-5-5**: 13 agent · 41 calls · out 28,011 · in 82 · cache_read 927,412 · cache_create 459,651

