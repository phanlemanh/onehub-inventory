// node tach.cjs <prCopyBefore(orig evals)> <prCopyAfter(patched)> <staleListFile> <diffFile>
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const __dirname = fileURLToPath(new URL('.', import.meta.url));
// Fresh-pin model: a dossier is stale iff a PR file (not _acceptance/, not t1) survives its paths filter.
const fs=require('fs'),cp=require('child_process');
const K=(process.env.KIT_LIB || require('child_process').execFileSync('node',[require('path').join(__dirname,'../../../tools/kit-root.mjs')]).toString().trim()+'/lib');
const L=require(K+'/evidence-core.cjs');
const [A,B,lst,df]=process.argv.slice(2);
const T1=['docs/**','wiki/**','README.md','CHANGELOG.md','AGENTS.md','CLAUDE.md','setup-blueprint.yaml','.github/workflows/ci.yml','PRODUCT-MAP.md','LO-TRINH.html','docs/tri-thuc/**','version.txt'].map(L.pathGlobToRe);
const diff=fs.readFileSync(df,'utf8').split('\n').filter(f=>f&&!/(^|\/)_acceptance\//.test(f)&&!T1.some(r=>r.test(f)));
const cayOf=d=>L.dungCayPaths(cp.execSync('git ls-files -z',{cwd:d}).toString().split('\0').filter(Boolean));
const ca=cayOf(A), cb=cayOf(B);
let nA=0,nB=0; const rows=[];
for(const s of fs.readFileSync(lst,'utf8').split('\n').filter(Boolean)){
  const ea=fs.readFileSync(`${A}/_acceptance/${s}/evals.yaml`,'utf8'), eb=fs.readFileSync(`${B}/_acceptance/${s}/evals.yaml`,'utf8');
  const ra=L.staleByPaths(diff,ea,{cay:ca}), rb=L.staleByPaths(diff,eb,{cay:cb});
  const sa=ra.kept.length>0, sb=rb.kept.length>0; nA+=sa; nB+=sb;
  const wide=(L.evalListsOf(eb,['paths']).byId); let star=false; for(const [,f] of wide) if((f.paths||[]).some(p=>p==='**'||/^(src|tests|tools|design)\/\*\*$/.test(p))) star=true;
  rows.push(`${s} truoc=${sa?'CU':'-'}(${ra.apply?'ap':ra.reason.split(':')[0]}) sau=${sb?'CU':'-'} rong=${star?'y':''} vi=${rb.kept.slice(0,2).join(',')}`);
}
console.log(rows.join('\n')); console.log(`TONG: ${lst} truoc(ghim moi, khong khai)=${nA} sau(ghim moi, da khai)=${nB} / ${rows.length}`);
