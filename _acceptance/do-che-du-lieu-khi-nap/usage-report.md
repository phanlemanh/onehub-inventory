

### S4 round 1 — wf_790b5d31-c19 (15 agent, 66,444 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 20 | 21,069 | 40 | 1,089,850 | 1865 |
| synthesize:report | claude-sonnet-5-6 | 4 | 9,115 | 8 | 181,733 | 54 |
| review:conventions | claude-opus-5-6 | 5 | 6,423 | 10 | 284,473 | 78 |
| review:measurement | claude-opus-5-6 | 3 | 5,850 | 6 | 92,619 | 56 |
| review:bugs | claude-opus-5-6 | 6 | 5,466 | 12 | 305,506 | 60 |
| baseline:diffBase | claude-sonnet-5-6 | 3 | 5,404 | 6 | 93,510 | 38 |
| triage | claude-sonnet-5-6 | 2 | 4,461 | 4 | 39,904 | 26 |
| machine:bash _acceptance/do-che-du-lieu-khi-nap/ | claude-haiku-5-5 | 2 | 2,031 | 4 | 38,368 | 13 |
| machine:bash _acceptance/do-che-du-lieu-khi-nap/ | claude-haiku-5-5 | 2 | 1,411 | 4 | 38,368 | 10 |
| machine:bash _acceptance/do-che-du-lieu-khi-nap/ | claude-haiku-5-5 | 2 | 1,388 | 4 | 38,368 | 11 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,337 | 4 | 38,389 | 23 |
| machine:bash _acceptance/do-che-du-lieu-khi-nap/ | claude-haiku-5-5 | 2 | 756 | 4 | 38,368 | 7 |
| machine:make check | claude-haiku-5-5 | 2 | 616 | 4 | 38,385 | 269 |
| capture:provenance | claude-sonnet-5-6 | 2 | 575 | 4 | 33,569 | 9 |
| machine:bash _acceptance/do-che-du-lieu-khi-nap/ | claude-haiku-5-5 | 2 | 542 | 4 | 38,368 | 7 |


wall: 2263s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| machine | 8 | 29,150 | 1,358,464 | 2174 | 17:19:37 | 17:55:50 |
| review | 3 | 17,739 | 682,598 | 78 | 17:19:37 | 17:20:54 |
| baseline | 1 | 5,404 | 93,510 | 38 | 17:19:37 | 17:20:14 |
| triage | 1 | 4,461 | 39,904 | 27 | 17:55:50 | 17:56:17 |
| capture | 1 | 575 | 33,569 | 9 | 17:56:17 | 17:56:25 |
| synthesize | 1 | 9,115 | 181,733 | 54 | 17:56:25 | 17:57:20 |

- **claude-haiku-5-5**: 8 agent · 34 calls · out 29,150 · in 68 · cache_read 1,358,464 · cache_create 353,229
- **claude-sonnet-5-6**: 4 agent · 11 calls · out 19,555 · in 22 · cache_read 348,716 · cache_create 219,672
- **claude-opus-5-6**: 3 agent · 14 calls · out 17,739 · in 28 · cache_read 682,598 · cache_create 244,565
