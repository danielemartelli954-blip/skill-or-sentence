const test = require("node:test"), assert = require("node:assert");
const { verdict } = require("../skills/skill-or-sentence/scripts/score.js");
const arms = (n, f, s) => ({ nothing: { passed: n, total: 20 }, sentence: { passed: f, total: 20 }, skill: { passed: s, total: 20 } });
test("skill beats both", () => assert.equal(verdict(arms(8, 9, 18)).label, "KEEP THE SKILL"));
test("sentence matches the skill", () => assert.equal(verdict(arms(8, 17, 18)).label, "ONE SENTENCE IS ENOUGH"));
test("nothing changes", () => assert.equal(verdict(arms(12, 13, 12)).label, "NO MEASURABLE GAIN"));
test("mixed evidence", () => assert.equal(verdict(arms(8, 10, 12)).label, "TOO CLOSE TO CALL"));
test("exactly 15 points counts", () => assert.equal(verdict(arms(10, 10, 13)).label, "KEEP THE SKILL"));
test("one judgment from a threshold is fragile", () => assert.equal(verdict(arms(10, 10, 13)).fragile, true));
