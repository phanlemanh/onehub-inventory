// node rong.cjs <repoCopy>  -> breadth of each dossier's union of paths (share of product files, excl _acceptance & t1)
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const __dirname = fileURLToPath(new URL('.', import.meta.url));
const fs=require('fs'),cp=require('child_process');
const L=require((process.env.KIT_LIB || require('child_process').execFileSync('node',[require('path').join(__dirname,'../../../tools/kit-root.mjs')]).toString().trim()+'/lib')+'/evidence-core.cjs');
const d=process.argv[2];
const T1=['docs/**','wiki/**','README.md','CHANGELOG.md','AGENTS.md','CLAUDE.md','setup-blueprint.yaml','.github/workflows/ci.yml','PRODUCT-MAP.md','LO-TRINH.html','version.txt'].map(L.pathGlobToRe);
const all=cp.execSync('git ls-files -z',{cwd:d}).toString().split('\0').filter(Boolean);
const cay=L.dungCayPaths(all);
const prod=all.filter(f=>!/(^|\/)_acceptance\//.test(f)&&!T1.some(r=>r.test(f)));
const out=[];
for(const s of fs.readdirSync(d+'/_acceptance').sort()){ const p=`${d}/_acceptance/${s}/evals.yaml`; if(!fs.existsSync(p)) continue;
  const t=fs.readFileSync(p,'utf8'); const r=L.staleByPaths(prod,t,{cay});
  const g=[...new Set([...L.evalListsOf(t,['paths']).byId.values()].flatMap(f=>f.paths||[]))];
  const top=g.filter(x=>x==='**'||/^[^/*]+\/\*\*$/.test(x));
  out.push({s,apply:r.apply,phu:r.kept.length/prod.length,top});
}
const b=x=>x<0.05?'<5%':x<0.2?'5-20%':x<0.5?'20-50%':'>=50%'; const h={};
for(const o of out){const k=o.apply?b(o.phu):'khong-ap(=100%)';h[k]=(h[k]||0)+1;}
console.log(JSON.stringify({sanPham:prod.length,hoSo:out.length,phanBo:h,coSao2:out.filter(o=>o.top.includes('**')).map(o=>o.s),coSrcSao2:out.filter(o=>o.top.includes('src/**')).length}));
fs.writeFileSync(process.argv[3],out.map(o=>`${o.s}\t${o.apply?Math.round(o.phu*100)+'%':'khong-ap'}\t${o.top.join(' ')}`).join('\n'));
