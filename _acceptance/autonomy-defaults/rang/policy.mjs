// AC-2: tools/autonomy.py accepts the policy at HEAD as it is: no policy problem and no merge
// method problem, so `default: low` stands (a refused policy would fall back to medium); the proof
// is `gate`; `gate` is free to be the proof because the agent pipeline (pr-pipeline.yml) is absent.
// Usage: node policy.mjs [--root <dir>]

import { broken, root, run, verdict } from "./lib.mjs";
import { PROOF } from "./matrix.mjs";

const NAME = "policy";
const dir = root();
const problems = [];

const PY = [
  "import json,sys",
  "sys.path.insert(0,'tools')",
  "import autonomy as a",
  "root=a.Path('.').resolve()",
  "p=a.load_policy(root)",
  "own=a.own_checks(root)",
  "print(json.dumps({'problems':a.policy_problems(p,own)+a.merge_method_problems(p),'default':a.default_tier(p,own),",
  "  'proof':a.proof_check(p,own),'own':list(own),'pipeline':(root/a.AGENT_WORKFLOW).exists(),'required':a.required_checks(p,own)}))",
].join("\n");

try {
  const r = run("python3", ["-I", "-c", PY], { cwd: dir });
  if (r.code !== 0) throw new Error(`tools/autonomy.py cannot read the policy: ${r.err.trim()}`);
  const s = JSON.parse(r.out);
  for (const p of s.problems) problems.push(`the policy is refused: ${p}`);
  if (s.default !== "low") problems.push(`the default tier is ${s.default}, expected low`);
  if (s.proof !== PROOF) problems.push(`the proof is "${s.proof}", expected "${PROOF}"`);
  if (s.pipeline) problems.push("the agent pipeline .github/workflows/pr-pipeline.yml exists, so gate is the setup's own check");
  if (s.required.length > 0) problems.push(`required_checks names ${s.required.join(", ")}, expected none`);
  var line = `the policy at HEAD has no problem, default low stands, the proof is ${s.proof}, the setup's own checks are ${s.own.join(", ")} (no agent pipeline), required_checks is empty`;
} catch (err) {
  broken(NAME, err);
}

verdict(NAME, problems, line);
