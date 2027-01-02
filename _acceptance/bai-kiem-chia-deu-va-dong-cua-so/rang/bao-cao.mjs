// The test reports of CI, read as rows with one key per test: size project, file and titles. Shared by lay-luot-ci.mjs (which
// stores them cut down) and luot-ci.mjs (which judges them).
const under = (dir, name) => (name.includes(`${dir}/`) ? name.slice(name.lastIndexOf(`${dir}/`)) : `${dir}/${name}`);
// `vitest list` joins titles with " > ", and a title may hold that mark itself: both sides are written the same way.
const dbKey = (file, titles) => `db ${under("tests/db", file)} › ${titles.join(" > ").replaceAll(" > ", " › ")}`;

/** A report with only what the hand-over count and the check read: no output, no error text, no path of the runner. */
export function cut(report) {
  if (report.testResults)
    return {
      startTime: report.startTime,
      testResults: report.testResults.map((t) => ({
        name: under("tests/db", t.name),
        startTime: t.startTime,
        endTime: t.endTime,
        assertionResults: t.assertionResults.map(({ ancestorTitles, title, status }) => ({ ancestorTitles, title, status })),
      })),
    };
  const notes = (xs) => (xs?.length ? { annotations: xs.map(({ type, description }) => ({ type, description })) } : {});
  const suite = (s) => ({
    title: s.title,
    file: s.file,
    specs: (s.specs ?? []).map((spec) => ({
      title: spec.title,
      tests: spec.tests.map((t) => ({
        projectName: t.projectName,
        status: t.status,
        ...notes(t.annotations),
        // The last try decides the outcome; the notes of the earlier ones say nothing more.
        results: (t.results ?? []).slice(-1).map((r) => ({
          status: r.status,
          startTime: r.startTime,
          duration: r.duration,
          ...notes(r.annotations),
        })),
      })),
    })),
    suites: (s.suites ?? []).map(suite),
  });
  return { suites: report.suites.map(suite) };
}

/** One row per test: key, outcome (passed | failed | skipped), and whether it is a sign-in setup, which every part runs. */
export function reportRows(name, report) {
  if (report.testResults)
    return report.testResults.flatMap((t) =>
      t.assertionResults.map((a) => ({
        key: dbKey(t.name, [...a.ancestorTitles, a.title]),
        outcome: a.status === "passed" || a.status === "failed" ? a.status : "skipped",
        setup: false,
      })),
    );
  // The signed-out run is another suite, with files and projects of its own.
  const kind = name.startsWith("khong-phien") ? "khong-phien" : "co-phien";
  const out = [];
  const walk = (s, file, path) => {
    for (const spec of s.specs ?? [])
      for (const t of spec.tests) {
        const last = t.results?.at(-1)?.status;
        const passed = last === "passed" && (t.status === "expected" || t.status === "flaky");
        const skipped = t.status === "skipped" || last === "skipped" || last === undefined;
        out.push({
          key: `${kind} ${t.projectName} ${file} › ${[...path, spec.title].join(" › ")}`,
          outcome: passed ? "passed" : skipped ? "skipped" : "failed",
          setup: file.endsWith(".setup.ts"),
        });
      }
    for (const child of s.suites ?? []) walk(child, file, [...path, child.title]);
  };
  for (const top of report.suites) walk(top, (top.file ?? top.title).replace(/^.*tests\/e2e(-db)?\//, ""), []);
  return out;
}

/** The outcome of each key over every report: failed anywhere is failed, so no twin of the same name hides a red test. */
export function outcomes(rows) {
  const rank = { skipped: 0, passed: 1, failed: 2 };
  const out = new Map();
  for (const r of rows) if (rank[r.outcome] >= rank[out.get(r.key) ?? "skipped"]) out.set(r.key, r.outcome);
  return out;
}
export const notPassed = (rows) => Object.fromEntries([...outcomes(rows)].filter(([, o]) => o !== "passed").sort());
export { dbKey };
