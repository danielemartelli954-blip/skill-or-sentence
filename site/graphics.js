// Draws the README graphics. The result chart is read from results/, never typed by hand.
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const F = `font-family="Segoe UI,Helvetica,Arial,sans-serif"`;
const BG = "#161513", CARD = "#201e1b", INK = "#f1eee7", MUTE = "#a8a299", ACC = "#fb923c", LINE = "#34312c", BLUE = "#60a5fa", GREY = "#8b857b";
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const svg = (w, h, label, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}"><rect width="${w}" height="${h}" rx="18" fill="${BG}"/>${body}</svg>`;
const t = (x, y, s, size, fill = INK, extra = "") => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${F} ${extra}>${esc(s)}</text>`;
const box = (x, y, w, h, stroke = LINE) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${CARD}" stroke="${stroke}" stroke-width="1.5"/>`;
const C = `text-anchor="middle"`, B = `font-weight="700"`;
const save = (n, s) => fs.writeFileSync(path.join(root, "assets", n), s);

save("hero.svg", svg(900, 300, "Skill or sentence? Do you need that agent skill, or would one sentence do the same?",
  t(450, 92, "Skill or sentence?", 58, INK, `${C} ${B}`) +
  t(450, 134, "Do you need that agent skill, or would one sentence do the same?", 21, MUTE, C) +
  [["Nothing", "the bare prompt", GREY, 75], ["One sentence", "one line added", BLUE, 340], ["The skill", "installed and active", ACC, 605]]
    .map(([a, b, c, x]) => box(x, 180, 220, 82, c) + t(x + 110, 214, a, 22, c, `${C} ${B}`) + t(x + 110, 242, b, 15, MUTE, C)).join("") +
  t(317, 228, "vs", 17, MUTE, C) + t(582, 228, "vs", 17, MUTE, C)));

const steps = [["1", "Read the label", "name and description,", "not the body"], ["2", "Write the test", "3 real tasks, checks,", "one sentence"], ["3", "You approve", "run count shown", "before anything starts"], ["4", "Run 3 ways", "same model,", "same tasks"], ["5", "Verdict", "keep, replace", "or not sure"]];
save("how-it-works.svg", svg(900, 210, "How it works: read the label, write the test, you approve, run three ways, verdict",
  steps.map(([n, a, b, c], i) => { const x = 18 + i * 176; return box(x, 26, 160, 158) + `<circle cx="${x + 80}" cy="62" r="18" fill="${ACC}"/>` + t(x + 80, 69, n, 19, BG, `${C} ${B}`) + t(x + 80, 112, a, 16, INK, `${C} ${B}`) + t(x + 80, 141, b, 12.5, MUTE, C) + t(x + 80, 159, c, 12.5, MUTE, C) + (i < 4 ? t(x + 168, 110, "›", 22, ACC, C) : ""); }).join("")));

const r = JSON.parse(fs.readFileSync(path.join(root, "results", "internal-comms.json"), "utf8"));
const { verdict } = require(path.join(root, "skills/skill-or-sentence/scripts/score.js"));
const names = { "3p-update": "Status update", faq: "FAQ", newsletter: "Newsletter" };
const series = [["nothing", "Nothing", GREY], ["sentence", "One sentence", BLUE], ["skill", "The skill", ACC]];
const sum = l => l.reduce((a, x) => ({ passed: a.passed + x.passed, total: a.total + x.total }), { passed: 0, total: 0 });
const v = verdict(Object.fromEntries(series.map(([k]) => [k, sum(r.tasks[k])])));
let body = t(36, 46, "First result: internal-comms (anthropics/skills)", 21, INK, B) + t(36, 72, "Checks passed. Higher is better. 3 tasks, 3 runs each.", 15, MUTE);
series.forEach(([k, label, c], i) => { const a = sum(r.tasks[k]), y = 100 + i * 36; body += t(36, y + 16, label, 16) + `<rect x="190" y="${y}" width="560" height="22" rx="6" fill="${LINE}"/><rect x="190" y="${y}" width="${560 * a.passed / a.total}" height="22" rx="6" fill="${c}"/>` + t(770, y + 17, `${a.passed}/${a.total}`, 16, INK, B); });
body += t(36, 250, "Task by task", 17, INK, B);
r.tasks.skill.forEach((task, i) => { const x = 36 + i * 290; body += box(x, 266, 262, 132) + t(x + 131, 292, names[task.task] || task.task, 15, INK, `${C} ${B}`);
  series.forEach(([k, , c], j) => { const a = r.tasks[k][i], h = 64 * a.passed / a.total, bx = x + 48 + j * 62; body += `<rect x="${bx}" y="${368 - h}" width="40" height="${h}" rx="4" fill="${c}"/>` + t(bx + 20, 388, `${a.passed}/${a.total}`, 13, MUTE, C); }); });
body += box(36, 418, 828, 58, ACC) + t(450, 455, `Verdict: ${v.label}${v.fragile ? " (one judgment could change it)" : ""}`, 20, ACC, `${C} ${B}`);
save("result-internal-comms.svg", svg(900, 500, `internal-comms: ${series.map(([k, l]) => `${l} ${sum(r.tasks[k]).passed} of ${sum(r.tasks[k]).total}`).join(", ")}. Verdict: ${v.label}`, body));
console.log("drawn", v.label);
