#!/usr/bin/env node
// E12: reads the owner's trial with the real Zalo (evidence/thu-that.jsonl), then turns each rule red on a copy in memory.
// Every step in its order and from its own source, the message on the screen within 60 seconds, no new scan between the
// stop and the reconnection, the real library on every line, nothing beyond the listed fields, and no file of the
// eval's paths changed since the commit of the trial.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const file = resolve(root, "_acceptance/noi-zalo-cua-san/evidence/thu-that.jsonl");
const PATHS = [
  "services/zalo",
  "src/modules/messaging",
  "src/app/api/v1/messaging",
  "db/migrations/064_zalo_cua_san.sql",
  "src/app/(app)/settings/zalo",
  "src/components/templates",
];
const STEPS = [
  ["connected", "service"],
  ["connected-shown", "screen"],
  ["message-sent", "person"],
  ["inbound-shown", "screen"],
  ["service-stopped", "service"],
  ["lost-shown", "screen"],
  ["reconnected", "service"],
  ["connected-shown", "screen"],
  ["expired", "service"],
  ["notice-shown", "screen"],
];
const FIELDS = "adapter,at,commit,env,source,step";
const ADAPTER = /^zca-js@\d+\.\d+\.\d+$/;

/** What is wrong with the trial, or nothing. `changed` gives the files of PATHS that differ from a commit. */
export function problems(lines, changed) {
  const out = [];
  lines.forEach((l, i) => {
    if (Object.keys(l).sort().join() !== FIELDS) out.push(`line ${i + 1}: other fields`);
    if (!ADAPTER.test(l.adapter)) out.push(`line ${i + 1}: not the real library`);
    if (!Number.isFinite(Date.parse(l.at))) out.push(`line ${i + 1}: no time`);
    if (i > 0 && Date.parse(l.at) < Date.parse(lines[i - 1].at))
      out.push(`line ${i + 1}: out of time order`);
  });
  const stopped = lines.findIndex((l) => l.step === "service-stopped");
  const back = lines.findIndex((l) => l.step === "reconnected");
  const first = lines.findIndex((l) => l.step === "connected");
  // Without the scan that made the first connection, the log was not copied and «no new scan» would say nothing.
  if (!lines.slice(0, first).some((l) => l.step === "code-created" && l.source === "service"))
    out.push("the scan of the first connection is not told");
  if (lines.slice(stopped, back).some((l) => l.step === "code-created"))
    out.push("a new scan before the reconnection");
  const told = lines.filter((l) => l.step !== "code-created");
  STEPS.forEach(([step, source], i) => {
    if (told[i]?.step !== step) out.push(`step ${i + 1} is not ${step}`);
    else if (told[i].source !== source) out.push(`${step} does not come from the ${source}`);
  });
  if (told.length > STEPS.length) out.push("steps nobody asked for");
  const at = (step) => Date.parse(lines.find((l) => l.step === step)?.at ?? "");
  if (!(at("inbound-shown") - at("message-sent") <= 60_000))
    out.push("the message took over 60 seconds");
  const commits = new Set(lines.map((l) => l.commit));
  if (commits.size !== 1) out.push("lines of more than one commit");
  else for (const path of changed([...commits][0])) out.push(`changed since the trial: ${path}`);
  return out;
}

function main() {
  if (!existsSync(file)) {
    console.error("no trial yet: evidence/thu-that.jsonl is missing (thu-that.mjs, by the owner)");
    process.exit(1);
  }
  const lines = readFileSync(file, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l));
  const changed = (commit) =>
    /^[0-9a-f]{40}$/.test(String(commit))
      ? execFileSync("git", ["-C", root, "diff", "--name-only", commit, "--", ...PATHS], {
          encoding: "utf8",
        })
          .split("\n")
          .filter(Boolean)
      : ["no commit"];
  const found = problems(lines, changed);
  if (found.length) {
    console.error(found.join("\n"));
    process.exit(1);
  }

  const none = () => [];
  const with_ = (i, more) => lines.map((l, n) => (n === i ? { ...l, ...more } : l));
  const index = (step) => lines.findIndex((l) => l.step === step);
  const reds = [
    [
      "a step is missing",
      lines.filter((_, i) => i !== index("inbound-shown")),
      none,
      "is not inbound-shown",
    ],
    [
      "the reconnection read while the screen still showed the old one",
      lines.filter((l) => l.step !== "lost-shown"),
      none,
      "is not lost-shown",
    ],
    [
      "the screen step told by the service",
      with_(index("notice-shown"), { source: "service" }),
      none,
      "notice-shown does not come from the screen",
    ],
    ["a stand-in library", with_(0, { adapter: "fake" }), none, "not the real library"],
    ["a field off the list", with_(0, { name: "x" }), none, "other fields"],
    [
      "a new scan before the reconnection",
      lines.toSpliced(index("reconnected"), 0, {
        ...lines[index("service-stopped")],
        step: "code-created",
      }),
      none,
      "a new scan before the reconnection",
    ],
    [
      "the scans not copied from the log",
      lines.filter((l) => l.step !== "code-created"),
      none,
      "the scan of the first connection is not told",
    ],
    [
      "a file changed since",
      lines,
      () => ["services/zalo/src/main.ts"],
      "changed since the trial: services/zalo/src/main.ts",
    ],
  ];
  let ok = true;
  for (const [name, copy, change, want] of reds) {
    const red = problems(copy, change).some((p) => p.includes(want));
    console.log(`${name}: ${red ? `red with «${want}»` : "STAYED GREEN"}`);
    ok &&= red;
  }
  process.exit(ok ? 0 : 1);
}

// Read by itself; thu-that.mjs only takes `problems`.
if (process.argv[1] === fileURLToPath(import.meta.url)) main();
