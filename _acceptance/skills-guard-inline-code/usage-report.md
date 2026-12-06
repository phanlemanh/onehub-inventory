### S4 round 1 — wf_77254b43-9a5 (17 agent, 66,918 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| review:invariants | claude-opus-5-5 | 15 | 10,492 | 30 | 678,686 | 376 |
| review:bugs | claude-opus-5-5 | 12 | 9,996 | 24 | 394,101 | 161 |
| review:measurement | claude-opus-5-5 | 5 | 7,788 | 10 | 109,283 | 77 |
| baseline:diffBase | claude-sonnet-5-5 | 3 | 7,012 | 6 | 48,567 | 225 |
| synthesize:report | claude-sonnet-5-5 | 2 | 5,977 | 4 | 24,945 | 32 |
| machine:make check | claude-haiku-5-5 | 5 | 4,183 | 10 | 72,452 | 247 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 7 | 3,550 | 14 | 93,436 | 912 |
| triage | claude-sonnet-5-5 | 2 | 2,737 | 4 | 16,069 | 20 |
| machine:node --test _acceptance/skills-guard-inl | claude-haiku-5-5 | 3 | 2,259 | 6 | 36,227 | 26 |
| machine:node _acceptance/autonomy-change-skill/r | claude-haiku-5-5 | 3 | 2,230 | 6 | 36,204 | 11 |
| machine:node _acceptance/skills-guard-inline-cod | claude-haiku-5-5 | 3 | 2,130 | 6 | 36,189 | 10 |
| machine:node _acceptance/autonomy-change-skill/r | claude-haiku-5-5 | 3 | 2,119 | 6 | 36,226 | 11 |
| machine:node _acceptance/skills-guard-inline-cod | claude-haiku-5-5 | 3 | 2,068 | 6 | 36,113 | 11 |
| machine:node _acceptance/skills-guard-inline-cod | claude-haiku-5-5 | 3 | 2,063 | 6 | 36,202 | 10 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,079 | 4 | 16,075 | 10 |
| machine:node _acceptance/skills-guard-inline-cod | claude-haiku-5-5 | 2 | 874 | 4 | 16,144 | 6 |
| capture:provenance | claude-sonnet-5-5 | 2 | 361 | 4 | 11,488 | 4 |


wall: 1227s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 7,012 | 48,567 | 225 | 13:09:51 | 13:13:36 |
| review | 3 | 28,276 | 1,182,070 | 376 | 13:09:51 | 13:16:06 |
| machine | 10 | 22,555 | 415,268 | 1170 | 13:09:51 | 13:29:20 |
| triage | 1 | 2,737 | 16,069 | 20 | 13:29:20 | 13:29:40 |
| capture | 1 | 361 | 11,488 | 4 | 13:29:40 | 13:29:45 |
| synthesize | 1 | 5,977 | 24,945 | 32 | 13:29:45 | 13:30:17 |

- **claude-opus-5-5**: 3 agent · 32 calls · out 28,276 · in 64 · cache_read 1,182,070 · cache_create 152,387
- **claude-sonnet-5-5**: 4 agent · 9 calls · out 16,087 · in 18 · cache_read 101,069 · cache_create 101,379
- **claude-haiku-5-5**: 10 agent · 34 calls · out 22,555 · in 68 · cache_read 415,268 · cache_create 182,387

