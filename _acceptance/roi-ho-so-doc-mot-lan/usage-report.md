### S4 round 1 — wf_f4a8c25c-2eb (13 agent, 60,929 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 16 | 17,786 | 32 | 853,562 | 1484 |
| review:measurement | claude-opus-5-6 | 7 | 9,923 | 14 | 415,950 | 101 |
| synthesize:report | claude-sonnet-5-6 | 7 | 7,577 | 14 | 401,503 | 52 |
| review:bugs | claude-opus-5-6 | 5 | 5,672 | 10 | 270,102 | 80 |
| baseline:diffBase | claude-sonnet-5-6 | 3 | 4,268 | 6 | 95,317 | 35 |
| review:conventions | claude-opus-5-6 | 4 | 3,837 | 8 | 185,786 | 49 |
| machine:bash _acceptance/roi-ho-so-doc-mot-lan/r | claude-haiku-5-5 | 4 | 3,540 | 8 | 140,749 | 203 |
| machine:bash _acceptance/roi-ho-so-doc-mot-lan/r | claude-haiku-5-5 | 3 | 3,323 | 6 | 91,192 | 106 |
| triage | claude-sonnet-5-6 | 2 | 1,658 | 4 | 39,543 | 12 |
| machine:bash _acceptance/roi-ho-so-doc-mot-lan/r | claude-haiku-5-5 | 2 | 1,523 | 4 | 40,936 | 22 |
| machine:npm run build | claude-haiku-5-5 | 2 | 618 | 4 | 40,883 | 25 |
| machine:make check | claude-haiku-5-5 | 2 | 613 | 4 | 3,536 | 351 |
| capture:provenance | claude-sonnet-5-6 | 2 | 591 | 4 | 36,066 | 8 |


wall: 2265s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| machine | 6 | 27,403 | 1,170,858 | 2192 | 01:28:16 | 02:04:49 |
| review | 3 | 19,432 | 871,838 | 103 | 01:28:16 | 01:29:59 |
| baseline | 1 | 4,268 | 95,317 | 35 | 01:28:16 | 01:28:51 |
| triage | 1 | 1,658 | 39,543 | 12 | 02:04:49 | 02:05:01 |
| capture | 1 | 591 | 36,066 | 8 | 02:05:01 | 02:05:09 |
| synthesize | 1 | 7,577 | 401,503 | 52 | 02:05:09 | 02:06:01 |

- **claude-haiku-5-5**: 6 agent · 29 calls · out 27,403 · in 58 · cache_read 1,170,858 · cache_create 329,747
- **claude-opus-5-6**: 3 agent · 16 calls · out 19,432 · in 32 · cache_read 871,838 · cache_create 276,227
- **claude-sonnet-5-6**: 4 agent · 14 calls · out 14,094 · in 28 · cache_read 572,429 · cache_create 226,206
