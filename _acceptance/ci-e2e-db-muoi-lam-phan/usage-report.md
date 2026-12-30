### S4 round 1 — wf_252c16db-88d (19 agent, 109,001 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 32 | 34,292 | 64 | 2,155,893 | 3189 |
| review:bugs | claude-opus-5-6 | 7 | 12,273 | 14 | 737,295 | 258 |
| review:measurement | claude-opus-5-6 | 6 | 11,832 | 12 | 517,906 | 125 |
| review:conventions | claude-opus-5-6 | 7 | 11,001 | 14 | 747,929 | 156 |
| synthesize:report | claude-sonnet-5-6 | 6 | 10,809 | 12 | 372,346 | 78 |
| baseline:diffBase | claude-sonnet-5-6 | 3 | 7,890 | 6 | 107,985 | 63 |
| triage | claude-sonnet-5-6 | 2 | 5,760 | 4 | 45,432 | 39 |
| machine:bash _acceptance/ci-e2e-db-muoi-lam-phan | claude-haiku-5-5 | 2 | 3,579 | 4 | 42,625 | 24 |
| machine:bash _acceptance/ci-e2e-db-muoi-lam-phan | claude-haiku-5-5 | 2 | 2,418 | 4 | 42,625 | 33 |
| machine:node _acceptance/ci-e2e-db-muoi-lam-phan | claude-haiku-5-5 | 2 | 1,788 | 4 | 42,622 | 55 |
| machine:bash _acceptance/ci-e2e-db-muoi-lam-phan | claude-haiku-5-5 | 2 | 1,193 | 4 | 42,625 | 21 |
| machine:node _acceptance/ci-e2e-db-muoi-lam-phan | claude-haiku-5-5 | 2 | 1,120 | 4 | 42,622 | 9 |
| machine:make check | claude-haiku-5-5 | 3 | 1,089 | 6 | 53,753 | 651 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,058 | 4 | 42,567 | 15 |
| machine:bash _acceptance/ci-e2e-db-muoi-lam-phan | claude-haiku-5-5 | 2 | 644 | 4 | 42,625 | 11 |
| machine:bash _acceptance/ci-e2e-db-muoi-lam-phan | claude-haiku-5-5 | 2 | 640 | 4 | 42,625 | 10 |
| machine:bash _acceptance/ci-e2e-db-muoi-lam-phan | claude-haiku-5-5 | 2 | 636 | 4 | 42,625 | 32 |
| machine:bash _acceptance/ci-e2e-db-muoi-lam-phan | claude-haiku-5-5 | 2 | 536 | 4 | 42,625 | 8 |
| capture:provenance | claude-sonnet-5-6 | 2 | 443 | 4 | 37,813 | 7 |


wall: 4036s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| machine | 12 | 48,993 | 2,635,832 | 3913 | 13:03:32 | 14:08:45 |
| review | 3 | 35,106 | 2,003,130 | 260 | 13:03:32 | 13:07:52 |
| baseline | 1 | 7,890 | 107,985 | 63 | 13:03:32 | 13:04:35 |
| triage | 1 | 5,760 | 45,432 | 39 | 14:08:45 | 14:09:24 |
| capture | 1 | 443 | 37,813 | 7 | 14:09:24 | 14:09:31 |
| synthesize | 1 | 10,809 | 372,346 | 78 | 14:09:31 | 14:10:48 |

- **claude-haiku-5-5**: 12 agent · 55 calls · out 48,993 · in 110 · cache_read 2,635,832 · cache_create 620,857
- **claude-opus-5-6**: 3 agent · 20 calls · out 35,106 · in 40 · cache_read 2,003,130 · cache_create 537,042
- **claude-sonnet-5-6**: 4 agent · 13 calls · out 24,902 · in 26 · cache_read 563,576 · cache_create 250,232
