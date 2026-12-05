// Usage: node ke.cjs <repoRoot> [kitLibDir]  -> JSON on stdout
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const __dirname = fileURLToPath(new URL('.', import.meta.url));
const fs = require('fs'), path = require('path'), cp = require('child_process');
const root = process.argv[2];
const K = process.argv[3] || (process.env.KIT_LIB || require('child_process').execFileSync('node',[require('path').join(__dirname,'../../../tools/kit-root.mjs')]).toString().trim()+'/lib');
const L = require(path.join(K, 'evidence-core.cjs'));
const Y = require(path.join(K, 'eval-yaml.cjs'));
const files = cp.execSync('git ls-files -z', { cwd: root }).toString().split('\0').filter(Boolean);
const cay = L.dungCayPaths(files);
const acc = path.join(root, '_acceptance');
const out = [];
for (const slug of fs.readdirSync(acc).sort()) {
  const ep = path.join(acc, slug, 'evals.yaml');
  if (!fs.existsSync(ep)) continue;
  const txt = fs.readFileSync(ep, 'utf8');
  const rep = path.join(acc, slug, 'evidence-report.md');
  const repTxt = fs.existsSync(rep) ? fs.readFileSync(rep, 'utf8') : null;
  const ky = L.chuKyThat(repTxt);
  const vc = repTxt ? L.frontmatterField(repTxt, 'verified_commit') : null;
  let evs;
  try { evs = Y.parseEvals(txt, ['executor', 'status', 'cmd', 'ref', 'command', 'run']); } catch { evs = []; }
  const lists = L.evalListsOf(txt, ['paths']);
  const r = L.staleByPaths(['__probe__'], txt, { cay });
  const rows = evs.map(e => {
    const p = L.evalPathsOf(txt, e.id);
    const tuChoi = (p || []).map(m => ({ m, pl: L.phanLoaiMucPaths(m, cay) })).filter(x => !x.pl.nhan).map(x => `${x.pl.ma}:${x.m}`);
    return { id: e.id, executor: String(e.executor || '').trim(), status: String(e.status || '').trim(), cmd: e.cmd || e.command || e.run || '', ref: e.ref || '', paths: p, tuChoi, may: L.isRepinMachineEval(e) };
  });
  out.push({ slug, signed: ky.signed, signValue: ky.value, vc, apply: r.apply, reason: r.reason, canhBao: lists.canhBao.map(L.moTaCanhBao), evals: rows });
}
process.stdout.write(JSON.stringify(out, null, 1));
