// node va.mjs <repoRoot> <suite: union|skip> [--write] [--chi slug,slug]  — proposes/applies paths with the kit's own readers.
// A line is rewritten only when one of its entries must change, and keeps its own quoting (all quoted or as written).
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const __dirname = fileURLToPath(new URL('.', import.meta.url));
const fs=require('fs'),path=require('path'),cp=require('child_process');
const A=process.argv.slice(2); const [root,suiteMode]=A; const WRITE=A.includes('--write');
const CHI=A.includes('--chi')?new Set(A[A.indexOf('--chi')+1].split(',')):null;
const K=(process.env.KIT_LIB || require('child_process').execFileSync('node',[require('path').join(__dirname,'../../../tools/kit-root.mjs')]).toString().trim()+'/lib');
const L=require(K+'/evidence-core.cjs'), Y=require(K+'/eval-yaml.cjs');
const cay=L.dungCayPaths(cp.execSync('git ls-files -z',{cwd:root}).toString().split('\0').filter(Boolean));
// Rename table (kiem-vung.mjs reads it as JSON: no comments inside). Added 2026-12-05 after main 0f4f62c3:
// PRODUCT-MAP.md and LO-TRINH.html left git on 2026-11-30 (774edd5e) and are drawn on read from the records and the
// roadmap; ap-quyet-dinh-thiet-ke-0312 named two specs that were never written, its chay.sh runs the mapped files.
const MAP={
 'design/screens.yaml':['design/screens/**'],
 'design/component-registry.json':['src/components/**'],
 'design/so-khoi.yaml':['design/intake/**'],
 'design/vai-man-nut.md':['design/screens/**','tools/coverage_matrix/buttons.py'],
 'design/role-screen-buttons.md':['design/screens/**','tools/coverage_matrix/buttons.py'],
 'src/app/(app)/contacts/**/*.tsx':[],
 'src/app/(app)/tuy-chinh-san/**':['src/app/(app)/company-layer/**'],
 'src/app/(app)/tuy-chinh-san/**/*.tsx':['src/app/(app)/company-layer/**/*.tsx'],
 'src/app/(app)/proto/bo-nut-theo-quyen/**':['src/app/(app)/proto/permitted-actions/**'],
 'wiki/log.md':['wiki/log/**'],
 'wiki/index.md':['wiki/index.head.md'],
 'src/components/templates/nav-menu.test.ts':['tests/nav-roles.test.tsx'],
 'src/components/shell/**':[],
 'ontology/glossary.md':['ontology/glossary/**'],
 'PRODUCT-MAP.md':['_acceptance/**','docs/plan/lo-trinh.json'],
 'LO-TRINH.html':['docs/plan/lo-trinh.json','_acceptance/**'],
 'tests/e2e/co-bieu-tuong.spec.ts':['tests/ap-0312/co-bieu-tuong.test.ts','tests/e2e-db/ap-0312.spec.ts'],
 'tests/e2e/hang-cong-cu-dien-thoai.spec.ts':['tests/e2e-db/ap-0312.spec.ts'],
};
const SUITE=/config:executors\.(script|design)\.(check|build|e2e|floor)\b/;
const ok=m=>L.phanLoaiMucPaths(m,cay).nhan;
// A bare folder («dir/») the kit does not take becomes «dir/**» when that matches; anything still unknown keeps its «?»
// mark, and a record with a «?» entry is never written: dropping an entry narrows the paths without anyone seeing
// (S4-r2 of ve-sinh-bai-do-va-luat-cham, G-3011-21).
const fix=list=>{const o=[];for(const m of list){ if(ok(m)){o.push(m);continue;} if(m in MAP){o.push(...MAP[m].filter(ok));continue;} if(m.endsWith('/')&&ok(m+'**')){o.push(m+'**');continue;} o.push('?'+m);} return [...new Set(o)];};
const q=s=>/[,[\]{}#&*!|>'"%@`]|^[-?:]/.test(s)&&!/^[\w./()*-]+$/.test(s)?JSON.stringify(s):s;
const flow=(a,quoted)=>'['+a.map(m=>quoted?JSON.stringify(m):q(m)).join(', ')+']';
const report=[]; let files=0; const khong=[];
for(const slug of fs.readdirSync(path.join(root,'_acceptance')).sort()){
 const ep=path.join(root,'_acceptance',slug,'evals.yaml'); if(!fs.existsSync(ep)||(CHI&&!CHI.has(slug))) continue;
 let txt=fs.readFileSync(ep,'utf8'); const evs=Y.parseEvals(txt,['executor','status','cmd']);
 const IN=L.evalListsOf(txt,['inputs']).byId;
 const lines=txt.split('\n'); const starts=[];
 lines.forEach((l,i)=>{const m=l.match(/^(\s*)-\s+id:\s*(.*)$/); if(m) starts.push({i,id:L.parseFlowValue(m[2]).value,col:l.indexOf('id:',m[1].length)});});
 const plan=new Map(); // id -> {kind, paths, old}
 // pass 1: fix existing
 for(const e of evs){ const p=L.evalPathsOf(txt,e.id); if(!p) continue; const f=fix(p); if(JSON.stringify(f)!==JSON.stringify(p)) plan.set(e.id,{kind:'sua',paths:f,old:p}); }
 const cur=id=>plan.has(id)?plan.get(id).paths:(L.evalPathsOf(txt,id)||[]);
 const union=()=>[...new Set(evs.flatMap(e=>cur(e.id)).filter(m=>!m.startsWith('?')))];
 // pass 2: missing non-suite
 for(const e of evs){ if(L.evalPathsOf(txt,e.id)||String(e.status).trim()==='not-run') continue; const c=String(e.cmd||'');
   if(SUITE.test(c)) continue;
   let p, kind;
   if(e.executor.trim()==='judgment'){ const inp=(IN.get(e.id)||{}).inputs||[]; p=fix(inp).filter(m=>!m.startsWith('?')); kind='phan-doan:inputs'; if(!p.length){p=union();kind='phan-doan:hop';} }
   else { const r=c.match(/_acceptance\/[^\s'"]+\/rang\/[^\s'"]+/g)||[]; p=r.filter(ok); kind='rang'; if(!p.length){p=['?'+c];kind='khac';} }
   plan.set(e.id,{kind,paths:p});
 }
 // pass 3: suite
 for(const e of evs){ if(L.evalPathsOf(txt,e.id)||String(e.status).trim()==='not-run') continue; if(!SUITE.test(String(e.cmd||''))) continue;
   if(suiteMode==='union') plan.set(e.id,{kind:'bo-chung:hop',paths:union()}); else report.push({slug,id:e.id,kind:'bo-chung:de-nguyen'}); }
 if(!plan.size) continue;
 // write
 for(const [id,v] of plan){ report.push({slug,id,kind:v.kind,paths:v.paths,old:v.old});
   const k=starts.findIndex(s=>s.id===id); const s=starts[k]; const end=k+1<starts.length?starts[k+1].i:lines.length;
   const pad=' '.repeat(s.col);
   let pi=-1; for(let i=s.i+1;i<end;i++) if(lines[i].startsWith(pad+'paths:')&&lines[i][s.col]!==' ') {pi=i;break;}
   const good=v.paths.filter(m=>!m.startsWith('?'));
   const quoted=pi>=0&&/"/.test(lines[pi]);
   const newLine=pad+'paths: '+flow(good,quoted);
   if(pi>=0){ // replace flow or block list
     let j=pi+1; if(/paths:\s*$/.test(lines[pi])) while(j<end && (/^\s*-\s/.test(lines[j]) && lines[j].search(/\S/)>=s.col)) j++;
     lines.splice(pi,j-pi,newLine); const d=1-(j-pi); for(const t of starts) if(t.i>pi) t.i+=d;
   } else { let ei=-1; for(let i=s.i+1;i<end;i++) if(lines[i].startsWith(pad+'executor:')){ei=i;break;}
     if(ei<0) ei=s.i; lines.splice(ei+1,0,newLine); for(const t of starts) if(t.i>ei) t.i+=1; }
 }
 const nt=lines.join('\n');
 const hoi=[...plan].filter(([,v])=>v.paths.some(m=>m.startsWith('?')));
 if(hoi.length){ for(const [id,v] of hoi) khong.push(`${slug}:${id}: ${v.paths.filter(m=>m.startsWith('?')).map(m=>m.slice(1)).join(', ')}`); continue; }
 const r=L.staleByPaths(['x'],nt,{cay}); report.push({slug,ketQua:r.apply?'AP':'KHONG:'+r.reason});
 if(WRITE){fs.writeFileSync(ep,nt);files++;}
}
console.log(JSON.stringify(report));
if(WRITE) console.error('files written',files);
if(khong.length){ console.error(`va: không khai được, tệp không ghi — mục không trỏ tệp nào: ${khong.join(' · ')}`); process.exit(1); }
