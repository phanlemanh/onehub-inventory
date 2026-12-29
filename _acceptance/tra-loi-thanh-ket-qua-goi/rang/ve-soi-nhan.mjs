// Draws the page on which a person checks the 160 sample answers before the paid measure (row ZL-6, plan Task 1).
// Usage: node _acceptance/tra-loi-thanh-ket-qua-goi/rang/ve-soi-nhan.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const evidence = join(dirname(fileURLToPath(import.meta.url)), "../evidence");
const raw = readFileSync(join(evidence, "mau-tin.json"), "utf8");
const messages = JSON.parse(raw);
const hash = createHash("sha256").update(raw).digest("hex");
const DOUBTFUL = ["m-001", "m-085", "m-105", "m-136"];
// The three replies written anew on 26 December, and the page before them: the ticks made there still stand for every other row.
const CHANGED = ["m-001", "m-003", "m-148"];
const BEFORE = "188945a4";
const OUTCOMES = {
  none: "Máy phải im",
  PriceKept: "Giữ giá",
  PriceLowered: "Hạ giá",
  PriceRaised: "Tăng giá",
  Deposited: "Đã cọc",
  SoldElsewhere: "Bán hoặc cho thuê nơi khác",
  OwnerPaused: "Chủ tạm ngừng",
  OwnerChangedMind: "Chủ đổi ý",
  DepositFell: "Cọc bể, bán lại",
  OwnerResumed: "Chủ bán lại",
  StillPaused: "Vẫn ngừng",
};
const STATUS = { Active: "Đang chào", Pending: "Đã cọc", Hold: "Tạm ngừng" };
const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const money = (n) =>
  n >= 1e9
    ? `${String(n / 1e9).replace(".", ",")} tỷ`
    : `${String(n / 1e6).replace(".", ",")} triệu`;
const answer = (m) =>
  OUTCOMES[m.expect.outcome] + (m.expect.price ? ` còn ${money(m.expect.price)}`.replace("còn", m.expect.outcome === "PriceRaised" ? "lên" : "còn") : "");
const row = (m) => `<article id="${m.id}">
<p class="ctx">${m.id} · ${m.unit.transaction === "lease" ? "Cho thuê" : "Bán"} · ${STATUS[m.unit.status]} · giá chào ${money(m.unit.listPrice)}</p>
${m.asked ? `<p class="asked"><b>Sàn:</b> ${esc(m.asked)}</p>` : ""}
<p class="said"><b>Chủ nhà:</b> ${m.reply.map(esc).join("<br>")}</p>
<p class="ans">Đáp án: <b>${answer(m)}</b> <span>(${esc(m.why)})</span></p>
<label class="wrong"><input type="checkbox" data-id="${m.id}"> Sai</label>
<div class="fix" hidden><label>Phải là <select>${Object.entries(OUTCOMES).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label>
<label>Giá mới, nếu có <input type="text" placeholder="4,1 tỷ"></label></div>
</article>`;
const groups = [
  ["Ba câu vừa thay", messages.filter((m) => CHANGED.includes(m.id))],
  [
    "Ba tin đang ngờ, xem kỹ trước",
    messages.filter((m) => DOUBTFUL.includes(m.id) && !CHANGED.includes(m.id)),
  ],
  ...Object.entries(OUTCOMES).map(([k, v]) => [
    v,
    messages.filter((m) => m.expect.outcome === k && ![...DOUBTFUL, ...CHANGED].includes(m.id)),
  ]),
].filter(([, list]) => list.length > 0);
const html = `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Xem 160 đáp án mẫu</title><style>
:root{color-scheme:light dark}body{font:16px/1.5 system-ui,sans-serif;max-width:46rem;margin:0 auto;padding:1rem 1rem 9rem}
h1{font-size:1.4rem}h2{font-size:1.1rem;margin:2rem 0 .5rem}article{border-top:1px solid #8885;padding:.75rem 0}
p{margin:.2rem 0;overflow-wrap:anywhere}.ctx,.ans span{opacity:.7;font-size:.875rem}.wrong,.seen{display:inline-flex;gap:.5rem;align-items:center;min-height:44px}
input[type=checkbox]{width:20px;height:20px}select,input[type=text],button,textarea{font:inherit;padding:.5rem;max-width:100%}
.fix{display:grid;gap:.5rem}.fix[hidden]{display:none}article.bad{border-left:4px solid #c33;padding-left:.75rem}
footer{position:fixed;inset:auto 0 0;background:Canvas;border-top:1px solid #8885;padding:.75rem 1rem}footer div{max-width:46rem;margin:auto;display:grid;gap:.5rem}
textarea{width:100%;box-sizing:border-box}</style>
<h1>Xem 160 đáp án mẫu</h1>
<p>Mỗi mục là một câu chủ nhà nhắn và điều máy nên hiểu. Chỉ cần chọn «Sai» ở mục sai, rồi chọn đáp án đúng. Xem hết một nhóm thì chọn «Đã xem nhóm này».</p>
<p>Đã xem trang trước thì lần này chỉ cần xem nhóm đầu, «Ba câu vừa thay»; mọi câu khác giữ nguyên.</p>
<p>«Máy phải im» nghĩa là câu ấy chưa đủ rõ để gợi ý ghi. Tin do máy viết, không phải của chủ nhà nào.</p>
${groups.map(([name, list], i) => `<section><h2>${esc(name)} · ${list.length} tin</h2>${list.map(row).join("\n")}<label class="seen"><input type="checkbox" data-group="${i}"> Đã xem nhóm này</label></section>`).join("\n")}
<footer><div><span id="state" role="status"></span><button id="copy" type="button">Chép kết quả</button><textarea id="out" rows="2" readonly hidden aria-label="Kết quả để chép"></textarea></div></footer>
<script>
const total=${groups.length},slot="zl6-soi-${hash.slice(0, 8)}";
const boxes=[...document.querySelectorAll("[data-id]")],seen=[...document.querySelectorAll("[data-group]")];
const read=()=>({wrong:boxes.filter(b=>b.checked).map(b=>{const a=b.closest("article");return{id:b.dataset.id,outcome:a.querySelector("select").value,price:a.querySelector("input[type=text]").value.trim()}}),seen:seen.filter(s=>s.checked).map(s=>s.dataset.group)});
function draw(){for(const b of boxes){const a=b.closest("article");a.classList.toggle("bad",b.checked);a.querySelector(".fix").hidden=!b.checked}
const r=read();document.getElementById("state").textContent="Đã xem "+r.seen.length+"/"+total+" nhóm · "+r.wrong.length+" tin sai";try{localStorage.setItem(slot,JSON.stringify(r))}catch{}}
const old=()=>{const r=JSON.parse(localStorage.getItem("zl6-soi-${BEFORE}")||"null");const changed=${JSON.stringify(CHANGED)};return r&&{wrong:r.wrong.filter(w=>!changed.includes(w.id)),seen:r.seen.map(s=>String(Number(s)+1))}};
try{const r=JSON.parse(localStorage.getItem(slot)||"null")||old();if(r){for(const w of r.wrong){const b=boxes.find(x=>x.dataset.id===w.id);b.checked=true;const a=b.closest("article");a.querySelector("select").value=w.outcome;a.querySelector("input[type=text]").value=w.price}for(const s of seen)s.checked=r.seen.includes(s.dataset.group)}}catch{}
addEventListener("input",draw);draw();
document.getElementById("copy").onclick=async()=>{const r=read();const t="ZL-6 đáp án mẫu ${hash.slice(0, 8)} · đã xem "+r.seen.length+"/"+total+" nhóm · "+(r.wrong.length?"sai: "+r.wrong.map(w=>w.id+" → "+w.outcome+(w.price?" "+w.price:"")).join("; "):"không tin nào sai");
const o=document.getElementById("out");o.hidden=false;o.value=t;o.select();try{await navigator.clipboard.writeText(t);document.getElementById("state").textContent="Đã chép. Dán vào phiên này."}catch{document.getElementById("state").textContent="Chép dòng dưới rồi dán vào phiên này."}};
</script></html>
`;
writeFileSync(join(evidence, "soi-nhan.html"), html);
console.log(`${messages.length} messages, ${groups.length} groups, ${hash}`);
