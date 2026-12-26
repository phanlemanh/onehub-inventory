// Runs the scenes of hop-thu-canh.ts for the evals a spec names, once, at 1440: a file for each group, so that the two
// halves of CI share them.
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { test } from "../../tools/e2e_templates/fixture";
import { SCENES, type Scene } from "./hop-thu-canh";
import { makeInbox } from "./hop-thu-san";

export function runScenes(...evals: Scene["eval"][]): void {
  let owner: pg.Client;
  test.beforeAll(async () => {
    owner = new pg.Client({ connectionString: DB_URL });
    await owner.connect();
  });
  test.afterAll(async () => {
    await owner.end();
  });
  for (const [title, scene] of Object.entries(SCENES) as [string, Scene][])
    if (evals.includes(scene.eval))
      test(`${scene.eval} · ${title}`, async ({ page, browser, baseURL }, info) => {
        test.skip(
          info.project.name !== "1440",
          "the way through the service is measured once, at 1440",
        );
        if (scene.ms) test.setTimeout(scene.ms);
        const w = await makeInbox(owner, baseURL!);
        try {
          await scene.run(page, w, browser);
        } finally {
          await w.stop();
        }
      });
}
