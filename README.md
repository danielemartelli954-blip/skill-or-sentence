<p align="center"><img src="assets/hero.svg" alt="Skill or sentence? Do you need that agent skill, or would one sentence do the same?" width="100%"></p>

<p align="center">
<a href="https://danielemartelli954-blip.github.io/skill-or-sentence/"><b>Leaderboard</b></a> ·
<a href="#install">Install</a> ·
<a href="#how-it-works">How it works</a> ·
<a href="#first-result">First result</a> ·
<a href="CONTRIBUTING.md">Add a skill</a>
</p>

<p align="center"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue"> <img alt="Claude Code 2.1.269+" src="https://img.shields.io/badge/Claude%20Code-2.1.269%2B-orange"> <img alt="Status: early version" src="https://img.shields.io/badge/status-early%20version-yellow"></p>

## The problem

You install agent skills on trust. A skill can help, do nothing, or do what a single line in your prompt would have done. Comparing only "with and without" cannot tell the last two apart.

**Skill or sentence?** adds the missing third arm: the same tasks with **nothing**, with **one sentence**, and with **the skill**.

## Install

Type these inside Claude Code:

    /plugin marketplace add danielemartelli954-blip/skill-or-sentence
    /plugin install skill-or-sentence@skill-or-sentence

Then ask:

> Is this skill worth keeping?

You need Node.js and Claude Code 2.1.269 or later.

## How it works

<p align="center"><img src="assets/how-it-works.svg" alt="Five steps: read the label, write the test, you approve, run three ways, verdict" width="100%"></p>

1. **Read the label.** Only the skill's name and description. Tasks written from its instructions would reward it for following itself.
2. **Write the test.** Three tasks a real user would bring, two or three checks each, and the one sentence.
3. **You approve.** The skill tells Claude to show the tasks, the sentence and the number of runs, and to wait for your yes.
4. **Run three ways.** `claude plugin eval` runs each arm in an isolated session.
5. **Verdict.** A difference counts when it is at least 15 points of checks passed.

| Verdict | Meaning | What to do |
|---|---|---|
| KEEP THE SKILL | It beats both nothing and the sentence | Keep it |
| ONE SENTENCE IS ENOUGH | The sentence beats nothing and the skill does not clearly beat it | Copy the sentence, remove the skill |
| NO MEASURABLE GAIN | Neither comparison shows the skill helping | Consider removing it |
| TOO CLOSE TO CALL | Mixed evidence | Run more tasks or more runs |

## First result

<p align="center"><img src="assets/result-internal-comms.svg" alt="internal-comms: nothing 13 of 27, one sentence 14 of 27, skill 18 of 27. Too close to call." width="100%"></p>

The sentence used:

> Use the format a company would normally use for this kind of internal communication, and keep it concise.

What we saw:

- The skill did best on the status update. On the newsletter it did **worse than nothing**.
- Both with the skill and without it, Claude sometimes added details that were not in the notes, such as a date.
- A trial with a single run per task gave 6/9 for all three arms. One run is not enough.

For this first entry the sentence was written after the tasks and the other two results were known, the verdict labels were defined afterwards, and the tasks were not written under the label-only rule above.

## What it costs

A default check is 3 tasks × 3 runs × 3 arms = **27 agent runs**, plus judge calls. It uses your Claude plan or API credit. In our internal-comms check, the one-sentence arm (9 runs plus judging) cost $0.26 at API list price. From that we estimate under $1 for a full check; long skills and long tasks cost more.

## Run it by hand

From a clone of this repository:

    node skills/skill-or-sentence/scripts/compare.js \
      --skill path/to/the-skill \
      --tasks tasks/internal-comms.json \
      --out result.json --runs 3

Without `--yes` it only prints the number of runs. The test file looks like this:

```json
{
  "skill": "my-skill",
  "source": "https://github.com/me/my-skill",
  "sentence": "The one line a normal user would type.",
  "tasks": [
    { "id": "first-task", "prompt": "The request, with all raw material.",
      "checks": ["every fact given is kept and nothing is added."] }
  ]
}
```

## Limits

- Early version (0.1). The comparison script is tested end to end; the conversational skill flow is not yet.
- Three tasks and three runs are a small sample. The judge is a model and can be inconsistent.
- Text skills only: tasks cannot run shell commands.
- Whoever writes the tasks influences the outcome. They are saved in `tasks/` so anyone can challenge them.
- The skill under test runs on your machine inside Claude Code's eval sandbox. Test only skills you trust.
- Claude Code only.

## FAQ

**How is this different from `claude plugin eval`?** It uses it. `claude plugin eval` compares with and without; this adds the one-sentence arm, a verdict and a shareable result file.

**Is a "one sentence" verdict an insult to the skill?** No. It means these tasks did not show a difference. Skill authors can challenge any task.

**Can I test my own skill before publishing it?** Yes, that is a good use.

## Planned, not built yet

- More popular skills on the leaderboard
- Skills that need shell commands
- Automatic checks on submitted results

## Contributing

Send a result, or tell us a task is unfair: see [CONTRIBUTING.md](CONTRIBUTING.md). MIT license.
