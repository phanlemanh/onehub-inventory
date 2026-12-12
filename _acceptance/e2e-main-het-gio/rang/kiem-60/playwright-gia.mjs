// A stand-in for @playwright/test, for E2: it collects the tests a spec declares and records each test.setTimeout
// call made while one of them runs. Nothing here opens a browser.
const S = (globalThis.__kiem60 ??= { tests: [], stack: [], calls: null });

const noop = () => undefined;

export function test(name, a, b) {
  const fn = typeof a === "function" ? a : b;
  S.tests.push({ describe: [...S.stack], name, fn });
}
function describe(name, a, b) {
  const fn = typeof a === "function" ? a : b;
  S.stack.push(name);
  try {
    fn();
  } finally {
    S.stack.pop();
  }
}
describe.configure = noop;
describe.serial = describe;
describe.parallel = describe;
describe.only = describe;
describe.skip = noop;
describe.fixme = noop;
test.describe = describe;
test.beforeAll = noop;
test.afterAll = noop;
test.beforeEach = noop;
test.afterEach = noop;
test.use = noop;
test.slow = noop;
test.fixme = noop;
test.fail = noop;
test.only = test;
test.skip = noop;
test.step = async (_name, fn) => fn();
test.extend = () => test;
test.info = () => ({ annotations: [] });
test.setTimeout = (ms) => {
  if (S.calls) S.calls.push(ms);
};

// expect(...) and every matcher are no-ops: a walk body fails on the stand-in page long before it asserts anything.
const matcher = new Proxy(noop, { get: () => matcher, apply: () => matcher });
export const expect = new Proxy(() => matcher, { get: () => matcher });

export const devices = {};
export default { test, expect, devices };
