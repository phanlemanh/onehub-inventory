# Removing a throwaway Postgres also removes its volume: plan

> Runs task by task in the main session of this row (superpowers:executing-plans); every task leans on the one before it, so none is
> `independent: true`.

**Goal:** every place in the repository that removes a throwaway Postgres container also removes the anonymous volume of that container,
and a new place that forgets it turns `make check` red.

**Architecture:** ` -v` is added right after `-f` at six removal sites in five files. One reader, `tests/support/lenh-go-container.ts`,
finds `docker rm` in shell, Makefile and Node argument lists; the guard test and the Docker measure both use it, so the list of sites is
written once.

**Tech stack:** bash, make, TypeScript, Vitest, Docker with `postgres:16`. No new dependency.

**Spec:** `_acceptance/go-postgres-kem-volume/design.md`, with `contract.md` and `evals.yaml` beside it. Approved 2026-12-24, T3.

## Global constraints

- `docker run` lines, `db/scripts/cach-ly.sh` and the two old measures in signed records stay as they are.
- No command that removes or prunes volumes directly outside this record's own measure. That measure removes only volumes it made, by exact
  name.
- No existing container, volume or image is touched. Lane `go-vol-<pid>` and a free port, never a lane or port in use.
- Volumes are compared by the name `docker inspect` gives for the measure's own container, never by the machine's total.
- On the Studio: only single-file test runs, with the file path checked first. `make check`, `make build`, `make e2e`, the baseline and the
  grading round wait for a slot from the supervisor.
- No push before the rows of the 25/12 milestone and DT-11 (#403) are in `main`. No auto-merge, no merge.

## Review focus

- A `-v` that belongs to the next command (`docker rm -f x; grep -v y`) must not count as the flag. Task 1.
- A container name that ends in `-v` (`docker rm -f lane-v`) must not count as the flag. Task 1.
- A global option before the verb (`docker --context c rm -f x`) is still a removal. Task 1.
- A whole-line comment that quotes the old command is not a command and stays green. Task 1.
- `make db-down` with no container exits as it does on `main`. Task 3.

## Task 1 — the guard test, red on today's code (serves E4)

**Files:** create `tests/support/lenh-go-container.ts`, `tests/go-postgres-kem-volume.test.ts`.

**Produces:**

```ts
export interface ContainerRemoval {
  file: string;
  line: number;
  command: string;
  target: string;
  removesVolumes: boolean;
}
export function findContainerRemovals(file: string, text: string): ContainerRemoval[];
export function scanTrackedFiles(root: string): ContainerRemoval[]; // git ls-files, minus _acceptance/, docs/, wiki/, *.md, binaries
export function complain(found: ContainerRemoval[]): string[]; // "<file>:<line> docker rm thiếu -v"; also "mất chỗ gỡ: <file>"
export const KNOWN_SITES: readonly { file: string; count: number }[]; // five files, six removals
```

- [ ] Write the test. Samples are joined at run time (`["docker", "rm"].join(" ")`), so the test file itself is scanned like any other.
  - real tree: `complain(scanTrackedFiles(root))` equals `[]`;
  - each of the six sites with `-v` taken out: exactly one complaint naming its file and line (six cases);
  - red samples: `docker container rm -f x`, `docker rm x -f`, a `\` line continuation, a Node argument list over several lines, an odd
    file under `tests/`, and the first three lines of «Review focus»;
  - one known site missing: `mất chỗ gỡ: mk/db.mk`;
  - green samples: a seventh correct site, `-fv`, `-vf`, `--volumes`, `-v -f`, a whole-line comment.
- [ ] Write the reader. A shell command ends at `;`, `&`, `|`, a redirect, a closing brace or an unescaped line end.
- [ ] Run `npx vitest run tests/go-postgres-kem-volume.test.ts --coverage.enabled=false --reporter=verbose`.
      Expected: the real-tree case is red with six complaints; every sample case is green. Keep that output for the record.

## Task 2 — the six edits (serves E4, E5)

**Files:** `mk/db.mk:31`, `db/scripts/ci-db-chia-phan.sh:139,144`, `db/scripts/ci-thu.sh:84`, `tests/db/rieng-cum.ts:43`,
`tools/deploy/thu-ban-dung.sh:62`, `tests/ci-db-chia-phan.test.ts:465,472,476,814`.

- [ ] In `tests/ci-db-chia-phan.test.ts`, change the four literals to `` `rm -f -v ${PG2}` ``. Run the file: red, because the script still
      sends `rm -f`.
- [ ] Add ` -v` right after `-f` at the six sites, and nothing else (`["rm", "-f", "-v", container]` in Node).
- [ ] Add the case «break: a copy that removes the container without its volume is caught»: `source()` with `rm -f -v` turned back into
      `rm -f`; `checkContainer` gives `1Z-3 HONG: container left (last docker call: rm -f onehub-inventory-db-t-bai)`.
- [ ] Run both test files: green. Run eslint, prettier and `node tools/typecheck_own.mjs` on the change.
- [ ] Commit tasks 1 and 2 together (`fix:`), so no commit on the branch is red. Its sha goes in `rang/commit-ma.txt` in the next commit.

## Task 3 — the measures on real containers (serves E1, E2, E3)

**Files:** create `_acceptance/go-postgres-kem-volume/rang/chay.sh` and `rang/do-docker.mjs`.

- [ ] A shared net: every container and volume made is written down with its exact name and removed on every exit, signals too.
- [ ] E1: for each site, `docker create postgres:16`, read the command with `findContainerRemovals`, put the container's name in place of
      the variable, run it, check the container and its volume are gone. Before docker is called, a variable left over or a target other
      than that container stops with `HONG: đích lạ`; the red side uses a fake docker and counts 0 calls. Red side of the measure: the
      sources of `6173efabe` leave 6 of 6 volumes.
- [ ] E2: real `make db-up` and `make db-down`; red side with a copy of today's `mk/db.mk` that only loses `-v`. Then `make db-down` again
      with no container: same exit code as that copy.
- [ ] E3: a container of the lane with one anonymous and one named volume holding a marker file; after `make db-down` the marker is read
      back through another container. Red side: `HONG: ổ có tên không còn`.
- [ ] Run E1, E2 and E3 one after the other. Afterwards `docker ps -a` and `docker volume ls` hold nothing named `go-vol-`, and none of the
      anonymous volumes the measure wrote down.

## Task 4 — the measure of the diff (serves E6)

**Files:** create `rang/kiem-diff.mjs`; `rang/commit-ma.txt` from task 2.

- [ ] Read each listed commit against its parent: six pairs of lines that differ by ` -v` only, counts of `it(` and `expect(` not lower, no
      added command that removes or prunes volumes directly outside `_acceptance/`, no undeclared code commit, no hand edit in a merge commit.
- [ ] Six red sides through real `git diff` in a temporary clone: a seventh line, a line with another word changed, one `expect` dropped, a
      `prune`, an undeclared commit, a merge with a hand edit. Each pins its message.

## Task 5 — records and the heavy runs (serves all)

- [ ] `make log m="…"`, then ask the supervisor for a slot: baseline first, then `make check`, then the grading round.
- [ ] When the milestone rows and DT-11 are in `main`: merge `main`, run E1 to E6 again, then push and open the pull request.
