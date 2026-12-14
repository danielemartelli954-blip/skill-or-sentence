#!/usr/bin/env node
// Runs the same tasks three ways: nothing, one sentence, the skill.
// Usage: node compare.js --skill <skill dir> --tasks <tasks.json> --out <result.json> [--runs 3] [--yes]
const fs = require("fs"), path = require("path"), os = require("os");
const { spawnSync } = require("child_process");
const { verdict } = require("./score.js");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > -1 ? process.argv[i + 1] : d; };
const die = m => { console.error(m); process.exit(1); };
const skillDir = arg("skill"), tasksFile = arg("tasks"), out = arg("out", "result.json");
const runs = Number(arg("runs", 3)), model = arg("model", "claude-sonnet-5-5"), judge = arg("judge", "claude-haiku-5-5");
if (!skillDir || !tasksFile) die("Usage: node compare.js --skill <dir> --tasks <tasks.json> [--out result.json] [--runs 3] [--yes]");
if (!fs.existsSync(path.join(skillDir, "SKILL.md"))) die("No SKILL.md in " + skillDir);
const spec = JSON.parse(fs.readFileSync(tasksFile, "utf8"));
if (!spec.sentence || !Array.isArray(spec.tasks) || !spec.tasks.length) die("tasks.json needs a 'sentence' and a non-empty 'tasks' list");
for (const t of spec.tasks) if (!/^[a-z0-9-]+$/.test(t.id || "") || !t.prompt || !(t.checks || []).length) die("Each task needs id (a-z, 0-9, -), prompt and checks");
const total = spec.tasks.length * runs * 3;
console.log(`${total} agent runs (${spec.tasks.length} tasks x ${runs} runs x 3 ways), plus judge calls. This uses your Claude plan or API credit.`);
if (!process.argv.includes("--yes")) die("Nothing was run. Add --yes to start.");
const skillName = path.basename(path.resolve(skillDir)).toLowerCase().replace(/[^a-z0-9-]/g, "-");
const work = fs.mkdtempSync(path.join(os.tmpdir(), "sos-"));
function build(name, withSkill, suffix) {
  const root = path.join(work, name);
  fs.mkdirSync(path.join(root, ".claude-plugin"), { recursive: true });
  fs.writeFileSync(path.join(root, ".claude-plugin", "plugin.json"), JSON.stringify({ name: "sos-" + name, version: "0.0.1", description: "comparison" }));
  // Symlinks are skipped so a skill cannot pull outside files into the run.
  if (withSkill) fs.cpSync(skillDir, path.join(root, "skills", skillName), { recursive: true, filter: s => !fs.lstatSync(s).isSymbolicLink() });
  for (const t of spec.tasks) {
    const dir = path.join(root, "evals", t.id);
    fs.mkdirSync(path.join(dir, "graders"), { recursive: true });
    fs.writeFileSync(path.join(dir, "prompt.md"), `---\nmax_turns: 10\nallowed_tools: [Read, Glob, Grep, Skill]\n---\n\n${t.prompt}\n${suffix ? "\n" + suffix + "\n" : ""}`);
    t.checks.forEach((c, i) => fs.writeFileSync(path.join(dir, "graders", `check-${i + 1}.md`), `---\ntype: llm\n---\n\nPASS if ${c}\nFAIL otherwise. Judge only the deliverable itself, not remarks addressed to the requester.\n`));
    if (withSkill) fs.writeFileSync(path.join(dir, "graders", "skill-fired.md"), `---\ntype: tool_used\ntool: Skill\ninput_match: '${skillName}'\n---\n`);
  }
  return root;
}
function evaluate(root, ablation) {
  const json = path.join(root, "out.json");
  const r = spawnSync(process.env.CLAUDE_BIN || "claude", ["plugin", "eval", ".", "--ablation", ablation, "--runs", String(runs), "--model", model, "--judge-model", judge, "--trust-plugin", "--json", json], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 });
  if (r.error) die("Could not start claude: " + r.error.message);
  if (!fs.existsSync(json)) die("claude plugin eval produced no result:\n" + (r.stderr || r.stdout || "").slice(-2000));
  const d = JSON.parse(fs.readFileSync(json, "utf8"));
  if (d.partial) die("The run stopped early (" + d.partialReason + "). No verdict: run it again later.");
  if (d.cases.some(c => Object.values(c.arms).flat().some(x => x.error))) die("Some runs ended with an error. No verdict: run it again.");
  return d;
}
const both = evaluate(build("skill", true, ""), "with-without");
const one = evaluate(build("sentence", false, spec.sentence), "none");
const collect = (d, arm) => d.cases.map(c => {
  let passed = 0, n = 0, fired = 0;
  for (const r of c.arms[arm]) for (const g of r.graders) { if (g.name === "skill-fired") { fired += g.passed ? 1 : 0; continue; } passed += g.passed ? 1 : 0; n++; }
  return { task: c.name, passed, total: n, fired, runs: c.arms[arm].length };
});
const tasks = { nothing: collect(both, "without"), sentence: collect(one, "with"), skill: collect(both, "with") };
const arms = Object.fromEntries(Object.entries(tasks).map(([k, v]) => [k, v.reduce((a, t) => ({ passed: a.passed + t.passed, total: a.total + t.total }), { passed: 0, total: 0 })]));
const result = { skill: spec.skill || skillName, source: spec.source || "", date: new Date().toISOString().slice(0, 10), model, judge, claudeVersion: both.claudeVersion, runsPerTask: runs, sentence: spec.sentence,
  fired: { count: tasks.skill.reduce((a, t) => a + t.fired, 0), of: tasks.skill.reduce((a, t) => a + t.runs, 0) }, arms, tasks, ...verdict(arms) };
fs.writeFileSync(out, JSON.stringify(result, null, 2) + "\n");
fs.rmSync(work, { recursive: true, force: true });
console.log(`\nNothing        ${arms.nothing.passed}/${arms.nothing.total}\nOne sentence   ${arms.sentence.passed}/${arms.sentence.total}\nSkill          ${arms.skill.passed}/${arms.skill.total}   (skill used in ${result.fired.count}/${result.fired.of} runs)\n\nVERDICT: ${result.label}${result.fragile ? "  (fragile: one judgment could change it)" : ""}\nSaved to ${out}`);
