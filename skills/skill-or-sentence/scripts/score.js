// Verdict rules, shared by the comparison script and the leaderboard.
const T = 0.15;
const rate = a => a.passed / a.total;
function verdict(arms) {
  const n = rate(arms.nothing), f = rate(arms.sentence), s = rate(arms.skill);
  const skillOverNothing = s - n >= T - 1e-9, skillOverSentence = s - f >= T - 1e-9, sentenceOverNothing = f - n >= T - 1e-9;
  let label;
  if (skillOverNothing && skillOverSentence) label = "KEEP THE SKILL";
  else if (sentenceOverNothing && !skillOverSentence) label = "ONE SENTENCE IS ENOUGH";
  else if (!skillOverNothing && !skillOverSentence) label = "NO MEASURABLE GAIN";
  else label = "TOO CLOSE TO CALL";
  // Fragile: a single different judgment would cross a threshold.
  const step = 1 / arms.skill.total;
  const fragile = [s - n, s - f, f - n].some(d => Math.abs(d - T) <= step);
  return { label, fragile };
}
module.exports = { verdict, rate, T };
