/** Run the evals against the real API. This costs money, so it is not part of `make check`. */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { classifyFeedback } from "../src/ai/feedback.js";
import { makeClient, modelName, usage } from "../src/ai/llm.js";

interface Task {
  id: string;
  input: string;
  expect: string;
}

if (!process.env["ANTHROPIC_API_KEY"]) {
  console.error("evals call the real API: set ANTHROPIC_API_KEY first.");
  process.exit(2);
}

const tasks = JSON.parse(readFileSync(new URL("./tasks.json", import.meta.url), "utf-8")) as Task[];
console.log(`Running ${tasks.length} tasks on ${modelName()}. This uses your API credit.`);
const client = makeClient();
let passed = 0;
for (const task of tasks) {
  const { label } = await classifyFeedback(task.input, client);
  if (label === task.expect) passed += 1;
  console.log(`${label === task.expect ? "ok  " : "FAIL"} ${task.id}: got ${label}`);
}
console.log(`Passed ${passed}/${tasks.length}. Tokens: ${JSON.stringify(usage)}`);

// Row NT-E (E6): the column guess on the dirty file set. A child process, so the server modules it imports load under
// the react-server condition outside Next.
const guess = spawnSync(
  process.execPath,
  [
    "--conditions=react-server",
    "--import",
    "tsx",
    fileURLToPath(new URL("./nap-tep-ai/run.ts", import.meta.url)),
  ],
  { stdio: "inherit" },
);
process.exit(passed === tasks.length && guess.status === 0 ? 0 : 1);
