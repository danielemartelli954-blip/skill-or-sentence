# Skill or sentence?

**Do you need that agent skill, or would one sentence do the same?**

You install skills on trust. This one checks: it runs the same tasks with **nothing**, with **one sentence**, and with **the skill**, then tells you which you need.

## Install (Claude Code)

    /plugin marketplace add danielemartelli954-blip/skill-or-sentence
    /plugin install skill-or-sentence@skill-or-sentence

Then ask: *"Is this skill worth keeping?"*

Needs Node.js and Claude Code 2.1.269 or later. Runs use your Claude plan or API credit; you see the number of runs and confirm first. A default check is 27 agent runs plus judge calls.

## Verdicts

A difference counts when it is at least 15 points of checks passed.

| Verdict | Meaning |
|---|---|
| KEEP THE SKILL | It beats both nothing and the sentence |
| ONE SENTENCE IS ENOUGH | The sentence beats nothing and the skill does not clearly beat it |
| NO MEASURABLE GAIN | Neither comparison shows the skill helping |
| TOO CLOSE TO CALL | Mixed: run more |

## First result: internal-comms (anthropics/skills)

| Nothing | One sentence | Skill | Verdict |
|---|---|---|---|
| 13/27 | 14/27 | 18/27 | TOO CLOSE TO CALL (fragile) |

For this first entry the sentence was written after the tasks and the other two results were known. The verdict labels were also defined afterwards.

## Limits

- Early version (0.1). The comparison script is tested end to end; the conversational skill flow is not yet.
- Three tasks and three runs are a small sample. The judge is a model and can be inconsistent.
- Text skills only: tasks cannot run shell commands.
- Whoever writes the tasks influences the outcome. They are saved in `tasks/` so anyone can challenge them.
- The skill under test runs on your machine inside Claude Code's eval sandbox. Test only skills you trust.

## Leaderboard

`docs/index.html`, built with `node site/build.js`. To add a skill see [CONTRIBUTING.md](CONTRIBUTING.md). MIT license.
