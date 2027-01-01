// The workflow and the acceptance config as data, read by a YAML parser (PyYAML), and the kit KIT_TAG names.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { Blocked } from "./kit.mjs";
import { CI, NEW_KIT } from "./matrix.mjs";

// Every scalar stays text (BaseLoader), so a tag or a version is never read as a number.
export function readYaml(text) {
  const script = "import json,sys,yaml; json.dump(yaml.load(sys.stdin.buffer.read(), Loader=yaml.BaseLoader), sys.stdout)";
  const r = spawnSync("python3", ["-c", script], { cwd: tmpdir(), input: text, encoding: "utf8", maxBuffer: 1 << 28 });
  if (r.error || /No module named 'yaml'/.test(r.stderr)) throw new Blocked("kit: python3 with PyYAML is missing");
  if (r.status !== 0) throw new Error(`kit: not a YAML text: ${r.stderr.trim().split("\n").pop()}`);
  return JSON.parse(r.stdout);
}

export const gateJob = (ciText) => readYaml(ciText)?.jobs?.gate ?? {};
export const ciTag = (ciText) => gateJob(ciText).env?.KIT_TAG ?? null;
export const wrongTag = (tag) => `KIT_TAG of the gate job is ${tag ?? "missing"}, want ${NEW_KIT.tag}`;

// AC-9 runs the gate with the kit CI fetches, and that kit must be the new one.
export function ciKit(root) {
  const tag = ciTag(readFileSync(join(root, CI), "utf8"));
  if (tag !== NEW_KIT.tag) throw new Error(`ci-tag: ${wrongTag(tag)}`);
  return NEW_KIT;
}
