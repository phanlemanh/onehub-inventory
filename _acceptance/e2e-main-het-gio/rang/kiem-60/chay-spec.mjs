// Child of kiem-60.mjs: load one spec with the stand-in @playwright/test, run the body of every walk of the
// «may giu nut: lan khong phien» lane at each width, and print, as JSON, which walks called test.setTimeout and with
// what. Usage: node --import tsx --import <dang-ky.mjs> chay-spec.mjs <spec path>
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const LANE = "may giu nut: lan khong phien";
const WIDTHS = ["360", "414", "1024", "1440"];
const S = (globalThis.__kiem60 ??= { tests: [], stack: [], calls: null });

const spec = process.argv[2];
await import(pathToFileURL(resolve(spec)).href);

// The stand-in page fails on the first thing a walk asks of it; what the walk did before that is what E2 reads.
const page = new Proxy(
  {},
  {
    get(_t, key) {
      if (key === "then") return undefined;
      return () => {
        throw new Error(`trang giả: ${String(key)}`);
      };
    },
  },
);

const walks = S.tests.filter((t) => t.describe.includes(LANE) && / × /.test(t.name));
const out = { walks: walks.length, sixty: [], other: [] };
for (const t of walks) {
  const [man, vai] = t.name.split(" × ");
  for (const kho of WIDTHS) {
    S.calls = [];
    const info = { project: { name: kho }, annotations: [], config: { projects: WIDTHS.map((name) => ({ name })) } };
    try {
      await t.fn({ page }, info);
    } catch {
      // expected: the stand-in page
    }
    const key = `${man}|${vai}|${kho}`;
    for (const ms of S.calls) (ms === 60_000 ? out.sixty : out.other).push(ms === 60_000 ? key : `${key}=${ms}`);
    S.calls = null;
  }
}
process.stdout.write(JSON.stringify(out));
