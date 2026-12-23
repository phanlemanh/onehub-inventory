// A Playwright reporter for `--list` (E6): writes every test with the worker group Playwright puts it in, by the rule of
// createTestGroups (playwright/lib/runner), to the file named in NHOM_OUT.
import { writeFileSync } from "node:fs";

export default class GroupReporter {
  onBegin(config, root) {
    const cases = root.allTests().map((test) => {
      let parallel = false, own = null;
      for (let s = test.parent; s; s = s.parent) {
        if (s._parallelMode === "parallel") parallel = true;
        if (s._parallelMode === "default" || s._parallelMode === "serial") own = s;
      }
      const path = test.titlePath().slice(1).join(" › ");
      return `${path} @@ ${!parallel ? "file" : own ? own.titlePath().slice(1).join(" › ") : path}`;
    });
    writeFileSync(process.env.NHOM_OUT, cases.join("\n"));
  }
  onError(error) { console.error(error.message); }
}
