// Builds docs/index.html from results/*.json. Verdicts are recomputed here, never trusted from the file.
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const { verdict } = require(path.join(root, "skills/skill-or-sentence/scripts/score.js"));
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const sum = l => l.reduce((a, t) => ({ passed: a.passed + t.passed, total: a.total + t.total }), { passed: 0, total: 0 });
const entries = fs.readdirSync(path.join(root, "results")).filter(f => f.endsWith(".json")).map(f => {
  const r = JSON.parse(fs.readFileSync(path.join(root, "results", f), "utf8"));
  const arms = { nothing: sum(r.tasks.nothing), sentence: sum(r.tasks.sentence), skill: sum(r.tasks.skill) };
  return { ...r, arms, ...verdict(arms) };
});
const bar = (l, a) => `<div class="bar"><span>${l}</span><div class="track"><i style="width:${Math.round(100 * a.passed / a.total)}%"></i></div><b>${a.passed}/${a.total}</b></div>`;
const cards = entries.map(e => `<section class="card"><h2>${esc(e.skill)}</h2>${/^https:\/\//.test(e.source) ? `<a href="${esc(e.source)}">source</a>` : ""}
<div class="verdict">${esc(e.label)}</div>${e.fragile ? '<p class="mute">Fragile: one judgment could change it.</p>' : ""}
${bar("Nothing", e.arms.nothing)}${bar("One sentence", e.arms.sentence)}${bar("The skill", e.arms.skill)}
<details><summary>Task by task</summary><table><tr><th>Task</th><th>Nothing</th><th>Sentence</th><th>Skill</th></tr>${e.tasks.skill.map((t, i) => `<tr><td>${esc(t.task)}</td>${["nothing", "sentence", "skill"].map(k => `<td>${e.tasks[k][i].passed}/${e.tasks[k][i].total}</td>`).join("")}</tr>`).join("")}</table></details>
<p><b>The sentence:</b> “${esc(e.sentence)}”</p>
<p class="mute">${esc(e.date)} · ${esc(e.model)} · judge ${esc(e.judge)} · ${e.runsPerTask} runs per task · skill used in ${e.fired.count}/${e.fired.of} runs</p></section>`).join("\n");
fs.writeFileSync(path.join(root, "docs/index.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Skill or sentence?</title><style>
:root{--bg:#f7f6f2;--card:#fff;--ink:#1c1b19;--mute:#6b675f;--line:#e4e0d7;--acc:#c2410c}
@media(prefers-color-scheme:dark){:root{--bg:#161513;--card:#201e1b;--ink:#f1eee7;--mute:#a8a299;--line:#34312c;--acc:#fb923c}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 system-ui,sans-serif}main{max-width:760px;margin:0 auto;padding:32px 20px 64px}
h1{margin:0 0 4px}h2{margin:0;font-size:20px}a{color:var(--acc)}.mute{color:var(--mute)}.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:22px;margin-top:20px}
.verdict{font-size:28px;font-weight:700;color:var(--acc);margin:10px 0}.bar{display:grid;grid-template-columns:120px 1fr 52px;gap:10px;align-items:center;margin:7px 0}
.track{height:12px;background:var(--line);border-radius:6px;overflow:hidden}.track i{display:block;height:100%;background:var(--acc)}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:6px;border-bottom:1px solid var(--line)}
</style></head><body><main><h1>Skill or sentence?</h1><p class="mute">Do you need that agent skill, or would one sentence in your prompt do the same? Each skill runs on the same tasks three ways. Scores are checks passed. Small samples: read them as hints, not proof.</p>
${cards}
</main></body></html>`);
console.log("built", entries.map(e => e.skill + ": " + e.label));
